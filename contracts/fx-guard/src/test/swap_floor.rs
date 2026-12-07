use soroban_sdk::{Env, token::StellarAssetClient};

use crate::{Error, SwapResult};

use super::market::{Order, SWAP_FLOOR, SWAP_IN, SWAP_REF, USER_FUNDS, VENUE_FUNDS, market_at};
use super::priced::{SUNDAY_23H, WEDNESDAY_NOON};

#[test]
fn a_swap_paying_the_floor_passes_and_reports_what_moved() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);

    let result = m.try_swap(&Order {
        give: SWAP_FLOOR,
        ..m.order()
    });

    assert_eq!(
        result,
        Ok(Ok(SwapResult {
            spent: SWAP_IN,
            received: SWAP_FLOOR,
            ref_out: SWAP_REF,
            floor: SWAP_FLOOR,
            oracle_time: WEDNESDAY_NOON - 60,
            market_closed: false,
        }))
    );
    assert_eq!(
        m.balances(),
        [USER_FUNDS - SWAP_IN, VENUE_FUNDS - SWAP_FLOOR, SWAP_FLOOR]
    );
}

#[test]
fn a_swap_paying_one_unit_under_the_floor_is_refused_and_undone() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);

    let result = m.try_swap(&Order {
        give: SWAP_FLOOR - 1,
        report: SWAP_FLOOR - 1,
        ..m.order()
    });

    assert_eq!(result, Err(Ok(Error::BelowFloor)));
    assert_eq!(m.balances(), [USER_FUNDS, VENUE_FUNDS, 0]);
}

#[test]
fn a_swap_paying_above_the_reference_passes() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);

    let result = m.try_swap(&Order {
        give: 1_020_000_000,
        ..m.order()
    });

    assert_eq!(result.unwrap().unwrap().received, 1_020_000_000);
}

#[test]
fn inside_a_limit_window_a_swap_paying_the_closed_floor_passes() {
    let env = Env::default();
    let m = market_at(&env, SUNDAY_23H);

    let result = m.try_swap(&Order {
        give: 970_000_000,
        ..m.order()
    });

    let swap = result.unwrap().unwrap();
    assert_eq!((swap.floor, swap.market_closed), (970_000_000, true));
}

#[test]
fn inside_a_limit_window_a_swap_under_the_closed_floor_is_refused() {
    let env = Env::default();
    let m = market_at(&env, SUNDAY_23H);

    let result = m.try_swap(&Order {
        give: 969_999_999,
        ..m.order()
    });

    assert_eq!(result, Err(Ok(Error::BelowFloor)));
}

#[test]
fn a_user_paying_to_themselves_passes_at_the_floor() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);

    let result = m.try_swap(&Order {
        recipient: m.user.clone(),
        pay_to: m.user.clone(),
        give: SWAP_FLOOR,
        ..m.order()
    });

    assert_eq!(result.unwrap().unwrap().received, SWAP_FLOOR);
}

#[test]
fn a_user_paying_to_themselves_is_refused_one_unit_under_the_floor() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);

    let result = m.try_swap(&Order {
        recipient: m.user.clone(),
        pay_to: m.user.clone(),
        give: SWAP_FLOOR - 1,
        ..m.order()
    });

    assert_eq!(result, Err(Ok(Error::BelowFloor)));
    assert_eq!(m.asset_out.balance(&m.user), 0);
}

#[test]
fn what_the_recipient_held_before_the_swap_does_not_count_toward_the_floor() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);
    StellarAssetClient::new(&env, &m.asset_out.address).mint(&m.recipient, &SWAP_REF);

    let result = m.try_swap(&Order {
        give: SWAP_FLOOR - 1,
        report: SWAP_FLOOR - 1,
        ..m.order()
    });

    assert_eq!(result, Err(Ok(Error::BelowFloor)));
    assert_eq!(m.balances(), [USER_FUNDS, VENUE_FUNDS, SWAP_REF]);
}
