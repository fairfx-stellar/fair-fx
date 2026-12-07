use soroban_sdk::Env;

use crate::evaluation::evaluate_with_quote;

use super::market::{SWAP_IN, market_at};
use super::priced::WEDNESDAY_NOON;

#[test]
fn a_negative_spend_is_worth_zero_with_a_floor_of_zero() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);

    let evaluation = env.as_contract(&m.guard.address, || {
        let (quote, _) = evaluate_with_quote(&env, &m.policy, SWAP_IN).unwrap();
        quote.price(-SWAP_IN).unwrap()
    });

    assert_eq!((evaluation.ref_out, evaluation.floor), (0, 0));
}
