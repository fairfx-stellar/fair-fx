/** The command this module runs: `fairfx quote`. */
export const QUOTE_COMMAND = 'quote';

/** The options of `fairfx quote`, each with a value. */
export const QUOTE_OPTIONS = {
  pair: { type: 'string' },
  direction: { type: 'string' },
  amount: { type: 'string' },
  network: { type: 'string' },
} as const;

/** How `fairfx quote` is called, shown when the call is wrong. */
export const QUOTE_USAGE =
  'usage: fairfx quote --pair USDC/EURC --amount 10000 [--direction base_to_quote|quote_to_base] [--network mainnet|testnet]';

/** Basis points in one percent. */
export const BPS_PER_PERCENT = 100n;

/** How wide the venue column is, so the amounts line up. */
export const VENUE_COLUMN_WIDTH = 10;

/** Milliseconds in a second, to turn the feed's Unix seconds into a date. */
export const MILLISECONDS_PER_SECOND = 1000;
