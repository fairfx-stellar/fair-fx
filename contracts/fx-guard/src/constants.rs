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
