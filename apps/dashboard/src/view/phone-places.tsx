import { RATE_PAGES, RATES_PLACE, WALLET_PAGES } from './pages.constants.ts';
import { RailItem } from './rail-item.tsx';

/** The four places at the bottom of a phone. A page with a way back of its own, `data-alone`, has the whole height. */
export function PhonePlaces({ path }: { path: string }) {
  return (
    <nav
      aria-label="Pages"
      className="sticky bottom-0 z-10 box-border flex h-(--phone-places) justify-around bg-surface-1 px-2 pt-2 pb-[env(safe-area-inset-bottom)] group-has-[[data-alone]]/shell:hidden md:hidden">
      <RailItem page={RATES_PLACE} on={RATE_PAGES.some((page) => page.href === path)} />
      {WALLET_PAGES.map((page) => <RailItem key={page.href} page={page} on={page.href === path || path.startsWith(`${page.href}/`)} />)}
    </nav>
  );
}
