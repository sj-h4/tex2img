# tex2img

A local web app for rendering LaTeX snippets (equations, tables, TikZ diagrams) to PNG or SVG images. Type LaTeX in a code editor, hit render, and get a downloadable image.

Uses your local MacTeX installation for compilation, so you get full Overleaf-level package compatibility — booktabs, amsmath, tikz, siunitx, pgfplots, and everything else.

## Prerequisites

- **Node.js** 18+
- **MacTeX** (or TeX Live) — provides `pdflatex`, `xelatex`, `lualatex`, `dvisvgm`
- **Ghostscript** — provides `gs` for PDF-to-PNG conversion

```sh
# Install MacTeX
brew install --cask mactex

# Install Ghostscript
brew install ghostscript
```

## Setup

```sh
npm install
npm run dev
```

Open http://localhost:3000.

## How It Works

```
LaTeX snippet
  → wrap in \documentclass[preview]{standalone} + selected packages
  → write temp .tex file
  → pdflatex/xelatex/lualatex (30s timeout, -no-shell-escape)
  → PDF → SVG (dvisvgm) or PNG (ghostscript)
  → return base64 image to browser
  → cleanup temp dir
```

Everything runs locally. Nothing is sent to the internet.

## Features

- **CodeMirror 6** editor with LaTeX syntax highlighting
- **Ctrl+Enter** to render
- **3 TeX engines**: pdflatex, xelatex, lualatex
- **PNG or SVG** output
- **DPI selection**: 150 / 300 / 600 (PNG only)
- **Transparent background** toggle (PNG only)
- **30+ packages** organized by category with sensible defaults
- **6 example templates**: Euler's identity, Maxwell's equations, booktabs table, matrices, TikZ flowchart, SI units
- **Download and copy** rendered images
- **Error console** with LaTeX log output
- **Binary status indicator** showing detected tools
- **localStorage** persistence of all preferences and last code

## Supported Packages

| Category | Packages |
|---|---|
| Math | amsmath, amssymb, amsthm, mathtools, physics, bm |
| Tables | booktabs, array, tabularx, multirow, longtable, makecell, dcolumn |
| Colors | xcolor (table, dvipsnames) |
| Units | siunitx |
| Graphics | graphicx, tikz, pgfplots |
| Typography | fontenc, inputenc, microtype |
| Code | listings, fancyvrb |
| Misc | hyperref, float, caption, adjustbox |

## API

### POST /api/render

Compile LaTeX and return a rendered image.

**Request:**

```json
{
  "latex": "\\[ e^{i\\pi} + 1 = 0 \\]",
  "packages": ["amsmath", "amssymb"],
  "engine": "pdflatex",
  "outputFormat": "png",
  "dpi": 300,
  "transparentBg": true
}
```

**Response:**

```json
{
  "success": true,
  "image": "<base64>",
  "mimeType": "image/png",
  "log": "..."
}
```

### GET /api/status

Check which LaTeX binaries are available.

```json
{
  "pdflatex": "/Library/TeX/texbin/pdflatex",
  "xelatex": "/Library/TeX/texbin/xelatex",
  "lualatex": "/Library/TeX/texbin/lualatex",
  "gs": "/opt/homebrew/bin/gs",
  "dvisvgm": "/Library/TeX/texbin/dvisvgm"
}
```

## Security

- `-no-shell-escape` prevents LaTeX from executing system commands
- `\write18` and related commands are rejected before compilation
- Input capped at 50,000 characters
- Concurrency limited to 3 simultaneous compilations
- Temp directories are cleaned up after each render

## Stack

Next.js (App Router, TypeScript, Tailwind CSS), shadcn/ui, CodeMirror 6, MacTeX, Ghostscript
