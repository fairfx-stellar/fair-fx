import type { DocPage } from '../docs.types.ts';

export const QUOTE_VENUES: DocPage = {
  slug: 'quote-venues',
  title: 'quoteVenues',
  lead: 'Asks every venue what it would pay for one swap, and compares each answer with the FX rate. It reads only: nothing is signed or sent.',
  blocks: [
    {
      kind: 'code',
      title: 'The function',
      language: 'typescript',
      code: `function quoteVenues(
  ports: QuotePorts,
  pairs: readonly Pair[],
  request: QuoteRequest,
): Promise<QuoteReport>`,
    },
    {
      kind: 'text',
      paragraphs: ['`liveQuotePorts(endpoints)` gives the ports for a network, and `loadConfig` from `@fair-fx/sdk/node` reads the endpoints and the pairs from the `config` folder of the repository. A whole example is under [Quote a swap](/docs/quote-a-swap), in TypeScript. The SDK is [linked from the source code](/docs/install-the-cli#use-the-sdk), since it is not on npm yet.'],
    },
    {
      kind: 'terms',
      title: 'The request',
      terms: [
        { name: 'pair', text: '`USDC/EURC`, as in `config/pairs.json`' },
        { name: 'direction', text: '`Direction.BaseToQuote` pays USDC, `Direction.QuoteToBase` pays EURC' },
        { name: 'amount', text: 'A string in whole units of the token you pay: `10000`, `2.5`. Any amount, not only the measured sizes' },
      ],
    },
    {
      kind: 'terms',
      title: 'The report',
      terms: [
        { name: 'pair, direction', text: 'What was asked' },
        { name: 'input, output', text: 'The token that is paid and the one that comes back' },
        { name: 'amountIn', text: 'The amount, with every decimal of the token' },
        { name: 'fxAmountOut', text: 'What the amount is worth at the FX rate. `null` when there is no rate to use' },
        { name: 'referenceState', text: '`fresh`, `closed` while the FX market is closed, or `unknown`' },
        { name: 'references', text: 'The price of each currency as the feed gave it, or why it could not be read' },
        { name: 'ledger', text: 'The latest ledger, whose time says how old the prices are' },
        { name: 'venues', text: 'One answer per venue' },
      ],
    },
    {
      kind: 'terms',
      title: 'One venue',
      terms: [
        { name: 'venue', text: '`sdex`, `soroswap` or `aquarius`' },
        { name: 'amountOut', text: 'What it would pay, in whole units. `null` when it gave no price' },
        { name: 'shortfallBps', text: 'A bigint: how much less than the FX rate that is, 100n for 1%. Below zero it is more' },
        { name: 'shortfallAmount', text: 'The same gap in the token you get' },
        { name: 'comparison', text: '`measured`, or why there is no gap: `no_quote`, `no_reference` or `not_measurable`' },
        { name: 'quote', text: 'The answer itself. Its `status` is `ok`, `no_route` or `error`, the last two with a `cause`' },
      ],
    },
    {
      kind: 'text',
      title: 'When it throws',
      paragraphs: ['Only a `RequestError`, for a pair that is not configured or an amount that is not above zero. A venue that fails is an answer with the status `error`, and the others still come. [Errors](/docs/errors) has the causes.'],
    },
  ],
};
