import { swapThroughGuard } from '@fair-fx/core';
import { testVenueCall } from '../venue/index.ts';
import { caseAmounts } from './case-amounts.ts';
import { caseResult } from './case-result.ts';
import { caseSwap } from './case-swap.ts';
import type { CasePorts, CaseResult, MatrixSubject, RuleCase } from './matrix.types.ts';
import { requireEvaluation } from './require-evaluation.ts';

/**
 * Swaps through the guard as `ruleCase` says and judges the outcome. A case whose amounts come from the
 * floor checks that the guard still used that floor: the swap's own when it went through, else a second
 * read. A case with fixed amounts reads no floor.
 */
export async function swapCase(ports: CasePorts, subject: MatrixSubject, ruleCase: RuleCase): Promise<CaseResult> {
  const { key, venueId, payTo } = caseSwap(subject, ruleCase);
  const { evaluation, venueAmounts } = await caseAmounts(ports.guard, key, ruleCase);
  const swapper = ports.swapperFor(testVenueCall(venueId, payTo, venueAmounts));

  const outcome = await swapThroughGuard(swapper, { key, user: subject.user, amountIn: ruleCase.amountIn });

  if (evaluation === undefined) {
    return caseResult(ruleCase, outcome, false);
  }

  const floorAtSwap =
    'value' in outcome ? outcome.value.result.floor : (await requireEvaluation(ports.guard, key, ruleCase.amountIn)).floor;

  return caseResult(ruleCase, outcome, floorAtSwap !== evaluation.floor);
}
