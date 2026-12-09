import { swapThroughGuard } from '@fair-fx/core';
import { testVenueCall } from '../venue/index.ts';
import { caseAmounts } from './case-amounts.ts';
import { caseResult, mispricedCaseResult } from './case-result.ts';
import { caseSwap } from './case-swap.ts';
import type { SwapCase } from './matrix-case.types.ts';
import type { CasePorts, CaseResult, MatrixSubject } from './matrix.types.ts';
import { mispricing } from './mispricing.ts';
import { preparePolicy } from './prepare-policy.ts';
import { requireEvaluation } from './require-evaluation.ts';

/**
 * Swaps through the guard as `swap` says and judges the outcome. A case whose amounts come from the
 * floor checks that the guard still used that floor: the swap's own when it went through, else a second
 * read. A case with fixed amounts reads no floor. The case's policy is set first; a case with closed
 * hours fails without swapping when the guard prices it with another limit than the one it set.
 */
export async function swapCase(ports: CasePorts, subject: MatrixSubject, swap: SwapCase): Promise<CaseResult> {
  const limit = await preparePolicy(ports, subject, swap.policy);
  const { key, venueId, payTo } = caseSwap(subject, swap);
  const { evaluation, venueAmounts } = await caseAmounts(ports.guard, key, swap);
  const mispriced = evaluation === undefined || limit === undefined ? undefined : mispricing(evaluation, limit);
  if (mispriced !== undefined) {
    return mispricedCaseResult(swap, mispriced);
  }

  const swapper = ports.swapperFor(testVenueCall(venueId, payTo, venueAmounts));

  const outcome = await swapThroughGuard(swapper, { key, user: subject.user, amountIn: swap.amountIn });

  if (evaluation === undefined) {
    return caseResult(swap, outcome, false);
  }

  const floorAtSwap =
    'value' in outcome ? outcome.value.result.floor : (await requireEvaluation(ports.guard, key, swap.amountIn)).floor;

  return caseResult(swap, outcome, floorAtSwap !== evaluation.floor);
}
