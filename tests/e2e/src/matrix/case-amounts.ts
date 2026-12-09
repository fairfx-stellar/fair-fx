import type { GuardContract, GuardEvaluation, GuardKey } from '@fair-fx/core';
import type { VenueAmounts } from '../venue/index.ts';
import type { RuleCase } from './matrix.types.ts';
import { requireEvaluation } from './require-evaluation.ts';

/** What the venue moves in `ruleCase`, with the evaluation it was set from, or none for fixed amounts. */
export async function caseAmounts(
  guard: GuardContract,
  key: GuardKey,
  ruleCase: RuleCase,
): Promise<{ readonly evaluation: GuardEvaluation | undefined; readonly venueAmounts: VenueAmounts }> {
  const { amountIn, amounts } = ruleCase;
  if ('fixed' in amounts) {
    return { evaluation: undefined, venueAmounts: amounts.fixed };
  }

  const evaluation = await requireEvaluation(guard, key, amountIn);

  return { evaluation, venueAmounts: amounts.fromEvaluation(evaluation, amountIn) };
}
