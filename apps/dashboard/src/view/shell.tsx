'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { PageMain } from './page-main.tsx';
import { RATE_PAGES, READ_PAGES, WALLET_PAGES } from './pages.constants.ts';
import { PhoneBar } from './phone-bar.tsx';
import { PhonePlaces } from './phone-places.tsx';
import { RailItem } from './rail-item.tsx';
import { Sign } from './sign.tsx';
import type { NavPage } from './view.types.ts';

/** What sticks to the end of a phone's screen stands on this: the height of the places, or the edge of the screen without them. */
const PHONE_END =
  '[--phone-places:calc(72px+env(safe-area-inset-bottom))] [--phone-end:var(--phone-places)] has-[[data-alone]]:[--phone-end:env(safe-area-inset-bottom)]';

/** The rail of pages on the left, or on a phone the tabs on top and the places at the bottom, and the page that is open. */
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const items = (pages: readonly NavPage[]) =>
    pages.map((page) => <RailItem key={page.href} page={page} on={page.href === path || (page.deep === true && path.startsWith(`${page.href}/`))} />);

  return (
    <div className={`group/shell flex min-h-dvh max-md:flex-col max-md:pr-[env(safe-area-inset-right)] max-md:pl-[env(safe-area-inset-left)] ${PHONE_END}`}>
      <nav className="sticky top-0 z-10 box-border flex h-dvh w-24 shrink-0 flex-col items-center justify-between overflow-y-auto bg-bg px-2 pt-5 pb-[20px] max-md:hidden" aria-label="Pages">
        <div className="flex flex-col items-center gap-2">
          <Link href="/" aria-label="FairFX" className="mb-[10px] flex rounded-chip pt-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
            <Sign />
          </Link>
          {items(RATE_PAGES)}
          <hr className="m-0 h-px w-[32px] border-0 bg-outline-low" />
          {items(WALLET_PAGES)}
        </div>
        <div className="flex flex-col gap-2">{items(READ_PAGES)}</div>
      </nav>
      {RATE_PAGES.some((page) => page.href === path) ? <PhoneBar path={path} /> : null}
      <PageMain>{children}</PageMain>
      <PhonePlaces path={path} />
    </div>
  );
}
