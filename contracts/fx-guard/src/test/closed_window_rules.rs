use soroban_sdk::Env;

use crate::{ClosedHours, Error, Policy, WeeklyWindow};

use super::fixture::{fixture, valid_policy};

#[test]
fn keeps_a_policy_without_closed_hours() {
    let env = Env::default();
    let f = fixture(&env);
    let policy = Policy {
        closed_hours: ClosedHours::None,
        ..valid_policy(&env)
    };

    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(
        f.guard.get_policy(&f.owner, &f.asset_in, &f.asset_out),
        Some(policy)
    );
}

#[test]
fn keeps_a_policy_that_refuses_closed_hours() {
    let env = Env::default();
    let f = fixture(&env);
    let window = WeeklyWindow {
        start: 597_600,
        end: 3_600,
    };
    let policy = Policy {
        closed_hours: ClosedHours::Refuse(window),
        ..valid_policy(&env)
    };

    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(
        f.guard.get_policy(&f.owner, &f.asset_in, &f.asset_out),
        Some(policy)
    );
}

#[test]
fn refuses_a_closed_hours_limit_above_10000_bps() {
    let env = Env::default();
    let f = fixture(&env);
    let window = WeeklyWindow {
        start: 597_600,
        end: 3_600,
    };
    let policy = Policy {
        closed_hours: ClosedHours::Limit(window, 10_001),
        ..valid_policy(&env)
    };

    let result = f
        .guard
        .try_set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(result, Err(Ok(Error::InvalidPolicy)));
}

#[test]
fn refuses_a_closed_window_without_length() {
    let env = Env::default();
    let f = fixture(&env);
    let window = WeeklyWindow {
        start: 597_600,
        end: 597_600,
    };
    let policy = Policy {
        closed_hours: ClosedHours::Refuse(window),
        ..valid_policy(&env)
    };

    let result = f
        .guard
        .try_set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(result, Err(Ok(Error::InvalidPolicy)));
}

#[test]
fn refuses_a_closed_window_that_starts_past_the_week() {
    let env = Env::default();
    let f = fixture(&env);
    let window = WeeklyWindow {
        start: 604_800,
        end: 3_600,
    };
    let policy = Policy {
        closed_hours: ClosedHours::Limit(window, 300),
        ..valid_policy(&env)
    };

    let result = f
        .guard
        .try_set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(result, Err(Ok(Error::InvalidPolicy)));
}

#[test]
fn refuses_a_closed_window_that_ends_past_the_week() {
    let env = Env::default();
    let f = fixture(&env);
    let window = WeeklyWindow {
        start: 597_600,
        end: 604_800,
    };
    let policy = Policy {
        closed_hours: ClosedHours::Refuse(window),
        ..valid_policy(&env)
    };

    let result = f
        .guard
        .try_set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(result, Err(Ok(Error::InvalidPolicy)));
}
