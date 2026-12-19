import type { Direction, Network, PinnedAsset } from '@fair-fx/core';

/** Two pinned tokens quoted against each other. */
export interface ApiPair {
  /** `BASE/QUOTE`, for example `USDC/EURC`: the `pair` parameter of the other endpoints. */
  readonly pair: string;
  readonly base: PinnedAsset;
  readonly quote: PinnedAsset;
}

/** `GET /v1/pairs`: what the collector quotes. */
export interface PairsResponse {
  readonly network: Network;
  /** The sizes quoted, in whole units of the input token, smallest first. An `amount` parameter is one of them. */
  readonly ladder: readonly string[];
  readonly directions: readonly Direction[];
  readonly pairs: readonly ApiPair[];
}
