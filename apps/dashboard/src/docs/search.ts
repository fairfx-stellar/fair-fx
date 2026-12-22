import type { DocBlock, DocEntry, DocGroup, DocPage } from './docs.types.ts';
import { inlineWords } from './inline-words.ts';

/** Every text of a block, its code too. */
export function textsOf(block: DocBlock): string[] {
  switch (block.kind) {
    case 'text':
      return [block.title ?? '', ...block.paragraphs];
    case 'terms':
      return [block.title ?? '', ...block.terms.flatMap(({ name, text }) => [name, text])];
    case 'code':
      return [block.title, block.code];
    case 'tabs':
      return block.tabs.flatMap((tab) => tab.blocks.flatMap(textsOf));
  }
}

/** Every text of a page, as it is written. */
export function pageTexts(page: DocPage): string[] {
  return [page.title, page.lead, page.endpoint ?? '', ...page.blocks.flatMap(textsOf), ...(page.aside ?? []).flatMap(textsOf)];
}

/** Every word of `page` once, in lower case. Numbers are left out: nobody looks for the ones of an example. */
export function wordsOf(page: DocPage): string {
  const read = pageTexts(page).flatMap(inlineWords).map(({ text }) => text).join(' ').toLowerCase();

  return [...new Set(read.match(/[a-z][a-z_-]+/g))].join(' ');
}

/** The contents as the search and the list know them, in their order. */
export function docEntries(groups: readonly DocGroup[]): DocEntry[] {
  return groups.flatMap((group) => group.pages.map((page) => ({ slug: page.slug, title: page.title, group: group.title, words: wordsOf(page) })));
}

/** The entries that have every word of `query`, those that have it in their title first. All of them for an empty one. */
export function findDocs(entries: readonly DocEntry[], query: string): DocEntry[] {
  const asked = query.toLowerCase().split(/\s+/).filter((word) => word !== '');
  const hasAll = (text: string) => asked.every((word) => text.toLowerCase().includes(word));
  const named = entries.filter((entry) => hasAll(`${entry.group} ${entry.title}`));

  return [...named, ...entries.filter((entry) => !named.includes(entry) && hasAll(`${entry.group} ${entry.title} ${entry.words}`))];
}
