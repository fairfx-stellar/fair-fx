import { ApiPath } from '@fair-fx/api-schema';
import { MEASURED } from '../docs.constants.ts';
import type { DocPage } from '../docs.types.ts';
import { requestSample } from '../request-sample.ts';
import { BAD_REQUEST, INTERNAL, RATE_LIMITED } from './answers.constants.ts';

export const HISTORY: DocPage = {
  slug: 'history',
  title: 'History',
  endpoint: ApiPath.History,
  lead: 'What one venue answered for one size, run after run, over at most 7 days.',
  blocks: [
    {
      kind: 'terms',
      title: 'Parameters, all required',
      terms: [
        { name: 'pair', text: 'USDC/EURC' },
        { name: 'direction', text: 'base_to_quote or quote_to_base' },
        { name: 'venue', text: 'sdex, soroswap or aquarius' },
        { name: 'amount', text: 'A measured size: 100, 250, 500 up to 100000' },
        { name: 'from', text: 'The start: a day, which begins at midnight UTC, or a time such as `2026-12-22T08:00:00Z`' },
        { name: 'to', text: 'The end, written the same way and not included. At most 7 days after from' },
      ],
    },
    { kind: 'terms', title: 'When it cannot answer', tone: 'danger', terms: [BAD_REQUEST, RATE_LIMITED, INTERNAL] },
    {
      kind: 'terms',
      title: 'What a point says',
      terms: [
        { name: 'run_time', text: 'When the run started. Runs are 5 minutes apart, the oldest first' },
        { name: 'reference_state', text: 'fresh, closed or unknown. Only the first two have a shortfall' },
        { name: 'status', text: 'ok, no_route or error, the last two with a cause' },
        { name: 'amount_out', text: 'What the venue would pay, in whole units. null unless the status is ok' },
        { name: 'shortfall_bps', text: 'How much less than the FX rate that is: 100 is 1%. Below zero it is more' },
      ],
    },
    {
      kind: 'text',
      paragraphs: ['A range with no run has no points, and that is a 200. For more than 7 days ask again for each week, or take the [CSV](/docs/csv-export). The [History page](/pair/usdc-eurc/history) draws the same points.'],
    },
  ],
  aside: [
    requestSample(ApiPath.History, {
      pair: 'USDC/EURC',
      direction: 'base_to_quote',
      venue: 'sdex',
      amount: '10000',
      from: '2026-12-22T08:00:00Z',
      to: '2026-12-22T08:15:00Z',
    }),
    {
      kind: 'code',
      title: '200, shortened',
      language: 'json',
      measured: MEASURED,
      code: `{
  "venue": "sdex",
  "amount": "10000",
  "points": [{
    "run_time": "2026-12-22T08:01:14.221Z",
    "reference_state": "fresh",
    "status": "ok",
    "cause": null,
    "amount_out": "9364.8745465",
    "shortfall_bps": -8
  }, …]
}`,
    },
  ],
};
