import { execFile } from "child_process";
import { mkdir, writeFile, readFile, rm } from "fs/promises";
import { join } from "path";
import { tmpdir } from "os";
import { promisify } from "util";
import { nanoid } from "nanoid";
import { resolveBinary } from "./resolve-binary";
import { packageCategories } from "./packages";
import type { TexEngine, OutputFormat } from "@/types";

const execFileAsync = promisify(execFile);

const MAX_CHARS = 50_000;
const COMPILE_TIMEOUT = 30_000;
const MAX_CONCURRENT = 3;

// Simple semaphore for concurrency control
let running = 0;
const queue: Array<() => void> = [];

async function acquireSemaphore(): Promise<void> {
  if (running < MAX_CONCURRENT) {
    running++;
    return;
  }
  return new Promise((resolve) => {
    queue.push(() => {
      running++;
      resolve();
    });
  });
}

function releaseSemaphore(): void {
  running--;
  const next = queue.shift();
  if (next) next();
}

const FORBIDDEN_PATTERNS = [
  /\\write18/,
  /\\immediate\\write18/,
  /\\input\s*\|/,
  /\\openout/,
  /\\closeout/,
];

function validateLatex(latex: string): string | null {
  if (!latex || latex.trim().length === 0) return "LaTeX input is empty";
  if (latex.length > MAX_CHARS) return `Input exceeds ${MAX_CHARS} character limit`;
  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(latex)) return "Forbidden command detected";
  }
  return null;
}

// Packages that are incompatible with XeLaTeX/LuaLaTeX
const PDFTEX_ONLY_PACKAGES = new Set(["fontenc", "inputenc"]);

function buildTexDocument(latex: string, packages: string[], engine: TexEngine): string {
  const isUnicodeEngine = engine === "xelatex" || engine === "lualatex";
  const hasCJK = packages.includes("xeCJK");

  const pkgMap = new Map(
    packageCategories
      .flatMap((c) => c.packages)
      .map((p) => [p.name, p])
  );

  const pkgLines: string[] = [];
  for (const name of packages) {
    // Skip pdflatex-only packages when using a Unicode engine
    if (isUnicodeEngine && PDFTEX_ONLY_PACKAGES.has(name)) continue;
    // xeCJK is handled separately below with font configuration
    if (name === "xeCJK") continue;

    const def = pkgMap.get(name);
    const opts = def?.options ? `[${def.options}]` : "";
    pkgLines.push(`\\usepackage${opts}{${name}}`);
  }

  // CJK setup: xeCJK package + system font configuration
  const cjkLines: string[] = [];
  if (hasCJK) {
    cjkLines.push("\\usepackage{xeCJK}");
    cjkLines.push("\\xeCJKsetup{AutoFakeBold=true}");
    cjkLines.push("\\setCJKmainfont{Hiragino Mincho ProN}");
    cjkLines.push("\\setCJKsansfont{Hiragino Kaku Gothic ProN}");
    cjkLines.push("\\setCJKmonofont{Hiragino Kaku Gothic ProN}");
  }

  return [
    "\\documentclass[preview,border=2pt]{standalone}",
    ...pkgLines,
    ...cjkLines,
    "\\begin{document}",
    latex,
    "\\end{document}",
  ].join("\n");
}

async function convertPdfToSvg(pdfPath: string, svgPath: string): Promise<void> {
  const dvisvgm = await resolveBinary("dvisvgm");
  if (!dvisvgm) throw new Error("dvisvgm not found. Install MacTeX or TeX Live.");

  await execFileAsync(
    dvisvgm,
    ["--pdf", "--no-fonts", "--exact-bbox", "-o", svgPath, pdfPath],
    { timeout: COMPILE_TIMEOUT }
  );
}

async function convertPdfToPng(pdfPath: string, pngPath: string, dpi: number, transparent: boolean): Promise<void> {
  const gs = await resolveBinary("gs");
  if (!gs) throw new Error("Ghostscript (gs) not found. Install via: brew install ghostscript");

  await execFileAsync(
    gs,
    [
      "-dNOPAUSE",
      "-dBATCH",
      "-dSAFER",
      `-sDEVICE=${transparent ? "pngalpha" : "png16m"}`,
      `-r${dpi}`,
      "-dTextAlphaBits=4",
      "-dGraphicsAlphaBits=4",
      `-sOutputFile=${pngPath}`,
      pdfPath,
    ],
    { timeout: COMPILE_TIMEOUT }
  );
}

function extractErrors(log: string): string {
  const lines = log.split("\n");
  const errors: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("!") || line.includes("Error:") || line.includes("Fatal error")) {
      // Grab the error line and a few lines of context
      errors.push(lines.slice(i, i + 4).join("\n"));
    }
  }
  return errors.length > 0
    ? errors.join("\n\n")
    : "Compilation failed. Check the full log for details.";
}

export interface CompileResult {
  success: boolean;
  image?: string;
  mimeType?: string;
  log?: string;
  error?: string;
}

export async function compileLatex(
  latex: string,
  packages: string[],
  engine: TexEngine,
  outputFormat: OutputFormat,
  dpi: number,
  transparentBg: boolean = true
): Promise<CompileResult> {
  // Validate
  const validationError = validateLatex(latex);
  if (validationError) return { success: false, error: validationError };

  // Resolve engine binary
  const enginePath = await resolveBinary(engine);
  if (!enginePath) {
    return {
      success: false,
      error: `${engine} not found. Install MacTeX: https://tug.org/mactex/`,
    };
  }

  // SVG requires dvisvgm; PNG requires gs
  if (outputFormat === "svg") {
    const dvisvgm = await resolveBinary("dvisvgm");
    if (!dvisvgm)
      return { success: false, error: "dvisvgm not found. Install MacTeX or TeX Live." };
  } else {
    const gs = await resolveBinary("gs");
    if (!gs)
      return {
        success: false,
        error: "Ghostscript not found. Install via: brew install ghostscript",
      };
  }

  const tempDir = join(tmpdir(), `tex2img-${nanoid(8)}`);
  const texFile = join(tempDir, "input.tex");
  const pdfFile = join(tempDir, "input.pdf");

  await acquireSemaphore();
  try {
    await mkdir(tempDir, { recursive: true });

    // Write .tex file
    const document = buildTexDocument(latex, packages, engine);
    await writeFile(texFile, document, "utf-8");

    // Compile
    let log = "";
    try {
      const { stdout, stderr } = await execFileAsync(
        enginePath,
        [
          "-no-shell-escape",
          "-interaction=nonstopmode",
          "-halt-on-error",
          "-output-directory",
          tempDir,
          texFile,
        ],
        { timeout: COMPILE_TIMEOUT, maxBuffer: 5 * 1024 * 1024 }
      );
      log = stdout + "\n" + stderr;
    } catch (err: unknown) {
      const execErr = err as { stdout?: string; stderr?: string; killed?: boolean };
      log = (execErr.stdout || "") + "\n" + (execErr.stderr || "");
      if (execErr.killed) {
        return { success: false, error: "Compilation timed out (30s limit)", log };
      }
      const errorMsg = extractErrors(log);
      return { success: false, error: errorMsg, log };
    }

    // Convert PDF to output format
    let outputPath: string;
    let mimeType: string;

    if (outputFormat === "svg") {
      outputPath = join(tempDir, "output.svg");
      await convertPdfToSvg(pdfFile, outputPath);
      mimeType = "image/svg+xml";
    } else {
      outputPath = join(tempDir, "output.png");
      await convertPdfToPng(pdfFile, outputPath, dpi, transparentBg);
      mimeType = "image/png";
    }

    const imageBuffer = await readFile(outputPath);
    const base64 = imageBuffer.toString("base64");

    return { success: true, image: base64, mimeType, log };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return { success: false, error: message };
  } finally {
    releaseSemaphore();
    // Cleanup
    rm(tempDir, { recursive: true, force: true }).catch(() => {});
  }
}
