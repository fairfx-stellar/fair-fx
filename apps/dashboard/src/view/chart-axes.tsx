import { dayOf, hourOf, percentOf } from '../display/index.ts';

/** Where the plot sits in the chart, in pixels. */
export interface Plot {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

interface AxesProps {
  readonly plot: Plot;
  readonly valueTicks: readonly number[];
  readonly timeTicks: readonly number[];
  /** Whether the time ticks name hours, over a day, or days. */
  readonly hours: boolean;
  readonly limitBps: number;
  readonly x: (ms: number) => number;
  readonly y: (bps: number) => number;
}

/** A value on the axis, signed as the reader reads it: "+0.5%", "0%", "−1%". */
export function tickWords(bps: number): string {
  if (bps === 0) {
    return '0%';
  }

  return `${bps > 0 ? '+' : '−'}${percentOf(bps)}`;
}

/** The hairline grid, both axes' words, and the limit as a dashed line with its name. */
export function ChartAxes({ plot, valueTicks, timeTicks, hours, limitBps, x, y }: AxesProps) {
  const limitY = y(-limitBps);

  return (
    <g className="chart-axes">
      {valueTicks.map((tick) => (
        <g key={tick}>
          <line x1={plot.left} x2={plot.right} y1={y(tick)} y2={y(tick)} data-zero={tick === 0} />
          <text x={plot.left - 8} y={y(tick)} dy="0.32em" textAnchor="end">
            {tickWords(tick)}
          </text>
        </g>
      ))}
      {timeTicks.map((tick) => (
        <text key={tick} x={x(tick)} y={plot.bottom + 20} textAnchor="middle">
          {hours ? hourOf(tick) : dayOf(tick)}
        </text>
      ))}
      <line className="chart-limit" x1={plot.left} x2={plot.right} y1={limitY} y2={limitY} />
      <text className="chart-limit-name" x={plot.right} y={limitY - 6} textAnchor="end">
        {percentOf(limitBps)} limit
      </text>
    </g>
  );
}
