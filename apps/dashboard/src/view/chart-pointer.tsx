import { venueLook } from '../display/index.ts';
import type { Line } from '../history/index.ts';
import type { Plot } from './less-axis.tsx';
import { VENUE_CLASS } from './venue.constants.ts';

interface ChartPointerProps {
  readonly plot: Plot;
  readonly lines: readonly Line[];
  /** The point looked at, and where it stands. */
  readonly at: number;
  readonly px: number;
  readonly y: (bps: number) => number;
}

/** The line at the time looked at, with a point on each venue that has a value there, inside the plot. */
export function ChartPointer({ plot, lines, at, px, y }: ChartPointerProps) {
  return (
    <g aria-hidden="true">
      <line className="stroke-outline" x1={px} x2={px} y1={plot.top} y2={plot.bottom} />
      {lines.map((line) => {
        const value = line.values[at];

        return value === null || value === undefined || y(value) > plot.bottom ? null : (
          <circle key={line.venue} className={`stroke-surface-1 ${VENUE_CLASS[venueLook(line.venue)].fill}`} cx={px} cy={y(value)} r={6} strokeWidth={2} />
        );
      })}
    </g>
  );
}
