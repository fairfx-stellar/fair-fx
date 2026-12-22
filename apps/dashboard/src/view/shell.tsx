'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { PageMain } from './page-main.tsx';
import { RailItem } from './rail-item.tsx';
import { Sign } from './sign.tsx';
import type { NavPage } from './view.types.ts';

/** The rail of pages on the left, a bar at the bottom of a phone, and the page that is open. */
export function Shell({ pages, more, children }: { pages: readonly NavPage[]; more: readonly NavPage[]; children: ReactNode }) {
  const path = usePathname();
  const items = (list: readonly NavPage[]) => list.map((page) => <RailItem key={page.href} page={page} on={page.href === path} />);

  return (
    <div className="flex min-h-dvh max-md:flex-col-reverse">
      <nav
        className="sticky top-0 z-10 box-border flex h-dvh w-24 shrink-0 flex-col items-center justify-between bg-bg px-2 pt-5 pb-[20px] max-md:top-auto max-md:bottom-0 max-md:h-auto max-md:w-full max-md:flex-row max-md:justify-around max-md:border-0 max-md:border-t max-md:border-solid max-md:border-outline-low max-md:py-2 max-md:pb-[max(8px,env(safe-area-inset-bottom))]"
        aria-label="Pages">
        <div className="flex flex-col items-center gap-2 max-md:contents">
          <Link href="/" aria-label="FairFX, overview" className="mb-[10px] flex rounded-chip pt-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink max-md:hidden">
            <Sign />
          </Link>
          {items(pages)}
        </div>
        <div className="flex flex-col gap-2 max-md:contents">{items(more)}</div>
      </nav>
      <PageMain>{children}</PageMain>
    </div>
  );
}
