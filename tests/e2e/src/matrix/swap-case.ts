import { swapThroughGuard } from '@fair-fx/core';
import { testVenueCall } from '../venue/index.ts';
import { caseResult } from './case-result.ts';
import type { CasePorts, CaseResult, MatrixSubject, RuleCase } from './matrix.types.ts';
import { requireFloor } from './require-floor.ts';

/**
 * Reads the floor, swaps through the guard with the amounts the case sets from it, and judges the
 * outcome. The floor the guard used is the swap's own when it went through, else a second read.
 */
export async function swapCase(ports: CasePorts, subject: MatrixSubject, ruleCase: RuleCase): Promise<CaseResult> {
  const { key, user, venueId } = subject;
  const floor = await requireFloor(ports.guard, key, ruleCase.amountIn);
  const swapper = ports.swapperFor(testVenueCall(venueId, ruleCase.venueAmounts(floor)));

  const outcome = await swapThroughGuard(swapper, { key, user, amountIn: ruleCase.amountIn });

  const floorAtSwap = 'value' in outcome ? outcome.value.result.floor : await requireFloor(ports.guard, key, ruleCase.amountIn);

  return caseResult(ruleCase, outcome, floorAtSwap !== floor);
}
