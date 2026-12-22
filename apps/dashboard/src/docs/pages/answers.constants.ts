import { MEASURED } from '../docs.constants.ts';
import type { CodeSample, Term } from '../docs.types.ts';

/** The request the examples of the rates ask. */
export const RATES_QUERY = { pair: 'USDC/EURC', direction: 'base_to_quote', amount: '10000' } as const;

export const RATES_ANSWER: CodeSample = {
  kind: 'code',
  title: '200, shortened',
  language: 'json',
  measured: MEASURED,
  code: `{
  "run_time": "2026-12-22T08:36:13.484Z",
  "stale": false,
  "reference_state": "fresh",
  "reference": {
    "symbol": "EUR",
    "rate": "1.07058611981771"
  },
  "venues": [{
    "venue": "sdex",
    "status": "ok",
    "amount_out": "9351.8893973",
    "shortfall_bps": -12
  }, …]
}`,
};

/** What every endpoint can answer in the place of its data. */
export const BAD_REQUEST: Term = { name: '400', text: 'A parameter is missing, unknown or wrong' };
export const RATE_LIMITED: Term = { name: '429', text: 'Over 120 requests a minute. Wait `retry-after` seconds' };
export const INTERNAL: Term = { name: '500', text: 'The API failed. Try again later' };
export const NO_RUN: Term = { name: '503', text: 'No run is stored yet' };

/** What the answers of one run have in common. */
export const RUN_FIELDS: readonly Term[] = [
  { name: 'run_time', text: 'When the run started' },
  { name: 'stale', text: 'true once the run is more than 15 minutes old: do not act on it' },
  { name: 'reference_state', text: 'fresh, closed while the FX market is closed, or unknown when there is no FX rate to use' },
];
