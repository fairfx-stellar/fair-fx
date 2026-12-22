import type { PinnedAsset } from '@fair-fx/core';
import type { CSSProperties } from 'react';
import { Icon } from '../view/icon.tsx';
import { Coin } from './coin.tsx';
import { money } from './figures.ts';
import { FITS } from './swap.classes.ts';

interface SumProps {
  readonly name: string;
  readonly token: PinnedAsset;
  readonly amount: string;
  readonly help: string;
}

/** The room the code of the token takes beside the figure, in digits. */
const ROOM_FOR_CODE = 3;

/** One side of a swap that is decided: a box, or a row where two boxes would make the figures too small to check. */
export function Sum({ name, token, amount, help }: SumProps) {
  const figure = money(amount);

  return (
    <div className="box-border grid min-w-0 flex-1 gap-1 rounded-box bg-surface-2 px-[20px] py-4 max-xl:flex max-xl:min-h-[64px] max-xl:items-center max-xl:gap-3 max-xl:bg-transparent max-xl:p-0">
      <span className="text-ink-2 max-xl:hidden">{name}</span>
      <div className="contents xl:flex xl:items-center xl:gap-3">
        <span className="contents md:max-lg:hidden"><Coin token={token} /></span>
        <span className="grid shrink-0 xl:hidden"><span className="font-medium">{name}</span><span className="text-ink-2">{help}</span></span>
        <span className="@container min-w-0 flex-1 [--most:2rem] max-xl:[--most:1.5rem]" style={{ '--chars': figure.length + ROOM_FOR_CODE } as CSSProperties}>
          <span className="flex items-baseline gap-2 whitespace-nowrap max-xl:justify-end">
            <span className={`font-neon leading-[1.21] tabular-nums ${FITS}`}>{figure}</span>
            <span className="text-ink-2">{token.code}</span>
          </span>
        </span>
      </div>
      <span className="text-ink-2 max-xl:hidden">{help}</span>
    </div>
  );
}

/** What is paid and what comes back for it. */
export function TwoSums({ pay, get }: { pay: Omit<SumProps, 'name'>; get: Omit<SumProps, 'name'> }) {
  return (
    <div className="flex items-center gap-3 max-xl:flex-col max-xl:items-stretch max-xl:gap-0 max-xl:rounded-card max-xl:bg-surface-1 max-xl:px-4 max-xl:py-1 md:max-xl:bg-surface-2">
      <Sum name="You pay" {...pay} />
      <Icon name="arrow_forward" className="shrink-0 text-ink-2 max-xl:hidden" />
      <hr className="m-0 h-px border-0 bg-outline-low xl:hidden" />
      <Sum name="You get about" {...get} />
    </div>
  );
}
