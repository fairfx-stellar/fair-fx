import type { xdr } from '@stellar/stellar-sdk';
import type { GuardSwap } from '../../index.ts';

/** The call `guarded_swap` makes on the user's behalf: a function of a venue contract and its arguments. */
export interface VenueCall {
  /** The contract ID (C...) of the venue. The policy must allow it. */
  readonly venue: string;
  readonly func: string;
  readonly args: readonly xdr.ScVal[];
}

/** The venue call for one swap. */
export type VenueCallOf = (swap: GuardSwap) => VenueCall;
