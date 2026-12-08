extern crate std;

use soroban_sdk::{
    Env, IntoVal, InvokeError, Symbol, Val, Vec,
    testutils::{AuthorizedFunction, AuthorizedInvocation, MockAuth, MockAuthInvoke},
};

use super::market::{Market, SWAP_IN, SWAP_REF, USER_FUNDS, VENUE_FUNDS, market_at};
use super::priced::WEDNESDAY_NOON;

/// The arguments of `guarded_swap` for the default order, paid to the recipient.
fn guard_args(env: &Env, m: &Market, venue_args: &Vec<Val>) -> Vec<Val> {
    (
        &m.owner,
        &m.user,
        &m.recipient,
        &m.asset_in.address,
        &m.asset_out.address,
        SWAP_IN,
        &m.venue.address,
        Symbol::new(env, "swap"),
        venue_args.clone(),
    )
        .into_val(env)
}

/// Mocks only the user's signature over the guard call, the venue call under it, and the
/// transfer the venue makes from the user. Any other authorization fails.
fn sign_as_user(env: &Env, m: &Market, venue_args: &Vec<Val>) {
    let transfer = [MockAuthInvoke {
        contract: &m.asset_in.address,
        fn_name: "transfer",
        args: (&m.user, &m.venue.address, SWAP_IN).into_val(env),
        sub_invokes: &[],
    }];
    let venue_swap = [MockAuthInvoke {
        contract: &m.venue.address,
        fn_name: "swap",
        args: venue_args.clone(),
        sub_invokes: &transfer,
    }];
    let guarded_swap = MockAuthInvoke {
        contract: &m.guard.address,
        fn_name: "guarded_swap",
        args: guard_args(env, m, venue_args),
        sub_invokes: &venue_swap,
    };
    env.mock_auths(&[MockAuth {
        address: &m.user,
        invoke: &guarded_swap,
    }]);
}

#[test]
fn the_user_signing_the_guard_call_with_the_venue_call_under_it_is_enough() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);
    let order = m.order();
    sign_as_user(&env, &m, &m.venue_args(&order));

    let result = m.try_swap(&order);

    assert_eq!(result.unwrap().unwrap().received, SWAP_REF);
}

#[test]
fn a_swap_the_user_did_not_sign_fails_and_moves_nothing() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);
    env.mock_auths(&[]);

    let result = m.try_swap(&m.order());

    assert_eq!(result, Err(Err(InvokeError::Abort)));
    assert_eq!(m.balances(), [USER_FUNDS, VENUE_FUNDS, 0]);
}

#[test]
fn the_user_authorizes_exactly_the_guard_call_the_venue_call_and_the_transfer() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);
    let order = m.order();
    let venue_args = m.venue_args(&order);

    m.try_swap(&order).unwrap().unwrap();

    let transfer = AuthorizedInvocation {
        function: AuthorizedFunction::Contract((
            m.asset_in.address.clone(),
            Symbol::new(&env, "transfer"),
            (&m.user, &m.venue.address, SWAP_IN).into_val(&env),
        )),
        sub_invocations: std::vec![],
    };
    let venue_swap = AuthorizedInvocation {
        function: AuthorizedFunction::Contract((
            m.venue.address.clone(),
            Symbol::new(&env, "swap"),
            venue_args.clone(),
        )),
        sub_invocations: std::vec![transfer],
    };
    let guarded_swap = AuthorizedInvocation {
        function: AuthorizedFunction::Contract((
            m.guard.address.clone(),
            Symbol::new(&env, "guarded_swap"),
            guard_args(&env, &m, &venue_args),
        )),
        sub_invocations: std::vec![venue_swap],
    };
    assert_eq!(env.auths(), std::vec![(m.user.clone(), guarded_swap)]);
}
