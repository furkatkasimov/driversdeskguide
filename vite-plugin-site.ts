import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { marked } from 'marked';
import type { Plugin } from 'vite';

const root = import.meta.dirname;
const partialsDir = resolve(root, 'src/partials');
const legalDir = resolve(root, 'legal');

const LEGAL_TAG = /<!--\s*@legal\s+([a-z0-9-]+)\s*-->/g;
const PARTIAL_TAG = /<!--\s*@([a-z0-9-]+)\s*-->/g;

function renderLegal(name: string): string {
  const markdown = readFileSync(resolve(legalDir, `${name}.md`), 'utf8');
  const html = marked.parse(markdown, { async: false });
  if (typeof html !== 'string') {
    throw new Error(`Could not render legal/${name}.md`);
  }
  return html;
}

function readPartial(name: string): string {
  return readFileSync(resolve(partialsDir, `${name}.html`), 'utf8');
}

/**
 * Replaces <!-- @legal name --> with legal/name.md rendered as HTML, and
 * <!-- @name --> with src/partials/name.html. Runs before Vite's own HTML
 * processing, so partials can use %VITE_*% values and asset paths.
 */
export function site(): Plugin {
  return {
    name: 'site-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html
          .replace(LEGAL_TAG, (_match, name: string) => renderLegal(name))
          .replace(PARTIAL_TAG, (_match, name: string) => readPartial(name));
      },
    },
    configureServer(server) {
      server.watcher.add([partialsDir, legalDir]);
      server.watcher.on('change', (file) => {
        if (file.startsWith(partialsDir) || file.startsWith(legalDir)) {
          server.ws.send({ type: 'full-reload' });
        }
      });
    },
  };
}
