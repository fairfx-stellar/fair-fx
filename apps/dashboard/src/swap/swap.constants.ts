import { VenueId } from '@fair-fx/core';

/** The venues in the order they are listed. */
export const VENUES = [VenueId.Sdex, VenueId.Aquarius, VenueId.Soroswap] as const;

/** Quoted, but no swap goes through it: `swap` of the SDK takes Soroswap and SDEX. */
export const NOT_YET: readonly VenueId[] = [VenueId.Aquarius];

/** The amount the page opens with. */
export const FIRST_AMOUNT = '1000';

/** Digits before the point that can be typed: more than any balance has. */
export const MOST_WHOLE_DIGITS = 12;

/** How often a quote is asked for again while it is looked at. */
export const ASK_AGAIN_MS = 10_000;

/** How long the typing has to rest before the venues are asked. */
export const TYPING_RESTS_MS = 400;

/** Digits after the point of an amount of money a person reads. */
export const CENTS = 2;

export const RATE_DIGITS = 4;

export const XLM_DECIMALS = 7;

/** Where Testnet XLM is given out for free. */
export const FUND_HREF = 'https://lab.stellar.org/account/fund?$=network$id=testnet';

/** How often the network is asked what became of a swap it did not tell about, and when the asking ends. */
export const LOOK_AGAIN_MS = 3000;
export const LOOK_UNTIL_MS = 300_000;
