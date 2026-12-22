import { useId } from 'react';
import { sizeShare } from '../curve/index.ts';
import { formatAmount } from '../display/index.ts';
import type { Plot } from './less-axis.tsx';
import { FOLLOWS } from './motion.constants.ts';

interface SizeAxisProps {
  readonly ladder: readonly string[];
  /** The size picked, also while its numbers are on their way. */
  readonly shown: string;
  readonly onChoose: (size: string) => void;
  /** Whether there is room to pick a size here. Without it only the sizes a power of ten apart are named. */
  readonly narrow: boolean;
  readonly plot: Plot;
}

const SIZE = 'absolute bottom-0 box-border flex h-[32px] -translate-x-1/2 items-center justify-center rounded-full text-[13px] tabular-nums';
const TICK = 'absolute bottom-0 -translate-x-1/2 text-caption text-ink-2 tabular-nums';

/** The sizes under the chart. Picking one moves the bright column and the answer over the chart. */
export function SizeAxis({ ladder, shown, onChoose, narrow, plot }: SizeAxisProps) {
  const name = useId();
  const leftOf = (rung: string) => plot.left + sizeShare(rung, ladder) * (plot.right - plot.left);
  if (narrow) {
    return ladder
      .filter((rung) => /^10+$/.test(rung))
      .map((rung) => (
        <span key={rung} className={TICK} style={{ left: leftOf(rung) }} aria-hidden="true">
          {formatAmount(rung)}
        </span>
      ));
  }

  return (
    <div role="radiogroup" aria-label="Size of the swap">
      <span className={`absolute bottom-0 left-0 h-[32px] w-[72px] rounded-full bg-inverse transition-transform ${FOLLOWS}`} style={{ transform: `translateX(${leftOf(shown) - 36}px)` }} aria-hidden="true" />
      {ladder.map((rung) => (
        <label
          key={rung}
          className={`${SIZE} w-[72px] cursor-pointer transition-colors duration-(--anth-press) select-none has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${rung === shown ? 'font-medium text-on-inverse' : 'text-ink-2 hover:bg-layer-hover'}`}
          style={{ left: leftOf(rung) }}>
          <input type="radio" className="sr-only" name={name} checked={rung === shown} onChange={() => onChoose(rung)} />
          {formatAmount(rung)}
        </label>
      ))}
    </div>
  );
}
