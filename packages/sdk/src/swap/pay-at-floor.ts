import { GuardRefusal, UnderDestMinError, type PaidPath, type PathPayer, type PathPayment, type SentTransaction } from '@fair-fx/core';

/**
 * `payment` as `payer` paid it, or `BelowFloor` with the transaction when the network failed it at
 * `destMin`, which is the floor. Any other failure is thrown.
 */
export async function payAtFloor(
  payer: PathPayer,
  payment: PathPayment,
): Promise<{ readonly paid: PaidPath } | { readonly refusal: GuardRefusal; readonly sent: SentTransaction }> {
  try {
    return { paid: await payer.pay(payment) };
  } catch (error) {
    if (error instanceof UnderDestMinError) {
      return { refusal: GuardRefusal.BelowFloor, sent: error.sent };
    }

    throw error;
  }
}
