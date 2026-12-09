import type { Direction, Network } from '@fair-fx/sdk';

/** What `fairfx quote` is asked for on the command line. */
export interface QuoteArgs {
  /** `BASE/QUOTE`, for example `USDC/EURC`. */
  readonly pair: string;
  readonly direction: Direction;
  /** In whole units of the input token, as typed. */
  readonly amount: string;
  readonly network: Network;
}
