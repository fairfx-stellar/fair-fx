use soroban_sdk::Env;

use crate::{Error, Evaluation};

use super::priced::{AMOUNT_IN, WEDNESDAY_NOON, priced_at};

#[test]
fn the_floor_keeps_the_normal_limit_at_open_hours() {
    let env = Env::default();
    let f = priced_at(&env, WEDNESDAY_NOON);

    let evaluation = f
        .guard
        .floor(&f.owner, &f.asset_in, &f.asset_out, &AMOUNT_IN);

    assert_eq!(
        evaluation,
        Evaluation {
            ref_out: 100_000_000,
            floor: 98_500_000,
            oracle_time: WEDNESDAY_NOON - 60,
            market_closed: false,
        }
    );
}

#[test]
fn the_opposite_direction_has_no_floor() {
    let env = Env::default();
    let f = priced_at(&env, WEDNESDAY_NOON);

    let result = f
        .guard
        .try_floor(&f.owner, &f.asset_out, &f.asset_in, &AMOUNT_IN);

    assert_eq!(result, Err(Ok(Error::NoPolicy)));
}

#[test]
fn an_amount_at_max_amount_in_is_accepted() {
    let env = Env::default();
    let f = priced_at(&env, WEDNESDAY_NOON);

    let evaluation = f
        .guard
        .floor(&f.owner, &f.asset_in, &f.asset_out, &10_000_000_000);

    assert_eq!(evaluation.ref_out, 909_090_909);
}

#[test]
fn an_amount_above_max_amount_in_is_refused() {
    let env = Env::default();
    let f = priced_at(&env, WEDNESDAY_NOON);

    let result = f
        .guard
        .try_floor(&f.owner, &f.asset_in, &f.asset_out, &10_000_000_001);

    assert_eq!(result, Err(Ok(Error::AmountOutOfRange)));
}

#[test]
fn a_zero_amount_is_refused() {
    let env = Env::default();
    let f = priced_at(&env, WEDNESDAY_NOON);

    let result = f.guard.try_floor(&f.owner, &f.asset_in, &f.asset_out, &0);

    assert_eq!(result, Err(Ok(Error::AmountOutOfRange)));
}

#[test]
fn a_negative_amount_is_refused() {
    let env = Env::default();
    let f = priced_at(&env, WEDNESDAY_NOON);

    let result = f.guard.try_floor(&f.owner, &f.asset_in, &f.asset_out, &-1);

    assert_eq!(result, Err(Ok(Error::AmountOutOfRange)));
}

#[test]
fn an_amount_worth_less_than_one_output_unit_is_refused() {
    let env = Env::default();
    let f = priced_at(&env, WEDNESDAY_NOON);

    let result = f.guard.try_floor(&f.owner, &f.asset_in, &f.asset_out, &10);

    assert_eq!(result, Err(Ok(Error::AmountOutOfRange)));
}

#[test]
fn the_smallest_amount_worth_one_output_unit_is_accepted() {
    let env = Env::default();
    let f = priced_at(&env, WEDNESDAY_NOON);

    let evaluation = f.guard.floor(&f.owner, &f.asset_in, &f.asset_out, &11);

    assert_eq!((evaluation.ref_out, evaluation.floor), (1, 1));
}
