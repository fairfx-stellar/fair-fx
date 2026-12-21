import type { RatesResponse } from '@fair-fx/api-schema';
import { byVenue, formatAmount, PairState, venueName } from '../display/index.ts';
import { FactsTable } from './facts-table.tsx';
import { Judged } from './judged.tsx';

interface VenueMatrixProps {
  /** One answer per size of the ladder, smallest first. */
  readonly answers: readonly RatesResponse[];
  readonly limitBps: number;
  readonly pair: PairState;
  readonly input: string;
  readonly output: string;
}

/** Every venue at every size, against the FX rate: a row per size, a column per venue. */
export function VenueMatrix({ answers, limitBps, pair, input, output }: VenueMatrixProps) {
  const venues = [...new Set(answers.flatMap((answer) => answer.venues.map((rate) => rate.venue)))].toSorted(byVenue);

  return (
    <div className="matrix">
      <FactsTable
        label="What each venue pays at each size"
        nameColumn="Size"
        columns={venues.map((venue) => ({ id: venue, name: venueName(venue), narrow: 'detail', lead: venueName(venue) }))}
        rows={answers.map((answer) => ({
          id: answer.amount,
          name: `${formatAmount(answer.amount)} ${input}`,
          cells: venues.map((venue) => {
            const rate = answer.venues.find((candidate) => candidate.venue === venue);

            return rate === undefined ? 'Not asked' : <Judged key={venue} rate={rate} limitBps={limitBps} pair={pair} output={output} />;
          }),
        }))}
      />
    </div>
  );
}
