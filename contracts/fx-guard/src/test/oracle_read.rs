use soroban_sdk::{Env, Symbol, symbol_short};

use crate::{Error, Evaluation, Policy};

use super::fixture::{Fixture, valid_policy};
use super::priced::{AMOUNT_IN, EUR_PRICE, WEDNESDAY_NOON, priced_at};

const NOW: u64 = WEDNESDAY_NOON;

/// The fixture, with EUR set to `price` at `timestamp` in place of the fresh price.
fn eur_at(env: &Env, price: i128, timestamp: u64) -> Fixture<'_> {
    let f = priced_at(env, NOW);
    f.oracle
        .set_price(&symbol_short!("EUR"), &price, &timestamp);
    f
}

/// The fixture, paying GBP priced 1.30 USD at `timestamp` instead of USD.
fn paying_gbp_at(env: &Env, timestamp: u64) -> Fixture<'_> {
    let f = priced_at(env, NOW);
    let policy = Policy {
        fiat_in: symbol_short!("GBP"),
        ..valid_policy(env)
    };
    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);
    f.oracle
        .set_price(&symbol_short!("GBP"), &130_000_000_000_000, &timestamp);
    f
}

fn floor_of(f: &Fixture) -> Result<Evaluation, Error> {
    match f
        .guard
        .try_floor(&f.owner, &f.asset_in, &f.asset_out, &AMOUNT_IN)
    {
        Ok(evaluation) => Ok(evaluation.unwrap()),
        Err(error) => Err(error.unwrap()),
    }
}

#[test]
fn a_price_as_old_as_max_oracle_age_is_accepted() {
    let env = Env::default();
    let f = eur_at(&env, EUR_PRICE, NOW - 900);

    let result = floor_of(&f).map(|evaluation| evaluation.oracle_time);

    assert_eq!(result, Ok(NOW - 900));
}

#[test]
fn a_price_one_second_older_is_refused() {
    let env = Env::default();
    let f = eur_at(&env, EUR_PRICE, NOW - 901);

    assert_eq!(floor_of(&f), Err(Error::OracleStale));
}

#[test]
fn a_price_set_after_the_ledger_time_is_accepted() {
    let env = Env::default();
    let f = eur_at(&env, EUR_PRICE, NOW + 300);

    let result = floor_of(&f).map(|evaluation| evaluation.ref_out);

    assert_eq!(result, Ok(100_000_000));
}

#[test]
fn a_currency_the_feed_has_no_price_for_is_refused() {
    let env = Env::default();
    let f = priced_at(&env, NOW);
    let policy = Policy {
        fiat_out: Symbol::new(&env, "CHF"),
        ..valid_policy(&env)
    };
    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(floor_of(&f), Err(Error::OracleMissing));
}

#[test]
fn a_zero_price_is_refused() {
    let env = Env::default();
    let f = eur_at(&env, 0, NOW - 60);

    assert_eq!(floor_of(&f), Err(Error::OracleInvalid));
}

#[test]
fn a_negative_price_is_refused() {
    let env = Env::default();
    let f = eur_at(&env, -1, NOW - 60);

    assert_eq!(floor_of(&f), Err(Error::OracleInvalid));
}

#[test]
fn two_priced_sides_report_the_older_price_time() {
    let env = Env::default();
    let f = paying_gbp_at(&env, NOW - 600);

    let result = floor_of(&f).map(|evaluation| (evaluation.ref_out, evaluation.oracle_time));

    assert_eq!(result, Ok((130_000_000, NOW - 600)));
}

#[test]
fn a_stale_price_on_the_paying_side_is_refused() {
    let env = Env::default();
    let f = paying_gbp_at(&env, NOW - 901);

    assert_eq!(floor_of(&f), Err(Error::OracleStale));
}
