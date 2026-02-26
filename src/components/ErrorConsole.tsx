"use client";

import { ChevronDown } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ErrorConsoleProps {
  log: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ErrorConsole({ log, open, onOpenChange }: ErrorConsoleProps) {
  if (!log) return null;

  return (
    <Collapsible open={open} onOpenChange={onOpenChange} className="border-t">
      <CollapsibleTrigger className="flex w-full items-center gap-2 px-3 py-2 text-sm font-medium hover:bg-muted/50">
        <ChevronDown
          className={`h-4 w-4 transition-transform ${open ? "" : "-rotate-90"}`}
        />
        LaTeX Log
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ScrollArea className="h-48">
          <pre className="p-3 text-xs font-mono whitespace-pre-wrap text-muted-foreground">
            {log}
          </pre>
        </ScrollArea>
      </CollapsibleContent>
    </Collapsible>
  );
}
