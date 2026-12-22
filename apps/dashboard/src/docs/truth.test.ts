import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { GuardRefusal, NoRouteCause, QuoteErrorCause } from '@fair-fx/core';
import { type DocBlock, DOC_PAGES, docPage, pageTexts, type TermList } from '@fair-fx/dashboard/docs';

/*
 * The documentation against the code it is about. The dashboard may not import the CLI or the API, so
 * their definitions are read as text.
 */

describe('the documentation says what the code does', () => {
  const ROOT = join(import.meta.dirname, '../../../..');
  const FLAG = /(?<![\w-])--([a-z][a-z-]*)/g;
  /** Flags of other programs in the samples. */
  const NOT_OURS: readonly string[] = ['filter', 'silent'];

  const sourceOf = (path: string) => readFileSync(join(ROOT, path), 'utf8');

  function termsOf(block: DocBlock): TermList[] {
    if (block.kind === 'tabs') {
      return block.tabs.flatMap((tab) => tab.blocks.flatMap(termsOf));
    }

    return block.kind === 'terms' ? [block] : [];
  }

  /** The names a page explains under the title `title`. */
  function named(slug: string, title: string): string[] {
    return (docPage(slug)?.blocks.flatMap(termsOf) ?? []).filter((list) => list.title === title).flatMap(({ terms }) => terms.map(({ name }) => name));
  }

  /** The keys of the object that opens after `start` in `source`. */
  function keysAfter(source: string, start: string): string[] {
    const from = source.slice(source.indexOf(start) + start.length);

    return [...from.slice(0, from.search(/\n?\s*\}\)/)).matchAll(/(?:^|[,{\n])\s*([a-z_]+): /g)].map(([, key]) => key);
  }

  it('names only flags the CLI knows, and every one of them', () => {
    const source = `${sourceOf('packages/cli/src/quote/quote.constants.ts')}${sourceOf('packages/cli/src/guard/guard.constants.ts')}`;
    const known = new Set([...source.matchAll(/^ {2}'?([a-z-]+)'?: \{ type: 'string' \}/gm)].map(([, flag]) => flag));
    const told = new Set(DOC_PAGES.flatMap((page) => pageTexts(page).flatMap((text) => [...text.matchAll(FLAG)].map(([, flag]) => flag))).filter((flag) => !NOT_OURS.includes(flag)));
    expect([...told].toSorted()).toEqual([...known].toSorted());
  });

  it.each([
    ['rates', 'apps/api/src/rates/rates.schema.ts'],
    ['safe-size', 'apps/api/src/safe-size/safe-size.schema.ts'],
    ['history', 'apps/api/src/history/history.schema.ts'],
    ['csv-export', 'apps/api/src/export/export.schema.ts'],
  ])('names the parameters of %s', (slug, schema) => {
    const parameters = keysAfter(sourceOf(schema), 'z.strictObject({');
    expect(parameters.length).toBeGreaterThan(2);
    expect(named(slug, 'Parameters, all required')).toEqual(parameters);
  });

  it('explains every refusal of the guard and every cause of a venue', () => {
    expect(named('errors', 'Why the guard refuses').toSorted()).toEqual(Object.values(GuardRefusal).toSorted());
    expect(named('errors', 'Why a venue has no route').toSorted()).toEqual(Object.values(NoRouteCause).toSorted());
    expect(named('errors', 'Why a venue failed').toSorted()).toEqual(Object.values(QuoteErrorCause).toSorted());
  });

  it('shows the first line of the CSV as the export writes it', () => {
    const csv = docPage('csv-export')?.aside?.find(({ language }) => language === 'csv')?.code.split('\n') ?? [];
    expect(csv[1].split(',')).toHaveLength(csv[0].split(',').length);
  });
});
