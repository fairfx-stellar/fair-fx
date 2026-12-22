import { VenueId } from '@fair-fx/core';
import type { PairCodes } from './display.types.ts';

/** What the collector quotes today, to draw a page with before the API answers. The answer takes its place. */
export const FIRST_PAIR: PairCodes = { pair: 'USDC/EURC', base: { code: 'USDC' }, quote: { code: 'EURC' } };

/** The sizes of `config/pairs.json`. */
export const FIRST_LADDER = ['100', '250', '500', '1000', '2500', '5000', '10000', '25000', '50000', '100000'] as const;

export const FIRST_VENUES = [VenueId.Sdex, VenueId.Aquarius, VenueId.Soroswap] as const;
