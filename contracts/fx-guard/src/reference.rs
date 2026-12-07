use soroban_sdk::{Address, Env, Symbol};

use crate::{
    constants::{USD, USD_PRICE},
    error::Error,
    oracle::{Asset, OracleClient, PriceData},
};

/// The USD price of `fiat` and the time it was set for, refused when the feed has none or when it
/// is older than `max_age` seconds. USD is the feed's base: priced at 1 now, without a call. A
/// price at or below zero is refused by the rate math, as `OracleInvalid`.
pub fn fiat_price(
    env: &Env,
    oracle: &Address,
    fiat: &Symbol,
    max_age: u64,
) -> Result<PriceData, Error> {
    let now = env.ledger().timestamp();
    if *fiat == USD {
        return Ok(PriceData {
            price: USD_PRICE,
            timestamp: now,
        });
    }

    let feed_price = OracleClient::new(env, oracle)
        .lastprice(&Asset::Other(fiat.clone()))
        .ok_or(Error::OracleMissing)?;
    if now.saturating_sub(feed_price.timestamp) > max_age {
        return Err(Error::OracleStale);
    }

    Ok(feed_price)
}
