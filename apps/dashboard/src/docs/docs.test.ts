import { besidePage, type DocBlock, DOC_GROUPS, DOC_PAGES, docEntries, docPage, findDocs, headingId, inlineWords, pageTexts } from '@fair-fx/dashboard/docs';

describe('the documentation', () => {
  const DOCS = '/docs/';
  /** The pages of the dashboard the documentation leads to. */
  const APP_PAGES: readonly string[] = ['/overview', '/limits', '/swap', '/csv', '/pair/usdc-eurc/history'];

  function titlesOf(block: DocBlock): string[] {
    return block.kind === 'terms' || block.kind === 'text' ? [block.title ?? ''].filter((title) => title !== '') : [];
  }

  describe('the contents', () => {
    it('names every page once, in four groups', () => {
      expect(DOC_GROUPS.map(({ title, pages }) => [title, ...pages.map((page) => page.title)])).toEqual([
        ['Start', 'What a swap costs you', 'Install the CLI'],
        ['CLI', 'Quote a swap', 'Set a limit', 'Swap through the guard'],
        ['SDK', 'quoteVenues', 'swap', 'Errors'],
        ['API', 'Rates', 'Safe size', 'History', 'CSV export'],
      ]);
      expect(new Set(DOC_PAGES.map(({ slug }) => slug)).size).toBe(DOC_PAGES.length);
    });

    it('gives every page an address of small letters, a lead and something to read', () => {
      for (const page of DOC_PAGES) {
        expect(page.slug).toMatch(/^[a-z]+(-[a-z]+)*$/);
        expect(page.lead).not.toBe('');
        expect(page.blocks.length).toBeGreaterThan(0);
      }
    });

    it('finds a page by its address, and nothing for another', () => {
      expect(docPage('rates')?.title).toBe('Rates');
      expect(docPage('no-such-page')).toBeUndefined();
    });

    it('leads from each page to the ones beside it', () => {
      expect(besidePage('what-a-swap-costs-you')).toEqual({ before: undefined, after: docPage('install-the-cli') });
      expect(besidePage('csv-export')).toEqual({ before: docPage('history'), after: undefined });
      expect(besidePage('no-such-page').after).toBeUndefined();
    });
  });

  describe('the links of the pages', () => {
    const links = DOC_PAGES.flatMap((page) => pageTexts(page).flatMap(inlineWords).flatMap(({ href }) => href ?? []));

    it('lead to a page of the documentation that exists, or to one of the dashboard', () => {
      const inside = links.filter((href) => href.startsWith('/'));
      expect(inside.length).toBeGreaterThan(0);
      for (const href of inside) {
        const [path, anchor] = href.split('#');
        const page = path.startsWith(DOCS) ? docPage(path.slice(DOCS.length)) : undefined;
        expect(page !== undefined || APP_PAGES.includes(path), href).toBe(true);
        if (anchor !== undefined) {
          expect(page?.blocks.flatMap(titlesOf).map(headingId), href).toContain(anchor);
        }
      }
    });

    it('are safe addresses elsewhere', () => {
      for (const href of links.filter((candidate) => !candidate.startsWith('/'))) {
        expect(href).toMatch(/^https:\/\//);
      }
    });

    it('go to headings no other on the page shares', () => {
      for (const page of DOC_PAGES) {
        const ids = page.blocks.flatMap(titlesOf).map(headingId);
        expect(new Set(ids).size, page.slug).toBe(ids.length);
      }
    });
  });

  describe('the search', () => {
    const entries = docEntries(DOC_GROUPS);
    const found = (query: string) => findDocs(entries, query).map(({ slug }) => slug);

    it('shows everything for nothing', () => {
      expect(found('  ')).toEqual(DOC_PAGES.map(({ slug }) => slug));
    });

    it('finds a title, in any case, before a page that only speaks of it', () => {
      expect(found('SAFE siz')[0]).toBe('safe-size');
      expect(found('api history')[0]).toBe('history');
    });

    it('finds a word of the text, a flag and the name of an error', () => {
      expect(found('max-amount')).toContain('set-a-limit');
      expect(found('BelowFloor')).toContain('errors');
      expect(found('shortfall_bps')).toContain('rates');
    });

    it('needs every word, and finds nothing for one that is nowhere', () => {
      expect(found('rates zebra')).toEqual([]);
    });
  });
});
