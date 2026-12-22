import type { RatesResponse } from '@fair-fx/api-schema';
import { bestOf, formatAmount, formatPaid, PairState, pairStateOf, shortfallWords, type SwapTokens, venueLook, VenueLook, venueName } from '../display/index.ts';
import { APPEAR, NUMBERS } from './motion.constants.ts';
import { VenueMark } from './venue-mark.tsx';

/** The light of the figure that answers, in the colour of the venue that pays it. */
export const FIGURE_LIT: Record<VenueLook, string> = {
  [VenueLook.Sdex]: 'text-shadow-[0_0_4px_#2bd9f573,0_0_14px_#2bd9f573]',
  [VenueLook.Aquarius]: 'text-shadow-[0_0_4px_#a07bff73,0_0_14px_#a07bff73]',
  [VenueLook.Soroswap]: 'text-shadow-[0_0_4px_#ff9f1c73,0_0_14px_#ff9f1c73]',
  [VenueLook.Other]: '',
};

/** The most the reader gets for the size, the number the overview leads with, and how fair it is. */
export function BestAnswer({ answer, tokens }: { answer: RatesResponse; tokens: SwapTokens }) {
  const best = bestOf(answer.venues);
  const size = `${formatAmount(answer.amount)} ${tokens.input}`;
  if (best?.amount_out == null) {
    return (
      <div className="self-end">
        <p className="m-0 text-lead text-ink-2">{size} gets you</p>
        <p className="mt-1 mb-0 font-neon text-figure">No quote</p>
        <p className="mt-1 mb-0 text-lead font-medium">No venue could make this swap in the latest run.</p>
      </div>
    );
  }

  const judged = pairStateOf(answer) !== PairState.Unknown && best.shortfall_bps !== null;
  const fair = judged ? `, ${shortfallWords(best.shortfall_bps ?? 0)}` : answer.stale ? '. Too old to say if it is fair.' : '. No FX rate to say if it is fair.';

  return (
    <div className={`@container min-w-0 self-end ${NUMBERS}`}>
      <p className="m-0 text-lead text-ink-2">{judged ? `${size} gets you at most` : `For ${size}, the last run said`}</p>
      <p key={best.amount_out} className={`mt-1 mb-0 flex items-baseline gap-3 font-neon whitespace-nowrap ${APPEAR}`}>
        <span className={`text-[length:min(var(--text-display),16cqi)] leading-[1.08] max-md:text-[length:min(var(--text-display-phone),16cqi)] ${judged ? FIGURE_LIT[venueLook(best.venue)] : ''}`}>{formatPaid(best.amount_out)}</span>
        <span className="text-title text-ink-2 max-md:text-[22px]">{tokens.output}</span>
      </p>
      <p className="mt-1 mb-0 flex items-center gap-2 text-lead font-medium max-md:items-baseline">
        <VenueMark venue={best.venue} />
        <span className="text-pretty">
          on {venueName(best.venue)}
          {fair}
        </span>
      </p>
    </div>
  );
}
