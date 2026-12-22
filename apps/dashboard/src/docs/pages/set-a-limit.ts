import type { DocPage } from '../docs.types.ts';
import { ASK_THE_GUARD, POLICY_FLAGS, POLICY_SET, POLICY_TYPESCRIPT, READ_KEY } from './set-a-limit.samples.ts';

export const SET_A_LIMIT: DocPage = {
  slug: 'set-a-limit',
  title: 'Set a limit',
  lead: 'Say how far below the FX rate a swap may pay. The fx_guard contract keeps the limit for your account, one per direction, and only your account can change it. It runs on Testnet for now.',
  blocks: [
    {
      kind: 'tabs',
      tabs: [
        {
          label: 'CLI',
          blocks: [
            { kind: 'text', paragraphs: ['It signs with the secret key of a Testnet account. This way the key is neither shown nor kept in the history of your terminal: paste it, then press Enter.'] },
            READ_KEY,
            ...POLICY_SET,
            POLICY_FLAGS,
          ],
        },
        { label: 'TypeScript', blocks: POLICY_TYPESCRIPT },
      ],
    },
    {
      kind: 'text',
      title: 'Over the weekend',
      paragraphs: [
        'From Friday 21:00 to Sunday 22:00 UTC the FX rate does not move. Unless you choose otherwise the guard refuses every swap in those hours. `--closed limit --closed-limit-bps 300` allows a gap of 3% in them, and `--closed none` treats them like any other hour.',
      ],
    },
    {
      kind: 'text',
      title: 'See what it allows',
      paragraphs: ['These read the contract and send nothing. They need no key, only the account that set the limit.'],
    },
    ...ASK_THE_GUARD,
    {
      kind: 'text',
      title: 'Pause or change it',
      paragraphs: [
        'Setting a limit again replaces the one before. A `--max-amount` of 0 pauses the direction: every swap in it is refused. The [Limits page](/limits) does the same with your wallet, without a key in a terminal. Next: [swap through the guard](/docs/swap-through-the-guard).',
      ],
    },
  ],
};
