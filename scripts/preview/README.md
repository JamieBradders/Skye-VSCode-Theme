# Skye preview

Renders every file in `test-files/` with the Skye theme, takes screenshots, and scores how readable and consistent the highlighting is. It is not shipped with the extension.

## Run it

From the repo root:

```sh
npm run preview:install   # once
npm run preview           # all files
npm run preview -- vue    # only files whose name contains "vue"
npm run preview -- --no-screenshots
npm run preview -- --light                            # Skye Light
npm run preview -- --theme=path/to/other-theme.json   # compare a variant
```

Output goes to `scripts/preview/out/` (git-ignored):

- `index.html`: every file in one page. Hover a token to see its scopes; tick "outline inconsistent tokens" to see what the report flags.
- `screenshots/`: one PNG per file. Uses Google Chrome if installed, otherwise run `npx playwright install chromium`.
- `report.md`: scores, the closest pairs of colours, and per-file details.

## What the scores mean

| Measure | What it checks | Fix it in |
|---|---|---|
| Consistency (50% of score) | Each kind of token (string, tag, keyword...) has the colour `rules.mjs` expects | The theme, or `rules.mjs` if the change was deliberate |
| Coverage (25%) | Characters the grammar gave a real scope but no theme rule colours | The theme |
| Contrast (25%) | Lowest contrast ratio against the editor background (7:1 = full marks) | The theme |
| Agreement (not scored) | Each kind of token has the same colour as in most other languages | The theme |
| Close colours (not scored) | Pairs of colours used for different tokens that are hard to tell apart | The theme |

When you change a colour on purpose, update `expect` in `rules.mjs` so the report keeps checking against what you intend. `expect` names the Skye (dark) colour. For a theme with `"type": "light"`, the preview looks up the matching colour in `lightEquivalent` and checks it against `palettes.light`.

Syntax colours on a white background rarely reach 7:1 without losing their hue, so Skye Light scores lower on contrast than Skye even though every colour passes WCAG AA (4.5:1).

## Limits

The preview uses [Shiki](https://shiki.style), which runs the same TextMate grammars as VS Code, but it is not VS Code:

- **Vue:** Shiki does not apply Vue's directive and `{{ }}` grammars, so those show as plain strings and text here. VS Code with the Vue (Official) extension colours them as TypeScript.
- **PHP:** HTML after `?>` is not recognised as HTML.
- **Nunjucks:** previewed with the Jinja grammar, which Shiki has instead.
- **Extensions and semantic highlighting:** grammars added by extensions you have installed, and VS Code's semantic highlighting, are not included.

To check what VS Code really does with a token, run **Developer: Inspect Editor Tokens and Scopes** in VS Code with the cursor on it.
