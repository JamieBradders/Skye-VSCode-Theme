# Change Log

All notable changes to the "skye" extension will be documented in this file.

Check [Keep a Changelog](http://keepachangelog.com/) for recommendations on how to structure this file.

## [Unreleased]

### Added

- Skye Light, a light companion to Skye. Each kind of token keeps its hue from the dark theme, moved down the Tailwind scale so it reads on white: strings are sky-700, tags pink-600, keywords violet-600, functions teal-700, variables rose-700, types blue-600, and comments and punctuation slate-500. Every syntax colour has at least 4.5:1 contrast against the editor background.
- `npm run preview:light` checks Skye Light with the preview script.

## [0.1.0] - 2026-12-09

### Changed

- Updated the syntax colours to match the code blocks on the Tailwind CSS v4 website, using the v4 colour palette.
  - Tags and CSS selectors: pink-400. Strings and CSS property names: sky-300.
  - Attribute names, `import`/`const`/`function` and CSS at-rules: slate-300.
  - Punctuation and comments: slate-400, including the `::` in Rust paths.
  - Function calls and CSS custom properties: teal-200. CSS units: teal-100. CSS functions such as `var()` and `oklch()`: blue-200.
  - Control keywords and operators: violet-300. Variables: rose-300. Shell flags: amber-200.
  - Import keywords (`import`, `package`, `use`, `namespace`) are slate-300 in every language, including Java, Go, PHP and Rust.
  - Types, classes and namespaces: blue-400. The website doesn't colour types, and blue-200 was too close to the keyword colour to tell apart.
- HTML attribute names are no longer italic pink. They now use slate-300.
- JSON keys use a single colour (slate-200) instead of a different colour for each level of nesting.
- Restyled the editor and interface: the editor uses the code panel background from tailwindcss.com (`#10131e`), and the sidebar, tabs, title bar and status bar use gray-950 (`#030712`).

### Added

- Colours for the terminal, git decorations, the diff editor, gutter markers, and the hover, suggestion and find widgets.
- Colours for Python function calls and attributes, `CONSTANTS` in Python, Rust and PHP, namespaces, SQL table names, Python f-string braces and Jinja/Nunjucks delimiters.

## [0.0.8] and earlier

- Initial releases, based on the Tailwind CSS v3 documentation.
