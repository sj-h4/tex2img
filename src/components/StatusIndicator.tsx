"use client";

import { useEffect, useState } from "react";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { BinaryStatus } from "@/lib/resolve-binary";

export function StatusIndicator() {
  const [status, setStatus] = useState<BinaryStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setStatus(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;
  }

  const hasEngine = status && (status.pdflatex || status.xelatex || status.lualatex);
  const ok = hasEngine && status && (status.gs || status.dvisvgm);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex items-center gap-1.5 text-xs cursor-default">
          {ok ? (
            <CheckCircle className="h-4 w-4 text-green-500" />
          ) : (
            <XCircle className="h-4 w-4 text-red-500" />
          )}
          <span className="text-muted-foreground">
            {ok ? "LaTeX ready" : "LaTeX not found"}
          </span>
        </span>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="text-xs">
        {status ? (
          <div className="space-y-1">
            {(["pdflatex", "xelatex", "lualatex", "gs", "dvisvgm"] as const).map(
              (bin) => (
                <div key={bin} className="flex items-center gap-2">
                  {status[bin] ? (
                    <CheckCircle className="h-3 w-3 text-green-500" />
                  ) : (
                    <XCircle className="h-3 w-3 text-red-500" />
                  )}
                  <span className="font-mono">{bin}</span>
                </div>
              )
            )}
          </div>
        ) : (
          <p>Could not check binary status</p>
        )}
      </TooltipContent>
    </Tooltip>
  );
}
