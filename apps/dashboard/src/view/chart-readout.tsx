import { dayAndClock, shortShortfall, venueName, venueTone } from '../display/index.ts';
import type { Line } from '../history/index.ts';
import type { Plot } from './chart-axes.tsx';

interface ReadoutProps {
  readonly plot: Plot;
  readonly lines: readonly Line[];
  readonly at: number;
  readonly time: string;
  readonly px: number;
  readonly y: (bps: number) => number;
}

/** A value against the FX rate, in the words of the tables: "0.32% more", or why there is none. */
export function readoutWords(value: number | null): string {
  return value === null ? 'No quote' : shortShortfall(-Math.round(value));
}

/** The crosshair at one time, a dot on each line there, and every venue's value, best first. */
export function ChartCrosshair({ plot, lines, at, px, y }: Omit<ReadoutProps, 'time'>) {
  return (
    <g className="chart-crosshair" aria-hidden="true">
      <line x1={px} x2={px} y1={plot.top} y2={plot.bottom} />
      {lines.map((line) => {
        const value = line.values[at];

        return value === null || value === undefined ? null : (
          <circle key={line.venue} cx={px} cy={y(value)} r={4} style={{ fill: `var(--anth-data-${venueTone(line.venue)})` }} />
        );
      })}
    </g>
  );
}

/** The readout beside the crosshair: the values lead, the venues follow. */
export function ChartReadout({ plot, lines, at, time, px }: Omit<ReadoutProps, 'y'>) {
  const rows = lines
    .map((line) => ({ venue: line.venue, value: line.values[at] ?? null }))
    .toSorted((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity));
  const onRight = px < (plot.left + plot.right) / 2;

  return (
    <div className="chart-readout" style={onRight ? { left: px + 12 } : { right: `calc(100% - ${px - 12}px)` }} role="status">
      <p>{dayAndClock(time)}</p>
      {rows.map((row) => (
        <p key={row.venue}>
          <span className="chart-key" style={{ background: `var(--anth-data-${venueTone(row.venue)})` }} />
          <strong>{readoutWords(row.value)}</strong> <span>{venueName(row.venue)}</span>
        </p>
      ))}
    </div>
  );
}
