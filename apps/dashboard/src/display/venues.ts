import { VenueId } from '@fair-fx/core';
import { VenueLook } from './display.types.ts';

const NAMES: Record<string, string> = {
  [VenueId.Sdex]: 'SDEX',
  [VenueId.Aquarius]: 'Aquarius',
  [VenueId.Soroswap]: 'Soroswap',
  [VenueId.Curve]: 'Curve',
};

const KINDS: Record<string, string> = {
  [VenueId.Sdex]: 'Order book and Classic AMM',
  [VenueId.Aquarius]: 'Pools',
  [VenueId.Soroswap]: 'Pools',
  [VenueId.Curve]: 'Pools',
};

/** Each venue keeps one colour and one shape on every page. */
const LOOKS: Record<string, VenueLook> = {
  [VenueId.Sdex]: VenueLook.Sdex,
  [VenueId.Aquarius]: VenueLook.Aquarius,
  [VenueId.Soroswap]: VenueLook.Soroswap,
};
const ORDER = Object.values(VenueLook);

/** How a person knows the venue: "SDEX", "Soroswap". A venue the dashboard does not know keeps its id. */
export function venueName(venue: string): string {
  return NAMES[venue] ?? venue;
}

/** Where the venue's liquidity sits, under its name. Nothing for a venue the dashboard does not know. */
export function venueKind(venue: string): string {
  return KINDS[venue] ?? '';
}

/** The colour and the shape of the venue. One the drawing has none for is grey, with its name beside it. */
export function venueLook(venue: string): VenueLook {
  return LOOKS[venue] ?? VenueLook.Other;
}

/** Venues in one order on every page: the order of their looks. */
export function byVenue(a: string, b: string): number {
  return ORDER.indexOf(venueLook(a)) - ORDER.indexOf(venueLook(b)) || a.localeCompare(b);
}
