# tex2img

Render a TeX math expression to SVG or PNG in your browser. MathJax is bundled with the static site. No TeX installation, Ghostscript, or server API is needed. Code and output preferences are saved in local storage.

Enter math directly or wrap it in `$...$`, `$$...$$`, `\(...\)` or `\[...\]`. Press Ctrl+Enter or Cmd+Enter to render. Use the examples for aligned equations, matrices and tables with `array`.

MathJax supports base and AMS math here. Full documents, arbitrary LaTeX packages, TikZ, booktabs and native TeX engines are unsupported. PNG resolution scales 12-point math at the selected DPI. SVG uses scalable paths.

## Development

Use Node.js 22 and run `npm ci`, then `npm run dev`. Open http://localhost:3000.

## GitHub Pages

Select **Settings → Pages → Build and deployment → Source → GitHub Actions** in the repository. Push to `main` or run **Deploy GitHub Pages** manually. The workflow reads the site path from GitHub Pages and publishes the static `out/` folder.

For a local production build run `npm run build`. To host under a subdirectory use `PAGES_BASE_PATH=/tex2img npm run build` and serve `out/` at that path.

## DLBook notation

Enable **DLBook notation** in the toolbar, then render an expression such as

```tex
\E_{\rvx \sim \pdata}\left[\softmax(\mW \rvx + \vb)\right]
```

The checkbox defaults to off and is saved in this browser. The bundled macros adapt [Goodfellow's math commands](https://github.com/goodfeli/dlbook_notation/blob/master/math_commands.tex) for MathJax. Tensor letters use sans-serif type. Document references, captions and manual line breaks are outside the math renderer's scope.
