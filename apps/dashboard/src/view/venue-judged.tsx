import type { VenueRate } from '@fair-fx/api-schema';
import { PairState, venueName } from '../display/index.ts';
import { Judged } from './judged.tsx';

/** A venue by name, with its quote against the FX rate: "SDEX 0.22% more". */
export function VenueJudged(props: { rate: VenueRate; limitBps: number; pair: PairState; output: string }) {
  return (
    // On a phone the fact column is capped, so the size beside it reads whole and the venue wraps instead.
    <span className="inline-flex flex-wrap justify-end gap-x-2 @max-[560px]/table:max-w-[55cqi] @max-[560px]/table:whitespace-normal">
      <span>{venueName(props.rate.venue)}</span> <Judged {...props} />
    </span>
  );
}
