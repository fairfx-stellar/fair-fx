use soroban_sdk::{
    Env, Event as _, IntoVal, Symbol, Val, Vec,
    testutils::{
        Events as _, Ledger as _,
        storage::{Instance as _, Persistent as _},
    },
    vec,
};

use crate::{Policy, SwapChecked, storage::policy_key};

use super::market::{SWAP_IN, SWAP_REF, market_at};
use super::priced::WEDNESDAY_NOON;
use super::reentrant_venue::ReentrantVenue;

#[test]
fn a_passed_swap_publishes_what_moved_and_its_floor() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);

    m.try_swap(&m.order()).unwrap().unwrap();

    let expected = SwapChecked {
        owner: m.owner.clone(),
        user: m.user.clone(),
        recipient: m.recipient.clone(),
        asset_in: m.asset_in.address.clone(),
        asset_out: m.asset_out.address.clone(),
        venue: m.venue.address.clone(),
        spent: SWAP_IN,
        received: SWAP_REF,
        floor: 985_000_000,
        oracle_time: WEDNESDAY_NOON - 60,
    };
    assert_eq!(
        env.events().all().filter_by_contract(&m.guard.address),
        [expected.to_xdr(&env, &m.guard.address)]
    );
}

#[test]
fn a_passed_swap_extends_the_policy_and_the_instance_once_their_margin_is_reached() {
    let env = Env::default();
    env.ledger().with_mut(|ledger| {
        ledger.min_persistent_entry_ttl = 1_000_000;
        ledger.max_entry_ttl = 3_110_400;
    });
    let m = market_at(&env, WEDNESDAY_NOON);
    env.ledger()
        .with_mut(|ledger| ledger.sequence_number += 518_401);

    m.try_swap(&m.order()).unwrap().unwrap();

    let key = policy_key(&m.owner, &m.asset_in.address, &m.asset_out.address);
    let ttls = env.as_contract(&m.guard.address, || {
        (
            env.storage().persistent().get_ttl(&key),
            env.storage().instance().get_ttl(),
        )
    });
    assert_eq!(ttls, (3_110_399, 3_110_399));
}

#[test]
#[should_panic(expected = "Contract re-entry is not allowed")]
fn a_venue_that_calls_the_guard_back_is_stopped_by_the_host() {
    let env = Env::default();
    let m = market_at(&env, WEDNESDAY_NOON);
    let venue = env.register(ReentrantVenue, ());
    let policy = Policy {
        venues: vec![&env, venue.clone()],
        ..m.policy.clone()
    };
    let (asset_in, asset_out) = (&m.asset_in.address, &m.asset_out.address);
    m.guard.set_policy(&m.owner, asset_in, asset_out, &policy);
    let swap = Symbol::new(&env, "swap");
    let no_args: Vec<Val> = vec![&env];
    let guard_args: Vec<Val> = (
        &m.owner, &m.user, &m.user, asset_in, asset_out, SWAP_IN, &venue, &swap, no_args,
    )
        .into_val(&env);
    let venue_args: Vec<Val> = (&m.guard.address, guard_args).into_val(&env);

    m.guard.guarded_swap(
        &m.owner,
        &m.user,
        &m.user,
        asset_in,
        asset_out,
        &SWAP_IN,
        &venue,
        &swap,
        &venue_args,
    );
}
