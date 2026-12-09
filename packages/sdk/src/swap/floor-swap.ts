import { formatDecimalAmount, GuardMode, policyOutcome, readGuardCheck, type Pair } from '@fair-fx/core';
import { resolveGuardRequest } from '../guard/index.ts';
import { requestAccount, requestAmount } from '../request/index.ts';
import { pathRoute } from './path-route.ts';
import { payAtFloor } from './pay-at-floor.ts';
import { pathSwapDone } from './path-swap-done.ts';
import type { SwapPorts, SwapReport, SwapRequest } from './swap.types.ts';

/**
 * Swaps `request.amount` on SDEX as a path payment the user signs, with `destMin` set to the guard's
 * floor (Mode B). The guard checks the quote first: a refusal there, or no policy, sends nothing. The
 * network then fails a payment that would deliver less than the floor, reported as `BelowFloor` with the
 * transaction. Throws a NoQuoteError when SDEX has no route, a RequestError for a request that cannot be
 * asked, and any other failure as it came.
 */
export async function floorSwap(ports: SwapPorts, pairs: readonly Pair[], request: SwapRequest): Promise<SwapReport> {
  const { subject, key } = resolveGuardRequest(pairs, request);
  const user = requestAccount(request.user, 'user');
  const amountIn = requestAmount(request.amount, subject.input);
  const report = {
    ...subject,
    user,
    venue: request.venue,
    mode: GuardMode.B,
    amountIn: formatDecimalAmount(amountIn, subject.input.decimals),
  };

  const [policy, quote] = await Promise.all([
    policyOutcome(ports.guard, key),
    ports.pathQuoter.quote(subject.pair, subject.direction, amountIn),
  ]);
  if ('refusal' in policy) {
    return { ...report, outcome: policy };
  }

  const { amountOut, route } = pathRoute(quote, request.venue, subject, amountIn);
  const check = await readGuardCheck(ports.guard, key, amountIn, amountOut);
  if ('refusal' in check) {
    return { ...report, outcome: check };
  }

  const reading = { evaluation: check.value, policy: policy.value };
  const payment = { user, send: subject.input, sendAmount: amountIn, receive: subject.output, destMin: check.value.floor, path: route.path };
  const paying = await payAtFloor(ports.pathPayer, payment);

  return { ...report, outcome: 'refusal' in paying ? paying : { swap: pathSwapDone(paying.paid, amountIn, reading, subject) } };
}
