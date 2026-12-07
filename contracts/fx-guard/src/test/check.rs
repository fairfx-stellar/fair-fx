use soroban_sdk::Env;

use crate::Error;

use super::priced::{AMOUNT_IN, SUNDAY_23H, WEDNESDAY_NOON, priced_at};

#[test]
fn an_output_at_the_floor_passes() {
    let env = Env::default();
    let f = priced_at(&env, WEDNESDAY_NOON);

    let evaluation = f
        .guard
        .check(&f.owner, &f.asset_in, &f.asset_out, &AMOUNT_IN, &98_500_000);

    assert_eq!(evaluation.floor, 98_500_000);
}

#[test]
fn an_output_one_unit_under_the_floor_is_refused() {
    let env = Env::default();
    let f = priced_at(&env, WEDNESDAY_NOON);

    let result = f
        .guard
        .try_check(&f.owner, &f.asset_in, &f.asset_out, &AMOUNT_IN, &98_499_999);

    assert_eq!(result, Err(Ok(Error::BelowFloor)));
}

#[test]
fn an_output_above_the_reference_passes() {
    let env = Env::default();
    let f = priced_at(&env, WEDNESDAY_NOON);

    let evaluation = f.guard.check(
        &f.owner,
        &f.asset_in,
        &f.asset_out,
        &AMOUNT_IN,
        &102_000_000,
    );

    assert_eq!(evaluation.ref_out, 100_000_000);
}

#[test]
fn inside_a_limit_window_an_output_under_the_closed_floor_is_refused() {
    let env = Env::default();
    let f = priced_at(&env, SUNDAY_23H);

    let result = f
        .guard
        .try_check(&f.owner, &f.asset_in, &f.asset_out, &AMOUNT_IN, &96_999_999);

    assert_eq!(result, Err(Ok(Error::BelowFloor)));
}

#[test]
fn a_refused_amount_is_refused_by_check_too() {
    let env = Env::default();
    let f = priced_at(&env, WEDNESDAY_NOON);

    let result = f
        .guard
        .try_check(&f.owner, &f.asset_in, &f.asset_out, &0, &0);

    assert_eq!(result, Err(Ok(Error::AmountOutOfRange)));
}
