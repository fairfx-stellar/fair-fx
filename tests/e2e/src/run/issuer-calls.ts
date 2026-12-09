import { sendContractCall, sorobanServer, type KeypairSigner } from '@fair-fx/core/stellar';
import { Address, Contract, nativeToScVal, Operation, type Asset } from '@stellar/stellar-sdk';
import type { RunNetwork } from './run.types.ts';

/** Deploys the SAC of `asset`, which its issuer administers, and resolves to its contract ID. */
export async function deploySac(network: RunNetwork, issuer: KeypairSigner, asset: Asset): Promise<string> {
  const { endpoints } = network;
  const operation = Operation.createStellarAssetContract({ asset });
  await sendContractCall(sorobanServer(endpoints), endpoints.passphrase, issuer.account, operation, issuer.signer);

  return asset.contractId(endpoints.passphrase);
}

/** Mints `amount` of the token at `sac` to `to`, an account or a contract, as the token's issuer. */
export async function mint(network: RunNetwork, issuer: KeypairSigner, sac: string, to: string, amount: bigint): Promise<void> {
  const { endpoints } = network;
  const call = new Contract(sac).call('mint', new Address(to).toScVal(), nativeToScVal(amount, { type: 'i128' }));
  await sendContractCall(sorobanServer(endpoints), endpoints.passphrase, issuer.account, call, issuer.signer);
}
