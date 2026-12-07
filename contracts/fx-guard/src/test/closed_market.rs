use soroban_sdk::{Env, symbol_short};

use crate::{ClosedHours, Error, Evaluation, Policy, WeeklyWindow};

use super::fixture::valid_policy;
use super::priced::{AMOUNT_IN, SUNDAY_23H, WEDNESDAY_NOON, priced_at};

/// Sunday 22:00 over the week boundary to Monday 01:00, the window of `valid_policy`.
const WINDOW: WeeklyWindow = WeeklyWindow {
    start: 597_600,
    end: 3_600,
};

fn with_closed_hours(env: &Env, closed_hours: ClosedHours) -> Policy {
    Policy {
        closed_hours,
        ..valid_policy(env)
    }
}

#[test]
fn inside_a_limit_window_the_closed_limit_applies() {
    let env = Env::default();
    let f = priced_at(&env, SUNDAY_23H);

    let evaluation = f
        .guard
        .floor(&f.owner, &f.asset_in, &f.asset_out, &AMOUNT_IN);

    assert_eq!(
        evaluation,
        Evaluation {
            ref_out: 100_000_000,
            floor: 97_000_000,
            oracle_time: SUNDAY_23H - 60,
            market_closed: true,
        }
    );
}

#[test]
fn inside_a_refuse_window_the_floor_is_refused() {
    let env = Env::default();
    let f = priced_at(&env, SUNDAY_23H);
    let policy = with_closed_hours(&env, ClosedHours::Refuse(WINDOW));
    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    let result = f
        .guard
        .try_floor(&f.owner, &f.asset_in, &f.asset_out, &AMOUNT_IN);

    assert_eq!(result, Err(Ok(Error::MarketClosed)));
}

#[test]
fn outside_a_refuse_window_the_normal_limit_applies() {
    let env = Env::default();
    let f = priced_at(&env, WEDNESDAY_NOON);
    let policy = with_closed_hours(&env, ClosedHours::Refuse(WINDOW));
    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    let evaluation = f
        .guard
        .floor(&f.owner, &f.asset_in, &f.asset_out, &AMOUNT_IN);

    assert_eq!(
        (evaluation.floor, evaluation.market_closed),
        (98_500_000, false)
    );
}

#[test]
fn without_closed_hours_the_normal_limit_applies_on_sunday() {
    let env = Env::default();
    let f = priced_at(&env, SUNDAY_23H);
    let policy = with_closed_hours(&env, ClosedHours::None);
    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    let evaluation = f
        .guard
        .floor(&f.owner, &f.asset_in, &f.asset_out, &AMOUNT_IN);

    assert_eq!(
        (evaluation.floor, evaluation.market_closed),
        (98_500_000, false)
    );
}

#[test]
fn a_closed_market_is_reported_before_a_stale_price() {
    let env = Env::default();
    let f = priced_at(&env, SUNDAY_23H);
    let policy = with_closed_hours(&env, ClosedHours::Refuse(WINDOW));
    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);
    f.oracle.set_price(
        &symbol_short!("EUR"),
        &110_000_000_000_000,
        &(SUNDAY_23H - 86_400),
    );

    let result = f
        .guard
        .try_floor(&f.owner, &f.asset_in, &f.asset_out, &AMOUNT_IN);

    assert_eq!(result, Err(Ok(Error::MarketClosed)));
}
