import { formatDecimalAmount, GuardMode, policyOutcome, swapThroughGuard, type Pair } from '@fair-fx/core';
import { resolveGuardRequest } from '../guard/index.ts';
import { requestAccount, requestAmount } from '../request/index.ts';
import { swapDone } from './swap-done.ts';
import type { SwapPorts, SwapReport, SwapRequest } from './swap.types.ts';

/**
 * Swaps `request.amount` through `guarded_swap` over `request.venue`, signed by the user, under the owner's
 * policy. A direction with no policy is refused before anything is built. A refusal in simulation sends
 * nothing; one in the applied transaction carries it. Throws a RequestError for a request that cannot be
 * asked, and any other failure as it came.
 */
export async function guardedSwap(ports: SwapPorts, pairs: readonly Pair[], request: SwapRequest): Promise<SwapReport> {
  const { subject, key } = resolveGuardRequest(pairs, request);
  const user = requestAccount(request.user, 'user');
  const amountIn = requestAmount(request.amount, subject.input);
  const swapper = ports.swapperFor(request.venue);
  const report = {
    ...subject,
    user,
    venue: request.venue,
    mode: GuardMode.A,
    amountIn: formatDecimalAmount(amountIn, subject.input.decimals),
  };

  const policy = await policyOutcome(ports.guard, key);
  if ('refusal' in policy) {
    return { ...report, outcome: policy };
  }

  const outcome = await swapThroughGuard(swapper, { key, user, amountIn });

  return { ...report, outcome: 'refusal' in outcome ? outcome : { swap: swapDone(outcome.value, policy.value, subject) } };
}
