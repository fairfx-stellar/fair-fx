import type { VenueId } from '@fair-fx/core';
import { venueName } from '../display/index.ts';
import { VenueMark } from '../view/venue-mark.tsx';

/** A venue in a line of facts. */
export function VenueTag({ venue }: { venue: VenueId }) {
  return <span className="inline-flex items-center gap-2"><VenueMark venue={venue} />{venueName(venue)}</span>;
}
