import { formatDecimalAmount, ReferenceStatus, type SwapAssets } from '@fair-fx/core';
import type { QuoteReport } from '@fair-fx/sdk';
import { formatAmount } from '../display/index.ts';
import { RATE_DIGITS } from './swap.constants.ts';
import { PAIR } from './read-swap.ts';

/** What the swap makes of the price, always the way the FX rate is written: "1 EURC = 1.0679 USDC". */
export function yourRate({ input, output }: SwapAssets, paid: string, got: string): string {
  const paysBase = input.contract === PAIR.base.contract;
  const rate = paysBase ? Number(paid) / Number(got) : Number(got) / Number(paid);
  const [one, other] = paysBase ? [output, input] : [input, output];

  return `1 ${one.code} = ${rate.toFixed(RATE_DIGITS)} ${other.code}`;
}

/** The FX rate the swap is judged by: "1 EUR = 1.0693 USD". `null` when the feed gave none. */
export function fxRate({ references }: QuoteReport): string | null {
  const price = references.find((reading) => reading.status === ReferenceStatus.Ok && reading.oracleTime !== null);

  return price?.status === ReferenceStatus.Ok ? `1 ${price.fiat} = ${formatAmount(formatDecimalAmount(price.price, price.decimals), RATE_DIGITS)} USD` : null;
}
