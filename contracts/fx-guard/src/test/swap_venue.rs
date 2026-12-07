use soroban_sdk::{Address, Env, testutils::Address as _};

use crate::Error;

use super::market::{Order, SWAP_FLOOR, SWAP_IN, SWAP_REF, USER_FUNDS, VENUE_FUNDS, market_at};
use super::priced::WEDNESDAY_NOON;

#[test]
fn a_venue_that_reports_the_reference_but_pays_under_the_floor_is_refused() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);

    let result = m.try_swap(&Order {
        give: SWAP_FLOOR - 1,
        report: SWAP_REF,
        ..m.order()
    });

    assert_eq!(result, Err(Ok(Error::BelowFloor)));
}

#[test]
fn a_venue_that_takes_more_than_the_amount_is_refused_and_undone() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);

    let result = m.try_swap(&Order {
        take: SWAP_IN + 1,
        ..m.order()
    });

    assert_eq!(result, Err(Ok(Error::OverSpent)));
    assert_eq!(m.balances(), [USER_FUNDS, VENUE_FUNDS, 0]);
}

#[test]
fn a_venue_that_pays_someone_else_is_refused_and_undone() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);
    let someone_else = Address::generate(&env);

    let result = m.try_swap(&Order {
        pay_to: someone_else.clone(),
        ..m.order()
    });

    assert_eq!(result, Err(Ok(Error::BelowFloor)));
    assert_eq!(m.asset_out.balance(&someone_else), 0);
}

#[test]
fn a_venue_not_in_the_allow_list_is_refused() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);

    let result = m.try_swap(&Order {
        venue: Address::generate(&env),
        ..m.order()
    });

    assert_eq!(result, Err(Ok(Error::VenueNotAllowed)));
}

#[test]
fn a_partial_fill_passes_at_the_floor_of_what_it_took() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);

    let result = m.try_swap(&Order {
        take: 550_000_000,
        give: 492_500_000,
        ..m.order()
    });

    let swap = result.unwrap().unwrap();
    assert_eq!(
        (swap.spent, swap.ref_out, swap.floor),
        (550_000_000, 500_000_000, 492_500_000)
    );
}

#[test]
fn a_partial_fill_under_the_floor_of_what_it_took_is_refused() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);

    let result = m.try_swap(&Order {
        take: 550_000_000,
        give: 492_499_999,
        ..m.order()
    });

    assert_eq!(result, Err(Ok(Error::BelowFloor)));
}

#[test]
fn a_venue_that_takes_and_pays_nothing_passes_with_a_floor_of_zero() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);

    let result = m.try_swap(&Order {
        take: 0,
        give: 0,
        ..m.order()
    });

    let swap = result.unwrap().unwrap();
    assert_eq!((swap.spent, swap.received, swap.floor), (0, 0, 0));
}
