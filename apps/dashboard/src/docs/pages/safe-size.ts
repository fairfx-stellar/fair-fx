import { ApiPath } from '@fair-fx/api-schema';
import { MEASURED } from '../docs.constants.ts';
import type { DocPage } from '../docs.types.ts';
import { requestSample } from '../request-sample.ts';
import { BAD_REQUEST, INTERNAL, NO_RUN, RATE_LIMITED, RUN_FIELDS } from './answers.constants.ts';

export const SAFE_SIZE: DocPage = {
  slug: 'safe-size',
  title: 'Safe size',
  endpoint: ApiPath.SafeSize,
  lead: 'The largest swap each venue takes inside a limit, in the latest run.',
  blocks: [
    {
      kind: 'terms',
      title: 'Parameters, all required',
      terms: [
        { name: 'pair', text: 'USDC/EURC' },
        { name: 'direction', text: 'base_to_quote or quote_to_base' },
        { name: 'max_shortfall_bps', text: 'Your limit: 100 is 1% less than the FX rate. A whole number up to 10000' },
      ],
    },
    { kind: 'terms', title: 'When it cannot answer', tone: 'danger', terms: [BAD_REQUEST, RATE_LIMITED, INTERNAL, NO_RUN] },
    {
      kind: 'terms',
      title: 'What the answer says',
      terms: [
        ...RUN_FIELDS,
        { name: 'safe_size', text: 'The largest measured size inside the limit, with every smaller one inside it too. 0 when not even the smallest is, and when nothing can be judged' },
      ],
    },
    {
      kind: 'text',
      paragraphs: ['It is one of the measured sizes and never one in between, since nothing was asked there. A quote is not a trade: hold a swap to your limit with [the guard](/docs/swap-through-the-guard).'],
    },
  ],
  aside: [
    requestSample(ApiPath.SafeSize, { pair: 'USDC/EURC', direction: 'base_to_quote', max_shortfall_bps: '100' }),
    {
      kind: 'code',
      title: '200, shortened',
      language: 'json',
      measured: MEASURED,
      code: `{
  "run_time": "2026-12-22T08:41:15.143Z",
  "stale": false,
  "reference_state": "fresh",
  "max_shortfall_bps": 100,
  "venues": [{
    "venue": "aquarius",
    "safe_size": "10000"
  }, {
    "venue": "sdex",
    "safe_size": "50000"
  }, {
    "venue": "soroswap",
    "safe_size": "0"
  }]
}`,
    },
  ],
};
