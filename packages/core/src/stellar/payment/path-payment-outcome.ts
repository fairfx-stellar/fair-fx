import type { xdr } from '@stellar/stellar-sdk';

/** What a path payment delivered, in the smallest unit of the asset received, or the result it failed with. */
export type PathPaymentOutcome = { readonly received: bigint } | { readonly failed: string };

/** The outcome of the one path payment in the transaction of `result`, named as the XDR names a failure. */
export function pathPaymentOutcome(result: xdr.TransactionResult): PathPaymentOutcome {
  const transaction = result.result;
  if (transaction.type !== 'txSuccess' && transaction.type !== 'txFailed') {
    return { failed: transaction.type };
  }

  const [operation] = transaction.results;
  if (operation === undefined) {
    return { failed: transaction.type };
  }

  if (operation.type !== 'opInner') {
    return { failed: operation.type };
  }

  if (operation.tr.type !== 'pathPaymentStrictSend') {
    return { failed: operation.tr.type };
  }

  const payment = operation.tr.pathPaymentStrictSendResult;

  return payment.type === 'pathPaymentStrictSendSuccess' ? { received: payment.success.last.amount } : { failed: payment.type };
}
