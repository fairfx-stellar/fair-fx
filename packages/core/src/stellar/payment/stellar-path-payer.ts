import { TRANSACTION_TIMEOUT_SECONDS, UnderDestMinError, unixSecondsOf, type NetworkConfig, type PathPayer, type Signer } from '../../index.ts';
import { requirePinnedSac } from '../sac/index.ts';
import { sorobanServer } from '../simulation/index.ts';
import { sendOperation, TransactionError, type OperationServer } from '../transaction/index.ts';
import { pathPaymentOperation } from './path-payment-operation.ts';
import { pathPaymentOutcome } from './path-payment-outcome.ts';
import { UNDER_DEST_MIN } from './payment.constants.ts';

export type PathPayerNetwork = Pick<NetworkConfig, 'rpcUrl' | 'passphrase'>;

/**
 * Path payments on `network`, signed by the user through `signer` and valid for 60 s after `now`. The
 * network fails one that would deliver less than its `destMin`: it rejects as an UnderDestMinError. Any
 * other failure rejects as a TransactionError naming the result code, with the transaction when it was applied.
 * A token whose pinned contract is not the SAC of its code and issuer rejects as a ConfigError, before signing.
 */
export function stellarPathPayer(network: PathPayerNetwork, signer: Signer, now: () => Date = () => new Date()): PathPayer {
  return pathPayerOn(sorobanServer(network), network.passphrase, signer, now);
}

/** `stellarPathPayer` over `server`, for the network of `passphrase`. */
export function pathPayerOn(server: OperationServer, passphrase: string, signer: Signer, now: () => Date): PathPayer {
  return {
    pay: async (payment) => {
      requirePinnedSac(payment.send, passphrase);
      requirePinnedSac(payment.receive, passphrase);
      const maxTime = Number(unixSecondsOf(now())) + TRANSACTION_TIMEOUT_SECONDS;
      const operation = pathPaymentOperation(payment);
      const { hash, applied } = await sendOperation(server, passphrase, payment.user, operation, signer, maxTime);
      const sent = { hash, ledger: applied.ledger };
      const outcome = pathPaymentOutcome(applied.resultXdr);
      if ('received' in outcome) {
        return { transaction: sent, received: outcome.received };
      }

      const failed = `transaction ${hash} failed in ledger ${applied.ledger}: ${outcome.failed}`;
      if (outcome.failed === UNDER_DEST_MIN) {
        throw new UnderDestMinError(failed, sent);
      }

      throw new TransactionError(failed, { sent });
    },
  };
}
