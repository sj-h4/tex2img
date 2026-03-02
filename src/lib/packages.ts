import { PackageCategory } from "@/types";

export const packageCategories: PackageCategory[] = [
  {
    category: "Math",
    packages: [
      { name: "amsmath", description: "Advanced math environments", default: true },
      { name: "amssymb", description: "Additional math symbols", default: true },
      { name: "amsthm", description: "Theorem environments" },
      { name: "mathtools", description: "Extensions to amsmath" },
      { name: "physics", description: "Physics notation macros" },
      { name: "bm", description: "Bold math symbols" },
    ],
  },
  {
    category: "Tables",
    packages: [
      { name: "booktabs", description: "Professional table rules", default: true },
      { name: "array", description: "Extended column definitions" },
      { name: "tabularx", description: "Auto-width columns" },
      { name: "multirow", description: "Multi-row cells" },
      { name: "longtable", description: "Multi-page tables" },
      { name: "makecell", description: "Multi-line cells" },
      { name: "dcolumn", description: "Decimal-aligned columns" },
    ],
  },
  {
    category: "Colors",
    packages: [
      {
        name: "xcolor",
        options: "table,dvipsnames",
        description: "Color support with named colors",
        default: true,
      },
    ],
  },
  {
    category: "Units",
    packages: [
      { name: "siunitx", description: "SI unit formatting" },
    ],
  },
  {
    category: "Graphics",
    packages: [
      { name: "graphicx", description: "Image inclusion", default: true },
      { name: "tikz", description: "Programmatic vector graphics" },
      { name: "pgfplots", description: "Plots and charts" },
    ],
  },
  {
    category: "Typography",
    packages: [
      { name: "fontenc", options: "T1", description: "Font encoding" },
      { name: "inputenc", options: "utf8", description: "Input encoding" },
      { name: "microtype", description: "Microtypographic refinements" },
    ],
  },
  {
    category: "Code",
    packages: [
      { name: "listings", description: "Source code listings" },
      { name: "fancyvrb", description: "Fancy verbatim environments" },
    ],
  },
  {
    category: "CJK",
    packages: [
      {
        name: "xeCJK",
        description: "Chinese/Japanese/Korean support (requires XeLaTeX)",
      },
    ],
  },
  {
    category: "Misc",
    packages: [
      { name: "hyperref", description: "Hyperlinks" },
      { name: "float", description: "Float placement control" },
      { name: "caption", description: "Caption customization" },
      { name: "adjustbox", description: "Box adjustment macros" },
    ],
  },
];

export const defaultPackages: string[] = packageCategories
  .flatMap((c) => c.packages)
  .filter((p) => p.default)
  .map((p) => p.name);
