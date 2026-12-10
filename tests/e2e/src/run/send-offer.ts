import { sendOperation, sorobanServer } from '@fair-fx/core/stellar';
import { Asset, Operation } from '@stellar/stellar-sdk';
import { offerIdOf } from './offer-id-of.ts';
import { OFFER_AMOUNT, OPERATION_VALID_SECONDS, PRICE_PART_MAX, TOKEN_IN_CODE, TOKEN_OUT_CODE } from './run.constants.ts';
import { RunError } from './run.error.ts';
import type { E2eRun, SentOffer } from './run.types.ts';

/**
 * Has the issuer sell the output token for the input token on SDEX at exactly `amountIn` for `amountOut`,
 * making the offer when `offerId` is `NEW_OFFER_ID`, else moving it, and resolves to its ID and the ledger that
 * applied it. A strict send of `amountIn` against it receives exactly `amountOut`, as seen on testnet on 2026-12-09.
 */
export async function sendOffer(run: E2eRun, offerId: string, amountIn: bigint, amountOut: bigint): Promise<SentOffer> {
  if (amountIn <= 0n || amountOut <= 0n || amountIn > PRICE_PART_MAX || amountOut > PRICE_PART_MAX) {
    throw new RunError(`an offer price of ${amountIn}/${amountOut} does not fit the 32-bit fraction a price is`);
  }

  const { endpoints, issuer } = run;
  const operation = Operation.manageSellOffer({
    selling: new Asset(TOKEN_OUT_CODE, issuer.account),
    buying: new Asset(TOKEN_IN_CODE, issuer.account),
    amount: OFFER_AMOUNT,
    price: { n: Number(amountIn), d: Number(amountOut) },
    offerId,
  });
  const maxTime = Math.floor(Date.now() / 1000) + OPERATION_VALID_SECONDS;
  const { applied } = await sendOperation(sorobanServer(endpoints), endpoints.passphrase, issuer.account, operation, issuer.signer, maxTime);

  return { offerId: offerIdOf(applied.resultXdr), ledger: applied.ledger };
}
