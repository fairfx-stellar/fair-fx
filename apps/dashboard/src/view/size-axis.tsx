import { useId } from 'react';
import { sizeShare } from '../curve/index.ts';
import { formatAmount } from '../display/index.ts';
import type { Plot } from './less-axis.tsx';
import { useChoice } from './use-choice.ts';

interface SizeAxisProps {
  readonly ladder: readonly string[];
  readonly size: string;
  /** Whether there is room to pick a size here. Without it only the sizes a power of ten apart are named. */
  readonly narrow: boolean;
  readonly plot: Plot;
}

const SIZE = 'absolute bottom-0 box-border flex h-[32px] -translate-x-1/2 items-center justify-center rounded-full text-[13px] tabular-nums';

/** The sizes under the chart. Picking one moves the bright column and the answer over the chart. */
export function SizeAxis({ ladder, size, narrow, plot }: SizeAxisProps) {
  const [shown, choose] = useChoice('size', size);
  const name = useId();
  const leftOf = (rung: string) => plot.left + sizeShare(rung, ladder) * (plot.right - plot.left);
  if (narrow) {
    return ladder
      .filter((rung) => /^10+$/.test(rung))
      .map((rung) => (
        <span key={rung} className={`${SIZE} text-ink-2 last:translate-x-[-80%]`} style={{ left: leftOf(rung) }} aria-hidden="true">
          {formatAmount(rung)}
        </span>
      ));
  }

  return (
    <div role="radiogroup" aria-label="Size of the swap">
      {ladder.map((rung) => (
        <label
          key={rung}
          className={`${SIZE} w-[72px] cursor-pointer select-none has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${rung === shown ? 'bg-inverse font-medium text-on-inverse' : 'text-ink-2 hover:bg-layer-hover'}`}
          style={{ left: leftOf(rung) }}>
          <input type="radio" className="sr-only" name={name} checked={rung === shown} onChange={() => choose(rung)} />
          {formatAmount(rung)}
        </label>
      ))}
    </div>
  );
}
