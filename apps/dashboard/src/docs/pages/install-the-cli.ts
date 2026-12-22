import { REPOSITORY } from '../../view/pages.constants.ts';
import { MEASURED } from '../docs.constants.ts';
import type { DocPage } from '../docs.types.ts';

export const INSTALL: DocPage = {
  slug: 'install-the-cli',
  title: 'Install the CLI',
  lead: 'The CLI and the SDK are not on npm yet: you run them from the source code. You need git, Node 26 and pnpm 12.',
  blocks: [
    {
      kind: 'code',
      title: 'Terminal',
      language: 'shell',
      code: `git clone ${REPOSITORY}.git\ncd fair-fx\npnpm install\npnpm --filter "@fair-fx/cli..." build`,
    },
    {
      kind: 'text',
      title: 'Try it',
      paragraphs: ['Run every command from the `fair-fx` folder. This one reads Mainnet, sends nothing and needs no key. With `pnpm --silent fairfx` pnpm leaves out its own first line.'],
    },
    { kind: 'code', title: 'Terminal', language: 'shell', code: 'pnpm fairfx quote --pair USDC/EURC --amount 100 --direction quote_to_base' },
    {
      kind: 'code',
      title: 'What it prints',
      language: 'output',
      measured: MEASURED,
      code: `USDC/EURC quote_to_base, 100.0000000 EURC to USDC
Reference EUR 1.07032461165680 USD, set 2026-12-22T08:45:00.000Z, 46 s old at ledger 66127550
Reference state: fresh
At the FX rate: 107.0324611 USDC
sdex      106.7330754 USDC  0.28% less (-0.2993857 USDC)
soroswap  104.9719260 USDC  1.93% less (-2.0605351 USDC)
aquarius  106.5431594 USDC  0.46% less (-0.4893017 USDC)
Quotes, not executed trades. Assumes 1 EURC = 1 EUR and 1 USDC = 1 USD.`,
      phone: {
        title: 'What it prints, shortened',
        code: `USDC/EURC quote_to_base
Reference state: fresh
At the FX rate: 107.0324611 USDC
sdex      106.7330754  0.28% less
soroswap  104.9719260  1.93% less
aquarius  106.5431594  0.46% less`,
      },
    },
    {
      kind: 'terms',
      title: 'The commands',
      terms: [
        { name: 'quote', text: 'What each venue would pay now. [Quote a swap](/docs/quote-a-swap)' },
        { name: 'policy set', text: 'Sets your limit. It signs, on Testnet only. [Set a limit](/docs/set-a-limit)' },
        { name: 'policy show', text: 'The limit an account has set' },
        { name: 'floor', text: 'The least that limit accepts for an amount' },
        { name: 'check', text: 'Whether that limit would accept a payout' },
        { name: 'swap', text: 'Swaps under the limit. It signs, on Testnet only. [Swap through the guard](/docs/swap-through-the-guard)' },
      ],
    },
    {
      kind: 'text',
      title: 'When something is wrong',
      paragraphs: ['A command exits with 1 when it is called the wrong way, when it fails, and when the guard refuses. A wrong call also prints how the command is used.'],
    },
    {
      kind: 'text',
      title: 'Use the SDK',
      paragraphs: ['Build it as above, then link it into your own project. The path leads to where you cloned the code.'],
    },
    { kind: 'code', title: 'Terminal, in your project', language: 'shell', code: 'pnpm add link:../fair-fx/packages/sdk' },
    { kind: 'text', paragraphs: ['Start with [quoteVenues](/docs/quote-venues). The [API](/docs/rates) needs no installation at all.'] },
  ],
};
