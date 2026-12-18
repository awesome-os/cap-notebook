/**
 * @file src/parser.mts
 * @description Parses Markdown files with executable fenced code blocks into
 * interactive notebook cells:
 *   - ` ```js live ` / ` ```html live ` -> Browser-executable visual preview cell
 *   - ` ```ts server ` / ` ```js server ` -> Node-executable section cell
 *   - All other fences -> Static code cell
 */

export type NotebookCellKind = 'markdown' | 'code';
export type CodeExecMode = 'live-js' | 'live-html' | 'server' | 'static';

export interface MarkdownCell {
  id: string;
  kind: 'markdown';
  markdown: string;
  html: string;
}

export interface CodeCell {
  id: string;
  kind: 'code';
  lang: string;
  mode: CodeExecMode;
  title?: string;
  code: string;
}

export type NotebookCell = MarkdownCell | CodeCell;

export interface ParsedNotebook {
  slug: string;
  file: string;
  title: string;
  cells: NotebookCell[];
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function inlineMd(text: string): string {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

export function renderMarkdownToHtml(md: string): string {
  const lines = md.split(/\r?\n/);
  const out: string[] = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      out.push('</ul>');
      inList = false;
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (line.length === 0) {
      closeList();
      continue;
    }
    const h = line.match(/^(#{1,4})\s+(.+)$/);
    if (h) {
      closeList();
      const level = h[1]!.length;
      out.push(`<h${level}>${inlineMd(h[2]!)}</h${level}>`);
      continue;
    }
    const li = line.match(/^[-*]\s+(.+)$/);
    if (li) {
      if (!inList) {
        out.push('<ul>');
        inList = true;
      }
      out.push(`<li>${inlineMd(li[1]!)}</li>`);
      continue;
    }
    closeList();
    out.push(`<p>${inlineMd(line)}</p>`);
  }
  closeList();
  return out.join('\n');
}

export function parseMarkdownNotebook(slug: string, file: string, content: string): ParsedNotebook {
  const lines = content.split(/\r?\n/);
  const cells: NotebookCell[] = [];
  let mdBuf: string[] = [];
  let title = slug;
  let cellSeq = 1;

  const flushMd = () => {
    const joined = mdBuf.join('\n').trim();
    mdBuf = [];
    if (joined.length === 0) return;
    const h1 = joined.match(/^#\s+(.+)$/m);
    if (h1 && title === slug) {
      title = h1[1]!.trim();
    }
    cells.push({
      id: `cell-${cellSeq++}`,
      kind: 'markdown',
      markdown: joined,
      html: renderMarkdownToHtml(joined),
    });
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    const fence = line.match(/^```(\w+)?(.*)$/);
    if (!fence) {
      mdBuf.push(line);
      i++;
      continue;
    }

    flushMd();
    const lang = (fence[1] ?? 'text').toLowerCase();
    const meta = (fence[2] ?? '').trim();
    const codeLines: string[] = [];
    i++;
    while (i < lines.length && !lines[i]!.startsWith('```')) {
      codeLines.push(lines[i]!);
      i++;
    }
    i++; // consume closing ```

    let mode: CodeExecMode = 'static';
    if (/\blive\b/.test(meta)) {
      mode = lang === 'html' ? 'live-html' : 'live-js';
    } else if (/\bserver\b/.test(meta)) {
      mode = 'server';
    }

    const titleMatch = meta.match(/title="([^"]+)"/);
    cells.push({
      id: `cell-${cellSeq++}`,
      kind: 'code',
      lang,
      mode,
      title: titleMatch?.[1],
      code: codeLines.join('\n'),
    });
  }

  flushMd();
  return { slug, file, title, cells };
}
