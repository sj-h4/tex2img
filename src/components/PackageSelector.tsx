"use client";

import { ChevronDown } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { packageCategories } from "@/lib/packages";

interface PackageSelectorProps {
  selected: string[];
  onChange: (packages: string[]) => void;
}

export function PackageSelector({ selected, onChange }: PackageSelectorProps) {
  const toggle = (name: string) => {
    if (selected.includes(name)) {
      onChange(selected.filter((p) => p !== name));
    } else {
      onChange([...selected, name]);
    }
  };

  return (
    <ScrollArea className="h-full">
      <div className="space-y-1 p-3">
        {packageCategories.map((cat) => (
          <Collapsible key={cat.category} defaultOpen>
            <CollapsibleTrigger className="flex w-full items-center gap-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground">
              <ChevronDown className="h-3 w-3" />
              {cat.category}
            </CollapsibleTrigger>
            <CollapsibleContent className="ml-5 space-y-1">
              {cat.packages.map((pkg) => (
                <label
                  key={pkg.name}
                  className="flex items-center gap-2 cursor-pointer py-0.5"
                >
                  <Checkbox
                    checked={selected.includes(pkg.name)}
                    onCheckedChange={() => toggle(pkg.name)}
                  />
                  <span className="text-sm font-mono">{pkg.name}</span>
                  <span className="text-xs text-muted-foreground truncate">
                    {pkg.description}
                  </span>
                </label>
              ))}
            </CollapsibleContent>
          </Collapsible>
        ))}
      </div>
    </ScrollArea>
  );
}
