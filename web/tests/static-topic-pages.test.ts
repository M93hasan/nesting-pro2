import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renderTopicPage, TOPIC_PAGES } from '../scripts/static-topic-pages.mjs';

const normalize = (value: string) => value.replace(/\r\n/g, '\n');

describe('static topic landing pages are generated from one shared template', () => {
  it.each(TOPIC_PAGES.map(page => [page.slug, page] as const))('%s/index.html matches the shared template', (slug, page) => {
    const html = normalize(readFileSync(new URL(`../${slug}/index.html`, import.meta.url), 'utf8'));
    expect(html).toBe(normalize(renderTopicPage(page)));
  });

  it('covers every public topic landing page', () => {
    expect(TOPIC_PAGES.map(page => page.slug)).toEqual(['dxf-nesting', 'lazer-kesim-nesting', 'cnc-nesting']);
  });
});
