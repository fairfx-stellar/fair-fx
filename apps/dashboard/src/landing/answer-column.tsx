import type { VenueRate } from '@fair-fx/api-schema';
import { DEFAULT_LIMIT_BPS, formatPaid, PairState, percentOf, venueLook, venueName } from '../display/index.ts';
import { FIGURE_LIT } from '../view/best-answer.tsx';
import { gapWords } from '../view/gap-words.ts';
import { VENUE_CLASS } from '../view/venue.constants.ts';
import { VenueMark } from '../view/venue-mark.tsx';
import { gapAmount } from './landing-numbers.ts';

interface AnswerColumnProps {
  readonly venue: string;
  /** What it answered. Nothing while the page has no numbers. */
  readonly rate: VenueRate | undefined;
  readonly fair: string | null;
  readonly token: string;
  readonly best: boolean;
  readonly fxY: number;
  readonly perBps: number;
  /** The deepest a point hangs under the line, in pixels. A venue under it has no point: its line runs out. */
  readonly deep: number;
  readonly lit: boolean;
}

const FALLS = 'duration-(--anth-screen) ease-settle';

/** One venue on a wide screen: what it pays, and how far under the FX rate that is. */
export function AnswerColumn({ venue, rate, fair, token, best, fxY, perBps, deep, lit }: AnswerColumnProps) {
  const look = VENUE_CLASS[venueLook(venue)];
  const paid = rate?.amount_out ?? null;
  const gap = lit ? (rate?.shortfall_bps ?? null) : null;
  const fall = gap === null ? 0 : gap * perBps;
  const off = fall > deep + 0.5;
  const over = gap !== null && gap > DEFAULT_LIMIT_BPS;

  return (
    <div className="relative min-w-0">
      <p className="m-0 flex items-center gap-[10px] text-heading font-medium"><VenueMark venue={venue} faded={!lit} />{venueName(venue)}</p>
      <p className={`mt-[6px] mb-0 font-neon text-[length:min(60px,5vw)] leading-[1.2] ${lit && best ? FIGURE_LIT[venueLook(venue)] : ''} ${paid === null ? 'text-ink-2' : ''}`}>
        {rate === undefined ? '' : paid === null ? gapWords(rate, DEFAULT_LIMIT_BPS, PairState.Unknown) : formatPaid(paid)}
      </p>
      {gap === null ? null : (
        <div className="absolute left-[24px]" style={{ top: fxY }} aria-hidden="true">
          {fall > 0 ? (
            <div className={`absolute -left-[3px] w-[7px] transition-[height] starting:h-0! ${FALLS} ${look.background} ${look.lit} ${off ? 'mask-b-from-60% mask-b-to-100%' : ''}`} style={{ height: off ? deep : fall }}>
              <div className={`absolute inset-y-0 left-[2.3px] w-[2.4px] ${look.coreBackground}`} />
            </div>
          ) : null}
          {off ? null : <div className={`absolute -left-[17px] -top-[17px] z-2 box-border size-[34px] rounded-full border-[6px] border-solid border-bg transition-[translate] starting:translate-y-0! ${FALLS} ${look.background} ${look.lit}`} style={{ translate: `0 ${fall}px` }} />}
        </div>
      )}
      {gap === null || fair === null || paid === null ? null : (
        <div className="absolute right-2 left-[52px]" style={{ top: fxY + Math.max(24, Math.min(fall, deep) - 34) }}>
          <p className="m-0 text-[19px] font-medium text-pretty tabular-nums">{gapAmount(fair, paid, token)}</p>
          <p className={`m-0 text-[15px] ${over ? 'text-danger' : 'text-ink-2'}`}>{over ? `past a limit of ${percentOf(DEFAULT_LIMIT_BPS)}` : 'than the FX rate'}</p>
        </div>
      )}
    </div>
  );
}
