import type { GuardKey, NetworkConfig } from '@fair-fx/core';
import type { KeypairSigner } from '@fair-fx/core/stellar';

/** The testnet deployment a run uses: its endpoints, the guard under test and the test venue. */
export interface RunNetwork {
  readonly endpoints: NetworkConfig;
  readonly guardId: string;
  readonly venueId: string;
}

/** The SAC contract IDs of the two tokens a run issues. */
export interface RunTokens {
  readonly tokenIn: string;
  readonly tokenOut: string;
}

/** One run's own accounts, tokens and policy, set up fresh so that no run sees the state of another. */
export interface E2eRun extends RunNetwork {
  /** Issues both tokens, and is the third account a venue pays instead of the user. */
  readonly issuer: KeypairSigner;
  /** Owns the policy and swaps under it, as payer and recipient. */
  readonly user: KeypairSigner;
  /** The user's policy, from the run's input token to its output token. */
  readonly key: GuardKey;
  /** A copy of the test venue that the policy does not list. */
  readonly unlistedVenueId: string;
}

/**
 * A run's own copy of the test oracle, and a copy of the guard bound to it in place of the real feed,
 * with the user's policy set on it. Anyone can set the copy's prices, so no other run shares it.
 */
export interface OracleRun extends E2eRun {
  readonly oracleId: string;
}

/** The issuer's SDEX offer as the network left it: its ID and the ledger that applied it. */
export interface SentOffer {
  readonly offerId: string;
  readonly ledger: number;
}
