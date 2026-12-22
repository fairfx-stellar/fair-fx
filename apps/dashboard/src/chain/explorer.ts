const EXPLORER = 'https://stellar.expert/explorer/testnet';

/** The page of a transaction on Stellar Expert. */
export function transactionHref(hash: string): string {
  return `${EXPLORER}/tx/${hash}`;
}

/** The page of a contract on Stellar Expert. */
export function contractHref(contract: string): string {
  return `${EXPLORER}/contract/${contract}`;
}

/** An address or a hash, short enough to read: `GBK4…7QXN`. */
export function shortId(id: string): string {
  return `${id.slice(0, 4)}…${id.slice(-4)}`;
}
