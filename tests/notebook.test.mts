import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  listNotebooks,
  parseMarkdownNotebook,
  renderNotebookPortalHtml,
} from '../src/index.mts';
import {
  capabilityManifest,
  createNotebookCapability,
} from '../src/capability.mts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('parseMarkdownNotebook parses markdown, live-js, live-html, server, and static cells', () => {
  const sample = [
    '# Sample Interactive Notebook',
    '',
    'Intro with `inline` and **bold** text.',
    '- Item one',
    '- Item two',
    '',
    '```js live title="Live JS Cell"',
    'log("hello", 42);',
    '```',
    '',
    '```html live title="Live HTML Cell"',
    '<div>Hi</div>',
    '```',
    '',
    '```ts server title="Server Cell"',
    'return { ok: true };',
    '```',
    '',
    '```json',
    '{ "static": true }',
    '```',
  ].join('\n');

  const nb = parseMarkdownNotebook('sample', 'notebooks/sample.md', sample);
  assert.equal(nb.slug, 'sample');
  assert.equal(nb.file, 'notebooks/sample.md');
  assert.equal(nb.title, 'Sample Interactive Notebook');
  assert.equal(nb.cells.length, 5);

  const mdCell = nb.cells[0];
  assert.equal(mdCell?.kind, 'markdown');
  if (mdCell?.kind === 'markdown') {
    assert.ok(mdCell.html.includes('<h1>Sample Interactive Notebook</h1>'));
    assert.ok(mdCell.html.includes('<code>inline</code>'));
    assert.ok(mdCell.html.includes('<strong>bold</strong>'));
    assert.ok(mdCell.html.includes('<ul>'));
  }

  const liveJs = nb.cells[1];
  assert.equal(liveJs?.kind, 'code');
  if (liveJs?.kind === 'code') {
    assert.equal(liveJs.mode, 'live-js');
    assert.equal(liveJs.title, 'Live JS Cell');
    assert.equal(liveJs.code, 'log("hello", 42);');
  }

  const liveHtml = nb.cells[2];
  assert.equal(liveHtml?.kind, 'code');
  if (liveHtml?.kind === 'code') {
    assert.equal(liveHtml.mode, 'live-html');
    assert.equal(liveHtml.title, 'Live HTML Cell');
  }

  const serverCell = nb.cells[3];
  assert.equal(serverCell?.kind, 'code');
  if (serverCell?.kind === 'code') {
    assert.equal(serverCell.mode, 'server');
    assert.equal(serverCell.title, 'Server Cell');
  }

  const staticCell = nb.cells[4];
  assert.equal(staticCell?.kind, 'code');
  if (staticCell?.kind === 'code') {
    assert.equal(staticCell.mode, 'static');
    assert.equal(staticCell.lang, 'json');
  }
});

test('listNotebooks loads starter notebooks from notebooks/', () => {
  const notebooks = listNotebooks();
  assert.ok(notebooks.length >= 2);
  assert.deepEqual(
    notebooks.map((n) => n.slug),
    [
      '01-camera-pan-zoom',
      '02-native-capabilities',
      '03-cap-labels-categorical-integrity',
      '04-forensic-lab-stack',
      '05-game-dna-live-lab',
      '06-cap-t2-rivr-compiler',
      'boot/01-bootloader-and-kernel',
      'bootstrap/01-cas-ingestion-and-triplets',
      'bootstrap/02-clang-cross-buildchain',
      'deploy/01-installer-and-oci-release',
      'editions/01-edition-composer',
      'everyday/01-welcome-to-awesome-os',
      'everyday/02-check-your-files',
      'everyday/03-compare-two-lists',
      'everyday/04-mini-games-and-relax',
    ],
  );
  assert.ok(notebooks[0]!.cells.some((c) => c.kind === 'code' && c.mode === 'live-js'));
  assert.ok(notebooks[0]!.cells.some((c) => c.kind === 'code' && c.mode === 'live-html'));
  assert.ok(notebooks[1]!.cells.some((c) => c.kind === 'code' && c.mode === 'live-js'));
  assert.ok(notebooks[1]!.cells.some((c) => c.kind === 'code' && c.mode === 'live-html'));
});

test('renderNotebookPortalHtml exports self-contained interactive static HTML5 portal', () => {
  const notebooks = listNotebooks();
  const html = renderNotebookPortalHtml(notebooks, {
    title: 'Awesome-OS <Portal>',
  });

  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('Awesome-OS &lt;Portal&gt;'));
  assert.ok(!html.includes('<Portal>'));
  assert.ok(html.includes('const NOTEBOOKS = '));
  assert.ok(html.includes('01-camera-pan-zoom'));
  assert.ok(html.includes('02-native-capabilities'));
  assert.ok(html.includes('OsmiumCamera'));
  assert.ok(html.includes('run-btn'));
  assert.ok(!/\bpackages?\b/i.test(html));

  const pagesHtmlPath = join(root, 'dist', 'pages', 'index.html');
  const nojekyllPath = join(root, 'dist', 'pages', '.nojekyll');
  if (existsSync(pagesHtmlPath)) {
    const builtHtml = readFileSync(pagesHtmlPath, 'utf8');
    assert.ok(builtHtml.startsWith('<!doctype html>'));
    assert.ok(existsSync(nojekyllPath));
  }
});

test('Native Capability facade, manifest.json, and prebuilt/manifest conform to SemVer-Triplet Algebra', () => {
  assert.equal(capabilityManifest.id, 'io.github.awesome-os.cap-notebook');
  assert.equal(capabilityManifest.license, 'Apache-2.0');
  assert.equal(capabilityManifest.isolation, 'section');
  assert.deepEqual(capabilityManifest.kinds, ['service']);
  assert.deepEqual(capabilityManifest.provides, [
    'notebook.parse',
    'notebook.list',
    'notebook.renderHtml',
  ]);
  assert.equal(capabilityManifest.prebuilt, 'prebuilt/manifest');
  assert.match(
    String(capabilityManifest.version),
    /^0\.0\.0-t[a-f0-9]{8}\.[a-f0-9]{8}\.[a-f0-9]{8}\.0$/,
  );

  const cap = createNotebookCapability();
  const parsed = cap['notebook.parse']('inline', 'inline.md', '# Inline\n\n```js live\nlog(1);\n```');
  assert.equal(parsed.title, 'Inline');
  assert.equal(parsed.cells.length, 2);

  const listed = cap['notebook.list']();
  assert.equal(listed.length, 15);

  const html = cap['notebook.renderHtml'](listed);
  assert.ok(html.startsWith('<!doctype html>'));

  const prebuiltText = readFileSync(join(root, 'prebuilt', 'manifest'), 'utf8');
  assert.match(prebuiltText, /^abi=[a-f0-9]{8}$/m);
  assert.match(prebuiltText, /^signature=[a-f0-9]{8}$/m);
  assert.match(prebuiltText, /^impl=[a-f0-9]{8}$/m);
});
