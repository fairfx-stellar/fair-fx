import { Direction, swapAssets, VenueId } from '@fair-fx/core';
import type { SwapActivity } from '@fair-fx/dashboard/activity';
import { TESTNET, TESTNET_PAIRS } from '@fair-fx/dashboard/chain';
import { type Attempt, AttemptPhase, runSwap, type SwapPlan, type SwapTools } from '@fair-fx/dashboard/swap';
import { buildGuardSwapper, buildPathPayer, buildSwapPorts } from '@fair-fx/sdk/testing';
import { Account, Operation, TransactionBuilder } from '@stellar/stellar-sdk';

const ACCOUNT = 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y';

/** The transaction the network applies in `runOneSwap`. */
export const SWAP_HASH = 'c'.repeat(64);
const APPLIED = { transaction: { hash: SWAP_HASH, ledger: 7 }, received: 918_500_000n };

/** 100 USDC on SDEX, with the floor `buildGuardContract` gives for it. */
export function buildSwapPlan(over: Partial<SwapPlan> = {}): SwapPlan {
  return {
    account: ACCOUNT, walletName: 'Varial', direction: Direction.BaseToQuote, ...swapAssets(TESTNET_PAIRS[0]!, Direction.BaseToQuote),
    amount: '100', venue: VenueId.Sdex, pays: '91.8500000', fair: '92.0386562', floor: '91.5784630', limitBps: 50, balance: '12400', ...over,
  };
}

/** Any transaction of the account that holds for `seconds`. */
export function buildAnyTransaction(seconds: number): string {
  return new TransactionBuilder(new Account(ACCOUNT, '1'), { fee: '100', networkPassphrase: TESTNET.passphrase })
    .addOperation(Operation.bumpSequence({ bumpTo: '1' }))
    .setTimeout(seconds)
    .build()
    .toXDR();
}

interface OneSwap {
  readonly tools?: Partial<SwapTools>;
  readonly plan?: SwapPlan;
  /** What the network does with the payment once it is signed. */
  readonly sending?: () => Promise<typeof APPLIED>;
  /** How long the transaction holds. */
  readonly seconds?: number;
  /** Whether the person leaves when the swap comes to `phase`. */
  readonly leave?: (phase: AttemptPhase) => boolean;
}

/** Runs one swap, and gives its end with every phase, everything kept in the activity and everything that was sent. */
export async function runOneSwap({ tools: other, plan = buildSwapPlan(), sending = () => Promise.resolve(APPLIED), seconds = 30, leave }: OneSwap = {}) {
  const [kept, sent, phases]: [SwapActivity[], string[], AttemptPhase[]] = [[], [], []];
  const leaving = new AbortController();
  const tools: SwapTools = {
    signer: (xdr) => Promise.resolve(xdr),
    portsFor: (sign) => {
      const signs = async () => void sent.push(await sign(buildAnyTransaction(seconds), TESTNET.passphrase));

      return buildSwapPorts(
        { pathPayer: buildPathPayer(() => signs().then(sending)) },
        buildGuardSwapper((swap) => signs().then(() => buildGuardSwapper().swap(swap))),
      );
    },
    isSame: () => Promise.resolve(true),
    keep: (entry) => void kept.push(entry),
    lookUp: () => Promise.resolve(null),
    rest: () => Promise.resolve(false),
    now: () => new Date(),
    ...other,
  };
  const attempt: Attempt = { id: 'one', at: '2026-12-22T09:00:00.000Z', plan, phase: AttemptPhase.Checking, asked: null, signedAt: null, end: null };
  const last: { end: Attempt['end'] } = { end: null };
  await runSwap(attempt, tools, leaving.signal, ({ phase, end }) => {
    phases.push(...(phase === undefined ? [] : [phase]));
    if (phase !== undefined && leave?.(phase) === true) {
      leaving.abort();
    }

    last.end = end ?? last.end;
  });

  return { end: last.end, kept, sent, phases };
}
