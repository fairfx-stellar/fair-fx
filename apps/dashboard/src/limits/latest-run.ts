import type { Direction } from '@fair-fx/core';
import { readPairs, readRates } from '../api/index.ts';
import { byVenue, PairState, pairStateOf } from '../display/index.ts';
import type { LatestRun } from './let-through.ts';

/** What every venue paid at every size in the latest Mainnet run, or `null` when the API does not answer: a limit can be set without it. */
export async function readLatestRun(direction: Direction): Promise<LatestRun | null> {
  try {
    const { pairs: [pair], ladder } = await readPairs();
    const rates = await Promise.all(ladder.map((rung) => readRates(pair.pair, direction, rung)));
    const venues = [...new Set(rates.flatMap((rate) => rate.venues.map(({ venue }) => venue)))].toSorted(byVenue);
    const states = rates.map(pairStateOf);

    return {
      ladder,
      rows: venues.map((venue) => ({ venue, gaps: rates.map((rate) => rate.venues.find((candidate) => candidate.venue === venue)?.shortfall_bps ?? null) })),
      judged: states.every((state) => state !== PairState.Unknown),
      closed: states.includes(PairState.Closed),
    };
  } catch {
    return null;
  }
}
