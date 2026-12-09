/** How long a built transaction stays valid. A wallet that takes longer to sign gets a transaction the network refuses. */
export const TRANSACTION_TIMEOUT_SECONDS = 30;

/** How many times to ask RPC for a sent transaction, one second apart, before giving up. */
export const POLL_ATTEMPTS = 30;
