import Link from 'next/link';
import { WalletButton } from '../wallet/wallet-button.tsx';
import { RATE_PAGES } from './pages.constants.ts';
import { PhoneMenu } from './phone-menu.tsx';
import { PhoneTab } from './phone-tab.tsx';
import { Sign } from './sign.tsx';

/** The top of the rates on a phone: the name, the wallet and the menu, which scroll away, and the pages as tabs, which stay. */
export function PhoneBar({ path }: { path: string }) {
  return (
    <header className="sticky -top-[56px] z-10 bg-bg md:hidden">
      <div className="flex h-[56px] items-center gap-1 pr-1 pl-4">
        <Link href="/" aria-label="FairFX" className="mr-auto flex h-[48px] items-center gap-[10px] rounded-chip font-neon text-[22px] text-ink no-underline focus-visible:outline-2 focus-visible:outline-ink">
          <Sign className="h-[24px] w-auto" />
          FairFX
        </Link>
        <WalletButton />
        <PhoneMenu />
      </div>
      <nav className="flex border-0 border-b border-solid border-outline-low px-4" aria-label="Rates">
        {RATE_PAGES.map((page) => <PhoneTab key={page.href} page={page} on={page.href === path} />)}
      </nav>
    </header>
  );
}
