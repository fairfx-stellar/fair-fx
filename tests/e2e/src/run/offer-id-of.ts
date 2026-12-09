import type { xdr } from '@stellar/stellar-sdk';
import { RunError } from './run.error.ts';

/** The ID of the offer a `manage_sell_offer` made or updated, from its transaction's `result`. Throws a RunError for any other result. */
export function offerIdOf(result: xdr.TransactionResult): string {
  const transaction = result.result;
  const operation = transaction.type === 'txSuccess' ? transaction.results[0] : undefined;
  if (operation?.type !== 'opInner' || operation.tr.type !== 'manageSellOffer') {
    throw new RunError(`the offer was not made: ${transaction.type}`);
  }

  const offer = operation.tr.manageSellOfferResult;
  if (offer.type !== 'manageSellOfferSuccess') {
    throw new RunError(`the offer was not made: ${offer.type}`);
  }

  const { offer: made } = offer.success;
  if (made.type === 'manageOfferDeleted') {
    throw new RunError('the offer was taken whole when made');
  }

  return String(made.offer.offerId);
}
