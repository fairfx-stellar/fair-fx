import Link from 'next/link';
import { REPOSITORY } from '../view/pages.constants.ts';
import { PhoneMenu } from '../view/phone-menu.tsx';
import { Brand } from './brand.tsx';
import { ROOM } from './landing.constants.ts';

const LINK = 'rounded-chip px-4 py-[10px] text-ink no-underline hover:bg-layer-hover focus-visible:outline-2 focus-visible:outline-ink';

/** The top of the landing page: the name, and the ways in. A phone keeps the rest behind its menu. */
export function LandingTop() {
  return (
    <header className={`${ROOM} relative z-1 flex h-[86px] items-center gap-1 font-medium max-md:h-[56px] max-md:pr-1`}>
      <p className="m-0 mr-auto"><Brand /></p>
      <nav aria-label="Pages" className="flex items-center max-md:hidden">
        <Link href="/overview" className={LINK}>Overview</Link>
        <Link href="/swap" className={LINK}>Swap</Link>
        <Link href="/docs" className={LINK}>Docs</Link>
        <a href={REPOSITORY} className={LINK}>Source code</a>
      </nav>
      <Link href="/overview" className="flex h-[40px] items-center rounded-full bg-surface-3 px-5 text-ink no-underline hover:bg-picked focus-visible:outline-2 focus-visible:outline-ink md:ml-4">Open FairFX</Link>
      <div className="md:hidden"><PhoneMenu /></div>
    </header>
  );
}
