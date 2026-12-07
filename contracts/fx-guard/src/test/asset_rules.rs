use soroban_sdk::{Address, Env, testutils::Address as _};

use crate::Error;

use super::broken_token::BrokenToken;
use super::fixture::{fixture, valid_policy};

#[test]
fn accepts_a_stellar_asset() {
    let env = Env::default();
    let f = fixture(&env);
    let asset_in = env
        .register_stellar_asset_contract_v2(Address::generate(&env))
        .address();

    let result = f
        .guard
        .try_set_policy(&f.owner, &asset_in, &f.asset_out, &valid_policy(&env));

    assert_eq!(result, Ok(Ok(())));
}

#[test]
fn refuses_the_same_asset_on_both_sides() {
    let env = Env::default();
    let f = fixture(&env);

    let result = f
        .guard
        .try_set_policy(&f.owner, &f.asset_in, &f.asset_in, &valid_policy(&env));

    assert_eq!(result, Err(Ok(Error::InvalidAsset)));
}

#[test]
fn refuses_an_address_without_a_contract() {
    let env = Env::default();
    let f = fixture(&env);
    let missing = Address::generate(&env);

    let result = f
        .guard
        .try_set_policy(&f.owner, &missing, &f.asset_out, &valid_policy(&env));

    assert_eq!(result, Err(Ok(Error::InvalidAsset)));
}

#[test]
fn refuses_an_account_as_an_asset() {
    let env = Env::default();
    let f = fixture(&env);
    let account = Address::from_str(
        &env,
        "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF",
    );

    let result = f
        .guard
        .try_set_policy(&f.owner, &account, &f.asset_out, &valid_policy(&env));

    assert_eq!(result, Err(Ok(Error::InvalidAsset)));
}

#[test]
fn refuses_a_token_that_fails_with_an_error_code_of_ours() {
    let env = Env::default();
    let f = fixture(&env);
    let broken = env.register(BrokenToken, ());

    let result = f
        .guard
        .try_set_policy(&f.owner, &broken, &f.asset_out, &valid_policy(&env));

    assert_eq!(result, Err(Ok(Error::InvalidAsset)));
}
