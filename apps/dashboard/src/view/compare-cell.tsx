import type { VenueRate } from '@fair-fx/api-schema';
import { formatPaid, PairState, Verdict, verdictOf } from '../display/index.ts';
import { gapWords } from './gap-words.ts';
import { Icon } from './icon.tsx';

interface CompareCellProps {
  /** `undefined` when the run did not ask the venue for the size. */
  readonly rate: VenueRate | undefined;
  readonly limitBps: number;
  readonly pair: PairState;
  /** Whether this is the largest size the venue took inside the limit. */
  readonly largest: boolean;
}

/** What one venue pays for one size, and how that compares with the FX rate. Past the limit it has an arrow too, not only red. */
export function CompareCell({ rate, limitBps, pair, largest }: CompareCellProps) {
  if (rate === undefined) {
    return <span className="px-3 text-ink-2">Not asked</span>;
  }

  const over = verdictOf(rate.status, rate.shortfall_bps, limitBps, pair) === Verdict.Over;
  const ring = largest && pair !== PairState.Unknown && !over;

  return (
    <div
      className={`box-border flex min-h-[48px] items-center justify-between gap-x-3 rounded-chip border-[1.5px] px-[10.5px] whitespace-nowrap transition-colors duration-(--anth-change) @max-[760px]/card:flex-col @max-[760px]/card:items-start @max-[760px]/card:justify-center @max-[760px]/card:px-1 ${ring ? 'border-ink' : 'border-transparent'} ${over ? 'bg-danger-low bg-clip-border' : ''}`}>
      {rate.amount_out === null ? null : <span>{formatPaid(rate.amount_out)}</span>}
      <span className={`flex items-center gap-1 text-[13px] @max-[760px]/card:text-caption ${over ? 'text-ink' : 'text-ink-2'}`}>
        {over ? <Icon name="arrow_downward" size={16} className="text-danger @max-[760px]/card:hidden" /> : null}
        {gapWords(rate, limitBps, pair)}
        {ring ? <span className="sr-only">, the largest size inside the limit</span> : null}
      </span>
    </div>
  );
}
