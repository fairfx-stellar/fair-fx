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
      className={`box-border flex min-h-[48px] items-center justify-between gap-x-3 rounded-chip border-[1.5px] px-[10.5px] whitespace-nowrap transition-colors duration-(--anth-change) @max-[920px]/card:min-h-[50px] @max-[920px]/card:flex-col @max-[920px]/card:items-end @max-[920px]/card:justify-center @max-[920px]/card:rounded-box @max-[920px]/card:px-[2.5px] @max-[920px]/card:text-[length:clamp(0.75rem,3.6vw,0.875rem)] ${ring ? 'border-ink' : 'border-transparent'} ${over ? 'bg-danger-low bg-clip-border' : ''}`}>
      {rate.amount_out === null ? null : <span>{formatPaid(rate.amount_out)}</span>}
      <span className={`flex items-center gap-1 text-[13px] @max-[920px]/card:gap-[2px] @max-[920px]/card:text-caption ${over ? 'text-ink' : 'text-ink-2'}`}>
        {over ? <Icon name="arrow_downward" size={16} className="text-danger @max-[920px]/card:size-[12px] @max-[304px]/card:hidden" /> : null}
        {gapWords(rate, limitBps, pair)}
        {ring ? <span className="sr-only">, the largest size inside the limit</span> : null}
      </span>
    </div>
  );
}
