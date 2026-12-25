export type OutputFormat = "png" | "svg";

export interface RenderRequest {
  latex: string;
  outputFormat: OutputFormat;
  dpi: number;
  transparentBg: boolean;
  dlbook: boolean;
}

export interface ExampleSnippet {
  name: string;
  description: string;
  latex: string;
}
