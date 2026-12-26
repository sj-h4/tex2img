import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

const tex = String.raw;
const example = tex`\E_{\rvx \sim \pdata}\left[\softmax(\mW \rvx + \vb)\right]`;
const toggle = (page: Page) => page.getByRole("checkbox", { name: "DLBook notation" });
const editor = (page: Page) => page.getByRole("textbox");
const preview = (page: Page) => page.getByAltText("Rendered LaTeX");
const download = (page: Page) => page.getByRole("button", { name: "Download" });

test.beforeEach(async ({ page }) => {
  await page.goto("./");
  // CodeMirror is ready after hydration and preference loading.
  await expect(editor(page)).toHaveText(/\S/);
});

async function render(page: Page, formula?: string) {
  if (formula !== undefined) {
    await editor(page).press("ControlOrMeta+a");
    await page.keyboard.insertText(formula);
    await expect(editor(page)).toHaveText(formula);
  }
  await page.getByRole("button", { name: "Render" }).click();
}

// MathJax uses 1000 viewBox units per em. The site renders 12 point math.
function expectedSize(width: number, height: number, dpi: number) {
  return [width, height].map(units => Math.ceil(units * 12 * dpi / (1000 * 72)));
}

async function svg(page: Page, formula?: string) {
  await page.getByRole("tab", { name: "SVG" }).click();
  await render(page, formula);
  await expect(preview(page)).toHaveAttribute("src", /^data:image\/svg\+xml;base64,/);
  return preview(page).evaluate(async (img: HTMLImageElement) => {
    await img.decode();
    const xml = new TextDecoder().decode(
      Uint8Array.from(atob(img.src.split(",")[1]), c => c.charCodeAt(0))
    );
    const doc = new DOMParser().parseFromString(xml, "image/svg+xml");
    const root = doc.documentElement;
    if (!(root instanceof SVGSVGElement) || doc.querySelector('[data-mml-node="merror"]')) {
      throw new Error("Expected a valid SVG without MathJax errors");
    }
    const paths = Array.from(root.querySelectorAll("path[d]"));
    if (!paths.length || paths.some(p => !p.getAttribute("d")?.trim())) {
      throw new Error("Expected nonempty SVG paths");
    }
    const { width, height } = root.viewBox.baseVal;
    if (!(width > 0 && height > 0)) throw new Error("Invalid viewBox");
    // With fontCache: "none", MathJax records each glyph's Unicode value on its path.
    const glyphs = paths.map(path => {
      const code = path.getAttribute("data-c");
      return code ? String.fromCodePoint(parseInt(code, 16)) : "";
    }).join("");
    return { glyphs, width, height, size: [img.naturalWidth, img.naturalHeight], xml };
  });
}

async function checkDownload(page: Page, format: "svg" | "png") {
  const pending = page.waitForEvent("download");
  await download(page).click();
  const file = await pending;
  expect(file.suggestedFilename()).toBe(`latex-output.${format}`);
  const bytes = await readFile(await file.path());
  const src = await preview(page).getAttribute("src");
  expect(bytes.equals(Buffer.from(src!.split(",")[1], "base64"))).toBe(true);
  return bytes;
}

test("DLBook is opt-in and macros do not leak into subsequent renders", async ({ page }) => {
  await expect(toggle(page)).not.toBeChecked();
  await page.getByRole("tab", { name: "SVG" }).click();
  for (const enabled of [false, true, false]) {
    await toggle(page).setChecked(enabled);
    if (enabled) {
      expect((await svg(page)).glyphs).toBe("𝒙");
    } else {
      await render(page, tex`\vx`);
      await expect(page.getByText("Compilation Error")).toBeVisible();
      await expect(page.getByText(tex`Undefined control sequence \vx`)).toBeVisible();
      await expect(preview(page)).toHaveCount(0);
      await expect(download(page)).toHaveCount(0);
    }
  }
  expect((await svg(page, "x")).glyphs).toBe("𝑥");
});

test("legacy preferences default to off and both choices survive reload", async ({ page }) => {
  const prefs = { latex: tex`\mW`, outputFormat: "svg", dpi: 150, transparentBg: false };
  await page.evaluate(p => localStorage.setItem("tex2img-prefs", JSON.stringify(p)), prefs);
  await page.reload();
  await expect(editor(page)).toHaveText(prefs.latex);
  await expect(toggle(page)).not.toBeChecked();
  for (const dlbook of [true, false]) {
    await toggle(page).setChecked(dlbook);
    // Wait for the debounced write, without assuming a timer duration.
    await expect.poll(() => page.evaluate(() =>
      JSON.parse(localStorage.getItem("tex2img-prefs") || "{}")
    )).toMatchObject({ ...prefs, dlbook });
    await page.reload();
    await expect(editor(page)).toHaveText(prefs.latex);
    await expect(toggle(page)).toBeChecked({ checked: dlbook });
    await expect(page.getByRole("tab", { name: "SVG" })).toHaveAttribute("aria-selected", "true");
  }
});

test("ordinary TeX, AMS, legacy rm and all four delimiters keep the same output", async ({ page }) => {
  const math = tex`{\rm xy}+\frac{1}{2}\begin{pmatrix}a&b\\c&d\end{pmatrix}`;
  const baseline = await svg(page, math);
  expect(baseline.glyphs).toContain("xy");
  for (const enabled of [true, false]) {
    await toggle(page).setChecked(enabled);
    for (const [open, close] of [["$", "$"], ["$$", "$$"], ["\\(", "\\)"], ["\\[", "\\]"]]) {
      const result = await svg(page, open + math + close);
      expect(result.xml).toBe(baseline.xml);
    }
  }
});

// Literal Unicode glyphs distinguish italic, upright, bold and sans-serif variants.
for (const [kind, formula, expected] of [
  ["vectors", tex`\vx\evx\rvx\ervx`, "𝒙𝑥𝐱x"],
  ["matrices", tex`\mW\emW\rmW\ermW`, "𝑾𝑊𝐖W"],
  ["tensors", tex`\tA\etA\tens{B}\etens{B}`, "𝗔𝖠𝗕𝖡"],
]) {
  test(`DLBook ${kind} use the intended glyphs`, async ({ page }) => {
    await toggle(page).check();
    expect((await svg(page, formula)).glyphs).toBe(expected);
    await toggle(page).uncheck();
    await render(page);
    await expect(page.getByText(/Undefined control sequence/)).toBeVisible();
  });
}

test("the README expression downloads as a self-contained 96 DPI SVG", async ({ page }) => {
  await toggle(page).check();
  const output = await svg(page, example);
  expect(output.glyphs).toContain("𝔼");
  expect(output.glyphs).toContain("data");
  expect(output.glyphs).toContain("softmax");
  expect(output.glyphs).toContain("𝑾𝐱+𝒃");
  expect(output.size).toEqual(expectedSize(output.width, output.height, 96));
  expect(output.xml).not.toMatch(/<(use|image|text)\b/);
  const file = await checkDownload(page, "svg");
  expect(file.toString("utf8")).toBe(output.xml);
});

async function png(page: Page, dpi: number, transparent: boolean) {
  await page.getByRole("tab", { name: "PNG" }).click();
  await page.getByRole("combobox").filter({ hasText: "DPI" }).click();
  await page.getByRole("option", { name: `${dpi} DPI` }).click();
  await page.getByRole("checkbox", { name: "Transparent" }).setChecked(transparent);
  await render(page);
  await expect(preview(page)).toHaveAttribute("src", /^data:image\/png;base64,/);
  const file = await checkDownload(page, "png");
  expect(file.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  const pixels = await preview(page).evaluate(async (img: HTMLImageElement) => {
    await img.decode();
    const canvas = document.createElement("canvas");
    const w = canvas.width = img.naturalWidth;
    const h = canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const { data } = ctx.getImageData(0, 0, w, h);
    let ink = 0, clear = 0, white = 0, translucent = 0;
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b, a] = data.subarray(i, i + 4);
      if (a === 255 && r + g + b < 60) ink++;
      if (a === 0) clear++;
      if (a < 255) translucent++;
      if (a === 255 && r + g + b === 765) white++;
    }
    return { size: [w, h], ink, clear, white, translucent };
  });
  expect(pixels.ink).toBeGreaterThan(0);
  if (transparent) {
    expect(pixels.clear).toBeGreaterThan(0);
  } else {
    expect(pixels.translucent).toBe(0);
    expect(pixels.white).toBeGreaterThan(0);
  }
  return pixels.size;
}

for (const dlbook of [false, true]) {
  test(`PNG downloads preserve scale and background (DLBook=${dlbook})`, async ({ page }) => {
    await toggle(page).setChecked(dlbook);
    const { width, height } = await svg(page, dlbook ? tex`\mW\vx+\tA` : tex`e^{i\pi}+1=0`);
    for (const dpi of [150, 300, 600]) {
      const size = await png(page, dpi, dpi !== 300);
      expect(size).toEqual(expectedSize(width, height, dpi));
    }
  });
}
