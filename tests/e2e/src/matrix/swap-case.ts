import { swapThroughGuard } from '@fair-fx/core';
import { sorobanGuardContract, sorobanGuardSwapper } from '@fair-fx/core/stellar';
import type { E2eRun } from '../run/index.ts';
import { testVenueCall } from '../venue/index.ts';
import { caseResult } from './case-result.ts';
import type { CaseResult, RuleCase } from './matrix.types.ts';
import { requireFloor } from './require-floor.ts';

/**
 * Reads the floor, swaps through the guard with the amounts the case sets from it, and judges the
 * outcome. The floor the guard used is the swap's own when it went through, else a second read.
 */
export async function swapCase(run: E2eRun, ruleCase: RuleCase): Promise<CaseResult> {
  const contract = sorobanGuardContract(run.endpoints, run.guardId);
  const floor = await requireFloor(contract, run.key, ruleCase.amountIn);
  const venueCall = testVenueCall(run.venueId, ruleCase.venueAmounts(floor));
  const swapper = sorobanGuardSwapper(run.endpoints, run.guardId, run.user.signer, venueCall);

  const outcome = await swapThroughGuard(swapper, { key: run.key, user: run.user.account, amountIn: ruleCase.amountIn });

  const floorAtSwap = 'value' in outcome ? outcome.value.result.floor : await requireFloor(contract, run.key, ruleCase.amountIn);

  return caseResult(ruleCase, outcome, floorAtSwap !== floor);
}
