import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderTopicPage, TOPIC_PAGES } from './static-topic-pages.mjs';

const webRoot = fileURLToPath(new URL('../', import.meta.url));

for (const page of TOPIC_PAGES) {
  const target = resolve(webRoot, page.slug, 'index.html');
  // Preserve the checkout's line endings so generation never creates noisy diffs.
  const eol = existsSync(target) && !readFileSync(target, 'utf8').includes('\r\n') ? '\n' : '\r\n';
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, renderTopicPage(page).replace(/\n/g, eol), 'utf8');
  console.log(`Generated ${page.slug}/index.html`);
}
