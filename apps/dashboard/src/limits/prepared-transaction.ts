import { formatDecimalAmount } from '@fair-fx/core';

/*
 * What the page must know of a transaction before it is sent: its hash, to look it up if the network does
 * not answer, and its fee. A prepared transaction is the envelope type (4 bytes), the transaction, and the
 * count of its signatures (4 bytes, zero). The transaction starts with its source account (36 bytes) and
 * its fee (4 bytes).
 */
const COUNT_BYTES = 4;
const FEE_AT = 40;
const XLM_DECIMALS = 7;

export function bytesOf(base64: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(base64), (letter) => letter.charCodeAt(0));
}

export async function sha256(bytes: Uint8Array<ArrayBuffer>): Promise<Uint8Array<ArrayBuffer>> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
}

/** The hash of a transaction that is not signed yet. Signing does not change it. */
export async function transactionHash(unsignedXdr: string, passphrase: string): Promise<string> {
  const network = await sha256(new TextEncoder().encode(passphrase));
  const tagged = bytesOf(unsignedXdr).slice(0, -COUNT_BYTES);
  const hash = await sha256(new Uint8Array([...network, ...tagged]));

  return Array.from(hash, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** The most the network takes for a transaction, in XLM. */
export function mostFee(unsignedXdr: string): string {
  return formatDecimalAmount(BigInt(new DataView(bytesOf(unsignedXdr).buffer).getUint32(FEE_AT)), XLM_DECIMALS);
}
