import { TESTNET } from '../../chain/index.ts';
import { MEASURED, OWNER } from '../docs.constants.ts';
import type { CodeSample, PlainBlock, TermList } from '../docs.types.ts';

/** Puts the key in the environment without showing it. */
export const READ_KEY: CodeSample = { kind: 'code', title: 'Terminal', language: 'shell', code: 'read -rs FAIRFX_SECRET_KEY && export FAIRFX_SECRET_KEY' };

export const POLICY_SET: readonly CodeSample[] = [
  {
    kind: 'code',
    title: 'Terminal',
    language: 'shell',
    code: `pnpm fairfx policy set \\
  --pair USDC/EURC \\
  --max-shortfall-bps 100 \\
  --max-amount 1000 \\
  --venues ${TESTNET.soroswapRouter} \\
  --network testnet`,
  },
  {
    kind: 'code',
    title: 'What it prints',
    language: 'output',
    code: `USDC/EURC base_to_quote (USDC to EURC), policy of ${OWNER}
Priced as: USD to EUR
Max shortfall: 100 bps
Closed hours: Fri 21:00 to Sun 22:00 UTC, every swap refused
Max oracle age: 900 s
Max amount in: 1000.0000000 USDC
Venues: ${TESTNET.soroswapRouter}
SET in ledger ..., transaction ...`,
  },
];

export const POLICY_FLAGS: TermList = {
  kind: 'terms',
  terms: [
    { name: '--max-shortfall-bps', text: 'How much less than the FX rate you accept: 100 is 1%' },
    { name: '--max-amount', text: 'The most one swap may pay, in whole units. 0 pauses the direction' },
    { name: '--venues', text: 'The contracts a guarded swap may call, with commas between, at most 8. The one above is the Soroswap router on Testnet. SDEX needs none' },
    { name: '--closed', text: 'What to do while the FX market is closed: refuse unless you say limit or none' },
    { name: '--closed-limit-bps', text: 'The limit in those hours. It goes with --closed limit, and only with it' },
    { name: '--max-oracle-age', text: 'How old the FX rate may be, in seconds: 900 unless you say otherwise, at least 360' },
    { name: '--direction', text: 'base_to_quote, or quote_to_base for EURC to USDC' },
    { name: '--owner', text: 'Optional: stops the command when the key is of another account' },
    { name: '--network', text: 'Has to be testnet: nothing is signed for mainnet' },
  ],
};

export const POLICY_TYPESCRIPT: readonly PlainBlock[] = [
  {
    kind: 'code',
    title: 'limit.ts',
    language: 'typescript',
    code: `import { Direction, liveGuardWritePorts, Network, setPolicy } from '@fair-fx/sdk';
import { keypairSigner, loadConfig } from '@fair-fx/sdk/node';

const { endpoints, pairs } = await loadConfig('../fair-fx/config', Network.Testnet);
const { account, signer } = keypairSigner(process.env.FAIRFX_SECRET_KEY ?? '');

const report = await setPolicy(liveGuardWritePorts(endpoints, signer), pairs, {
  owner: account,
  pair: 'USDC/EURC',
  direction: Direction.BaseToQuote,
  maxShortfallBps: 100,
  maxAmount: '1000',
  venues: [endpoints.soroswapRouter],
});

console.log(report.outcome);`,
  },
  {
    kind: 'text',
    paragraphs: [
      'The outcome has the transaction in `value`, or why the guard refused the limit in `refusal`. In a web app pass a function that asks the wallet to sign in the place of `signer`: it takes the transaction and the network, and gives the signed transaction back.',
    ],
  },
];

/** The reads of a limit, with what they really answered for one that was set on Testnet. */
export const ASK_THE_GUARD: readonly CodeSample[] = [
  { kind: 'code', title: 'The least it accepts for 100 USDC', language: 'shell', code: `pnpm fairfx floor --owner ${OWNER} --pair USDC/EURC --amount 100 --network testnet` },
  {
    kind: 'code',
    title: 'What it prints',
    language: 'output',
    measured: MEASURED,
    code: `USDC/EURC base_to_quote (USDC to EURC), policy of ${OWNER}
Amount in: 100.0000000 USDC
At the FX rate: 93.4278785 EURC, prices from 2026-12-22T08:40:00.000Z
Floor: 92.4935998 EURC, limit 100 bps, market open`,
  },
  { kind: 'code', title: 'Would it accept 91.80 EURC for them?', language: 'shell', code: `pnpm fairfx check --owner ${OWNER} --pair USDC/EURC --amount 100 --out 91.8 --network testnet` },
  {
    kind: 'code',
    title: 'What it prints',
    language: 'output',
    measured: MEASURED,
    code: `USDC/EURC base_to_quote (USDC to EURC), policy of ${OWNER}
Swap: 100.0000000 USDC for 91.8000000 EURC
REFUSED: BelowFloor, shortfall 175 bps, limit 100 bps, floor 92.4935998 EURC, market open`,
  },
  { kind: 'code', title: 'The limit itself', language: 'shell', code: `pnpm fairfx policy show --owner ${OWNER} --pair USDC/EURC --network testnet` },
];
