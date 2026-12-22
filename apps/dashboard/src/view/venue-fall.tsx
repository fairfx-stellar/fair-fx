import type { CSSProperties } from 'react';
import type { VenueRate } from '@fair-fx/api-schema';
import { formatPaid, PairState, Verdict, venueLook, venueName, verdictOf } from '../display/index.ts';
import { gapWords } from './gap-words.ts';
import { NUMBERS } from './motion.constants.ts';
import { VenueMark } from './venue-mark.tsx';
import { VENUE_CLASS } from './venue.constants.ts';

interface VenueFallProps {
  readonly rate: VenueRate;
  readonly limitBps: number;
  readonly pair: PairState;
  /** Where the FX rate, the deepest point and the end of the picture are, in pixels from its top. */
  readonly fxY: number;
  readonly deepY: number;
  readonly endY: number;
  /** The pixels one basis point takes. */
  readonly perBps: number;
  readonly best: boolean;
}

/** The line and its point fall together, from the FX rate. */
const FALLS = 'duration-(--anth-screen) ease-settle';

/**
 * One venue in the picture of one size: its words over the FX rate, and its point hanging under it. A venue
 * deeper than the picture has no point: its line runs off the end, and the words say how far it is.
 */
export function VenueFall({ rate, limitBps, pair, fxY, deepY, endY, perBps, best }: VenueFallProps) {
  const look = VENUE_CLASS[venueLook(rate.venue)];
  const judged = pair !== PairState.Unknown;
  const over = verdictOf(rate.status, rate.shortfall_bps, limitBps, pair) === Verdict.Over;
  const y = judged && rate.shortfall_bps !== null ? fxY + rate.shortfall_bps * perBps : null;
  const off = y !== null && y > deepY + 0.5;
  const end = off ? endY : (y ?? fxY);

  return (
    <div className="relative min-w-0 pl-[20px] @max-[960px]/card:pl-1">
      <p className="m-0 flex items-center gap-2 font-medium max-md:gap-1.5 max-md:text-[length:min(0.875rem,3.7vw)]">
        <VenueMark venue={rate.venue} faded={!judged} />
        {venueName(rate.venue)}
      </p>
      <div className={NUMBERS}>
        {rate.amount_out === null ? null : <p className="m-0 text-lead leading-[1.375] font-medium tabular-nums max-md:text-[length:min(1rem,4.1vw)]">{formatPaid(rate.amount_out)}</p>}
        <p className={`m-0 whitespace-nowrap transition-colors max-md:text-[length:min(0.875rem,3.6vw)] duration-(--anth-change) ${over ? 'text-danger' : 'text-ink-2'}`}>{gapWords(rate, limitBps, pair)}</p>
      </div>
      {y === null ? null : (
        <div className="absolute top-0 left-[28px] @max-[960px]/card:left-[9px]" style={{ '--fall': `${end - fxY}px` } as CSSProperties} aria-hidden="true">
          {end > fxY ? (
            <div className={`absolute -left-[2px] h-(--fall) w-[4px] transition-[height] ${FALLS} starting:h-0 ${look.background}`} style={{ top: fxY }}>
              <div className={`absolute inset-y-0 left-[1.3px] w-[1.4px] ${look.coreBackground}`} />
            </div>
          ) : null}
          {off ? null : <div className={`absolute z-2 -left-[9.5px] box-border size-[19px] translate-y-(--fall) rounded-full border-[3px] border-surface-1 transition-[translate] ${FALLS} starting:translate-y-0 ${look.background} ${best ? look.lit : ''}`} style={{ top: fxY - 9.5 }} />}
        </div>
      )}
    </div>
  );
}
