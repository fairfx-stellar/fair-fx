import { OWNER } from '../docs.constants.ts';
import type { DocPage } from '../docs.types.ts';
import { READ_KEY } from './set-a-limit.samples.ts';

export const SWAP_THROUGH_THE_GUARD: DocPage = {
  slug: 'swap-through-the-guard',
  title: 'Swap through the guard',
  lead: 'Swap under the limit you set. You get at least what it allows, or the swap is undone and your money stays with you. It runs on Testnet for now, through Soroswap or SDEX.',
  blocks: [
    {
      kind: 'text',
      title: 'What you need first',
      paragraphs: [
        'A [limit](/docs/set-a-limit) for the direction: without one the guard refuses every swap. For Soroswap the limit has to name the Soroswap router. Your account needs some XLM for the fee, the Testnet USDC or EURC it pays with, and a trustline for the one it gets. Those tokens are not the ones of Mainnet: their issuers are in `config/pairs.json`.',
      ],
    },
    {
      kind: 'tabs',
      tabs: [
        {
          label: 'CLI',
          blocks: [
            { kind: 'text', paragraphs: ['Paste the secret key of the account that pays, then press Enter.'] },
            READ_KEY,
            { kind: 'code', title: 'Terminal', language: 'shell', code: `pnpm fairfx swap --owner ${OWNER} --pair USDC/EURC --amount 100 --venue soroswap --network testnet` },
            {
              kind: 'code',
              title: 'When it went through',
              language: 'output',
              code: `USDC/EURC base_to_quote (USDC to EURC), policy of ${OWNER}
Swap: 100.0000000 USDC to EURC through soroswap, signed by ${OWNER}
ALLOWED: spent ... USDC, received ... EURC, shortfall ... bps, limit 100 bps, floor ... EURC, market open
SENT in ledger ..., transaction ...`,
            },
            {
              kind: 'code',
              title: 'When your limit stopped it',
              language: 'output',
              code: `USDC/EURC base_to_quote (USDC to EURC), policy of ${OWNER}
Swap: 100.0000000 USDC to EURC through soroswap, signed by ${OWNER}
REFUSED: BelowFloor, nothing was signed or sent`,
            },
            {
              kind: 'terms',
              terms: [
                { name: '--owner', text: 'The account whose limit holds. The key may be of another account, which pays and is paid' },
                { name: '--pair', text: 'USDC/EURC' },
                { name: '--amount', text: 'In whole units of the token you pay' },
                { name: '--venue', text: 'soroswap or sdex. Aquarius is quoted, but not swapped through yet' },
                { name: '--direction', text: 'base_to_quote, or quote_to_base for EURC to USDC' },
                { name: '--network', text: 'Has to be testnet: nothing is signed for mainnet' },
              ],
            },
          ],
        },
        {
          label: 'TypeScript',
          blocks: [
            {
              kind: 'code',
              title: 'swap.ts',
              language: 'typescript',
              code: `import { Direction, liveSwapPorts, Network, swap, VenueId } from '@fair-fx/sdk';
import { keypairSigner, loadConfig } from '@fair-fx/sdk/node';

const { endpoints, pairs } = await loadConfig('../fair-fx/config', Network.Testnet);
const { account, signer } = keypairSigner(process.env.FAIRFX_SECRET_KEY ?? '');

const { outcome } = await swap(liveSwapPorts(endpoints, signer), pairs, {
  owner: account,
  user: account,
  pair: 'USDC/EURC',
  direction: Direction.BaseToQuote,
  amount: '100',
  venue: VenueId.Soroswap,
});

if ('swap' in outcome) {
  console.log(outcome.swap.received, outcome.swap.transaction.hash);
} else {
  console.log('Undone or never sent:', outcome.refusal);
}`,
            },
            { kind: 'text', paragraphs: ['[swap](/docs/swap) has every field, and [Errors](/docs/errors) every refusal.'] },
          ],
        },
      ],
    },
    {
      kind: 'terms',
      title: 'What holds the limit',
      terms: [
        { name: 'soroswap', text: 'The fx_guard contract makes the swap and counts what arrived. If that is under the floor, the whole transaction is undone' },
        { name: 'sdex', text: 'The guard gives the floor, and the payment asks the network for at least that much. The network undoes a payment that would bring less' },
      ],
    },
    {
      kind: 'text',
      title: 'What a refused swap costs',
      paragraphs: [
        'Mostly nothing: the guard is asked before anything is signed, so the refusal comes first. When the rate falls between that moment and the ledger, the transaction is applied and undone. Then the network fee is paid, and nothing else has moved.',
      ],
    },
  ],
};
