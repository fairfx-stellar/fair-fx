import { VenueId } from '@fair-fx/core';

const NAMES: Record<string, string> = {
  [VenueId.Sdex]: 'SDEX',
  [VenueId.Soroswap]: 'Soroswap',
  [VenueId.Aquarius]: 'Aquarius',
  [VenueId.Curve]: 'Curve',
};

/** Each venue keeps one colour on every page, the line of the chart included: data colours 1 to 4. */
const TONES: Record<string, 1 | 2 | 3 | 4> = {
  [VenueId.Sdex]: 1,
  [VenueId.Soroswap]: 2,
  [VenueId.Aquarius]: 3,
  [VenueId.Curve]: 4,
};

/** How a person knows the venue: "SDEX", "Soroswap". A venue the dashboard does not know keeps its id. */
export function venueName(venue: string): string {
  return NAMES[venue] ?? venue;
}

/** The data colour of the venue, 1 to 5. */
export function venueTone(venue: string): 1 | 2 | 3 | 4 | 5 {
  return TONES[venue] ?? 5;
}

/** Venues in one order on every page: the order of their colours. */
export function byVenue(a: string, b: string): number {
  return venueTone(a) - venueTone(b) || a.localeCompare(b);
}
