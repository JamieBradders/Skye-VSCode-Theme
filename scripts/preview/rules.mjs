// What each kind of token is expected to look like, so the preview can flag
// tokens that break the pattern. Each role is matched against the token's
// innermost scope (`leaf`) and, optionally, its parent scopes (`within`).
//
// Edit `expect` here when you deliberately change a colour in the theme.

export const palette = {
  "slate-50": "#f8fafc",
  "slate-200": "#e2e8f0",
  "slate-300": "#cad5e2",
  "slate-400": "#90a1b9",
  "pink-400": "#fb64b6",
  "sky-300": "#77d4ff",
  "teal-100": "#cbfbf1",
  "teal-200": "#96f7e4",
  "blue-200": "#bedbff",
  "blue-400": "#54a2ff",
  "violet-300": "#c4b4ff",
  "rose-300": "#ffa2ae",
  "amber-200": "#fee685",
};

const CSS = /^source\.(css|scss|less|postcss|sass)/;

export const roles = [
  { name: "comment", leaf: /^comment/, expect: "slate-400" },
  { name: "JSON key", leaf: /^support\.type\.property-name\.json/, expect: "slate-200" },
  { name: "module path", leaf: /^string\.quoted/, within: /^meta\.import/, expect: "slate-200" },
  {
    name: "string",
    leaf: /^string\.(quoted|template|unquoted)/,
    notWithin: /^(meta\.import|support\.type\.property-name)/,
    expect: "sky-300",
  },
  { name: "number", leaf: /^constant\.numeric/, expect: "slate-50" },
  { name: "true/false/null", leaf: /^constant\.language/, expect: "violet-300" },
  { name: "CSS unit", leaf: /^keyword\.other\.unit/, expect: "teal-100" },
  { name: "tag", leaf: /^entity\.name\.tag/, expect: "pink-400" },
  { name: "CSS selector", leaf: /^entity\.other\.attribute-name\.(class|id|pseudo-class)/, within: CSS, expect: "pink-400" },
  { name: "attribute", leaf: /^entity\.other\.attribute-name/, notWithin: CSS, expect: "slate-300" },
  { name: "CSS property", leaf: /^support\.type\.property-name/, within: CSS, expect: "sky-300" },
  { name: "CSS function", leaf: /^support\.function/, within: CSS, expect: "blue-200" },
  { name: "CSS variable", leaf: /^variable\.(css|argument\.css|scss)/, expect: "teal-200" },
  { name: "import keyword", leaf: /^keyword\.(control\.(import|from|as)|(other\.)?(package|import|use|namespace)\b)/, expect: "slate-300" },
  { name: "path separator", leaf: /^keyword\.operator\.namespace\.rust/, expect: "slate-400" },
  { name: "import keyword", leaf: /^keyword\.other\.rust/, within: /^meta\.use\.rust/, expect: "slate-300" },
  { name: "namespace", leaf: /^storage\.modifier\.(import|package)\.java/, expect: "blue-400" },
  { name: "imported name", leaf: /^variable\.other\.readwrite\.alias/, expect: "sky-300" },
  { name: "shell builtin", leaf: /^support\.function\.builtin\.shell/, expect: "violet-300" },
  { name: "CSS at-rule", leaf: /^keyword\.control\.at-rule/, expect: "slate-300" },
  { name: "control keyword", leaf: /^keyword\.control/, notWithin: CSS, expect: "violet-300" },
  { name: "declaration keyword", leaf: /^(storage\.type(?!\.(primitive|built|function\.arrow|annotation))|storage\.modifier)/, expect: "slate-300" },
  {
    name: "function",
    leaf: /^(entity\.name\.function|support\.function|meta\.function-call\.generic|variable\.function)/,
    notWithin: CSS,
    expect: "teal-200",
  },
  {
    name: "type/class",
    leaf: /^(entity\.name\.(type|class)|entity\.other\.inherited-class|support\.type(?!\.property-name)|storage\.type\.primitive)/,
    expect: "blue-400",
  },
  { name: "property", leaf: /^(variable\.other\.property|support\.variable\.property)/, expect: "slate-300" },
  { name: "property", leaf: /^meta\.attribute/, within: /^meta\.member\.access/, expect: "slate-300" },
  { name: "namespace", leaf: /^(entity\.name\.(type\.)?namespace|support\.other\.namespace)/, expect: "blue-400" },
  { name: "constant", leaf: /^constant\.other\.caps/, expect: "rose-300" },
  {
    name: "variable",
    leaf: /^(variable\.other\.(readwrite|constant|object)(?!\.property)|variable\.parameter|support\.variable(?!\.property))/,
    notWithin: /^meta\.import/,
    expect: "rose-300",
  },
];

// File extension -> Shiki language id
export const languages = {
  html: "html",
  css: "css",
  scss: "scss",
  less: "less",
  ts: "ts",
  tsx: "tsx",
  js: "js",
  jsx: "jsx",
  json: "json",
  md: "markdown",
  sh: "bash",
  py: "python",
  go: "go",
  rs: "rust",
  php: "php",
  java: "java",
  vue: "vue",
  svelte: "svelte",
  yml: "yaml",
  yaml: "yaml",
  sql: "sql",
  njk: "jinja", // Shiki has no Nunjucks grammar; Jinja is the closest
};
