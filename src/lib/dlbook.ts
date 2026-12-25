// MathJax adaptation of https://github.com/goodfeli/dlbook_notation/blob/master/math_commands.tex
export const dlbookMacros: Record<string, string | [string, number]> = {
  1: "\\boldsymbol{1}",
  train: "\\mathcal{D}",
  valid: "\\mathcal{D_{\\mathrm{valid}}}",
  test: "\\mathcal{D_{\\mathrm{test}}}",
  eps: "{\\epsilon}",
  reta: "{\\eta}",
  rvepsilon: "{\\mathbf{\\epsilon}}",
  rvtheta: "{\\mathbf{\\theta}}",
  vzero: "{\\boldsymbol{0}}",
  vone: "{\\boldsymbol{1}}",
  vmu: "{\\boldsymbol{\\mu}}",
  vtheta: "{\\boldsymbol{\\theta}}",
  evalpha: "{\\alpha}",
  evbeta: "{\\beta}",
  evepsilon: "{\\epsilon}",
  evlambda: "{\\lambda}",
  evomega: "{\\omega}",
  evmu: "{\\mu}",
  evpsi: "{\\psi}",
  evsigma: "{\\sigma}",
  evtheta: "{\\theta}",
  mBeta: "{\\boldsymbol{\\beta}}",
  mPhi: "{\\boldsymbol{\\Phi}}",
  mLambda: "{\\boldsymbol{\\Lambda}}",
  mSigma: "{\\boldsymbol{\\Sigma}}",
  emLambda: "{\\Lambda}",
  emSigma: "{\\Sigma}",
  etLambda: "{\\etens{\\Lambda}}",
  pdata: "p_{\\mathrm{data}}",
  ptrain: "\\hat{p}_{\\mathrm{data}}",
  Ptrain: "\\hat{P}_{\\mathrm{data}}",
  pmodel: "p_{\\mathrm{model}}",
  Pmodel: "P_{\\mathrm{model}}",
  ptildemodel: "\\tilde{p}_{\\mathrm{model}}",
  pencode: "p_{\\mathrm{encoder}}",
  pdecode: "p_{\\mathrm{decoder}}",
  precons: "p_{\\mathrm{reconstruct}}",
  laplace: "\\mathrm{Laplace}",
  E: "\\mathbb{E}",
  Ls: "\\mathcal{L}",
  R: "\\mathbb{R}",
  emp: "\\tilde{p}",
  lr: "\\alpha",
  reg: "\\lambda",
  rect: "\\mathrm{rectifier}",
  softmax: "\\mathrm{softmax}",
  sigmoid: "\\sigma",
  softplus: "\\zeta",
  KL: "D_{\\mathrm{KL}}",
  Var: "\\mathrm{Var}",
  standarderror: "\\mathrm{SE}",
  Cov: "\\mathrm{Cov}",
  normlzero: "L^0",
  normlone: "L^1",
  normltwo: "L^2",
  normlp: "L^p",
  normmax: "L^\\infty",
  parents: "Pa",
  ceil: ["\\lceil #1 \\rceil", 1],
  floor: ["\\lfloor #1 \\rfloor", 1],
  tens: ["\\boldsymbol{\\mathsf{#1}}", 1],
  etens: ["\\mathsf{#1}", 1],
  argmax: "\\mathop{\\mathrm{arg\\,max}}\\limits",
  argmin: "\\mathop{\\mathrm{arg\\,min}}\\limits",
  sign: "\\operatorname{sign}",
  Tr: "\\operatorname{Tr}",
  ab: "{}",
};

for (const x of "abcdefghijklmnopqrstuvwxyz") {
  const X = x.toUpperCase();
  // Preserve TeX's existing \rm and the book's expectation symbol \E.
  if (x !== "m") dlbookMacros["r" + x] = "\\mathrm{" + x + "}";
  dlbookMacros["rv" + x] = "\\mathbf{" + x + "}";
  dlbookMacros["erv" + x] = "\\mathrm{" + x + "}";
  dlbookMacros["v" + x] = "\\boldsymbol{" + x + "}";
  dlbookMacros["ev" + x] = x;
  dlbookMacros["rm" + X] = "\\mathbf{" + X + "}";
  dlbookMacros["erm" + X] = "\\mathrm{" + X + "}";
  dlbookMacros["m" + X] = "\\boldsymbol{" + X + "}";
  dlbookMacros["em" + X] = X;
  dlbookMacros["t" + X] = "\\tens{" + X + "}";
  dlbookMacros["et" + X] = "\\etens{" + X + "}";
  dlbookMacros["g" + X] = "\\mathcal{" + X + "}";
  if (X !== "E") dlbookMacros["s" + X] = "\\mathbb{" + X + "}";
}
