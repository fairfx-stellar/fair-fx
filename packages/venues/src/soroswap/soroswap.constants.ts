/** The router view that prices a swap along a path of token contracts. */
export const GET_AMOUNTS_OUT = 'router_get_amounts_out';

/** A router view with no arguments. Every Soroswap router answers it. */
export const GET_FACTORY = 'get_factory';

/**
 * What a simulation fails with when a call reaches a contract that is not deployed. The router derives a
 * pair's address from its two tokens, so a pair nobody created fails this way. So does a call to an
 * address that is not a router at all.
 */
export const MISSING_CONTRACT = 'Error(Storage, MissingValue)';

/** The router's `LibraryInsufficientLiquidity`: the pair exists and one of its reserves is empty. */
export const EMPTY_POOL = 'Error(Contract, #511)';

/** The `code` the SDK's HTTP client, axios, gives a request it gave up on because the timeout passed. */
export const REQUEST_TIMED_OUT = 'ECONNABORTED';

/** The router call that sells an exact amount in along a path. `guarded_swap` calls it for the user. */
export const SWAP_EXACT_TOKENS = 'swap_exact_tokens_for_tokens';

/**
 * The router's own minimum out under `guarded_swap`: none, so the guard's floor is the only one and a swap
 * below it fails with the guard's `BelowFloor`, not with a router error.
 */
export const ROUTER_MIN_OUT_UNDER_GUARD = 0n;

/**
 * How long after it is built the router still accepts a swap. The transaction's own time bound of 30 s
 * ends it sooner; the router deadline only has to outlast a clock that runs a little behind.
 */
export const ROUTER_DEADLINE_SECONDS = 300n;
