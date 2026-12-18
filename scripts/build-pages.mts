#!/usr/bin/env node
/**
 * @file scripts/build-pages.mts
 * @description Exports a 100% static GitHub Pages bundle for
 * `https://awesome-os.github.io/cap-notebook/` (`dist/pages/index.html` and `.nojekyll`).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listNotebooks, renderNotebookPortalHtml } from '../src/index.mts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'dist', 'pages');
mkdirSync(outDir, { recursive: true });

const notebooks = listNotebooks(join(root, 'notebooks'));
const html = renderNotebookPortalHtml(notebooks, {
  title: 'Awesome-OS Interactive Notebook Portal',
  subtitle: 'Switch notebooks, edit live-js / live-html cells, and press ▶ Run in the browser.',
  repoUrl: 'https://github.com/awesome-os/cap-notebook',
});

writeFileSync(join(outDir, '.nojekyll'), '', 'utf8');
writeFileSync(join(outDir, 'index.html'), html, 'utf8');

console.log(
  JSON.stringify({
    ok: true,
    outDir,
    notebooks: notebooks.length,
    bytes: Buffer.byteLength(html, 'utf8'),
  }),
);
