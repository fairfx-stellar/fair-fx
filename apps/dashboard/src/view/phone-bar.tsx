import Link from 'next/link';
import { PhoneMenu } from './phone-menu.tsx';
import { PhoneTab } from './phone-tab.tsx';
import { Sign } from './sign.tsx';
import type { MenuLink, NavPage } from './view.types.ts';

interface PhoneBarProps {
  readonly pages: readonly NavPage[];
  readonly links: readonly MenuLink[];
  /** The address of the page that is open. */
  readonly path: string;
}

/** The top of a phone, in the place of the rail: the name and the menu, which scroll away, and the pages as tabs, which stay. */
export function PhoneBar({ pages, links, path }: PhoneBarProps) {
  return (
    <header className="sticky -top-[56px] z-10 bg-bg md:hidden">
      <div className="flex h-[56px] items-center justify-between pr-1 pl-4">
        <Link href="/" aria-label="FairFX, overview" className="flex h-[48px] items-center gap-[10px] rounded-chip font-neon text-[22px] text-ink no-underline focus-visible:outline-2 focus-visible:outline-ink">
          <Sign className="h-[24px] w-auto" />
          FairFX
        </Link>
        <PhoneMenu links={links} />
      </div>
      <nav className="flex border-0 border-b border-solid border-outline-low px-4" aria-label="Pages">
        {pages.map((page) => <PhoneTab key={page.href} page={page} on={page.href === path} />)}
      </nav>
    </header>
  );
}
