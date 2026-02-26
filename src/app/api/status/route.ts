import { NextResponse } from "next/server";
import { checkBinaries } from "@/lib/resolve-binary";

export async function GET() {
  const binaries = await checkBinaries();
  return NextResponse.json(binaries);
}
