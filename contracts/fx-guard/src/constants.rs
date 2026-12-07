use soroban_sdk::{Symbol, symbol_short};

/// Decimals of the Reflector fiat feed. A price of 1 is `10^14`.
pub const ORACLE_DECIMALS: u32 = 14;

/// 100 percent in basis points, the highest shortfall limit a policy may set.
pub const MAX_BPS: u32 = 10_000;

/// Most venues one policy may allow for `guarded_swap`.
pub const MAX_VENUES: u32 = 8;

/// Length of the week a closed window is measured in, in seconds.
pub const SECONDS_PER_WEEK: u32 = 604_800;

/// Shortest `max_oracle_age` a policy may set, in seconds: the feed's 300 second resolution,
/// plus a minute for each new price to land.
pub const MIN_ORACLE_AGE: u64 = 360;

/// About one day of ledgers, at 5 seconds a ledger.
pub const DAY_IN_LEDGERS: u32 = 17_280;

/// An entry is extended to the network's maximum TTL once it has less than this much left,
/// so a caller pays rent about once a month rather than on every call.
pub const TTL_MARGIN: u32 = 30 * DAY_IN_LEDGERS;

/// The feed's base currency. The feed has no price for it: it is always 1.
pub const USD: Symbol = symbol_short!("USD");

/// Price of the feed's base currency, USD: 1 at the feed's 14 decimals.
pub const USD_PRICE: i128 = 100_000_000_000_000;

/// Unix time starts on a Thursday. Adding 3 days makes Monday 00:00 UTC the zero of the week.
pub const UNIX_EPOCH_SECONDS_AFTER_MONDAY: u64 = 259_200;
