import { shortId } from '../chain/index.ts';
import { venueName } from '../display/index.ts';
import type { Fact } from '../view/facts.tsx';
import { VenueMark } from '../view/venue-mark.tsx';
import { SOROSWAP } from './guard.ts';
import { ageWordsOf, closedWords, mostWords } from './limit-words.ts';
import type { LimitTerms } from './limits.types.ts';

/** What the runs call the venue at `SOROSWAP`. */
export const SOROSWAP_VENUE = 'soroswap';

/** The venues a limit lets the contract call. A contract that is not one FairFX knows shows its address. */
export function AllowedVenues({ venues }: { venues: readonly string[] }) {
  if (venues.length === 0) {
    return 'None';
  }

  return (
    <span className="inline-flex flex-wrap items-center justify-end gap-x-3">
      {venues.map((venue) => (venue === SOROSWAP
        ? <span key={venue} className="inline-flex items-center gap-2"><VenueMark venue={SOROSWAP_VENUE} />{venueName(SOROSWAP_VENUE)}</span>
        : <span key={venue}>{shortId(venue)}</span>))}
    </span>
  );
}

/** What a limit says besides its percentage. `token` is what a swap pays. */
export function limitFacts({ most, ageSeconds, closedHours, venues }: LimitTerms, token: string): readonly Fact[] {
  return [
    { name: 'Most in one swap', value: mostWords(most, token) },
    { name: 'Oldest FX rate accepted', value: ageWordsOf(ageSeconds) },
    { name: 'While the FX market is closed', value: closedWords(closedHours) },
    { name: venues.length > 1 ? 'Venues the contract may call' : 'Venue the contract may call', value: <AllowedVenues venues={venues} /> },
  ];
}
