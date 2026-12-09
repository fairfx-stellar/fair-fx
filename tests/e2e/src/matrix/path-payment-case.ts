import { pathPaymentCaseResult } from './case-result.ts';
import type { PathPaymentCase } from './matrix-case.types.ts';
import type { CasePorts, CaseResult, MatrixSubject } from './matrix.types.ts';
import { requireEvaluation } from './require-evaluation.ts';

/**
 * Swaps in Mode B through the SDK against the issuer's offer, priced from the floor read first, and moved
 * between the guard's check and the payment when the case says. A floor read again after the swap that
 * differs from the first makes the case inconclusive, since the offer no longer sits on the boundary.
 */
export async function pathPaymentCase(ports: CasePorts, subject: MatrixSubject, payment: PathPaymentCase): Promise<CaseResult> {
  const { amountIn, quotedOffset, movedOffset } = payment;
  const { floor } = await requireEvaluation(ports.guard, subject.key, amountIn);
  await ports.placeOffer(amountIn, floor + quotedOffset);
  const beforePay = async (): Promise<void> => {
    if (movedOffset !== undefined) {
      await ports.placeOffer(amountIn, floor + movedOffset);
    }
  };

  const outcome = await ports.floorSwap(amountIn, beforePay);

  const after = await requireEvaluation(ports.guard, subject.key, amountIn);

  return pathPaymentCaseResult(payment, outcome, after.floor !== floor);
}
