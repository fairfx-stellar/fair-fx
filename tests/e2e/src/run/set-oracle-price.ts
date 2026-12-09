import { Fiat } from '@fair-fx/core';
import { sendContractCall, sorobanServer } from '@fair-fx/core/stellar';
import { Contract, nativeToScVal } from '@stellar/stellar-sdk';
import type { OracleRun } from './run.types.ts';

/**
 * Sets the USD price of EUR, the run policy's output fiat, on the run's oracle copy, signed by the issuer.
 * USD is the feed's base, which the guard prices at 1 without a call.
 */
export async function setOraclePrice(run: OracleRun, price: bigint, timestamp: bigint): Promise<void> {
  const { endpoints, issuer } = run;
  const call = new Contract(run.oracleId).call(
    'set_price',
    nativeToScVal(Fiat.Eur, { type: 'symbol' }),
    nativeToScVal(price, { type: 'i128' }),
    nativeToScVal(timestamp, { type: 'u64' }),
  );

  await sendContractCall(sorobanServer(endpoints), endpoints.passphrase, issuer.account, call, issuer.signer);
}
