# awesome-os/cap-notebook

Interactive Markdown Notebook Parser, Starter Catalog, and Static HTML5 Live-Execution Portal capability (`io.github.awesome-os.cap-notebook`) for **Awesome-OS**.

- **Zero external dependencies** — native Node.js `.mts` (`erasableSyntaxOnly`)
- **Live browser portal** — switch notebooks, edit `live-js` / `live-html` cells, and press **▶ Run** directly on GitHub Pages
- **SemVer-Triplet Algebra** — deterministic `prebuilt/manifest` built via `awesome-os/buildchain`
- **License** — Apache-2.0

## Capability Provides

- `notebook.parse` — parses Markdown documents with `live-js`, `live-html`, `server`, and `static` fenced code cells
- `notebook.list` — discovers and parses `notebooks/*.md`
- `notebook.renderHtml` — exports a 100% static interactive HTML5 portal

## Commands

```bash
npm run build:prebuilt
node scripts/build-pages.mts
npm test
```

## Live Portal

- https://awesome-os.github.io/cap-notebook/
