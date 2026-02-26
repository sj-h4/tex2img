import { execFile } from "child_process";
import { access, constants } from "fs/promises";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

const SEARCH_PATHS = [
  "/Library/TeX/texbin",
  "/usr/texbin",
  "/usr/local/texlive/2024/bin/universal-darwin",
  "/usr/local/texlive/2025/bin/universal-darwin",
  "/usr/local/bin",
  "/opt/homebrew/bin",
];

const binaryCache = new Map<string, string | null>();

async function fileExists(path: string): Promise<boolean> {
  try {
    await access(path, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

export async function resolveBinary(name: string): Promise<string | null> {
  if (binaryCache.has(name)) return binaryCache.get(name)!;

  // Try which first
  try {
    const { stdout } = await execFileAsync("which", [name], { timeout: 5000 });
    const path = stdout.trim();
    if (path) {
      binaryCache.set(name, path);
      return path;
    }
  } catch {
    // which failed, search manually
  }

  // Search known paths
  for (const dir of SEARCH_PATHS) {
    const fullPath = `${dir}/${name}`;
    if (await fileExists(fullPath)) {
      binaryCache.set(name, fullPath);
      return fullPath;
    }
  }

  binaryCache.set(name, null);
  return null;
}

export interface BinaryStatus {
  pdflatex: string | null;
  xelatex: string | null;
  lualatex: string | null;
  gs: string | null;
  dvisvgm: string | null;
}

export async function checkBinaries(): Promise<BinaryStatus> {
  const [pdflatex, xelatex, lualatex, gs, dvisvgm] = await Promise.all([
    resolveBinary("pdflatex"),
    resolveBinary("xelatex"),
    resolveBinary("lualatex"),
    resolveBinary("gs"),
    resolveBinary("dvisvgm"),
  ]);
  return { pdflatex, xelatex, lualatex, gs, dvisvgm };
}
