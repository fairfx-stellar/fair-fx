import Link from 'next/link';
import { RATE_PAGES, READ_PAGES, REPOSITORY, WALLET_PAGES } from '../view/pages.constants.ts';
import { Brand } from './brand.tsx';
import { ROOM } from './landing.constants.ts';

const LINK = 'flex items-center rounded-chip text-ink-2 no-underline hover:text-ink focus-visible:outline-2 focus-visible:outline-ink max-md:h-[44px]';
/** The activity is of a wallet, so it has no place before one is connected. */
const PAGES = [...RATE_PAGES, ...WALLET_PAGES.filter(({ href }) => href !== '/activity'), ...READ_PAGES];

/** The end of the landing page: every page, and what the numbers are and are not. */
export function LandingFoot() {
  return (
    <footer className="mt-[112px] bg-surface-1 max-md:mt-[72px]">
      <div className={`${ROOM} grid gap-x-6 gap-y-2 py-[28px] md:grid-cols-[auto_1fr] md:items-center`}>
        <p className="m-0"><Brand /></p>
        <nav aria-label="Every page" className="flex flex-wrap gap-x-[32px] gap-y-2 max-md:grid max-md:grid-cols-2 max-md:gap-y-0 md:justify-end">
          {PAGES.map(({ title, href }) => <Link key={href} href={href} className={LINK}>{title}</Link>)}
          <a href={REPOSITORY} className={LINK}>Source code</a>
        </nav>
        <p className="m-0 text-caption text-pretty text-ink-2 md:col-span-2">
          Quotes, not executed trades. FairFX does not guarantee a rate. 1 USDC counts as 1 USD and 1 EURC as 1 EUR. Swaps and limits run on Testnet for now. Apache 2.0.
        </p>
      </div>
    </footer>
  );
}
