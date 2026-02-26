"use client";

import { Download, Copy, ImageIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type PreviewState = "idle" | "loading" | "success" | "error";

interface PreviewPanelProps {
  state: PreviewState;
  image: string | null;
  mimeType: string | null;
  error: string | null;
  elapsed: number;
  onDownload: () => void;
  onCopy: () => void;
}

export function PreviewPanel({
  state,
  image,
  mimeType,
  error,
  elapsed,
  onDownload,
  onCopy,
}: PreviewPanelProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Action bar */}
      {state === "success" && image && (
        <div className="flex items-center gap-2 border-b px-3 py-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" onClick={onDownload}>
                <Download className="mr-1 h-4 w-4" />
                Download
              </Button>
            </TooltipTrigger>
            <TooltipContent>Download image</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" onClick={onCopy}>
                <Copy className="mr-1 h-4 w-4" />
                Copy
              </Button>
            </TooltipTrigger>
            <TooltipContent>Copy to clipboard</TooltipContent>
          </Tooltip>
        </div>
      )}

      {/* Preview area */}
      <div className="flex flex-1 items-center justify-center overflow-auto p-4 checkered-bg">
        {state === "idle" && (
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <ImageIcon className="h-12 w-12" />
            <p className="text-sm">
              Press <kbd className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">Ctrl+Enter</kbd> to render
            </p>
          </div>
        )}

        {state === "loading" && (
          <div className="flex flex-col items-center gap-3 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="text-sm">Compiling... {elapsed > 0 ? `${elapsed}s` : ""}</p>
          </div>
        )}

        {state === "success" && image && mimeType && (
          <img
            src={`data:${mimeType};base64,${image}`}
            alt="Rendered LaTeX"
            className="max-h-full max-w-full object-contain"
          />
        )}

        {state === "error" && (
          <div className="flex flex-col items-center gap-2 text-destructive">
            <p className="text-sm font-medium">Compilation Error</p>
            <p className="max-w-md text-center text-xs whitespace-pre-wrap">
              {error}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
