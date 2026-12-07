use soroban_sdk::Env;

use crate::{Error, Policy};

use super::fixture::{fixture, valid_policy, venues};

#[test]
fn refuses_more_than_8_venues() {
    let env = Env::default();
    let f = fixture(&env);
    let policy = Policy {
        venues: venues(&env, 9),
        ..valid_policy(&env)
    };

    let result = f
        .guard
        .try_set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(result, Err(Ok(Error::InvalidPolicy)));
}

#[test]
fn refuses_a_venue_listed_twice() {
    let env = Env::default();
    let f = fixture(&env);
    let mut listed = venues(&env, 2);
    listed.push_back(listed.get_unchecked(0));
    let policy = Policy {
        venues: listed,
        ..valid_policy(&env)
    };

    let result = f
        .guard
        .try_set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(result, Err(Ok(Error::InvalidPolicy)));
}

#[test]
fn keeps_a_policy_without_venues_for_floor_and_check_only() {
    let env = Env::default();
    let f = fixture(&env);
    let policy = Policy {
        venues: venues(&env, 0),
        ..valid_policy(&env)
    };

    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(
        f.guard.get_policy(&f.owner, &f.asset_in, &f.asset_out),
        Some(policy)
    );
}
