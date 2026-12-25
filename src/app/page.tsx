"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";
import { LatexEditor } from "@/components/LatexEditor";
import { PreviewPanel } from "@/components/PreviewPanel";
import { Toolbar } from "@/components/Toolbar";
import { ExampleSnippets } from "@/components/ExampleSnippets";
import type { OutputFormat } from "@/types";

const LS_KEY = "tex2img-prefs";

interface Prefs {
  latex: string;
  outputFormat: OutputFormat;
  dpi: number;
  transparentBg: boolean;
  dlbook: boolean;
}

function loadPrefs(): Prefs {
  if (typeof window === "undefined") {
    return {
      latex: "\\[ e^{i\\pi} + 1 = 0 \\]",
      outputFormat: "png",
      dpi: 300,
      transparentBg: true,
      dlbook: false,
    };
  }
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw) as Prefs;
  } catch {}
  return {
    latex: "\\[ e^{i\\pi} + 1 = 0 \\]",
    outputFormat: "png",
    dpi: 300,
    transparentBg: true,
    dlbook: false,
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
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("png");
  const [dpi, setDpi] = useState(300);
  const [transparentBg, setTransparentBg] = useState(true);
  const [dlbook, setDlbook] = useState(false);

  const [previewState, setPreviewState] = useState<PreviewState>("idle");
  const [image, setImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load prefs on mount
  useEffect(() => {
    const prefs = loadPrefs();
    setLatex(prefs.latex);
    setOutputFormat(prefs.outputFormat);
    setDpi(prefs.dpi);
    setTransparentBg(prefs.transparentBg);
    setDlbook(prefs.dlbook ?? false);
  }, []);

  // Save prefs on change (debounced)
  useEffect(() => {
    const t = setTimeout(() => {
      savePrefs({ latex, outputFormat, dpi, transparentBg, dlbook });
    }, 500);
    return () => clearTimeout(t);
  }, [latex, outputFormat, dpi, transparentBg, dlbook]);

  const render = useCallback(async () => {
    if (!latex.trim()) {
      toast.error("Nothing to render");
      return;
    }

    if (timerRef.current) return;
    setPreviewState("loading");
    setError(null);
    setElapsed(0);

    const start = Date.now();
    timerRef.current = setInterval(() => {
      setElapsed(Math.round((Date.now() - start) / 1000));
    }, 1000);

    try {
      const { renderMath } = await import("@/lib/render");
      const result = await renderMath({ latex, outputFormat, dpi, transparentBg, dlbook });
      setImage(result.image);
      setMimeType(result.mimeType);
      setPreviewState("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Rendering failed");
      setPreviewState("error");
    } finally {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, [latex, outputFormat, dpi, transparentBg, dlbook]);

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
        const text = new TextDecoder().decode(Uint8Array.from(atob(image), c => c.charCodeAt(0)));
        await navigator.clipboard.writeText(text);
      }
      toast.success("Copied to clipboard!");
    } catch {
      toast.error("Failed to copy");
    }
  }, [image, mimeType]);

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <header className="flex items-center justify-between border-b px-4 py-2">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold tracking-tight">tex2img</h1>
          <Separator orientation="vertical" className="h-5" />
          <ExampleSnippets onSelect={setLatex} />
        </div>
        <span className="text-xs text-muted-foreground">MathJax · Math only</span>
      </header>

      {/* Toolbar */}
      <Toolbar
        outputFormat={outputFormat}
        dpi={dpi}
        transparentBg={transparentBg}
        dlbook={dlbook}
        onDlbookChange={setDlbook}
        loading={previewState === "loading"}
        onFormatChange={setOutputFormat}
        onDpiChange={setDpi}
        onTransparentBgChange={setTransparentBg}
        onRender={render}
      />

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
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
        </div>
      </div>
    </div>
  );
}
