import { dayAndClock, venueName } from '../display/index.ts';
import type { Line } from '../history/index.ts';
import { readoutWords } from './readout-words.ts';
import { VenueMark } from './venue-mark.tsx';

interface ChartReadingProps {
  readonly lines: readonly Line[];
  readonly at: number;
  readonly time: string;
}

/** What every venue paid at the time looked at, over the chart of a phone, where a finger does not hide it. */
export function ChartReading({ lines, at, time }: ChartReadingProps) {
  return (
    <div role="status" className="grid gap-2 rounded-box bg-surface-3 p-3 md:hidden">
      <p className="m-0 text-caption text-ink-2">{dayAndClock(time)}</p>
      <div className="flex flex-wrap justify-between gap-x-1 gap-y-2">
        {lines.map((line) => (
          <p key={line.venue} className="m-0">
            <span className="flex items-center gap-1.5 text-[13px]">
              <VenueMark venue={line.venue} />
              {venueName(line.venue)}
            </span>
            <span className="font-medium tabular-nums">{readoutWords(line.values[at] ?? null)}</span>
          </p>
        ))}
      </div>
    </div>
  );
}
