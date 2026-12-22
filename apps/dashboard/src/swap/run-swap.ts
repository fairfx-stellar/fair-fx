import { swap, type SwapRequest } from '@fair-fx/sdk';
import { TESTNET_PAIRS } from '../chain/index.ts';
import { type AskedToSign, type Attempt, AttemptPhase, EndKind, type SwapEnd, type SwapTools, UnsignedCause } from './attempt.types.ts';
import { carefulPorts } from './careful-ports.ts';
import { endAfterSigning, endBeforeSigning, endOfReport } from './swap-end.ts';
import { entryOf } from './swap-entry.ts';
import type { SwapPlan } from './swap.types.ts';
import { UnsignedError } from './unsigned.error.ts';
import { watchedSigner } from './watched-signer.ts';

/** The SDK's request for `plan`: the limit and the money are of the same account. */
export function requestOf({ account, input, output, direction, amount, venue }: SwapPlan): SwapRequest {
  const pair = TESTNET_PAIRS.find(({ base, quote }) => [base, quote].every((token) => [input.contract, output.contract].includes(token.contract)));

  return { owner: account, user: account, pair: pair?.id ?? '', direction, amount, venue };
}

/** Asks what became of a sent swap until somebody knows, or the asking is over. It only reads: nothing is sent again. */
export async function followSent({ lookUp, rest }: Pick<SwapTools, 'lookUp' | 'rest'>, asked: AskedToSign, plan: SwapPlan): Promise<SwapEnd> {
  do {
    const end = await lookUp(asked, plan).catch(() => null);
    if (end !== null) {
      return end;
    }
  } while (await rest());

  return { kind: EndKind.Unknown, hash: asked.hash };
}

/** Keeps what is known of `attempt` in Activity. The browser may have no room for it: that must not stop a signed swap. */
export function keepEnd({ keep }: Pick<SwapTools, 'keep'>, attempt: Attempt, end: SwapEnd): void {
  const entry = entryOf(attempt, end);
  try {
    if (entry !== null) {
      keep(entry);
    }
  } catch {
    // Nothing to do: the page shows the end anyway.
  }
}

/** Rejects as soon as `leaving` is called, so that a person who cancels does not wait for an answer nobody uses. */
export function calledBack(leaving: AbortSignal): Promise<never> {
  return new Promise((_, reject) => leaving.addEventListener('abort', () => reject(new UnsignedError(UnsignedCause.Canceled)), { once: true }));
}

/**
 * Makes the swap of `attempt` once, and tells each step through `tell`. It never rejects and never sends
 * twice: every failure is an end. Its entry in Activity is kept from the signature on, so that it is there
 * even when the page is closed before the answer. `leaving` may be called only until there is a signature.
 */
export async function runSwap(attempt: Attempt, tools: SwapTools, leaving: AbortSignal, tell: (change: Partial<Attempt>) => void): Promise<void> {
  const { plan } = attempt;
  let sent: AskedToSign | null = null;
  const signer = watchedSigner(tools, leaving, {
    asked: (asked) => tell({ phase: AttemptPhase.Signing, asked }),
    signed: (asked) => {
      sent = asked;
      keepEnd(tools, attempt, { kind: EndKind.Unknown, hash: asked.hash });
      tell({ phase: AttemptPhase.Sending, signedAt: tools.now().toISOString() });
    },
  });
  const failed = async (error: unknown): Promise<SwapEnd> => {
    if (sent === null) {
      return endBeforeSigning(error);
    }

    const known = endAfterSigning(error);
    if (known === null) {
      tell({ phase: AttemptPhase.Asking });
    }

    return known ?? followSent(tools, sent, plan);
  };

  const work = Promise.resolve().then(() => swap(carefulPorts(tools.portsFor(signer), plan), TESTNET_PAIRS, requestOf(plan)));
  const end = await Promise.race([work, calledBack(leaving)]).then(endOfReport).catch(failed);
  keepEnd(tools, attempt, end);
  tell({ phase: AttemptPhase.Done, end });
}

/** Asks once more what became of a swap nobody could tell about. */
export async function askAgain(attempt: Attempt, tools: SwapTools, tell: (change: Partial<Attempt>) => void): Promise<void> {
  if (attempt.asked === null) {
    return;
  }

  tell({ phase: AttemptPhase.Asking, end: null });
  const end = await followSent(tools, attempt.asked, attempt.plan);
  keepEnd(tools, attempt, end);
  tell({ phase: AttemptPhase.Done, end });
}
