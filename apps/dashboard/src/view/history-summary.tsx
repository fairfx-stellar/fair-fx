import { percentOf, shortShortfall, venueName } from '../display/index.ts';
import type { VenueSummary } from '../history/index.ts';
import { FactsTable } from './facts-table.tsx';

/** The share of judged runs inside the limit: "97% of 2,016 runs". */
export function withinWords(summary: VenueSummary): string {
  if (summary.judged === 0) {
    return 'No run judged';
  }

  const share = Math.round((summary.within / summary.judged) * 100);

  return `${share}% of ${runsWords(summary.judged)}`;
}

/** A count of runs: "1 run", "6 runs". */
export function runsWords(count: number): string {
  return `${count.toLocaleString('en-US')} ${count === 1 ? 'run' : 'runs'}`;
}

/** How each venue did over the range, from every run: how often inside the limit, typical, worst, unquoted. */
export function HistorySummary({ summaries, limitBps }: { summaries: readonly VenueSummary[]; limitBps: number }) {
  const shortfall = (bps: number | null) => (bps === null ? 'None' : shortShortfall(bps));

  return (
    <div className="matrix">
      <FactsTable
        label="How each venue did over the range"
        nameColumn="Venue"
        columns={[
          { id: 'within', name: `Within ${percentOf(limitBps)}`, narrow: 'fact', lead: 'Within' },
          { id: 'median', name: 'Typical', narrow: 'detail', lead: 'Typical' },
          { id: 'worst', name: 'Worst', narrow: 'detail', lead: 'Worst' },
          { id: 'unquoted', name: 'No quote', narrow: 'detail', lead: 'No quote' },
        ]}
        rows={summaries.map((summary) => ({
          id: summary.venue,
          name: venueName(summary.venue),
          cells: [withinWords(summary), shortfall(summary.median), shortfall(summary.worst), runsWords(summary.unquoted)],
        }))}
      />
    </div>
  );
}
