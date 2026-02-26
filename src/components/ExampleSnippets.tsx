"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { exampleSnippets } from "@/lib/templates";

interface ExampleSnippetsProps {
  onSelect: (latex: string, packages: string[]) => void;
}

export function ExampleSnippets({ onSelect }: ExampleSnippetsProps) {
  return (
    <Select
      onValueChange={(idx) => {
        const snippet = exampleSnippets[Number(idx)];
        if (snippet) onSelect(snippet.latex, snippet.packages);
      }}
    >
      <SelectTrigger className="w-[200px] h-8 text-xs">
        <SelectValue placeholder="Load example..." />
      </SelectTrigger>
      <SelectContent>
        {exampleSnippets.map((s, i) => (
          <SelectItem key={i} value={String(i)}>
            {s.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
