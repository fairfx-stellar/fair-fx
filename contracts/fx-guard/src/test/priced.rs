use soroban_sdk::{Env, symbol_short, testutils::Ledger as _};

use super::fixture::{Fixture, fixture, valid_policy};

/// Wednesday 2026-12-09 12:00 UTC, outside every window the tests use.
pub const WEDNESDAY_NOON: u64 = 1_796_817_600;

/// Sunday 2026-12-13 23:00 UTC, inside the closed window of `valid_policy`.
pub const SUNDAY_23H: u64 = 1_797_202_800;

/// 1.10 USD at the feed's 14 decimals.
pub const EUR_PRICE: i128 = 110_000_000_000_000;

/// 110 USD at 7 decimals, worth exactly 100 EUR at 6 decimals at `EUR_PRICE`.
pub const AMOUNT_IN: i128 = 1_100_000_000;

/// The fixture with `valid_policy` set, the ledger at `now`, and EUR priced a minute before.
pub fn priced_at(env: &Env, now: u64) -> Fixture<'_> {
    let f = fixture(env);
    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &valid_policy(env));
    env.ledger().set_timestamp(now);
    f.oracle
        .set_price(&symbol_short!("EUR"), &EUR_PRICE, &(now - 60));
    f
}
