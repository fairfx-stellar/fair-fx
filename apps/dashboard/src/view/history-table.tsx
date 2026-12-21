import { dayAndClock, venueName } from '../display/index.ts';
import type { HistoryChart } from '../history/index.ts';
import { readoutWords } from './chart-readout.tsx';
import { FactsTable } from './facts-table.tsx';

/** Every point of the chart as a table, newest first, for a reader who cannot or would rather not use the chart. */
export function HistoryTable({ chart }: { chart: HistoryChart }) {
  const rows = chart.times
    .map((time, at) => ({ id: time, name: dayAndClock(time), cells: chart.lines.map((line) => readoutWords(line.values[at] ?? null)) }))
    .toReversed();

  return (
    <details className="chart-table">
      <summary>Every point of the chart, as a table</summary>
      <div className="matrix">
        <FactsTable
          label="Every point of the chart"
          nameColumn="Time"
          columns={chart.lines.map((line) => ({ id: line.venue, name: venueName(line.venue), narrow: 'detail', lead: venueName(line.venue) }))}
          rows={rows}
        />
      </div>
    </details>
  );
}
