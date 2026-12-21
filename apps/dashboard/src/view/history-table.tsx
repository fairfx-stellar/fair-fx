import { dayAndClock, venueName } from '../display/index.ts';
import type { HistoryChart } from '../history/index.ts';
import { readoutWords } from './chart-readout.tsx';
import { FactsTable } from './facts-table.tsx';
import { narrowAt } from './narrow.ts';

/** Every point of the chart as a table, newest first, for a reader who cannot or would rather not use the chart. */
export function HistoryTable({ chart }: { chart: HistoryChart }) {
  const rows = chart.times
    .map((time, at) => ({ id: time, name: dayAndClock(time), cells: chart.lines.map((line) => readoutWords(line.values[at] ?? null)) }))
    .toReversed();

  return (
    <details className="group">
      <summary className="cursor-pointer text-caption text-ink-2 group-open:mb-3">Every point of the chart, as a table</summary>
      <FactsTable
        label="Every point of the chart"
        nameColumn="Time"
        columns={chart.lines.map((line, at) => ({ id: line.venue, name: venueName(line.venue), narrow: narrowAt(at), lead: venueName(line.venue) }))}
        rows={rows}
      />
    </details>
  );
}
