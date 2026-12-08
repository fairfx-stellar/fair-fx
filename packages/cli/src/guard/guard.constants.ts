import { QUOTE_USAGE } from '../quote/index.ts';

/** The options of the guard commands, each with a value. Which ones a command takes is in its schema. */
export const GUARD_OPTIONS = {
  owner: { type: 'string' },
  pair: { type: 'string' },
  direction: { type: 'string' },
  network: { type: 'string' },
  amount: { type: 'string' },
  out: { type: 'string' },
} as const;

/** How the CLI is called, shown when the call is wrong. */
export const GUARD_USAGE = [
  QUOTE_USAGE,
  'usage: fairfx policy show --owner G... --pair USDC/EURC [--direction ...] [--network ...]',
  'usage: fairfx floor --owner G... --pair USDC/EURC --amount 100 [--direction ...] [--network ...]',
  'usage: fairfx check --owner G... --pair USDC/EURC --amount 100 --out 91.8 [--direction ...] [--network ...]',
].join('\n');

/** The weekday a weekly window counts from, then the rest of the week: windows start Monday 00:00 UTC. */
export const WEEKDAYS: readonly string[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const SECONDS_PER_DAY = 86_400;
export const SECONDS_PER_HOUR = 3600;
export const SECONDS_PER_MINUTE = 60;
