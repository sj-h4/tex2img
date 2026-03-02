"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";
import { LatexEditor } from "@/components/LatexEditor";
import { PreviewPanel } from "@/components/PreviewPanel";
import { ErrorConsole } from "@/components/ErrorConsole";
import { PackageSelector } from "@/components/PackageSelector";
import { Toolbar } from "@/components/Toolbar";
import { ExampleSnippets } from "@/components/ExampleSnippets";
import { StatusIndicator } from "@/components/StatusIndicator";
import { defaultPackages } from "@/lib/packages";
import type { TexEngine, OutputFormat, RenderResponse } from "@/types";

const LS_KEY = "tex2img-prefs";

interface Prefs {
  latex: string;
  packages: string[];
  engine: TexEngine;
  outputFormat: OutputFormat;
  dpi: number;
  transparentBg: boolean;
}

function loadPrefs(): Prefs {
  if (typeof window === "undefined") {
    return {
      latex: "\\[ e^{i\\pi} + 1 = 0 \\]",
      packages: defaultPackages,
      engine: "pdflatex",
      outputFormat: "png",
      dpi: 300,
      transparentBg: true,
    };
  }
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw) as Prefs;
  } catch {}
  return {
    latex: "\\[ e^{i\\pi} + 1 = 0 \\]",
    packages: defaultPackages,
    engine: "pdflatex",
    outputFormat: "png",
    dpi: 300,
    transparentBg: true,
  };
}

function savePrefs(prefs: Prefs) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(prefs));
  } catch {}
}

type PreviewState = "idle" | "loading" | "success" | "error";

export default function Home() {
  const [latex, setLatex] = useState("");
  const [packages, setPackages] = useState<string[]>(defaultPackages);
  const [engine, setEngine] = useState<TexEngine>("pdflatex");
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("png");
  const [dpi, setDpi] = useState(300);
  const [transparentBg, setTransparentBg] = useState(true);

  const [previewState, setPreviewState] = useState<PreviewState>("idle");
  const [image, setImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [log, setLog] = useState<string | null>(null);
  const [logOpen, setLogOpen] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load prefs on mount
  useEffect(() => {
    const prefs = loadPrefs();
    setLatex(prefs.latex);
    setPackages(prefs.packages);
    setEngine(prefs.engine);
    setOutputFormat(prefs.outputFormat);
    setDpi(prefs.dpi);
    setTransparentBg(prefs.transparentBg);
  }, []);

  // Auto-switch to XeLaTeX when CJK package is selected
  useEffect(() => {
    if (packages.includes("xeCJK") && engine === "pdflatex") {
      setEngine("xelatex");
      toast.info("Switched to XeLaTeX (required for CJK)");
    }
  }, [packages, engine]);

  // Save prefs on change (debounced)
  useEffect(() => {
    const t = setTimeout(() => {
      savePrefs({ latex, packages, engine, outputFormat, dpi, transparentBg });
    }, 500);
    return () => clearTimeout(t);
  }, [latex, packages, engine, outputFormat, dpi, transparentBg]);

  const render = useCallback(async () => {
    if (!latex.trim()) {
      toast.error("Nothing to render");
      return;
    }

    setPreviewState("loading");
    setError(null);
    setLog(null);
    setElapsed(0);

    const start = Date.now();
    timerRef.current = setInterval(() => {
      setElapsed(Math.round((Date.now() - start) / 1000));
    }, 1000);

    try {
      const res = await fetch("/api/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ latex, packages, engine, outputFormat, dpi, transparentBg }),
      });

      const data: RenderResponse = await res.json();
      setLog(data.log ?? null);

      if (data.success && data.image && data.mimeType) {
        setImage(data.image);
        setMimeType(data.mimeType);
        setPreviewState("success");
        setLogOpen(false);
      } else {
        setError(data.error ?? "Unknown error");
        setPreviewState("error");
        setLogOpen(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
      setPreviewState("error");
    } finally {
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [latex, packages, engine, outputFormat, dpi, transparentBg]);

  const handleDownload = useCallback(() => {
    if (!image || !mimeType) return;
    const ext = mimeType.includes("svg") ? "svg" : "png";
    const blob = new Blob(
      [Uint8Array.from(atob(image), (c) => c.charCodeAt(0))],
      { type: mimeType }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `latex-output.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded!");
  }, [image, mimeType]);

  const handleCopy = useCallback(async () => {
    if (!image || !mimeType) return;
    try {
      if (mimeType === "image/png") {
        const blob = new Blob(
          [Uint8Array.from(atob(image), (c) => c.charCodeAt(0))],
          { type: "image/png" }
        );
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
      } else {
        // SVG: copy as text
        const text = atob(image);
        await navigator.clipboard.writeText(text);
      }
      toast.success("Copied to clipboard!");
    } catch {
      toast.error("Failed to copy");
    }
  }, [image, mimeType]);

  const handleExample = useCallback(
    (exLatex: string, exPackages: string[]) => {
      setLatex(exLatex);
      // Merge example packages with current selection
      setPackages((prev) => [...new Set([...prev, ...exPackages])]);
    },
    []
  );

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <header className="flex items-center justify-between border-b px-4 py-2">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold tracking-tight">tex2img</h1>
          <Separator orientation="vertical" className="h-5" />
          <ExampleSnippets onSelect={handleExample} />
        </div>
        <StatusIndicator />
      </header>

      {/* Toolbar */}
      <Toolbar
        engine={engine}
        outputFormat={outputFormat}
        dpi={dpi}
        transparentBg={transparentBg}
        loading={previewState === "loading"}
        onEngineChange={setEngine}
        onFormatChange={setOutputFormat}
        onDpiChange={setDpi}
        onTransparentBgChange={setTransparentBg}
        onRender={render}
      />

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Package sidebar */}
        <aside className="w-56 shrink-0 border-r overflow-hidden">
          <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground border-b">
            Packages
          </div>
          <PackageSelector selected={packages} onChange={setPackages} />
        </aside>

        {/* Editor */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <LatexEditor value={latex} onChange={setLatex} onRender={render} />
        </div>

        {/* Preview */}
        <div className="flex flex-1 flex-col overflow-hidden border-l">
          <PreviewPanel
            state={previewState}
            image={image}
            mimeType={mimeType}
            error={error}
            elapsed={elapsed}
            onDownload={handleDownload}
            onCopy={handleCopy}
          />
          <ErrorConsole log={log} open={logOpen} onOpenChange={setLogOpen} />
        </div>
      </div>
    </div>
  );
}
