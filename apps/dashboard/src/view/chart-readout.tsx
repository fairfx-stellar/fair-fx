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

/** A short stroke in the venue's colour, as its line is drawn: the key of the legend and of the readout. */
export function LineKey({ venue }: { venue: string }) {
  return <span className="inline-block h-0.5 w-3.5 rounded-[1px] align-middle" style={{ background: `var(--anth-data-${venueTone(venue)})` }} />;
}

/** A value against the FX rate, in the words of the tables: "0.32% more", or why there is none. */
export function readoutWords(value: number | null): string {
  return value === null ? 'No quote' : shortShortfall(-Math.round(value));
}

/** The crosshair at one time, a dot on each line there, and every venue's value, best first. */
export function ChartCrosshair({ plot, lines, at, px, y }: Omit<ReadoutProps, 'time'>) {
  return (
    <g aria-hidden="true">
      <line className="stroke-ink-2" x1={px} x2={px} y1={plot.top} y2={plot.bottom} strokeWidth={1} />
      {lines.map((line) => {
        const value = line.values[at];

        return value === null || value === undefined ? null : (
          <circle key={line.venue} className="stroke-card" cx={px} cy={y(value)} r={4} strokeWidth={2} style={{ fill: `var(--anth-data-${venueTone(line.venue)})` }} />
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
    <div
      className="pointer-events-none absolute top-0 grid min-w-[150px] gap-1 rounded-m bg-card px-3 py-2 text-caption shadow-[0_0_0_1px_var(--anth-border),0_4px_16px_#0000001f] *:m-0 *:flex *:items-center *:gap-2 *:whitespace-nowrap"
      style={onRight ? { left: px + 12 } : { right: `calc(100% - ${px - 12}px)` }} role="status">
      <p className="text-ink-2">{dayAndClock(time)}</p>
      {rows.map((row) => (
        <p key={row.venue}>
          <LineKey venue={row.venue} />
          <strong>{readoutWords(row.value)}</strong> <span className="text-ink-2">{venueName(row.venue)}</span>
        </p>
      ))}
    </div>
  );
}
