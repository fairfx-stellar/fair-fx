import type { RatesResponse } from '@fair-fx/api-schema';
import { depthOf } from '../curve/index.ts';
import { byVenue, formatPaid, PairState, pairStateOf, percentOf } from '../display/index.ts';
import { FxLine } from './fx-line.tsx';
import { VenueFall } from './venue-fall.tsx';

/** Where the picture stands, in pixels from its top: the FX rate, the deepest point under it, and its end. */
export const FX_Y = 84;
const DEEP_Y = 182;
export const END_Y = 200;
/** The room for the words of its scale, left of the picture. The smallest phones have none. */
export const SCALE = '[--scale:92px] @max-[960px]/card:[--scale:62px] @max-[304px]/card:[--scale:0px]';
export const SCALE_WORDS = 'absolute left-0 m-0 @max-[304px]/card:hidden';
/** The room over the FX rate for a venue that pays more, under the words. */
const ROOM_ABOVE = 14;
/** The label of the limit is as high as its line, but stays under the label of the FX rate. */
const LIMIT_LABEL_FROM = 92;

interface OneSizeProps {
  readonly answer: RatesResponse;
  readonly limitBps: number;
  /** What the size is worth at the FX rate, if the run read one. */
  readonly fair: string | null;
  /** The venue that pays the most: its point is lit. */
  readonly best?: string;
  /** What the part under the limit is called, where the limit is not the reader's own. */
  readonly past?: string;
}

/** Every venue at one size: the green line is the FX rate, and each venue hangs under it by what it pays less. */
export function OneSize({ answer, limitBps, fair, best, past = 'Past your limit' }: OneSizeProps) {
  const pair = pairStateOf(answer);
  const judged = pair !== PairState.Unknown;
  const venues = answer.venues.toSorted((a, b) => byVenue(a.venue, b.venue));
  const gaps = venues.flatMap((rate) => rate.shortfall_bps ?? []);
  const perBps = (DEEP_Y - FX_Y) / depthOf(gaps, limitBps, (DEEP_Y - FX_Y) / ROOM_ABOVE);
  const limitY = Math.round(FX_Y + limitBps * perBps);

  return (
    <div className={`relative min-w-0 pl-(--scale) ${SCALE}`} style={{ height: END_Y }}>
      {judged ? (
        <>
          <div className="absolute right-0 bottom-0 left-(--scale) rounded-b-box bg-linear-to-b from-undone to-undone-low transition-[top] duration-(--anth-screen) ease-settle" style={{ top: limitY }} />
          <div className="absolute right-0 left-(--scale) h-[1.5px] bg-[repeating-linear-gradient(90deg,var(--color-danger)_0_6px,transparent_6px_12px)] transition-[top] duration-(--anth-screen) ease-settle" style={{ top: limitY }} />
          <p className="absolute bottom-[10px] left-[calc(var(--scale)+16px)] m-0 text-caption text-danger @max-[340px]/card:w-[56px]">{past}</p>
          <p className={`${SCALE_WORDS} text-caption font-medium text-danger`} style={{ top: Math.max(LIMIT_LABEL_FROM, limitY - 9) }}>
            {percentOf(limitBps)} less
          </p>
        </>
      ) : null}
      <div className={SCALE_WORDS} style={{ top: judged ? FX_Y - 28 : FX_Y - 8 }}>
        {judged && fair !== null ? <p className="m-0 font-medium tabular-nums @max-[960px]/card:text-[13px]">{formatPaid(fair)}</p> : null}
        <p className={`m-0 text-caption font-medium ${judged ? 'text-accent' : 'text-ink-2'}`}>FX rate</p>
      </div>
      <div className="relative grid h-full" style={{ gridTemplateColumns: `repeat(${venues.length}, minmax(0, 1fr))` }}>
        {venues.map((rate) => (
          <VenueFall key={rate.venue} rate={rate} limitBps={limitBps} pair={pair} fxY={FX_Y} endY={END_Y} deepY={DEEP_Y} perBps={perBps} best={rate.venue === best} />
        ))}
      </div>
      <FxLine lit={judged} y={FX_Y} className="right-0 left-(--scale)" />
    </div>
  );
}
