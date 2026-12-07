use soroban_sdk::Env;

use crate::{
    error::Error,
    market_hours::active_limit,
    rate_math::{RateLeg, floor_out, ref_out},
    reference::fiat_price,
    storage,
    types::{Evaluation, Policy},
};

/// What `policy` accepts for `amount_in` now. In this order, it refuses an amount out of range,
/// a closed market the policy refuses, a price missing, invalid or stale on either side, and an
/// amount too small to be worth one unit of the output.
pub fn evaluate(env: &Env, policy: &Policy, amount_in: i128) -> Result<Evaluation, Error> {
    if amount_in <= 0 || amount_in > policy.max_amount_in {
        return Err(Error::AmountOutOfRange);
    }
    let limit = active_limit(policy, env.ledger().timestamp())?;

    let oracle = storage::get_oracle(env);
    let price_in = fiat_price(env, &oracle, &policy.fiat_in, policy.max_oracle_age)?;
    let price_out = fiat_price(env, &oracle, &policy.fiat_out, policy.max_oracle_age)?;
    let input = RateLeg {
        price: price_in.price,
        decimals: policy.decimals_in,
    };
    let output = RateLeg {
        price: price_out.price,
        decimals: policy.decimals_out,
    };
    let reference = ref_out(amount_in, input, output)?;
    if reference <= 0 {
        return Err(Error::AmountOutOfRange);
    }

    Ok(Evaluation {
        ref_out: reference,
        floor: floor_out(reference, limit.bps)?,
        oracle_time: price_in.timestamp.min(price_out.timestamp),
        market_closed: limit.market_closed,
    })
}
