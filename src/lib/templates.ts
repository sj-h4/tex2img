import { ExampleSnippet } from "@/types";

export const exampleSnippets: ExampleSnippet[] = [
  {
    name: "Euler's Identity",
    description: "A simple inline equation",
    latex: `\\[ e^{i\\pi} + 1 = 0 \\]`,
    packages: ["amsmath", "amssymb"],
  },
  {
    name: "Aligned Equations",
    description: "Multi-line aligned equations",
    latex: `\\begin{align}
  \\nabla \\cdot \\mathbf{E} &= \\frac{\\rho}{\\varepsilon_0} \\\\
  \\nabla \\cdot \\mathbf{B} &= 0 \\\\
  \\nabla \\times \\mathbf{E} &= -\\frac{\\partial \\mathbf{B}}{\\partial t} \\\\
  \\nabla \\times \\mathbf{B} &= \\mu_0 \\mathbf{J} + \\mu_0 \\varepsilon_0 \\frac{\\partial \\mathbf{E}}{\\partial t}
\\end{align}`,
    packages: ["amsmath", "amssymb"],
  },
  {
    name: "Booktabs Table",
    description: "Professional table with booktabs",
    latex: `\\begin{tabular}{lrrr}
  \\toprule
  Element & Symbol & Z & Mass (u) \\\\
  \\midrule
  Hydrogen  & H  & 1  & 1.008 \\\\
  Helium    & He & 2  & 4.003 \\\\
  Lithium   & Li & 3  & 6.941 \\\\
  Beryllium & Be & 4  & 9.012 \\\\
  Boron     & B  & 5  & 10.81 \\\\
  \\bottomrule
\\end{tabular}`,
    packages: ["amsmath", "amssymb", "booktabs"],
  },
  {
    name: "Matrix",
    description: "Various matrix types",
    latex: `\\[
  A = \\begin{pmatrix}
    a_{11} & a_{12} & \\cdots & a_{1n} \\\\
    a_{21} & a_{22} & \\cdots & a_{2n} \\\\
    \\vdots & \\vdots & \\ddots & \\vdots \\\\
    a_{m1} & a_{m2} & \\cdots & a_{mn}
  \\end{pmatrix}
  \\quad
  \\det(A) = \\begin{vmatrix}
    a & b \\\\
    c & d
  \\end{vmatrix} = ad - bc
\\]`,
    packages: ["amsmath", "amssymb"],
  },
  {
    name: "TikZ Diagram",
    description: "Simple flowchart with TikZ",
    latex: `\\begin{tikzpicture}[
  node distance=2cm,
  box/.style={rectangle, draw, rounded corners, minimum width=2.5cm, minimum height=1cm, align=center},
  arrow/.style={->, >=stealth, thick}
]
  \\node[box, fill=blue!20] (input) {Input};
  \\node[box, fill=orange!20, right of=input] (process) {Process};
  \\node[box, fill=green!20, right of=process] (output) {Output};

  \\draw[arrow] (input) -- (process);
  \\draw[arrow] (process) -- (output);
\\end{tikzpicture}`,
    packages: ["amsmath", "amssymb", "tikz", "xcolor"],
  },
  {
    name: "SI Units",
    description: "Formatted physical quantities with siunitx",
    latex: `\\begin{tabular}{ll}
  \\toprule
  Quantity & Value \\\\
  \\midrule
  Speed of light     & $c = \\SI{2.998e8}{\\metre\\per\\second}$ \\\\
  Boltzmann constant & $k_B = \\SI{1.381e-23}{\\joule\\per\\kelvin}$ \\\\
  Planck constant    & $h = \\SI{6.626e-34}{\\joule\\second}$ \\\\
  Electron mass      & $m_e = \\SI{9.109e-31}{\\kilogram}$ \\\\
  \\bottomrule
\\end{tabular}`,
    packages: ["amsmath", "amssymb", "booktabs", "siunitx"],
  },
  {
    name: "CJK Text",
    description: "Chinese, Japanese, and Korean characters",
    latex: `\\begin{tabular}{ll}
  \\toprule
  Language & Sample \\\\
  \\midrule
  中文 & 天地玄黄，宇宙洪荒。 \\\\
  日本語 & 吾輩は猫である。名前はまだ無い。 \\\\
  한국어 & 빛이 있으라 하시니 빛이 있었고 \\\\
  \\bottomrule
\\end{tabular}`,
    packages: ["amsmath", "amssymb", "booktabs", "xeCJK"],
  },
];
