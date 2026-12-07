use soroban_sdk::{
    Address, Env, IntoVal, Symbol,
    testutils::{
        Address as _, AuthorizedFunction, AuthorizedInvocation,
        storage::{Instance, Persistent},
    },
};

use crate::storage::policy_key;

use super::fixture::{fixture, valid_policy};

#[test]
fn a_set_policy_reads_back_unchanged() {
    let env = Env::default();
    let f = fixture(&env);
    let policy = valid_policy(&env);

    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(
        f.guard.get_policy(&f.owner, &f.asset_in, &f.asset_out),
        Some(policy)
    );
}

#[test]
fn the_opposite_direction_has_no_policy() {
    let env = Env::default();
    let f = fixture(&env);
    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &valid_policy(&env));

    let read = f.guard.get_policy(&f.owner, &f.asset_out, &f.asset_in);

    assert_eq!(read, None);
}

#[test]
fn another_owner_has_no_policy() {
    let env = Env::default();
    let f = fixture(&env);
    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &valid_policy(&env));

    let read = f
        .guard
        .get_policy(&Address::generate(&env), &f.asset_in, &f.asset_out);

    assert_eq!(read, None);
}

#[test]
fn setting_a_policy_takes_the_owner_s_authorization_only() {
    let env = Env::default();
    let f = fixture(&env);
    let policy = valid_policy(&env);

    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &policy);

    assert_eq!(
        env.auths(),
        [(
            f.owner.clone(),
            AuthorizedInvocation {
                function: AuthorizedFunction::Contract((
                    f.guard.address.clone(),
                    Symbol::new(&env, "set_policy"),
                    (&f.owner, &f.asset_in, &f.asset_out, &policy).into_val(&env),
                )),
                sub_invocations: [].into(),
            }
        )]
    );
}

#[test]
fn a_set_policy_is_extended_to_the_network_maximum_ttl() {
    let env = Env::default();
    let f = fixture(&env);

    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &valid_policy(&env));

    let ttl = env.as_contract(&f.guard.address, || {
        env.storage()
            .persistent()
            .get_ttl(&policy_key(&f.owner, &f.asset_in, &f.asset_out))
    });
    assert_eq!(ttl, 6_311_999);
}

#[test]
fn setting_a_policy_extends_the_contract_instance_to_the_network_maximum_ttl() {
    let env = Env::default();
    let f = fixture(&env);

    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &valid_policy(&env));

    let ttl = env.as_contract(&f.guard.address, || env.storage().instance().get_ttl());
    assert_eq!(ttl, 6_311_999);
}
