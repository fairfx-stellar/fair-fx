import { TRANSACTION_TIMEOUT_SECONDS } from '../../index.ts';

/**
 * How many times to ask RPC for a sent transaction, one second apart, before giving up: until it can no
 * longer be applied.
 */
export const POLL_ATTEMPTS = TRANSACTION_TIMEOUT_SECONDS;
