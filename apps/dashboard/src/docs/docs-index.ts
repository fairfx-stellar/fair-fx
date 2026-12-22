import type { DocGroup, DocPage } from './docs.types.ts';
import { CSV_EXPORT } from './pages/csv-export.ts';
import { ERRORS } from './pages/errors.ts';
import { HISTORY } from './pages/history.ts';
import { INSTALL } from './pages/install-the-cli.ts';
import { QUOTE_A_SWAP } from './pages/quote-a-swap.ts';
import { QUOTE_VENUES } from './pages/quote-venues.ts';
import { RATES } from './pages/rates.ts';
import { SAFE_SIZE } from './pages/safe-size.ts';
import { SET_A_LIMIT } from './pages/set-a-limit.ts';
import { SWAP } from './pages/swap.ts';
import { SWAP_THROUGH_THE_GUARD } from './pages/swap-through-the-guard.ts';
import { WHAT_A_SWAP_COSTS } from './pages/what-a-swap-costs-you.ts';

/** The contents of the documentation, in their order. */
export const DOC_GROUPS: readonly DocGroup[] = [
  { title: 'Start', pages: [WHAT_A_SWAP_COSTS, INSTALL] },
  { title: 'CLI', pages: [QUOTE_A_SWAP, SET_A_LIMIT, SWAP_THROUGH_THE_GUARD] },
  { title: 'SDK', pages: [QUOTE_VENUES, SWAP, ERRORS] },
  { title: 'API', pages: [RATES, SAFE_SIZE, HISTORY, CSV_EXPORT] },
];

export const DOC_PAGES: readonly DocPage[] = DOC_GROUPS.flatMap((group) => group.pages);

/** The page at `/docs/<slug>`, if there is one. */
export function docPage(slug: string): DocPage | undefined {
  return DOC_PAGES.find((page) => page.slug === slug);
}

/** The pages before and after `slug` in the contents. */
export function besidePage(slug: string): { readonly before: DocPage | undefined; readonly after: DocPage | undefined } {
  const at = DOC_PAGES.findIndex((page) => page.slug === slug);

  return { before: DOC_PAGES[at - 1], after: at === -1 ? undefined : DOC_PAGES[at + 1] };
}
