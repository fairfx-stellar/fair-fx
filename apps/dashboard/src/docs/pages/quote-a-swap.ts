import { ApiPath } from '@fair-fx/api-schema';
import { MEASURED } from '../docs.constants.ts';
import type { DocPage } from '../docs.types.ts';
import { requestSample } from '../request-sample.ts';
import { RATES_ANSWER, RATES_QUERY } from './answers.constants.ts';

export const QUOTE_A_SWAP: DocPage = {
  slug: 'quote-a-swap',
  title: 'Quote a swap',
  lead: 'Ask every venue what it would pay for one swap now, and see how that compares with the FX rate. It reads Mainnet, sends nothing and needs no key.',
  blocks: [
    {
      kind: 'tabs',
      tabs: [
        {
          label: 'CLI',
          blocks: [
            { kind: 'code', title: 'Terminal', language: 'shell', code: 'pnpm fairfx quote --pair USDC/EURC --amount 10000' },
            {
              kind: 'code',
              title: 'What it prints',
              language: 'output',
              measured: MEASURED,
              code: `USDC/EURC base_to_quote, 10000.0000000 USDC to EURC
Reference EUR 1.07058611981771 USD, set 2026-12-22T08:35:00.000Z, 261 s old at ledger 66127473
Reference state: fresh
At the FX rate: 9340.6777977 EURC
sdex      9351.5028307 EURC  0.11% more (+10.8250330 EURC)
soroswap  4144.2672011 EURC  55.64% less (-5196.4105966 EURC)
aquarius  9309.9048334 EURC  0.33% less (-30.7729643 EURC)
Quotes, not executed trades. Assumes 1 USDC = 1 USD and 1 EURC = 1 EUR.`,
              phone: {
                title: 'What it prints, shortened',
                code: `USDC/EURC base_to_quote
Reference state: fresh
At the FX rate: 9340.6777977 EURC
sdex      9351.5028307  0.11% more
soroswap  4144.2672011  55.64% less
aquarius  9309.9048334  0.33% less`,
              },
            },
            {
              kind: 'terms',
              terms: [
                { name: '--pair', text: 'USDC/EURC' },
                { name: '--amount', text: 'In whole units of the token you pay' },
                { name: '--direction', text: 'base_to_quote, or quote_to_base for EURC to USDC' },
                { name: '--network', text: 'mainnet unless you say testnet' },
              ],
            },
          ],
        },
        {
          label: 'TypeScript',
          blocks: [
            {
              kind: 'code',
              title: 'quote.ts',
              language: 'typescript',
              code: `import { Direction, liveQuotePorts, Network, quoteVenues } from '@fair-fx/sdk';
import { loadConfig } from '@fair-fx/sdk/node';

const config = await loadConfig('../fair-fx/config', Network.Mainnet);
const report = await quoteVenues(liveQuotePorts(config.endpoints), config.pairs, {
  pair: 'USDC/EURC',
  direction: Direction.BaseToQuote,
  amount: '10000',
});

console.log(report.referenceState, report.fxAmountOut);
for (const { venue, amountOut, shortfallBps } of report.venues) {
  console.log(venue, amountOut, shortfallBps);
}`,
            },
            {
              kind: 'code',
              title: 'What it prints',
              language: 'output',
              measured: MEASURED,
              code: 'fresh 9342.7878531\nsdex 9352.6632122 -10n\nsoroswap 4144.2672011 5565n\naquarius 9309.9001525 36n',
            },
            { kind: 'text', paragraphs: ['The last number is how much less than the FX rate the venue pays, in hundredths of a percent. [quoteVenues](/docs/quote-venues) has every field.'] },
          ],
        },
        {
          label: 'HTTP',
          blocks: [
            requestSample(ApiPath.Rates, RATES_QUERY),
            RATES_ANSWER,
            { kind: 'text', paragraphs: ['The API answers from the latest run, up to 5 minutes old, and only for the sizes that are measured. [Rates](/docs/rates) has every parameter.'] },
          ],
        },
      ],
    },
  ],
};
