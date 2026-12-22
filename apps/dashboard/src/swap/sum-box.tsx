import type { CSSProperties, ReactNode } from 'react';
import type { PinnedAsset } from '@fair-fx/core';
import { Coin } from './coin.tsx';

interface SumBoxProps {
  readonly name: ReactNode;
  readonly token: PinnedAsset;
  /** The box that is typed in has an edge, red when the amount cannot be paid. */
  readonly edge: 'typed' | 'wrong' | 'none';
  readonly help: ReactNode;
  /** The digits it shows, to fit them. */
  readonly chars: number;
  readonly children: ReactNode;
}

const EDGES = { typed: 'border-accent', wrong: 'border-danger', none: 'border-transparent' } as const;

/** One side of the swap: how much of which token, and a line about it. */
export function SumBox({ name, token, edge, help, chars, children }: SumBoxProps) {
  return (
    <div className={`box-border grid gap-[2px] rounded-box border-2 border-solid bg-surface-2 px-[18px] py-3 transition-colors duration-(--anth-change) max-md:px-[14px] max-md:py-2.5 ${EDGES[edge]}`}>
      <div className={edge === 'wrong' ? 'text-danger' : 'text-ink-2'}>{name}</div>
      <div className="flex h-[60px] items-center gap-3 max-md:h-[52px]">
        <div className="@container min-w-0 flex-1 font-neon [--most:3rem] max-md:[--most:2.25rem]" style={{ '--chars': Math.max(chars, 1) } as CSSProperties}>{children}</div>
        <span className="flex h-[40px] items-center gap-2 rounded-full bg-surface-3 pr-4 pl-1 text-lead font-medium">
          <Coin token={token} />
          {token.code}
        </span>
      </div>
      <div className="flex min-h-[20px] items-center justify-between gap-3 text-ink-2">{help}</div>
    </div>
  );
}
