use soroban_sdk::{Address, Symbol, Vec, contracttype};

/// What one owner accepts for one direction of a pair.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Policy {
    /// Fiat code of the asset paid, as the oracle names it, for example `USD`.
    pub fiat_in: Symbol,
    /// Fiat code of the asset received, for example `EUR`.
    pub fiat_out: Symbol,
    pub decimals_in: u32,
    pub decimals_out: u32,
    /// Largest accepted shortfall against the FX rate, in basis points.
    pub max_shortfall_bps: u32,
    /// Oldest accepted oracle price, in seconds.
    pub max_oracle_age: u64,
    pub closed_hours: ClosedHours,
    pub max_amount_in: i128,
    /// Venues `guarded_swap` may call, at most 8.
    pub venues: Vec<Address>,
}

/// What the policy does while the FX market is closed.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum ClosedHours {
    /// The policy has no closed hours.
    None,
    /// Every swap inside the window is refused.
    Refuse(WeeklyWindow),
    /// Inside the window this shortfall limit, in basis points, replaces `max_shortfall_bps`.
    Limit(WeeklyWindow, u32),
}

/// A span of the week in seconds since Monday 00:00 UTC. `end` below `start` wraps the week.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct WeeklyWindow {
    pub start: u32,
    pub end: u32,
}

/// The result of checking one amount against a policy.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Evaluation {
    /// What `amount_in` is worth in the asset received, at the FX rate.
    pub ref_out: i128,
    /// The least the policy accepts for `amount_in`.
    pub floor: i128,
    /// When the older of the two prices was set. A USD side counts as set now.
    pub oracle_time: u64,
    /// Whether the time falls in the policy's closed window, so its closed limit applied.
    pub market_closed: bool,
}

/// What one `guarded_swap` moved, read from token balances, and the floor it was checked against.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct SwapResult {
    /// How much of the asset paid left the user.
    pub spent: i128,
    /// How much of the asset received reached the recipient.
    pub received: i128,
    /// What `spent` is worth in the asset received, at the FX rate.
    pub ref_out: i128,
    /// The least the policy accepts for `spent`.
    pub floor: i128,
    /// When the older of the two prices was set. A USD side counts as set now.
    pub oracle_time: u64,
    /// Whether the time falls in the policy's closed window, so its closed limit applied.
    pub market_closed: bool,
}
