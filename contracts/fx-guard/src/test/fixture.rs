use soroban_sdk::{Address, Env, Vec, symbol_short, testutils::Address as _};

use crate::{ClosedHours, FxGuard, FxGuardClient, Policy, WeeklyWindow};

use super::test_oracle::{TestOracle, TestOracleClient};
use super::test_token::TestToken;

/// A guard with a 14 decimal oracle, an owner, and two assets of different decimals, so a
/// mix-up of the two directions shows. Every authorization is mocked and recorded.
pub struct Fixture<'a> {
    pub guard: FxGuardClient<'a>,
    pub oracle: TestOracleClient<'a>,
    pub owner: Address,
    pub asset_in: Address,
    pub asset_out: Address,
}

pub fn fixture(env: &Env) -> Fixture<'_> {
    env.mock_all_auths();
    let oracle = env.register(TestOracle, (14_u32,));

    Fixture {
        guard: FxGuardClient::new(env, &env.register(FxGuard, (&oracle,))),
        oracle: TestOracleClient::new(env, &oracle),
        owner: Address::generate(env),
        asset_in: env.register(TestToken, (7_u32,)),
        asset_out: env.register(TestToken, (6_u32,)),
    }
}

/// A policy the fixture accepts: its decimals match the fixture's assets, and its closed window
/// runs from Sunday 22:00 over the week boundary to Monday 01:00.
pub fn valid_policy(env: &Env) -> Policy {
    Policy {
        fiat_in: symbol_short!("USD"),
        fiat_out: symbol_short!("EUR"),
        decimals_in: 7,
        decimals_out: 6,
        max_shortfall_bps: 150,
        max_oracle_age: 900,
        closed_hours: ClosedHours::Limit(
            WeeklyWindow {
                start: 597_600,
                end: 3_600,
            },
            300,
        ),
        max_amount_in: 10_000_000_000,
        venues: venues(env, 2),
    }
}

pub fn venues(env: &Env, count: u32) -> Vec<Address> {
    let mut venues = Vec::new(env);
    for _ in 0..count {
        venues.push_back(Address::generate(env));
    }
    venues
}
