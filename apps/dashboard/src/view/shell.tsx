'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { PageMain } from './page-main.tsx';
import { PhoneBar } from './phone-bar.tsx';
import { RailItem } from './rail-item.tsx';
import { Sign } from './sign.tsx';
import type { MenuLink, NavPage } from './view.types.ts';

interface ShellProps {
  readonly pages: readonly NavPage[];
  /** The pages at the foot of the rail. On a phone each has a bar of its own, with the way back. */
  readonly more: readonly NavPage[];
  /** What is behind the menu button of a phone. */
  readonly links: readonly MenuLink[];
  readonly children: ReactNode;
}

/** The rail of pages on the left, or the bar on top of a phone, and the page that is open. */
export function Shell({ pages, more, links, children }: ShellProps) {
  const path = usePathname();
  const items = (list: readonly NavPage[]) => list.map((page) => <RailItem key={page.href} page={page} on={page.href === path} />);

  return (
    <div className="flex min-h-dvh max-md:flex-col max-md:pr-[env(safe-area-inset-right)] max-md:pl-[env(safe-area-inset-left)]">
      <nav className="sticky top-0 z-10 box-border flex h-dvh w-24 shrink-0 flex-col items-center justify-between bg-bg px-2 pt-5 pb-[20px] max-md:hidden" aria-label="Pages">
        <div className="flex flex-col items-center gap-2">
          <Link href="/" aria-label="FairFX, overview" className="mb-[10px] flex rounded-chip pt-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
            <Sign />
          </Link>
          {items(pages)}
        </div>
        <div className="flex flex-col gap-2">{items(more)}</div>
      </nav>
      {more.some((page) => page.href === path) ? null : <PhoneBar pages={pages} links={links} path={path} />}
      <PageMain>{children}</PageMain>
    </div>
  );
}
