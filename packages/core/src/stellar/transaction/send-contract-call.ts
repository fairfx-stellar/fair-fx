import { BASE_FEE, rpc, TransactionBuilder, type xdr } from '@stellar/stellar-sdk';
import type { SentTransaction, Signer } from '../../index.ts';
import { SimulationError } from '../simulation/index.ts';
import { signedCopy } from './signed-copy.ts';
import { submitAndWait } from './submit-and-wait.ts';
import { TRANSACTION_TIMEOUT_SECONDS } from './transaction.constants.ts';

/**
 * Builds one contract call from `source`, simulates it, adds the footprint, fee and authorizations
 * the simulation gives, has `signer` sign it, then sends it and waits until it is applied. A call
 * the contract refuses throws a SimulationError with the contract error before anything is signed.
 */
export async function sendContractCall(
  server: rpc.Server,
  passphrase: string,
  source: string,
  call: xdr.Operation,
  signer: Signer,
): Promise<SentTransaction> {
  const account = await server.getAccount(source);
  const built = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: passphrase })
    .addOperation(call)
    .setTimeout(TRANSACTION_TIMEOUT_SECONDS)
    .build();

  const simulation = await server.simulateTransaction(built);
  if (rpc.Api.isSimulationError(simulation)) {
    throw new SimulationError(simulation.error);
  }

  const prepared = rpc.assembleTransaction(built, simulation).build();
  const signed = signedCopy(prepared, await signer(prepared.toXDR(), passphrase), passphrase);

  return submitAndWait(server, signed);
}
