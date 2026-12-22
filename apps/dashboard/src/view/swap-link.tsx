import type { Direction } from '@fair-fx/core';
import Link from 'next/link';
import { Icon } from './icon.tsx';

/** Where it stands in the answer: under the amount, or on a phone under the picture, as wide as the screen. */
const PLACE = 'flex self-start max-md:order-last max-md:self-auto';
const LOOK = 'box-border inline-flex h-[40px] items-center justify-center gap-2 rounded-full px-[20px] text-body font-medium whitespace-nowrap no-underline max-md:h-[56px] max-md:flex-1';
const WORDS = 'Try this swap on Testnet';

/** Leads from an answer to the same swap. Without an answer that can be judged there is nothing to try, so it is not lit. */
export function SwapLink({ swap }: { swap?: { direction: Direction; amount: string } | undefined }) {
  return (
    <div className={PLACE}>
      {swap === undefined ? (
        <span aria-disabled className={`${LOOK} bg-surface-3 text-ink-2 opacity-60`}>{WORDS}</span>
      ) : (
        <Link href={`/swap?${new URLSearchParams(swap)}`} className={`${LOOK} bg-accent text-on-accent shadow-main transition-[filter] duration-(--anth-press) hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`}>
          <Icon name="swap_horiz" />
          {WORDS}
        </Link>
      )}
    </div>
  );
}
