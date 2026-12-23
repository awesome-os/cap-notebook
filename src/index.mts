/**
 * @file src/index.mts
 * @description Public API for `io.github.awesome-os.cap-notebook`:
 * Markdown notebook parser, starter notebook listing, and self-contained static
 * interactive HTML5 portal exporter (GitHub Pages ready, zero external dependencies).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseMarkdownNotebook,
  renderMarkdownToHtml,
  type CodeCell,
  type CodeExecMode,
  type MarkdownCell,
  type NotebookCell,
  type NotebookCellKind,
  type ParsedNotebook,
} from './parser.mts';

export {
  parseMarkdownNotebook,
  renderMarkdownToHtml,
  type CodeCell,
  type CodeExecMode,
  type MarkdownCell,
  type NotebookCell,
  type NotebookCellKind,
  type ParsedNotebook,
};

export interface NotebookPortalOptions {
  title?: string;
  subtitle?: string;
  repoUrl?: string;
}

const DEFAULT_NOTEBOOKS_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'notebooks');

function escapeHtmlAttr(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function serializeForInlineScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function walkMarkdownFiles(dir: string, relPrefix = ''): Array<{ full: string; rel: string; slug: string }> {
  const out: Array<{ full: string; rel: string; slug: string }> = [];
  const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const full = join(dir, entry.name);
    const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      out.push(...walkMarkdownFiles(full, rel));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      const slug = rel.replace(/\.md$/, '');
      out.push({ full, rel, slug });
    }
  }
  return out;
}

/**
 * Lists and parses all `*.md` notebooks recursively from `notebooksDir`
 * (supports folders like `bootstrap/`, `boot/`, `editions/`, `deploy/`),
 * sorted deterministically by relative path.
 */
export function listNotebooks(notebooksDir: string = DEFAULT_NOTEBOOKS_DIR): ParsedNotebook[] {
  const files = walkMarkdownFiles(notebooksDir);
  return files.map(({ full, rel, slug }) => {
    const content = readFileSync(full, 'utf8');
    return parseMarkdownNotebook(slug, `notebooks/${rel}`, content);
  });
}

/**
 * Renders a 100% static, self-contained HTML5 interactive notebook portal.
 * Users can switch notebooks in the sidebar, edit `live-js` / `live-html` cells,
 * and press **▶ Run** live right in the browser (e.g. on GitHub Pages).
 */
export function renderNotebookPortalHtml(
  notebooks: readonly ParsedNotebook[],
  options: NotebookPortalOptions = {},
): string {
  const title = escapeHtmlAttr(options.title ?? 'Awesome-OS Interactive Notebook Portal');
  const subtitle = escapeHtmlAttr(
    options.subtitle ?? 'Zero-Dependency Static Markdown Notebook Runner (cap-notebook)',
  );
  const repoUrl = escapeHtmlAttr(options.repoUrl ?? 'https://github.com/awesome-os/cap-notebook');
  const payloadJson = serializeForInlineScript(notebooks);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${title}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { height: 100%; background: #070d19; color: #e2e8f0; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; }
  body { display: grid; grid-template-columns: 280px 1fr; grid-template-rows: auto 1fr; overflow: hidden; }
  awesome-os-nav { grid-column: 1 / -1; }
  aside {
    background: rgba(11, 19, 36, 0.92);
    backdrop-filter: blur(16px);
    border-right: 1px solid #1e293b;
    padding: 18px 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    overflow-y: auto;
  }
  .brand { font-size: 16px; font-weight: 800; color: #38bdf8; letter-spacing: -0.01em; }
  .sub { font-size: 11px; color: #94a3b8; margin-top: 3px; line-height: 1.4; }
  .nav-btn {
    text-align: left;
    background: #0f172a;
    color: #cbd5e1;
    border: 1px solid #1e293b;
    border-radius: 9px;
    padding: 10px 12px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 600;
    transition: border-color 140ms ease, background 140ms ease;
  }
  .nav-btn:hover, .nav-btn.active { border-color: #38bdf8; background: #13223b; color: #fff; }
  .nav-file { display: block; font-size: 10.5px; color: #64748b; font-family: ui-monospace, Consolas, monospace; margin-top: 4px; }
  .aside-footer { margin-top: auto; padding-top: 12px; border-top: 1px solid #1e293b; font-size: 11px; color: #64748b; }
  .aside-footer a { color: #38bdf8; text-decoration: none; font-weight: 600; }

  main { overflow-y: auto; padding: 28px 40px 64px; max-width: 1080px; width: 100%; }
  .md-cell { margin-bottom: 18px; line-height: 1.65; }
  .md-cell h1 { font-size: 27px; font-weight: 800; color: #f8fafc; margin-bottom: 10px; }
  .md-cell h2 { font-size: 18px; font-weight: 700; color: #38bdf8; margin: 24px 0 8px; border-bottom: 1px solid #1e293b; padding-bottom: 6px; }
  .md-cell h3 { font-size: 15px; font-weight: 700; color: #e2e8f0; margin: 14px 0 6px; }
  .md-cell p { color: #cbd5e1; font-size: 14px; margin-bottom: 8px; }
  .md-cell ul { margin: 6px 0 10px 20px; color: #cbd5e1; font-size: 14px; }
  .md-cell code { background: #1e293b; color: #7dd3fc; padding: 1px 5px; border-radius: 4px; font-family: ui-monospace, Consolas, monospace; font-size: 12.5px; }

  .code-cell {
    background: #0d1628;
    border: 1px solid #1e293b;
    border-radius: 12px;
    margin-bottom: 22px;
    overflow: hidden;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.28);
  }
  .cell-hdr {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;
    background: #111c33;
    border-bottom: 1px solid #1e293b;
    font-size: 12px;
  }
  .badge {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    padding: 2px 8px;
    border-radius: 99px;
    background: #1e293b;
    color: #38bdf8;
  }
  .badge.server { color: #34d399; }
  .badge.static { color: #94a3b8; }
  .cell-actions { display: flex; align-items: center; gap: 6px; }
  .cell-actions button {
    background: #0284c7;
    color: #fff;
    border: 0;
    border-radius: 6px;
    padding: 4px 10px;
    font-size: 11.5px;
    font-weight: 700;
    cursor: pointer;
  }
  .cell-actions button.sec { background: #1e293b; color: #cbd5e1; }
  .cell-actions button:hover { filter: brightness(1.15); }

  .preview-box {
    padding: 16px;
    background: #060b16;
    border-bottom: 1px solid #1e293b;
    min-height: 64px;
    position: relative;
  }
  .output-pre {
    padding: 10px 14px;
    background: #040914;
    border-bottom: 1px solid #1e293b;
    font-family: ui-monospace, Consolas, monospace;
    font-size: 12px;
    color: #34d399;
    white-space: pre-wrap;
    max-height: 240px;
    overflow: auto;
  }
  .output-pre.err { color: #fb7185; }
  .output-pre.muted { color: #94a3b8; }
  .run-meta { font-size: 11px; color: #64748b; font-family: ui-monospace, Consolas, monospace; }
  textarea.code-ed {
    width: 100%;
    background: #0a1222;
    color: #e2e8f0;
    border: 0;
    padding: 12px 14px;
    font-family: ui-monospace, Consolas, monospace;
    font-size: 12.5px;
    line-height: 1.5;
    resize: vertical;
    outline: none;
    display: block;
  }
  pre.static-code {
    padding: 12px 14px;
    background: #0a1222;
    color: #cbd5e1;
    font-family: ui-monospace, Consolas, monospace;
    font-size: 12.5px;
    line-height: 1.5;
    overflow-x: auto;
  }
  @media (max-width: 820px) {
    body { grid-template-columns: 1fr; grid-template-rows: auto auto 1fr; overflow: auto; }
    aside { border-right: 0; border-bottom: 1px solid #1e293b; }
    main { padding: 20px; }
  }
</style>
</head>
<body>
<awesome-os-nav active="learn" src="https://awesome-os.github.io/nav.json"></awesome-os-nav>
<aside>
  <div>
    <div class="brand">${title}</div>
    <div class="sub">${subtitle}</div>
  </div>
  <div id="nav-list" style="display:flex;flex-direction:column;gap:8px"></div>
  <div class="aside-footer">
    <div>Powered by <a href="${repoUrl}" target="_blank" rel="noopener">awesome-os/cap-notebook</a></div>
  </div>
</aside>
<main id="notebook-main"></main>
<script>
const NOTEBOOKS = ${payloadJson};

// Built-in lightweight OsmiumCamera runtime so interactive camera notebooks run 100% statically.
const OsmiumCamera = (() => {
  class ViewportCamera {
    constructor(opts = {}) {
      this.tx = opts.tx ?? 0;
      this.ty = opts.ty ?? 0;
      this.scale = opts.scale ?? 1;
      this.minScale = opts.minScale ?? 0.2;
      this.maxScale = opts.maxScale ?? 8;
    }
    screenToWorld(sx, sy) {
      return { x: (sx - this.tx) / this.scale, y: (sy - this.ty) / this.scale };
    }
    worldToScreen(wx, wy) {
      return { x: wx * this.scale + this.tx, y: wy * this.scale + this.ty };
    }
    panBy(dx, dy) {
      this.tx += dx;
      this.ty += dy;
    }
    zoomAt(sx, sy, factor) {
      const next = Math.min(this.maxScale, Math.max(this.minScale, this.scale * factor));
      const ratio = next / this.scale;
      this.tx = sx - (sx - this.tx) * ratio;
      this.ty = sy - (sy - this.ty) * ratio;
      this.scale = next;
    }
    fitRect(rect, viewW, viewH, pad = 16) {
      const availW = Math.max(1, viewW - pad * 2);
      const availH = Math.max(1, viewH - pad * 2);
      const s = Math.min(this.maxScale, Math.max(this.minScale, Math.min(availW / rect.width, availH / rect.height)));
      this.scale = s;
      this.tx = (viewW - rect.width * s) / 2 - rect.x * s;
      this.ty = (viewH - rect.height * s) / 2 - rect.y * s;
    }
    toSvgTransform() {
      return 'translate(' + this.tx.toFixed(2) + ' ' + this.ty.toFixed(2) + ') scale(' + this.scale.toFixed(4) + ')';
    }
    toCssTransform() {
      return 'translate(' + this.tx.toFixed(2) + 'px, ' + this.ty.toFixed(2) + 'px) scale(' + this.scale.toFixed(4) + ')';
    }
    toMatrix2D() {
      return [this.scale, 0, 0, this.scale, this.tx, this.ty];
    }
  }

  function attachViewportCamera(el, opts = {}) {
    const camera = new ViewportCamera(opts);
    const emit = () => { if (typeof opts.onChange === 'function') opts.onChange(camera); };
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      camera.zoomAt(e.clientX - r.left, e.clientY - r.top, factor);
      emit();
    }, { passive: false });

    el.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      el.style.cursor = 'grabbing';
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      camera.panBy(e.clientX - lastX, e.clientY - lastY);
      lastX = e.clientX;
      lastY = e.clientY;
      emit();
    });
    window.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      el.style.cursor = 'grab';
    });

    return {
      camera,
      zoomBy(factor) {
        const r = el.getBoundingClientRect();
        camera.zoomAt(r.width / 2, r.height / 2, factor);
        emit();
      },
      fit(bounds, pad = 16) {
        const r = el.getBoundingClientRect();
        camera.fitRect(bounds, r.width || 600, r.height || 300, pad);
        emit();
      },
      focus(rect, pad = 20) {
        const r = el.getBoundingClientRect();
        camera.fitRect(rect, r.width || 600, r.height || 300, pad);
        emit();
      },
    };
  }

  return { ViewportCamera, attachViewportCamera };
})();

const navList = document.getElementById('nav-list');
const mainEl = document.getElementById('notebook-main');

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderNav() {
  navList.innerHTML = '';
  const groups = new Map();
  NOTEBOOKS.forEach((nb, idx) => {
    const parts = nb.slug.split('/');
    const group = parts.length > 1 ? parts[0] : 'core';
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push({ nb, idx });
  });
  for (const [group, items] of groups.entries()) {
    const hdr = document.createElement('div');
    hdr.style.cssText = 'font-size:10px;font-weight:800;letter-spacing:0.09em;text-transform:uppercase;color:#38bdf8;margin:10px 4px 2px;';
    hdr.textContent = group === 'core' ? 'CORE LABS' : group.toUpperCase();
    navList.appendChild(hdr);
    for (const { nb, idx } of items) {
      const btn = document.createElement('button');
      btn.className = 'nav-btn' + (idx === 0 ? ' active' : '');
      btn.innerHTML = esc(nb.title) + '<span class="nav-file">' + esc(nb.file) + '</span>';
      btn.onclick = () => {
        navList.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        openNotebook(nb);
      };
      navList.appendChild(btn);
    }
  }
  if (NOTEBOOKS.length > 0) {
    openNotebook(NOTEBOOKS[0]);
  } else {
    mainEl.innerHTML = '<div class="md-cell"><h1>No notebooks found</h1><p>Add Markdown files to <code>notebooks/</code> and rebuild.</p></div>';
  }
}

function openNotebook(nb) {
  mainEl.innerHTML = '';
  for (const cell of nb.cells) {
    if (cell.kind === 'markdown') {
      const div = document.createElement('div');
      div.className = 'md-cell';
      div.innerHTML = cell.html;
      mainEl.appendChild(div);
      continue;
    }

    const wrap = document.createElement('div');
    wrap.className = 'code-cell';
    const isLive = cell.mode === 'live-js' || cell.mode === 'live-html';
    const isServer = cell.mode === 'server';

    const hdr = document.createElement('div');
    hdr.className = 'cell-hdr';
    hdr.innerHTML =
      '<div style="display:flex;gap:8px;align-items:center">' +
      '<span class="badge ' + esc(cell.mode) + '">' +
      (isLive ? 'LIVE PREVIEW' : isServer ? 'NODE SECTION' : esc(cell.lang)) +
      '</span><span style="color:#cbd5e1;font-weight:600">' + esc(cell.title || cell.id) + '</span></div>' +
      '<div class="cell-actions">' +
      (isLive ? '<span class="run-meta"></span><button class="run-btn">\u25b6 Run</button><button class="sec reset-btn">Reset</button>' : '') +
      '</div>';
    wrap.appendChild(hdr);

    if (isLive) {
      const previewBox = document.createElement('div');
      previewBox.className = 'preview-box';
      wrap.appendChild(previewBox);

      const outPre = document.createElement('pre');
      outPre.className = 'output-pre';
      outPre.style.display = 'none';
      wrap.appendChild(outPre);

      const editor = document.createElement('textarea');
      editor.className = 'code-ed';
      editor.value = cell.code;
      editor.rows = Math.min(20, Math.max(4, cell.code.split('\\n').length + 1));
      editor.spellcheck = false;
      wrap.appendChild(editor);

      const metaEl = hdr.querySelector('.run-meta');
      const runCell = async () => {
        const t0 = performance.now();
        previewBox.innerHTML = '';
        outPre.style.display = 'none';
        outPre.className = 'output-pre';
        const logs = [];
        const log = (...args) => {
          logs.push(args.map((a) => typeof a === 'string' ? a : JSON.stringify(a, null, 2)).join(' '));
        };
        try {
          if (cell.mode === 'live-html') {
            previewBox.innerHTML = editor.value;
          } else {
            const AsyncFn = Object.getPrototypeOf(async function () {}).constructor;
            const fn = new AsyncFn('root', 'log', 'OsmiumCamera', editor.value);
            await fn(previewBox, log, OsmiumCamera);
          }
          if (logs.length > 0) {
            outPre.textContent = logs.join('\\n');
            outPre.style.display = 'block';
          }
          metaEl.textContent = (performance.now() - t0).toFixed(1) + ' ms';
        } catch (err) {
          outPre.className = 'output-pre err';
          outPre.textContent = String(err && err.stack ? err.stack : err);
          outPre.style.display = 'block';
          metaEl.textContent = 'error';
        }
      };

      hdr.querySelector('.run-btn').onclick = runCell;
      hdr.querySelector('.reset-btn').onclick = () => {
        editor.value = cell.code;
        runCell();
      };
      mainEl.appendChild(wrap);
      runCell();
    } else {
      const pre = document.createElement('pre');
      pre.className = 'static-code';
      pre.textContent = cell.code;
      wrap.appendChild(pre);
      if (isServer) {
        const note = document.createElement('pre');
        note.className = 'output-pre muted';
        note.textContent = 'Node.js section reference cell (run locally with Node.js via createNotebookCapability()).';
        wrap.appendChild(note);
      }
      mainEl.appendChild(wrap);
    }
  }
}

renderNav();
</script>
<script src="https://awesome-os.github.io/nav.js" defer></script>
</body>
</html>
`;
}
