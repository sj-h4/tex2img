import { dlbookMacros } from "./dlbook";
import "mathjax-full/js/input/tex/configmacros/ConfigMacrosConfiguration";
import "mathjax-full/js/input/tex/boldsymbol/BoldsymbolConfiguration";
import { mathjax } from "mathjax-full/js/mathjax";
import { TeX } from "mathjax-full/js/input/tex";
import "mathjax-full/js/input/tex/ams/AmsConfiguration";
import { SVG } from "mathjax-full/js/output/svg";
import { browserAdaptor } from "mathjax-full/js/adaptors/browserAdaptor";
import { RegisterHTMLHandler } from "mathjax-full/js/handlers/html";
import type { RenderRequest } from "@/types";

RegisterHTMLHandler(browserAdaptor());

function unwrap(source: string) {
  const s = source.trim();
  for (const [open, close] of [["\\[", "\\]"], ["\\(", "\\)"], ["$$", "$$"], ["$", "$"]]) {
    if (s.startsWith(open) && s.endsWith(close)) return s.slice(open.length, -close.length);
  }
  return s;
}

export async function renderMath({ latex, outputFormat, dpi, transparentBg, dlbook }: RenderRequest) {
  const input = new TeX({
    packages: dlbook ? ["base", "ams", "boldsymbol", "configmacros"] : ["base", "ams"],
    ...(dlbook && { macros: dlbookMacros }),
    formatError: (_jax: TeX<unknown, unknown, unknown>, error: Error) => {
      throw new Error(error.message);
    },
  });
  const doc = mathjax.document(document, {
    InputJax: input,
    OutputJax: new SVG({ fontCache: "none" }),
  });
  const container = doc.convert(unwrap(latex), { display: true }) as HTMLElement;
  const svg = container.querySelector("svg");
  if (!svg) throw new Error("Unable to render this expression.");

  // MathJax uses 1000 viewBox units per em. Size the output as 12-point math.
  const scale = (12 / 1000) * (outputFormat === "png" ? dpi : 96) / 72;
  const width = Math.ceil(svg.viewBox.baseVal.width * scale);
  const height = Math.ceil(svg.viewBox.baseVal.height * scale);
  if (!width || !height) throw new Error("The expression is empty.");
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(height));
  svg.removeAttribute("style");
  const xml = new XMLSerializer().serializeToString(svg);
  const image = btoa(Array.from(new TextEncoder().encode(xml), b => String.fromCharCode(b)).join(""));
  if (outputFormat === "svg") return { image, mimeType: "image/svg+xml" };

  if (width > 16384 || height > 16384 || width * height > 32000000) {
    throw new Error("Image too large. Lower the DPI or select SVG.");
  }
  const img = new Image();
  img.src = "data:image/svg+xml;base64," + image;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable.");
  if (!transparentBg) {
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(img, 0, 0);
  return { image: canvas.toDataURL("image/png").split(",")[1], mimeType: "image/png" };
}
