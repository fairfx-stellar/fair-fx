import type { DocPage } from '../docs.types.ts';

export const SWAP: DocPage = {
  slug: 'swap',
  title: 'swap',
  lead: 'Swaps under a limit kept by fx_guard, signed by the account that pays. It gives back the swap, or why it was refused. Testnet is the one network with a guard.',
  blocks: [
    {
      kind: 'code',
      title: 'The function',
      language: 'typescript',
      code: `function swap(
  ports: SwapPorts,
  pairs: readonly Pair[],
  request: SwapRequest,
): Promise<SwapReport>`,
    },
    {
      kind: 'text',
      paragraphs: ['A whole example is under [Swap through the guard](/docs/swap-through-the-guard), in TypeScript. Through `soroswap` it is `guardedSwap`, through `sdex` it is `floorSwap`. Both can be called by themselves.'],
    },
    {
      kind: 'text',
      title: 'Who signs',
      paragraphs: ['`liveSwapPorts(endpoints, signer)` takes a function that signs. It is only called once the guard has agreed, so a refusal never opens a wallet. The SDK holds no key.'],
    },
    { kind: 'code', title: 'A signer', language: 'typescript', code: 'type Signer = (transactionXdr: string, networkPassphrase: string) => Promise<string>;' },
    {
      kind: 'terms',
      title: 'The request',
      terms: [
        { name: 'owner', text: 'The account whose limit holds, `G...`' },
        { name: 'user', text: 'The account that signs, pays and is paid. Often the same' },
        { name: 'pair', text: '`USDC/EURC`' },
        { name: 'direction', text: '`Direction.BaseToQuote` pays USDC, `Direction.QuoteToBase` pays EURC' },
        { name: 'amount', text: 'A string in whole units of the token you pay' },
        { name: 'venue', text: '`VenueId.Soroswap` or `VenueId.Sdex`. Another one throws a `RequestError`' },
      ],
    },
    {
      kind: 'terms',
      title: 'The outcome',
      terms: [
        { name: 'swap', text: 'It went through. Has the fields below' },
        { name: 'refusal', text: 'It did not, and this says why, such as `BelowFloor`' },
        { name: 'sent', text: 'Beside a refusal: the transaction the network applied and undid. The fee was paid. Without it nothing was signed or sent' },
      ],
    },
    {
      kind: 'terms',
      title: 'A swap that went through',
      terms: [
        { name: 'spent', text: 'What left the account, read from its balance' },
        { name: 'received', text: 'What reached it, read from its balance' },
        { name: 'floor', text: 'What it was held to: the `floor`, the `limitBps`, the worth at the FX rate as `refOut`, and whether the market was closed' },
        { name: 'shortfallBps', text: 'A bigint: how much less than the FX rate came, 100n for 1%' },
        { name: 'transaction', text: 'Its `hash` and `ledger`' },
      ],
    },
    {
      kind: 'text',
      title: 'Ask before you swap',
      paragraphs: ['`guardFloor` gives the least the limit accepts for an amount, `guardCheck` whether it would accept a payout, and `showPolicy` the limit itself. They take `liveGuardPorts(endpoints)` and sign nothing. `setPolicy` sets a limit, as under [Set a limit](/docs/set-a-limit).'],
    },
  ],
};
