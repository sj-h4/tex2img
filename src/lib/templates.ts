import { ExampleSnippet } from "@/types";

export const exampleSnippets: ExampleSnippet[] = [
  {
    name: "Euler's Identity",
    description: "A simple inline equation",
    latex: `\\[ e^{i\\pi} + 1 = 0 \\]`,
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
  },
  {
    name: "Table",
    description: "A math array with column headings",
    latex: String.raw`\begin{array}{lrr}
  \text{Element} & Z & \text{Mass (u)} \\
  \hline
  \text{Hydrogen} & 1 & 1.008 \\
  \text{Helium} & 2 & 4.003
\end{array}`,
  },
];
