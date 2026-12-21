import { QuoteStatus } from '@fair-fx/core';
import type { VenueRate } from '@fair-fx/api-schema';
import {
  formatAmount,
  PairState,
  shortfallBpsWords,
  shortShortfall,
  toneOf,
  verdictOf,
  verdictWords,
} from '../display/index.ts';

interface JudgedProps {
  readonly rate: VenueRate;
  readonly limitBps: number;
  readonly pair: PairState;
  /** The output token, to say the amount when the pair cannot be judged. */
  readonly output: string;
}

/**
 * One venue's quote against the FX rate, in words and in the colour of the limit: "1.88% less". The
 * exact basis points and the amount are on hover. A quote with no amount says why, never zero.
 */
export function Judged({ rate, limitBps, pair, output }: JudgedProps) {
  const verdict = verdictOf(rate.status, rate.shortfall_bps, limitBps, pair);
  const amount = rate.amount_out === null ? undefined : `${formatAmount(rate.amount_out)} ${output}`;
  if (rate.status !== QuoteStatus.Ok || amount === undefined) {
    return <span className="judged" data-tone={toneOf(verdict)}>{verdictWords(verdict, limitBps)}</span>;
  }

  if (rate.shortfall_bps === null || pair === PairState.Unknown) {
    return <span className="judged">{amount}</span>;
  }

  return (
    <span className="judged" data-tone={toneOf(verdict)} title={`${shortfallBpsWords(rate.shortfall_bps)}, ${amount}`}>
      {shortShortfall(rate.shortfall_bps)}
      <span className="anth-hidden">, {verdictWords(verdict, limitBps)}</span>
    </span>
  );
}
