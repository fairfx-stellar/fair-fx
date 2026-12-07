use soroban_sdk::Env;

use crate::{ClosedHours, Error, Policy, WeeklyWindow};

use super::fixture::{fixture, valid_policy, venues};

#[test]
fn accepts_every_limit_at_its_edge() {
    let env = Env::default();
    let f = fixture(&env);
    let policy = Policy {
        max_shortfall_bps: 10_000,
        max_oracle_age: 360,
        max_amount_in: 0,
        closed_hours: ClosedHours::Limit(
            WeeklyWindow {
                start: 0,
                end: 604_799,
            },
            10_000,
        ),
        venues: venues(&env, 8),
        ..valid_policy(&env)
    };

    let result = f
        .guard
        .try_set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(result, Ok(Ok(())));
}

#[test]
fn refuses_a_shortfall_limit_above_10000_bps() {
    let env = Env::default();
    let f = fixture(&env);
    let policy = Policy {
        max_shortfall_bps: 10_001,
        ..valid_policy(&env)
    };

    let result = f
        .guard
        .try_set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(result, Err(Ok(Error::InvalidPolicy)));
}

#[test]
fn refuses_decimals_in_other_than_the_asset_paid() {
    let env = Env::default();
    let f = fixture(&env);
    let policy = Policy {
        decimals_in: 6,
        ..valid_policy(&env)
    };

    let result = f
        .guard
        .try_set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(result, Err(Ok(Error::InvalidPolicy)));
}

#[test]
fn refuses_decimals_out_other_than_the_asset_received() {
    let env = Env::default();
    let f = fixture(&env);
    let policy = Policy {
        decimals_out: 7,
        ..valid_policy(&env)
    };

    let result = f
        .guard
        .try_set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(result, Err(Ok(Error::InvalidPolicy)));
}

#[test]
fn refuses_a_negative_max_amount() {
    let env = Env::default();
    let f = fixture(&env);
    let policy = Policy {
        max_amount_in: -1,
        ..valid_policy(&env)
    };

    let result = f
        .guard
        .try_set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(result, Err(Ok(Error::InvalidPolicy)));
}

#[test]
fn refuses_an_oracle_age_below_360_seconds() {
    let env = Env::default();
    let f = fixture(&env);
    let policy = Policy {
        max_oracle_age: 359,
        ..valid_policy(&env)
    };

    let result = f
        .guard
        .try_set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(result, Err(Ok(Error::InvalidPolicy)));
}
