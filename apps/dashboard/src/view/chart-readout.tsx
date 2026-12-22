import { dayAndClock, venueName } from '../display/index.ts';
import type { Line } from '../history/index.ts';
import type { Plot } from './less-axis.tsx';
import { APPEAR } from './motion.constants.ts';
import { readoutWords } from './readout-words.ts';
import { VenueMark } from './venue-mark.tsx';

interface ChartReadoutProps {
  readonly plot: Plot;
  readonly lines: readonly Line[];
  readonly at: number;
  readonly time: string;
  readonly px: number;
}

/** What every venue paid at the time looked at, beside the line that marks it. */
export function ChartReadout({ plot, lines, at, time, px }: ChartReadoutProps) {
  const onRight = px < (plot.left + plot.right) / 2;

  return (
    <div
      role="status"
      className={`pointer-events-none absolute top-[112px] max-md:hidden z-1 grid w-[180px] gap-2 rounded-box bg-surface-3 p-[14px] shadow-float ${APPEAR}`}
      style={onRight ? { left: px + 16 } : { right: `calc(100% - ${px - 16}px)` }}>
      <p className="m-0 text-caption text-ink-2">{dayAndClock(time)}</p>
      {lines.map((line) => (
        <p key={line.venue} className="m-0 flex items-center gap-2 whitespace-nowrap">
          <VenueMark venue={line.venue} />
          {venueName(line.venue)}
          <span className="ml-auto font-medium tabular-nums">{readoutWords(line.values[at] ?? null)}</span>
        </p>
      ))}
    </div>
  );
}
