use soroban_sdk::{Address, Env, symbol_short, testutils::Address as _};

use crate::{ClosedHours, Error, Policy, WeeklyWindow};

use super::market::{Order, USER_FUNDS, VENUE_FUNDS, market_at};
use super::priced::{SUNDAY_23H, WEDNESDAY_NOON};

#[test]
fn a_swap_against_a_policy_set_only_for_the_opposite_direction_is_refused() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);
    let (asset_in, asset_out) = (&m.asset_in.address, &m.asset_out.address);
    m.guard.remove_policy(&m.owner, asset_in, asset_out);
    m.guard.set_policy(&m.owner, asset_out, asset_in, &m.policy);

    let result = m.try_swap(&m.order());

    assert_eq!(result, Err(Ok(Error::NoPolicy)));
}

#[test]
fn a_zero_amount_is_refused() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);

    let result = m.try_swap(&Order {
        amount_in: 0,
        ..m.order()
    });

    assert_eq!(result, Err(Ok(Error::AmountOutOfRange)));
}

#[test]
fn an_amount_worth_less_than_one_unit_of_the_output_is_refused_before_the_call() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);

    let result = m.try_swap(&Order {
        amount_in: 1,
        take: 1,
        give: 0,
        ..m.order()
    });

    assert_eq!(result, Err(Ok(Error::AmountOutOfRange)));
}

#[test]
fn an_unlisted_venue_is_refused_before_the_amount() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);

    let result = m.try_swap(&Order {
        amount_in: 0,
        venue: Address::generate(&env),
        ..m.order()
    });

    assert_eq!(result, Err(Ok(Error::VenueNotAllowed)));
}

#[test]
fn inside_a_refuse_window_a_swap_is_refused() {
    let env = Env::default();
    let m = market_at(&env, SUNDAY_23H);
    let window = WeeklyWindow {
        start: 597_600,
        end: 3_600,
    };
    let policy = Policy {
        closed_hours: ClosedHours::Refuse(window),
        ..m.policy.clone()
    };
    m.guard
        .set_policy(&m.owner, &m.asset_in.address, &m.asset_out.address, &policy);

    let result = m.try_swap(&m.order());

    assert_eq!(result, Err(Ok(Error::MarketClosed)));
}

#[test]
fn a_stale_price_refuses_the_swap_before_the_venue_runs() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);
    m.oracle.set_price(
        &symbol_short!("EUR"),
        &110_000_000_000_000,
        &(WEDNESDAY_NOON - 901),
    );

    let result = m.try_swap(&m.order());

    assert_eq!(result, Err(Ok(Error::OracleStale)));
    assert_eq!(m.balances(), [USER_FUNDS, VENUE_FUNDS, 0]);
}

#[test]
fn an_amount_above_the_policy_maximum_is_refused_before_the_venue_runs() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);

    let result = m.try_swap(&Order {
        amount_in: m.policy.max_amount_in + 1,
        ..m.order()
    });

    assert_eq!(result, Err(Ok(Error::AmountOutOfRange)));
    assert_eq!(m.balances(), [USER_FUNDS, VENUE_FUNDS, 0]);
}
