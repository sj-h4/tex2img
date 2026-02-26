"use client";

import { Play, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import type { TexEngine, OutputFormat } from "@/types";

interface ToolbarProps {
  engine: TexEngine;
  outputFormat: OutputFormat;
  dpi: number;
  transparentBg: boolean;
  loading: boolean;
  onEngineChange: (engine: TexEngine) => void;
  onFormatChange: (format: OutputFormat) => void;
  onDpiChange: (dpi: number) => void;
  onTransparentBgChange: (transparent: boolean) => void;
  onRender: () => void;
}

export function Toolbar({
  engine,
  outputFormat,
  dpi,
  transparentBg,
  loading,
  onEngineChange,
  onFormatChange,
  onDpiChange,
  onTransparentBgChange,
  onRender,
}: ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b px-3 py-2">
      {/* Engine selector */}
      <Select value={engine} onValueChange={(v) => onEngineChange(v as TexEngine)}>
        <SelectTrigger className="w-[130px] h-8 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="pdflatex">pdflatex</SelectItem>
          <SelectItem value="xelatex">xelatex</SelectItem>
          <SelectItem value="lualatex">lualatex</SelectItem>
        </SelectContent>
      </Select>

      {/* Format toggle */}
      <Tabs
        value={outputFormat}
        onValueChange={(v) => onFormatChange(v as OutputFormat)}
      >
        <TabsList className="h-8">
          <TabsTrigger value="png" className="text-xs px-3">
            PNG
          </TabsTrigger>
          <TabsTrigger value="svg" className="text-xs px-3">
            SVG
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* DPI selector (only for PNG) */}
      {outputFormat === "png" && (
        <>
          <Select
            value={String(dpi)}
            onValueChange={(v) => onDpiChange(Number(v))}
          >
            <SelectTrigger className="w-[100px] h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="150">150 DPI</SelectItem>
              <SelectItem value="300">300 DPI</SelectItem>
              <SelectItem value="600">600 DPI</SelectItem>
            </SelectContent>
          </Select>

          <label className="flex items-center gap-1.5 cursor-pointer text-xs">
            <Checkbox
              checked={transparentBg}
              onCheckedChange={(v) => onTransparentBgChange(v === true)}
            />
            Transparent
          </label>
        </>
      )}

      <div className="flex-1" />

      {/* Render button */}
      <Button size="sm" onClick={onRender} disabled={loading}>
        {loading ? (
          <Loader2 className="mr-1 h-4 w-4 animate-spin" />
        ) : (
          <Play className="mr-1 h-4 w-4" />
        )}
        {loading ? "Compiling..." : "Render"}
      </Button>
    </div>
  );
}
