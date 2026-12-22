import { DEFAULT_LIMIT_BPS, formatPaid, shortShortfall, venueLook, venueName } from '../display/index.ts';
import { FxLine } from '../view/fx-line.tsx';
import { VENUE_CLASS } from '../view/venue.constants.ts';
import { VenueMark } from '../view/venue-mark.tsx';
import type { LimitExample } from './limit-example.ts';

/** Where the FX rate runs, in pixels from the top, and how far under it a quote hangs at most. */
const FX_Y = 88;
const DEEP = 162;
const HEIGHT = 300;
/** The picture reaches down four limits at most, so that the floor can be told from the FX rate. */
const DEEPEST_LIMITS = 4;
/** Two lines of words at the scale: the next words stand under them. */
const WORDS_HEIGHT = 40;

/** A quote against the floor of a limit: over the dashed line it goes through, under it the swap is undone. */
export function LimitPicture({ example, loading }: { example: LimitExample | undefined; loading: boolean }) {
  const gap = example?.quote.shortfall_bps ?? 0;
  const perBps = DEEP / Math.max(2 * DEFAULT_LIMIT_BPS, Math.min(gap, DEEPEST_LIMITS * DEFAULT_LIMIT_BPS));
  const floorY = FX_Y + DEFAULT_LIMIT_BPS * perBps;
  const fall = gap * perBps;
  const off = fall > DEEP + 0.5;

  return (
    <div className="relative [--scale:92px] max-md:[--scale:84px]" style={{ height: HEIGHT }}>
      <FxLine lit={example !== undefined} loading={loading} y={FX_Y} className="right-0 left-(--scale)" />
      <Scale top={FX_Y - 10} name="FX rate" amount={example?.fair} tone={example === undefined ? 'text-ink-2' : 'text-accent'} />
      {example === undefined ? null : (
        <>
          <div className="absolute right-0 bottom-0 left-(--scale) rounded-b-box bg-linear-to-b from-undone to-undone-low" style={{ top: floorY }} />
          <div className="absolute right-0 left-(--scale) h-[1.5px] bg-[repeating-linear-gradient(90deg,var(--color-danger)_0_6px,transparent_6px_12px)]" style={{ top: floorY }} />
          <p className="absolute bottom-3 left-[calc(var(--scale)+12px)] m-0 text-caption text-danger">Undone below your floor</p>
          <Scale top={Math.max(FX_Y - 10 + WORDS_HEIGHT, floorY - 10)} name="Your floor" amount={example.floor} tone="text-danger" />
          <Quote example={example} fall={fall} off={off} />
        </>
      )}
    </div>
  );
}

/** What a line stands for, left of it. */
export function Scale({ top, name, amount, tone }: { top: number; name: string; amount: string | undefined; tone: string }) {
  return (
    <div className="absolute left-0" style={{ top }}>
      <p className={`m-0 text-caption font-medium ${tone}`}>{name}</p>
      {amount === undefined ? null : <p className="m-0 font-medium tabular-nums">{formatPaid(amount)}</p>}
    </div>
  );
}

/** The quote: its words over the FX rate, and its line under them. */
export function Quote({ example: { quote, stopped }, fall, off }: { example: LimitExample; fall: number; off: boolean }) {
  const look = VENUE_CLASS[venueLook(quote.venue)];

  return (
    <div className="absolute top-0 left-[calc(var(--scale)+(100%-var(--scale))*0.4)] max-md:left-[calc(var(--scale)+(100%-var(--scale))*0.62)]">
      <p className="m-0 flex -translate-x-[8px] items-center gap-2 font-medium"><VenueMark venue={quote.venue} />{venueName(quote.venue)}</p>
      <p className="m-0 -translate-x-[8px] text-lead leading-[1.375] font-medium tabular-nums">{formatPaid(quote.amount_out)}</p>
      <p className={`m-0 -translate-x-[8px] whitespace-nowrap ${stopped ? 'text-danger' : 'text-ink-2'}`}>{shortShortfall(quote.shortfall_bps)}</p>
      <div className="absolute left-0" style={{ top: FX_Y }} aria-hidden="true">
        {fall > 0 ? <div className={`absolute -left-[2px] w-[4px] ${look.background} ${look.lit} ${off ? 'mask-b-from-60% mask-b-to-100%' : ''}`} style={{ height: off ? HEIGHT - FX_Y : fall }}><div className={`absolute inset-y-0 left-[1.3px] w-[1.4px] ${look.coreBackground}`} /></div> : null}
        {off ? null : <div className={`absolute -left-[9.5px] z-2 box-border size-[19px] rounded-full border-[3px] border-solid border-surface-1 ${look.background} ${look.lit}`} style={{ top: fall - 9.5 }} />}
      </div>
    </div>
  );
}
