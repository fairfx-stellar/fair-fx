import { HistoryRange } from '../api/index.ts';
import { dayOf, hourOf, weekDayOf } from '../display/index.ts';
import { type ClosedSpan, TICK_MS, timeTicks } from '../history/index.ts';
import type { Plot } from './less-axis.tsx';

interface TimeAxisProps {
  readonly plot: Plot;
  readonly from: number;
  readonly to: number;
  readonly x: (ms: number) => number;
  readonly range: HistoryRange;
  readonly closed: readonly ClosedSpan[];
}

const TEXT = 'fill-ink-2 text-caption';
const NOON_MS = 12 * 3_600_000;
/** The room a tick's words need, and those of the closed market on one line and on two, in pixels. */
const TICK_ROOM = 48;
const CLOSED_ROOM = 118;
const CLOSED_ROOM_STACKED = 68;
const CLOSED_LINE = 16;
const WORDS: Record<HistoryRange, (ms: number) => string> = {
  [HistoryRange.Day]: hourOf,
  [HistoryRange.Week]: weekDayOf,
  [HistoryRange.Month]: dayOf,
};

/** The days or the hours under the plot, and the hours the FX market was closed behind it. */
export function TimeAxis({ plot, from, to, x, range, closed }: TimeAxisProps) {
  // The name of a day stands in the middle of the day, at noon.
  const shift = range === HistoryRange.Week ? NOON_MS : 0;
  const ticks = timeTicks(from - shift, to - shift, TICK_MS[range]).map((tick) => tick + shift);
  const every = Math.max(1, Math.ceil(TICK_ROOM / ((plot.right - plot.left) / Math.max(1, ticks.length))));
  const inside = (ms: number) => x(Math.min(to, Math.max(from, ms)));

  return (
    <g>
      {closed.map((span) => {
        const [left, right] = [inside(span.fromMs), inside(span.toMs)];
        const stacked = right - left < CLOSED_ROOM;
        const wordsX = left + (stacked ? 8 : 12);

        return (
          <g key={span.fromMs}>
            <rect className="fill-weekend" x={left} y={plot.top} width={right - left} height={plot.bottom - plot.top} />
            {right - left < CLOSED_ROOM_STACKED ? null : (
              <text className={`${TEXT} stroke-surface-1 [paint-order:stroke]`} strokeWidth={6} x={wordsX} y={plot.top + (plot.bottom - plot.top) * 0.44}>
                FX market <tspan {...(stacked ? { x: wordsX, dy: CLOSED_LINE } : {})}>closed</tspan>
              </text>
            )}
          </g>
        );
      })}
      {ticks
        .filter((_, at) => at % every === 0)
        .map((tick) => {
          const px = Math.min(plot.right - TICK_ROOM / 2, Math.max(plot.left + TICK_ROOM / 2 - 8, x(tick)));

          return (
            <text key={tick} className={`${TEXT} tabular-nums`} x={px} y={plot.bottom + 24} textAnchor="middle">
              {WORDS[range](tick)}
            </text>
          );
        })}
    </g>
  );
}
