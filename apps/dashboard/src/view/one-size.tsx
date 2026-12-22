import type { RatesResponse } from '@fair-fx/api-schema';
import { depthOf } from '../curve/index.ts';
import { byVenue, formatPaid, PairState, pairStateOf, percentOf } from '../display/index.ts';
import { FxLine } from './fx-line.tsx';
import { VenueFall } from './venue-fall.tsx';

/** Where the picture stands, in pixels from its top: the FX rate, the deepest point under it, and its end. */
export const FX_Y = 84;
const DEEP_Y = 182;
export const END_Y = 200;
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
}

/** Every venue at one size: the green line is the FX rate, and each venue hangs under it by what it pays less. */
export function OneSize({ answer, limitBps, fair, best }: OneSizeProps) {
  const pair = pairStateOf(answer);
  const judged = pair !== PairState.Unknown;
  const venues = answer.venues.toSorted((a, b) => byVenue(a.venue, b.venue));
  const gaps = venues.flatMap((rate) => rate.shortfall_bps ?? []);
  const perBps = (DEEP_Y - FX_Y) / depthOf(gaps, limitBps, (DEEP_Y - FX_Y) / ROOM_ABOVE);
  const limitY = Math.round(FX_Y + limitBps * perBps);

  return (
    <div className="relative min-w-0 pl-[92px] @max-[960px]/card:pl-0" style={{ height: END_Y }}>
      {judged ? (
        <>
          <div className="absolute right-0 bottom-0 left-[92px] rounded-b-box bg-linear-to-b from-undone to-undone-low transition-[top] duration-(--anth-screen) ease-settle @max-[960px]/card:left-0" style={{ top: limitY }} />
          <div className="absolute right-0 left-[92px] h-[1.5px] bg-[repeating-linear-gradient(90deg,var(--color-danger)_0_6px,transparent_6px_12px)] transition-[top] duration-(--anth-screen) ease-settle @max-[960px]/card:left-0" style={{ top: limitY }} />
          <p className="absolute bottom-[10px] left-[104px] m-0 text-caption text-danger @max-[960px]/card:left-3">Past your limit</p>
          <p className="absolute left-0 m-0 text-caption font-medium text-danger @max-[960px]/card:hidden" style={{ top: Math.max(LIMIT_LABEL_FROM, limitY - 9) }}>
            {percentOf(limitBps)} less
          </p>
        </>
      ) : null}
      <div className="absolute left-0 @max-[960px]/card:hidden" style={{ top: judged ? FX_Y - 28 : FX_Y - 8 }}>
        {judged && fair !== null ? <p className="m-0 font-medium tabular-nums">{formatPaid(fair)}</p> : null}
        <p className={`m-0 text-caption font-medium ${judged ? 'text-accent' : 'text-ink-2'}`}>FX rate</p>
      </div>
      <div className="relative grid h-full" style={{ gridTemplateColumns: `repeat(${venues.length}, minmax(0, 1fr))` }}>
        {venues.map((rate) => (
          <VenueFall key={rate.venue} rate={rate} limitBps={limitBps} pair={pair} fxY={FX_Y} endY={END_Y} deepY={DEEP_Y} perBps={perBps} best={rate.venue === best} />
        ))}
      </div>
      <FxLine lit={judged} y={FX_Y} className="right-0 left-[92px] @max-[960px]/card:left-0" />
    </div>
  );
}
