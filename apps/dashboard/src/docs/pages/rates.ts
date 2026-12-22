import { ApiPath, ReferencePath } from '@fair-fx/api-schema';
import type { DocPage } from '../docs.types.ts';
import { requestSample, requestUrl } from '../request-sample.ts';
import { BAD_REQUEST, INTERNAL, NO_RUN, RATE_LIMITED, RATES_ANSWER, RATES_QUERY, RUN_FIELDS } from './answers.constants.ts';

export const RATES: DocPage = {
  slug: 'rates',
  title: 'Rates',
  endpoint: ApiPath.Rates,
  lead: 'What each venue paid for one size in the latest run, with the FX rate it is compared with.',
  blocks: [
    {
      kind: 'terms',
      title: 'Parameters, all required',
      terms: [
        { name: 'pair', text: 'USDC/EURC' },
        { name: 'direction', text: 'base_to_quote or quote_to_base' },
        { name: 'amount', text: 'A measured size: 100, 250, 500 up to 100000' },
      ],
    },
    { kind: 'terms', title: 'When it cannot answer', tone: 'danger', terms: [BAD_REQUEST, RATE_LIMITED, INTERNAL, NO_RUN] },
    {
      kind: 'terms',
      title: 'What the answer says',
      terms: [
        ...RUN_FIELDS,
        { name: 'reference', text: 'The FX rate: dollars for one euro, and when the feed set it. null when the run read none' },
        { name: 'status', text: 'ok, no_route or error. Only ok has an amount, the others a cause' },
        { name: 'amount_out', text: 'What the venue would pay, in whole units, as a string' },
        { name: 'shortfall_bps', text: 'How much less than the FX rate that is: 100 is 1%. Below zero it is more' },
      ],
    },
    {
      kind: 'text',
      title: 'The whole API',
      paragraphs: [
        `Every endpoint is a GET, with no key and no account, and a page on any site may call it. [/v1/pairs](${requestUrl(ApiPath.Pairs, {})}) lists the pairs and the sizes, and [/v1/health](${requestUrl(ApiPath.Health, {})}) says when the latest run was. The API [describes every field itself](${requestUrl(ReferencePath.Page, {})}), also as [OpenAPI](${requestUrl(ReferencePath.Document, {})}).`,
      ],
    },
  ],
  aside: [requestSample(ApiPath.Rates, RATES_QUERY), RATES_ANSWER],
};
