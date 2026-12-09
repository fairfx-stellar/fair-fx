//! `test_oracle`: a feed with the shape of a Reflector feed (`decimals`, `lastprice`) whose prices
//! the caller sets, so a test can make a price old, missing, zero or negative.
//!
//! Access model:
//! - No admin. Anyone can set any price, so a shared instance could change under a test. The
//!   instance on testnet is meant to be copied per e2e run, with an `fx_guard` bound to the copy.
//! - It checks nothing on purpose: a feed that refused bad prices would hide a guard that lets
//!   them through.
//! - Never bind a guard that holds real policies to it.
#![no_std]

use soroban_sdk::{Address, Env, Symbol, contract, contractimpl, contracttype, symbol_short};

/// What a Reflector feed prices: a Stellar asset, or another code such as a fiat currency.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum Asset {
    Stellar(Address),
    Other(Symbol),
}

/// A price in USD at the feed's decimals, and the Unix time it was set for.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PriceData {
    pub price: i128,
    pub timestamp: u64,
}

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

    /// Sets the price of `fiat` that `lastprice` returns from now on, replacing any earlier one.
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
