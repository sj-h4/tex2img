export type TexEngine = "pdflatex" | "xelatex" | "lualatex";
export type OutputFormat = "png" | "svg";

export interface RenderRequest {
  latex: string;
  packages: string[];
  engine: TexEngine;
  outputFormat: OutputFormat;
  dpi: number;
  transparentBg: boolean;
}

export interface RenderResponse {
  success: boolean;
  image?: string; // base64
  mimeType?: string;
  log?: string;
  error?: string;
}

export interface PackageDefinition {
  name: string;
  options?: string;
  description: string;
  default?: boolean;
}

export interface PackageCategory {
  category: string;
  packages: PackageDefinition[];
}

export interface ExampleSnippet {
  name: string;
  description: string;
  latex: string;
  packages: string[];
}
