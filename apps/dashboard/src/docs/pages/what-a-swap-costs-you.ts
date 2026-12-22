import { MEASURED } from '../docs.constants.ts';
import type { DocPage } from '../docs.types.ts';

export const WHAT_A_SWAP_COSTS: DocPage = {
  slug: 'what-a-swap-costs-you',
  title: 'What a swap costs you',
  lead: 'A swap on Stellar pays what one pool or order book holds at that moment. That is not the FX rate, and nothing on the way tells you. The gap between the two is what the swap costs you.',
  blocks: [
    {
      kind: 'text',
      title: 'One swap, three answers',
      paragraphs: [
        `On ${MEASURED}, 08:39 UTC, one euro was 1.0706 dollars. At that rate 10,000 USDC is worth 9,340.68 EURC. The venues offered:`,
      ],
    },
    {
      kind: 'terms',
      terms: [
        { name: 'sdex', text: '9,351.50 EURC, 0.11% more than the FX rate' },
        { name: 'aquarius', text: '9,309.90 EURC, 0.33% less' },
        { name: 'soroswap', text: '4,144.27 EURC, 55.64% less' },
      ],
    },
    {
      kind: 'text',
      title: 'Why the size matters',
      paragraphs: [
        'A pool pays from what is in it. The more of it one swap takes, the worse the rate gets for the rest of that swap. A venue that is close to fair for 100 USDC can be far from it for 25,000.',
        'So FairFX asks every venue at ten sizes, from 100 to 100,000, both ways, every 5 minutes. The largest size that stays inside your limit is called the [safe size](/docs/safe-size).',
      ],
    },
    {
      kind: 'terms',
      title: 'The same things in the CLI and the API',
      terms: [
        { name: 'reference', text: 'The FX rate, read from the Reflector feed' },
        { name: 'shortfall', text: 'How much less than the FX rate a venue pays. Below zero it pays more' },
        { name: 'bps', text: 'The unit of a shortfall: 100 bps is 1%' },
        { name: 'policy', text: 'Your limit, as the fx_guard contract keeps it' },
        { name: 'floor', text: 'The least your limit lets a swap pay' },
      ],
    },
    {
      kind: 'text',
      title: 'When a quote is not judged',
      paragraphs: [
        'With no FX rate from the last 15 minutes the amount is shown, and nothing says whether it is fair. From Friday 21:00 to Sunday 22:00 UTC the FX market is taken to be closed: the rate does not move, and venues are compared with the last one.',
      ],
    },
    {
      kind: 'text',
      title: 'What FairFX does not promise',
      paragraphs: [
        'These are quotes, not trades, and FairFX does not guarantee a rate. A swap sent a moment later can pay another amount. One USDC counts as one dollar and one EURC as one euro, so a coin off its peg is part of the gap.',
        'Quotes are read from Mainnet. Swaps and limits run on Testnet for now. To see a quote yourself, [install the CLI](/docs/install-the-cli) or open the [overview](/overview).',
      ],
    },
  ],
};
