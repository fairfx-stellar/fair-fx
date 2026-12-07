use soroban_sdk::{Env, Symbol, contract, contractimpl, symbol_short};

use crate::oracle::{Asset, PriceData};

/// A feed for unit tests: it reports the decimals the test registered it with, and the prices
/// the test sets.
#[contract]
pub struct TestOracle;

#[contractimpl]
impl TestOracle {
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

    pub fn set_price(env: Env, fiat: Symbol, price: i128, timestamp: u64) {
        let price_data = PriceData { price, timestamp };
        env.storage()
            .instance()
            .set(&Asset::Other(fiat), &price_data);
    }

    pub fn lastprice(env: Env, asset: Asset) -> Option<PriceData> {
        env.storage().instance().get(&asset)
    }
}
