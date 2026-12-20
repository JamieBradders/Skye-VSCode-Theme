# Skye, a VS Code theme based on TailwindCSS

Hello, and thank you for downloading my VS Code Theme, Skye.

![Screenshot of the Skye Theme](https://github.com/JamieBradders/Skye-VSCode-Theme/blob/main/images/skye-window.png?raw=true)

---

**Random Fact:** I decided to name the theme after my dog. Skye is a Border Collie, crazy, and has absolutely no relevance to web development! Other than being sat next to me when I published the extension.

---

## Skye and Skye Light

Skye comes in two variants. Select either with **Preferences: Color Theme**.

- **Skye**: the dark theme, matching the code blocks on tailwindcss.com.
- **Skye Light**: a light theme for daytime. Each kind of token keeps the same colour family as in Skye (strings are sky, tags pink, keywords violet, functions teal), in a darker shade that's easy to read on white. Switching between the two changes how bright the colours are, not what they mean.

To switch automatically with your system appearance, add this to your settings:

```json
"window.autoDetectColorScheme": true,
"workbench.preferredDarkColorTheme": "Skye",
"workbench.preferredLightColorTheme": "Skye Light"
```

## Why did I build Skye?

I have based Skye on the syntax theme used on [TailwindCSS.com](https://tailwindcss.com/). As of version 0.1.0, it matches the code blocks on the Tailwind CSS v4 website. I think it's fantastic, and I couldn't find an extension on the Visual Studio Marketplace which matched it.

## Skye Is a Work in Progress

If you have downloaded the theme, be prepared to find some bugs. I am constantly improving the package, but you are likely to encounter inconsistencies as I continue to test all of the different elements in VS Code.

## Working on Skye

You need [Node.js](https://nodejs.org/) 20 or later. Each theme is a single file: [`themes/Skye-color-theme.json`](themes/Skye-color-theme.json) for Skye and [`themes/Skye-Light-color-theme.json`](themes/Skye-Light-color-theme.json) for Skye Light. Skye Light uses the same token rules as Skye with different colours, so when you add or change a rule in one, make the same change in the other.

### Try your changes in VS Code

Open this folder in VS Code and press <kbd>F5</kbd>. A second VS Code window opens with Skye loaded. Select it with **Preferences: Color Theme**, then open the files in [`test-files/`](test-files/), which cover the common languages. When you save the theme file, the second window updates straight away.

To use your build of Skye in your own projects without publishing it, package it and install the `.vsix` file:

```sh
npx @vscode/vsce package                  # creates skye-<version>.vsix
code --install-extension skye-0.1.0.vsix  # use the file name vsce printed
```

Run both commands again after each change. To remove it, uninstall Skye from the Extensions view.

### Check the colours with the preview script

The preview script colours every file in `test-files/` with the theme, takes a screenshot of each one, and scores how consistent and readable the colours are. It flags tokens that don't have the colour you'd expect, such as a string that isn't sky-300, or an `import` that is a different colour in one language.

```sh
npm run preview:install   # once, installs the script's dependencies
npm run preview           # every file in test-files/
npm run preview -- vue    # only files whose name contains "vue"
npm run preview:light     # check Skye Light instead
```

The results go to `scripts/preview/out/`:

- `index.html` shows every file on one page. Hover over a token to see its TextMate scopes.
- `screenshots/` has one PNG per file.
- `report.md` has the scores and lists each problem it found.

When you change a colour on purpose, update the expected colour in `scripts/preview/rules.mjs` too, or the report will flag your change. Roles name the Skye colour, and `lightEquivalent` gives the matching Skye Light colour. The script uses [Shiki](https://shiki.style) rather than VS Code itself, so some languages, such as Vue, can look different in the editor. [`scripts/preview/README.md`](scripts/preview/README.md) explains the scores and these limits.

### Releasing a new version

1. Update `version` in `package.json` and add an entry to `CHANGELOG.md`, then merge to `main`.
2. Tag the merge commit with the same version and push the tag:

   ```sh
   git tag v0.1.0
   git push origin v0.1.0
   ```

Pushing the tag runs the [Publish workflow](.github/workflows/publish.yml). It publishes Skye to the VS Code Marketplace and creates a GitHub release with the `.vsix` attached. If the tag and `package.json` don't match, the workflow stops before publishing anything.

## I've Found an Issue!

If you find a problem with the package, please raise an issue on [Skye's Github Page](https://github.com/JamieBradders/Skye-VSCode-Theme). Also, if you would like to contribute to the project, please submit a Pull Request, and I will review it as soon as possible.

## License

Skye is released under the [MIT License](LICENSE).

**Made with ❤️ by Bradders**
