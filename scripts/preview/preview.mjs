// Renders every file in test-files/ with the Skye theme, scores how readable
// and consistent the highlighting is, and writes:
//   out/index.html      all files in one page (hover a token to see its scopes)
//   out/screenshots/    one PNG per file
//   out/report.md       scores, inconsistent tokens and uncoloured scopes
//
// Usage: node preview.mjs [--no-screenshots] [--light | --theme=path/to/theme.json] [name-filter ...]

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseJsonc } from "jsonc-parser";
import { createHighlighter } from "shiki";
import { palettes, lightEquivalent, roles, languages } from "./rules.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const args = process.argv.slice(2);
const themeArg = args.find((a) => a.startsWith("--theme="));
const defaultTheme = args.includes("--light") ? "themes/Skye-Light-color-theme.json" : "themes/Skye-color-theme.json";
const themePath = themeArg ? path.resolve(themeArg.slice(8)) : path.join(root, defaultTheme);
const samplesDir = path.join(root, "test-files");
const outDir = path.join(here, "out");

const takeScreenshots = !args.includes("--no-screenshots");
const filters = args.filter((a) => !a.startsWith("--"));

// ---------------------------------------------------------------- theme ----
const theme = parseJsonc(fs.readFileSync(themePath, "utf8"), [], { allowTrailingComma: true });
theme.displayName = theme.name ?? "Skye";
theme.name = "skye";
const isLight = theme.type === "light";
const palette = isLight ? palettes.light : palettes.dark;
const expected = (role) => (isLight ? lightEquivalent[role.expect] : role.expect);
const ui = {
  background: theme.colors["editor.background"],
  foreground: theme.colors["editor.foreground"].toLowerCase(),
  lineNumber: theme.colors["editorLineNumber.foreground"],
  frame: theme.colors["sideBar.background"],
  border: theme.colors["editorGroup.border"] ?? "#ffffff1a",
  muted: theme.colors["descriptionForeground"] ?? "#6a7282",
};
const colourName = Object.fromEntries(Object.entries(palette).map(([k, v]) => [v, k]));
const nameOf = (hex) => colourName[hex] ?? hex;

// ------------------------------------------------------------- contrast ----
const channel = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Perceptual distance between two colours (OKLab, x100). Under ~8 is hard to
// tell apart at a glance in code; over ~15 is clearly different.
const oklab = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const distance = (a, b) => 100 * Math.hypot(...oklab(a).map((v, i) => v - oklab(b)[i]));

// ---------------------------------------------------------------- roles ----
function roleFor(scopes) {
  const leaf = scopes[scopes.length - 1];
  const parents = scopes.slice(0, -1);
  for (const role of roles) {
    if (!role.leaf.test(leaf)) continue;
    if (role.within && !parents.some((s) => role.within.test(s))) continue;
    if (role.notWithin && scopes.some((s) => role.notWithin.test(s))) continue;
    return role;
  }
  return null;
}

// Scopes that only group other tokens, so leaving them uncoloured is expected.
const structural = /^(meta\.|source\.|text\.|markup\.(raw|fenced_code)|string\.unquoted\.plain)/;

// ------------------------------------------------------------- analysis ----
function analyse(file, tokens) {
  let chars = 0;
  let unscoped = 0;
  let gaps = 0;
  let checked = 0;
  let matched = 0;
  const colours = new Map();
  const gapScopes = new Map();
  const mismatches = new Map();
  const roleColours = new Map(); // role -> colour -> chars

  for (const line of tokens) {
    for (const token of line) {
      const colour = (token.color ?? ui.foreground).toLowerCase().slice(0, 7);
      token.issue = false;
      for (const part of token.explanation ?? []) {
        const size = part.content.replace(/\s/g, "").length;
        if (!size) continue;
        const scopes = part.scopes.map((s) => s.scopeName);
        const leaf = scopes[scopes.length - 1];
        chars += size;
        colours.set(colour, (colours.get(colour) ?? 0) + size);

        // A theme rule matched below the root scope, so the colour is deliberate
        // (numbers and brackets are meant to be the same colour as plain text).
        const ruled = part.scopes.slice(1).some((s) => s.themeMatches?.some((m) => m.settings?.foreground));
        if (colour === ui.foreground && !ruled) {
          if (scopes.length === 1 || structural.test(leaf)) unscoped += size;
          else {
            gaps += size;
            gapScopes.set(leaf, (gapScopes.get(leaf) ?? 0) + size);
          }
        }

        const role = roleFor(scopes);
        if (!role) continue;
        checked += size;
        const tally = roleColours.get(role.name) ?? new Map();
        tally.set(colour, (tally.get(colour) ?? 0) + size);
        roleColours.set(role.name, tally);
        if (palette[expected(role)] === colour) matched += size;
        else {
          token.issue = true;
          const key = `${role.name}|${nameOf(colour)}|${expected(role)}`;
          const entry = mismatches.get(key) ?? { role: role.name, got: nameOf(colour), expected: expected(role), leaf, examples: new Set(), chars: 0 };
          entry.examples.add(part.content.trim().slice(0, 30));
          entry.chars += size;
          mismatches.set(key, entry);
        }
      }
    }
  }

  const minContrast = Math.min(...[...colours.keys()].map((c) => contrast(c, ui.background)));
  const gapPct = (100 * gaps) / chars;
  const scores = {
    contrast: clamp(((minContrast - 3) / (7 - 3)) * 100),
    coverage: clamp(100 - gapPct * 4),
    consistency: checked ? (100 * matched) / checked : 100,
  };
  scores.total = 0.25 * scores.contrast + 0.25 * scores.coverage + 0.5 * scores.consistency;

  return {
    file,
    chars,
    colours: colours.size,
    minContrast,
    unscopedPct: (100 * unscoped) / chars,
    gapPct,
    scores,
    gapScopes: [...gapScopes].sort((a, b) => b[1] - a[1]),
    mismatches: [...mismatches.values()].sort((a, b) => b.chars - a.chars),
    roleColours,
  };
}

const clamp = (n) => Math.max(0, Math.min(100, n));
const pct = (n) => `${n.toFixed(0)}%`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// --------------------------------------------------------------- render ----
function renderCard(result, tokens, lang) {
  const lines = tokens
    .map((line) => {
      const spans = line
        .map((t) => {
          const style = [`color:${t.color ?? ui.foreground}`];
          if (t.fontStyle & 1) style.push("font-style:italic");
          if (t.fontStyle & 2) style.push("font-weight:bold");
          if (t.fontStyle & 4) style.push("text-decoration:underline");
          const scopes = (t.explanation ?? []).map((p) => p.scopes.map((s) => s.scopeName).join(" › ")).filter(Boolean);
          const title = esc([...new Set(scopes)].join("\n"));
          return `<span${t.issue ? ' class="issue"' : ""} style="${style.join(";")}" title="${title}">${esc(t.content)}</span>`;
        })
        .join("");
      return `<span class="line">${spans}</span>`;
    })
    .join("");
  const s = result.scores;
  return `<section class="card" id="${esc(result.file)}">
  <header><span class="dots"><i></i><i></i><i></i></span><b>${esc(result.file)}</b><span class="lang">${lang}</span>
    <span class="score">${s.total.toFixed(0)}<small>/100</small></span>
    <span class="sub">consistency ${pct(s.consistency)} · gaps ${pct(result.gapPct)} · min contrast ${result.minContrast.toFixed(1)}:1</span></header>
  <pre><code>${lines}</code></pre>
</section>`;
}

function renderPage(cards) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(theme.displayName)} preview</title><style>
  body{margin:0;padding:32px;background:${ui.frame};color:${ui.foreground};font:14px/1.5 system-ui,sans-serif}
  .toolbar{margin-bottom:24px;display:flex;gap:16px;align-items:center}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(760px,1fr));gap:24px}
  .card{background:${ui.frame};border:1px solid ${ui.border};border-radius:16px;padding:6px;overflow:hidden}
  header{display:flex;gap:10px;align-items:baseline;padding:8px 10px 12px;flex-wrap:wrap}
  .dots i{display:inline-block;width:10px;height:10px;border-radius:50%;background:${ui.border};margin-right:6px}
  .lang{color:${ui.muted}}.score{margin-left:auto;font-weight:600;font-size:18px}.score small{color:${ui.muted};font-size:12px}
  .sub{width:100%;color:${ui.muted};font-size:12px}
  pre{margin:0;background:${ui.background};border-radius:10px;padding:16px 16px 16px 0;overflow:auto;box-shadow:inset 0 0 0 1px ${ui.border}}
  code{font:13px/1.7 "JetBrains Mono","SF Mono",Menlo,monospace;counter-reset:line;display:block}
  .line{display:block;padding-left:56px;position:relative;min-height:1.7em;white-space:pre}
  .line::before{counter-increment:line;content:counter(line);position:absolute;left:0;width:40px;text-align:right;color:${ui.lineNumber};user-select:none}
  body.show-issues .issue{outline:1px dashed #ff6568;outline-offset:1px}
  </style></head><body>
  <div class="toolbar"><b>${esc(theme.displayName)} preview</b><label><input type="checkbox" onchange="document.body.classList.toggle('show-issues',this.checked)"> outline inconsistent tokens</label><span style="color:${ui.muted}">Hover any token to see its scopes.</span></div>
  <div class="grid">${cards.join("\n")}</div></body></html>`;
}

function renderReport(results) {
  const rows = results
    .map((r) => `| ${r.file} | **${r.scores.total.toFixed(0)}** | ${pct(r.scores.consistency)} | ${pct(r.agreement)} | ${pct(r.gapPct)} | ${pct(r.unscopedPct)} | ${r.minContrast.toFixed(1)}:1 | ${r.colours} |`)
    .join("\n");
  const details = results
    .filter((r) => r.mismatches.length || r.gapScopes.length || r.outliers.length)
    .map((r) => {
      const mm = r.mismatches
        .slice(0, 8)
        .map((m) => `- **${m.role}** is ${m.got}, expected ${m.expected} (\`${m.leaf}\`): ${[...m.examples].slice(0, 5).map((e) => `\`${e}\``).join(", ")}`)
        .join("\n");
      const gaps = r.gapScopes
        .slice(0, 6)
        .map(([scope, n]) => `- \`${scope}\` (${n} chars)`)
        .join("\n");
      const out = r.outliers.slice(0, 6).map((o) => `- ${o}`).join("\n");
      return `### ${r.file}\n${mm ? `\nInconsistent tokens:\n${mm}\n` : ""}${out ? `\nDiffers from other languages:\n${out}\n` : ""}${gaps ? `\nScopes with no colour rule:\n${gaps}\n` : ""}`;
    })
    .join("\n");
  const avg = results.reduce((a, r) => a + r.scores.total, 0) / results.length;
  // Which roles share each colour, then the closest pairs of colours in use.
  const rolesByColour = new Map();
  for (const r of results)
    for (const [role, tally] of r.roleColours)
      for (const colour of tally.keys()) rolesByColour.set(colour, (rolesByColour.get(colour) ?? new Set()).add(role));
  const used = [...rolesByColour.keys()];
  const pairs = [];
  for (let i = 0; i < used.length; i++)
    for (let j = i + 1; j < used.length; j++) pairs.push([used[i], used[j], distance(used[i], used[j])]);
  const close = pairs
    .sort((a, b) => a[2] - b[2])
    .slice(0, 6)
    .map(([a, b, d]) => `| ${nameOf(a)} | ${nameOf(b)} | ${d.toFixed(1)}${d < 8 ? " ⚠️" : ""} | ${[...rolesByColour.get(a)].join(", ")} / ${[...rolesByColour.get(b)].join(", ")} |`)
    .join("\n");
  return `# ${theme.displayName} preview report

Overall score: **${avg.toFixed(0)}/100** across ${results.length} files.

| File | Score | Consistency | Agreement | Gaps | Unscoped | Min contrast | Colours |
|---|---|---|---|---|---|---|---|
${rows}

- **Score** = 50% consistency + 25% coverage + 25% contrast.
- **Consistency**: share of recognised tokens (strings, tags, keywords...) that have the colour \`rules.mjs\` expects.
- **Agreement**: share of recognised tokens that have the same colour as that kind of token has in most other files. Not scored; it doesn't depend on \`rules.mjs\`, so it shows cross-language drift even when the expected palette is out of date.
- **Gaps**: characters the grammar gave a real scope but the theme leaves uncoloured. Fixable in the theme.
- **Unscoped**: characters the grammar gives no scope (plain identifiers, prose). Not fixable in the theme; shown for context.
- **Min contrast**: lowest contrast ratio of any colour in the file against the editor background (7:1 scores full marks, 3:1 scores zero).

## Colours that are hard to tell apart

The closest pairs of colours used for different kinds of token (OKLab distance x100; under 8 is hard to tell apart at a glance, over 15 is clearly different). Not scored.

| Colour | Colour | Distance | Used for |
|---|---|---|---|
${close}

## Details

${details}`;
}

// ----------------------------------------------------------------- main ----
const files = fs
  .readdirSync(samplesDir)
  .filter((f) => languages[path.extname(f).slice(1)])
  .filter((f) => !filters.length || filters.some((q) => f.includes(q)))
  .sort();
if (!files.length) {
  console.error(`No sample files matched in ${samplesDir}`);
  process.exit(1);
}

const highlighter = await createHighlighter({
  themes: [theme],
  langs: [...new Set(files.map((f) => languages[path.extname(f).slice(1)]))],
});

const results = [];
const cards = [];
for (const file of files) {
  const lang = languages[path.extname(file).slice(1)];
  const code = fs.readFileSync(path.join(samplesDir, file), "utf8").replace(/\n$/, "");
  const tokens = highlighter.codeToTokensBase(code, { lang, theme: "skye", includeExplanation: true });
  const result = analyse(file, tokens);
  results.push(result);
  cards.push(renderCard(result, tokens, lang));
}

// Agreement: for each role, the colour it has most often across all files, and
// how much of each file uses that colour. Independent of the palette in rules.mjs.
const usual = new Map();
for (const r of results)
  for (const [role, tally] of r.roleColours)
    for (const [colour, n] of tally) {
      const t = usual.get(role) ?? new Map();
      t.set(colour, (t.get(colour) ?? 0) + n);
      usual.set(role, t);
    }
const majority = new Map([...usual].map(([role, t]) => [role, [...t].sort((a, b) => b[1] - a[1])[0][0]]));
for (const r of results) {
  let total = 0;
  let agree = 0;
  r.outliers = [];
  for (const [role, tally] of r.roleColours)
    for (const [colour, n] of tally) {
      total += n;
      if (colour === majority.get(role)) agree += n;
      else r.outliers.push(`${role} is ${nameOf(colour)} here but usually ${nameOf(majority.get(role))}`);
    }
  r.agreement = total ? (100 * agree) / total : 100;
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const pagePath = path.join(outDir, "index.html");
fs.writeFileSync(pagePath, renderPage(cards));
fs.writeFileSync(path.join(outDir, "report.md"), renderReport(results));

console.log("\nFile                 Score  Consistency  Agreement  Gaps  Min contrast");
for (const r of results) {
  console.log(
    `${r.file.padEnd(20)} ${r.scores.total.toFixed(0).padStart(5)}  ${pct(r.scores.consistency).padStart(11)}  ${pct(r.agreement).padStart(9)}  ${pct(r.gapPct).padStart(4)}  ${r.minContrast.toFixed(1).padStart(8)}:1`,
  );
}
const avg = results.reduce((a, r) => a + r.scores.total, 0) / results.length;
console.log(`\nOverall: ${avg.toFixed(0)}/100`);

if (takeScreenshots) {
  const { chromium } = await import("playwright-core");
  let browser;
  for (const options of [{ channel: "chrome" }, {}]) {
    try {
      browser = await chromium.launch(options);
      break;
    } catch {}
  }
  if (!browser) {
    console.warn("\nSkipped screenshots: no browser found. Install Google Chrome, or run `npx playwright install chromium`.");
  } else {
    const shotsDir = path.join(outDir, "screenshots");
    fs.mkdirSync(shotsDir);
    const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 2 });
    await page.goto(`file://${pagePath}`);
    await page.addStyleTag({ content: ".grid{grid-template-columns:1fr}body{width:900px}" });
    for (const file of files) {
      await page.locator(`[id="${file}"]`).screenshot({ path: path.join(shotsDir, `${file}.png`) });
    }
    await browser.close();
    console.log(`Screenshots: ${path.relative(root, shotsDir)}/`);
  }
}

console.log(`Report:      ${path.relative(root, path.join(outDir, "report.md"))}`);
console.log(`Preview:     ${path.relative(root, pagePath)}\n`);
