import type { VenueRate } from '@fair-fx/api-schema';
import { PairState, venueName } from '../display/index.ts';
import { Judged } from './judged.tsx';

/** A venue by name, with its quote against the FX rate: "SDEX 0.22% more". */
export function VenueJudged(props: { rate: VenueRate; limitBps: number; pair: PairState; output: string }) {
  return (
    <span className="venue-judged">
      <span>{venueName(props.rate.venue)}</span> <Judged {...props} />
    </span>
  );
}
