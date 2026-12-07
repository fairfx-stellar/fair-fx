use soroban_sdk::{Address, Env, Symbol, contractclient, contracttype};

/// What a Reflector feed prices: a Stellar asset, or another code such as a fiat currency.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum Asset {
    Stellar(Address),
    Other(Symbol),
}

/// A price in USD at the feed's 14 decimals, and the Unix time it was set for.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PriceData {
    pub price: i128,
    pub timestamp: u64,
}

/// The functions of a Reflector feed this contract calls.
#[contractclient(name = "OracleClient")]
#[expect(dead_code, reason = "only the generated OracleClient is called")]
pub trait Oracle {
    fn decimals(env: Env) -> u32;
    fn lastprice(env: Env, asset: Asset) -> Option<PriceData>;
}
