import { sendOperation, sorobanServer, type KeypairSigner } from '@fair-fx/core/stellar';
import { Operation, rpc, type Asset } from '@stellar/stellar-sdk';
import { OPERATION_VALID_SECONDS } from './run.constants.ts';
import { RunError } from './run.error.ts';
import type { RunNetwork } from './run.types.ts';

/** Opens a trustline from `holder` to `asset`. Throws a RunError when the network applied it as failed. */
export async function openTrustline(network: RunNetwork, holder: KeypairSigner, asset: Asset): Promise<void> {
  const { endpoints } = network;
  const maxTime = Math.floor(Date.now() / 1000) + OPERATION_VALID_SECONDS;
  const { hash, applied } = await sendOperation(
    sorobanServer(endpoints),
    endpoints.passphrase,
    holder.account,
    Operation.changeTrust({ asset }),
    holder.signer,
    maxTime,
  );

  if (applied.status !== rpc.Api.GetTransactionStatus.SUCCESS) {
    throw new RunError(`the trustline to ${asset.getCode()} failed: transaction ${hash}`);
  }
}
