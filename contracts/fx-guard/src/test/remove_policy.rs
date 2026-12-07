use soroban_sdk::{
    Env, IntoVal, Symbol,
    testutils::{AuthorizedFunction, AuthorizedInvocation},
};

use crate::{Error, Policy};

use super::fixture::{fixture, valid_policy};

#[test]
fn a_removed_policy_reads_as_none() {
    let env = Env::default();
    let f = fixture(&env);
    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &valid_policy(&env));

    f.guard.remove_policy(&f.owner, &f.asset_in, &f.asset_out);

    assert_eq!(
        f.guard.get_policy(&f.owner, &f.asset_in, &f.asset_out),
        None
    );
}

#[test]
fn removing_a_policy_keeps_the_opposite_direction() {
    let env = Env::default();
    let f = fixture(&env);
    let opposite = Policy {
        decimals_in: 6,
        decimals_out: 7,
        ..valid_policy(&env)
    };
    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &valid_policy(&env));
    f.guard
        .set_policy(&f.owner, &f.asset_out, &f.asset_in, &opposite);

    f.guard.remove_policy(&f.owner, &f.asset_in, &f.asset_out);

    assert_eq!(
        f.guard.get_policy(&f.owner, &f.asset_out, &f.asset_in),
        Some(opposite)
    );
}

#[test]
fn removing_a_policy_takes_the_owner_s_authorization_only() {
    let env = Env::default();
    let f = fixture(&env);
    f.guard
        .set_policy(&f.owner, &f.asset_in, &f.asset_out, &valid_policy(&env));

    f.guard.remove_policy(&f.owner, &f.asset_in, &f.asset_out);

    assert_eq!(
        env.auths(),
        [(
            f.owner.clone(),
            AuthorizedInvocation {
                function: AuthorizedFunction::Contract((
                    f.guard.address.clone(),
                    Symbol::new(&env, "remove_policy"),
                    (&f.owner, &f.asset_in, &f.asset_out).into_val(&env),
                )),
                sub_invocations: [].into(),
            }
        )]
    );
}

#[test]
fn removing_a_policy_that_is_not_set_is_refused() {
    let env = Env::default();
    let f = fixture(&env);

    let result = f
        .guard
        .try_remove_policy(&f.owner, &f.asset_in, &f.asset_out);

    assert_eq!(result, Err(Ok(Error::NoPolicy)));
}
