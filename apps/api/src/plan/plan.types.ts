import type { Fiat, Network, Pair } from '@fair-fx/core';

/** A pair the API serves, with the currency whose feed price its quotes are compared with. */
export interface PlannedPair {
  readonly pair: Pair;
  readonly referenceFiat: Fiat;
}

/** What the API serves: the pairs and the ladder the collector quotes, from `config/pairs.json`. */
export interface ApiPlan {
  readonly network: Network;
  /** In whole units of the input token, smallest first. */
  readonly ladder: readonly bigint[];
  readonly pairs: readonly PlannedPair[];
}
