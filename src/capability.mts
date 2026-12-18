/**
 * @file src/capability.mts
 * @description Native Capability entrypoint (`io.github.awesome-os.cap-notebook`).
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  listNotebooks,
  parseMarkdownNotebook,
  renderNotebookPortalHtml,
  type NotebookPortalOptions,
  type ParsedNotebook,
} from './index.mts';

export {
  listNotebooks,
  parseMarkdownNotebook,
  renderNotebookPortalHtml,
  type NotebookPortalOptions,
  type ParsedNotebook,
};

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export const capabilityManifest = JSON.parse(
  readFileSync(join(root, 'manifest.json'), 'utf8'),
) as Record<string, unknown>;

export function createNotebookCapability() {
  return {
    'notebook.parse': (slug: string, file: string, content: string) =>
      parseMarkdownNotebook(slug, file, content),
    'notebook.list': (notebooksDir?: string) =>
      listNotebooks(notebooksDir),
    'notebook.renderHtml': (
      notebooks?: readonly ParsedNotebook[],
      options?: NotebookPortalOptions,
    ) => renderNotebookPortalHtml(notebooks ?? listNotebooks(), options),
  };
}
