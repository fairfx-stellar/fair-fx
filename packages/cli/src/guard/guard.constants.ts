import { QUOTE_USAGE } from '../quote/index.ts';

/** The options of the guard commands, each with a value. Which ones a command takes is in its schema. */
export const GUARD_OPTIONS = {
  owner: { type: 'string' },
  pair: { type: 'string' },
  direction: { type: 'string' },
  network: { type: 'string' },
  amount: { type: 'string' },
  out: { type: 'string' },
  'max-shortfall-bps': { type: 'string' },
  'max-amount': { type: 'string' },
  'max-oracle-age': { type: 'string' },
  closed: { type: 'string' },
  'closed-limit-bps': { type: 'string' },
  venues: { type: 'string' },
  venue: { type: 'string' },
} as const;

/** How the CLI is called, shown when the call is wrong. */
export const GUARD_USAGE = [
  QUOTE_USAGE,
  'usage: fairfx policy show --owner G... --pair USDC/EURC [--direction ...] [--network ...]',
  'usage: FAIRFX_SECRET_KEY=S... fairfx policy set --pair USDC/EURC --max-shortfall-bps 50 --max-amount 1000 --network testnet',
  '         [--venues C...,C...] [--closed refuse|limit|none] [--closed-limit-bps 300] [--max-oracle-age 900] [--owner G...] [--direction ...]',
  'usage: fairfx floor --owner G... --pair USDC/EURC --amount 100 [--direction ...] [--network ...]',
  'usage: fairfx check --owner G... --pair USDC/EURC --amount 100 --out 91.8 [--direction ...] [--network ...]',
  'usage: FAIRFX_SECRET_KEY=S... fairfx swap --owner G... --pair USDC/EURC --amount 100 --venue soroswap|sdex --network testnet [--direction ...]',
].join('\n');

/** The weekday a weekly window counts from, then the rest of the week: windows start Monday 00:00 UTC. */
export const WEEKDAYS: readonly string[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const SECONDS_PER_DAY = 86_400;
export const SECONDS_PER_HOUR = 3600;
export const SECONDS_PER_MINUTE = 60;

/** The variable that holds the secret key `policy set` and `swap` sign with. Read by the CLI only, never printed. */
export const SECRET_KEY_VARIABLE = 'FAIRFX_SECRET_KEY';

/** Said after a Mode B refusal the network applied: `destMin` failed the payment, the guard took no part in it. */
export const DEST_MIN_LINE = 'The network failed the path payment at its destMin, set to the floor: the guard takes no part in the payment';
