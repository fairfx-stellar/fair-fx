import { EXPORT_DAYS } from '../api/index.ts';
import { FIRST_PAIR, pairSlug } from '../display/index.ts';
import type { MenuLink, NavPage } from './view.types.ts';

/** Where the code is. */
export const REPOSITORY = 'https://github.com/fairfx-stellar/fair-fx';

/** Leads to the CSV of the last 31 days, whichever day it is. */
export const CSV_PATH = '/csv';

/** The pair the menu leads to. It is not asked of the API: every page would wait for that answer, with nothing on screen. */
export const HOME_PAIR = `/pair/${pairSlug(FIRST_PAIR.pair)}`;

/** What the venues pay. A phone shows them as tabs. */
export const RATE_PAGES: readonly NavPage[] = [
  { title: 'Overview', href: '/overview', icon: 'dashboard' },
  { title: 'Compare', href: HOME_PAIR, icon: 'table_chart' },
  { title: 'History', href: `${HOME_PAIR}/history`, icon: 'show_chart' },
];

/** What a person does with a wallet, on Testnet. */
export const WALLET_PAGES: readonly NavPage[] = [
  { title: 'Swap', href: '/swap', icon: 'swap_horiz', deep: true },
  { title: 'Limits', href: '/limits', icon: 'verified_user', deep: true },
  { title: 'Activity', href: '/activity', icon: 'receipt_long' },
];

/** What there is to read. */
export const READ_PAGES: readonly NavPage[] = [
  { title: 'Docs', href: '/docs', icon: 'menu_book', deep: true },
  { title: 'About', href: '/about', icon: 'info' },
];

/** Where the first place in the bar of a phone leads: the rates, which are one place there. */
export const RATES_PLACE: NavPage = { title: 'Rates', href: '/overview', icon: 'show_chart' };

/** What is behind the menu button of a phone. */
export const MENU_LINKS: readonly MenuLink[] = [
  { title: 'Documentation', text: 'The CLI, the SDK and the API', href: '/docs', icon: 'menu_book', page: true },
  { title: 'About FairFX', text: 'What the numbers mean', href: '/about', icon: 'info', page: true },
  { title: 'Source code', text: 'Open, under Apache 2.0', href: REPOSITORY, icon: 'code' },
  { title: 'Every quote as CSV', text: `The last ${EXPORT_DAYS} days`, href: CSV_PATH, icon: 'download' },
];
