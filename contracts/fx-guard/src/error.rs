use soroban_sdk::contracterror;

/// Every refusal of the contract. Codes are fixed: a client reads them from simulation.
#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    /// The owner has no policy for this direction.
    NoPolicy = 1,
    /// Zero, negative, or above the policy's `max_amount_in`.
    AmountOutOfRange = 2,
    /// The venue is not in the policy's allow-list.
    VenueNotAllowed = 3,
    /// The oracle has no price.
    OracleMissing = 4,
    /// The price is older than the policy's `max_oracle_age`.
    OracleStale = 5,
    /// The price is zero or negative, or the oracle is not a 14 decimal feed.
    OracleInvalid = 6,
    /// The market is closed and the policy refuses closed hours.
    MarketClosed = 7,
    /// What arrived is less than the floor.
    BelowFloor = 8,
    /// The venue took more than `amount_in`.
    OverSpent = 9,
    /// Checked math failed.
    MathOverflow = 10,
    /// The policy breaks a rule checked when it is set.
    InvalidPolicy = 11,
    /// An asset is not a token contract, or both assets are the same.
    InvalidAsset = 12,
}
