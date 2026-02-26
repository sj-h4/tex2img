import { NextRequest, NextResponse } from "next/server";
import { compileLatex } from "@/lib/latex-compiler";
import type { RenderRequest, RenderResponse, TexEngine, OutputFormat } from "@/types";

const VALID_ENGINES: TexEngine[] = ["pdflatex", "xelatex", "lualatex"];
const VALID_FORMATS: OutputFormat[] = ["png", "svg"];
const VALID_DPIS = [150, 300, 600];

export async function POST(request: NextRequest): Promise<NextResponse<RenderResponse>> {
  try {
    const body = (await request.json()) as Partial<RenderRequest>;

    const latex = body.latex ?? "";
    const packages = Array.isArray(body.packages) ? body.packages : [];
    const engine = VALID_ENGINES.includes(body.engine as TexEngine)
      ? (body.engine as TexEngine)
      : "pdflatex";
    const outputFormat = VALID_FORMATS.includes(body.outputFormat as OutputFormat)
      ? (body.outputFormat as OutputFormat)
      : "png";
    const dpi = VALID_DPIS.includes(body.dpi as number) ? (body.dpi as number) : 300;
    const transparentBg = body.transparentBg !== false;

    const result = await compileLatex(latex, packages, engine, outputFormat, dpi, transparentBg);

    return NextResponse.json(result, { status: result.success ? 200 : 422 });
  } catch {
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
