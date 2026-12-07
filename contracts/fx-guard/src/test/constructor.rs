use soroban_sdk::{Address, Env};

use crate::FxGuard;
use crate::storage::DataKey;

use super::test_oracle::TestOracle;

#[test]
fn stores_an_oracle_with_14_decimals() {
    let env = Env::default();
    let oracle = env.register(TestOracle, (14_u32,));

    let guard = env.register(FxGuard, (&oracle,));

    let stored: Address = env.as_contract(&guard, || {
        env.storage().instance().get(&DataKey::Oracle).unwrap()
    });
    assert_eq!(stored, oracle);
}

#[test]
#[should_panic(expected = "Error(Contract, #6)")]
fn refuses_an_oracle_with_other_decimals() {
    let env = Env::default();
    let oracle = env.register(TestOracle, (7_u32,));

    env.register(FxGuard, (&oracle,));
}
