use soroban_sdk::{Env, contract, contractimpl, symbol_short};

/// A token for unit tests: it reports the decimals the test registered it with, and nothing else.
#[contract]
pub struct TestToken;

#[contractimpl]
impl TestToken {
    pub fn __constructor(env: Env, decimals: u32) {
        env.storage()
            .instance()
            .set(&symbol_short!("decimals"), &decimals);
    }

    pub fn decimals(env: Env) -> u32 {
        env.storage()
            .instance()
            .get(&symbol_short!("decimals"))
            .unwrap()
    }
}
