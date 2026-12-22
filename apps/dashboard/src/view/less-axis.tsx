import { FOLLOWS } from './motion.constants.ts';
import { shortPercent } from './tick-words.ts';

/** Where the plot of a chart sits, in pixels. */
export interface Plot {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

interface LessAxisProps {
  readonly plot: Plot;
  /** Basis points against the FX rate where a grid line goes: below zero is less. */
  readonly ticks: readonly number[];
  readonly limitBps: number;
  readonly y: (bps: number) => number;
  /** Whether the numbers are judged: with the light off there is no limit to be past. */
  readonly lit: boolean;
}

/** Two labels closer than this are read as one. */
const LABEL_ROOM = 16;
const LABEL = 'text-caption tabular-nums';

/** The scale every chart shares: the FX rate, the limit dashed under it, and how much less at each line. */
export function LessAxis({ plot, ticks, limitBps, y, lit }: LessAxisProps) {
  const [fxY, limitY] = [y(0), y(-limitBps)];
  const limitLabelY = Math.max(limitY, fxY + LABEL_ROOM);
  const free = ticks.filter((tick) => tick !== 0 && tick !== -limitBps && Math.abs(y(tick) - fxY) >= LABEL_ROOM && Math.abs(y(tick) - limitLabelY) >= LABEL_ROOM);

  return (
    <g>
      {free.map((tick) => (
        <g key={tick}>
          <line className="stroke-grid" x1={plot.left} x2={plot.right} y1={y(tick)} y2={y(tick)} shapeRendering="crispEdges" />
          <text className={`fill-ink-2 ${LABEL}`} x={0} y={y(tick)} dy="0.35em">
            {shortPercent(tick)}
          </text>
        </g>
      ))}
      <text className={`font-medium ${lit ? 'fill-accent' : 'fill-ink-2'} ${LABEL}`} x={0} y={fxY} dy="0.35em">
        FX rate
      </text>
      {lit ? <line className={`stroke-danger transition-transform ${FOLLOWS}`} style={{ transform: `translateY(${limitY}px)` }} x1={plot.left} x2={plot.right} strokeWidth={1.5} strokeDasharray="6 6" /> : null}
      <text className={`font-medium ${lit ? 'fill-danger' : 'fill-ink-2'} ${LABEL}`} x={0} y={limitLabelY} dy="0.35em">
        {shortPercent(-limitBps)}
      </text>
    </g>
  );
}
