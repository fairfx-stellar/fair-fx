use soroban_sdk::Env;

use crate::{
    error::Error,
    market_hours::{ActiveLimit, active_limit},
    rate_math::{RateLeg, floor_out, ref_out},
    reference::fiat_price,
    storage,
    types::{Evaluation, Policy},
};

/// The two prices and the shortfall limit in force, read once, so a swap prices what the venue
/// took with the same numbers it checked before the call.
#[derive(Clone, Copy, Debug)]
pub struct Quote {
    input: RateLeg,
    output: RateLeg,
    limit: ActiveLimit,
    oracle_time: u64,
}

/// What `policy` accepts for `amount_in` now. In this order, it refuses an amount out of range,
/// a closed market the policy refuses, a price missing, invalid or stale on either side, and an
/// amount too small to be worth one unit of the output.
pub fn evaluate(env: &Env, policy: &Policy, amount_in: i128) -> Result<Evaluation, Error> {
    Ok(evaluate_with_quote(env, policy, amount_in)?.1)
}

/// Like `evaluate`, and also returns the prices and limit it used, so a swap can price what the
/// venue took with the same numbers.
pub fn evaluate_with_quote(
    env: &Env,
    policy: &Policy,
    amount_in: i128,
) -> Result<(Quote, Evaluation), Error> {
    check_amount(policy, amount_in)?;
    let quote = quote(env, policy)?;
    let evaluation = quote.evaluate_amount_in(amount_in)?;

    Ok((quote, evaluation))
}

/// Refuses an amount that is zero, negative, or above the policy's `max_amount_in`.
fn check_amount(policy: &Policy, amount_in: i128) -> Result<(), Error> {
    if amount_in <= 0 || amount_in > policy.max_amount_in {
        return Err(Error::AmountOutOfRange);
    }

    Ok(())
}

/// The limit and prices `policy` uses now. Refuses a closed market the policy refuses, then a
/// price missing or stale, input side first.
fn quote(env: &Env, policy: &Policy) -> Result<Quote, Error> {
    let limit = active_limit(policy, env.ledger().timestamp())?;
    let oracle = storage::get_oracle(env);
    let price_in = fiat_price(env, &oracle, &policy.fiat_in, policy.max_oracle_age)?;
    let price_out = fiat_price(env, &oracle, &policy.fiat_out, policy.max_oracle_age)?;

    Ok(Quote {
        input: RateLeg {
            price: price_in.price,
            decimals: policy.decimals_in,
        },
        output: RateLeg {
            price: price_out.price,
            decimals: policy.decimals_out,
        },
        limit,
        oracle_time: price_in.timestamp.min(price_out.timestamp),
    })
}

impl Quote {
    /// Like `price`, and refuses with `AmountOutOfRange` an amount worth less than one unit of
    /// the output, because its floor would protect nothing.
    fn evaluate_amount_in(&self, amount_in: i128) -> Result<Evaluation, Error> {
        let evaluation = self.price(amount_in)?;
        if evaluation.ref_out <= 0 {
            return Err(Error::AmountOutOfRange);
        }

        Ok(evaluation)
    }

    /// What `amount` is worth and the least the policy accepts for it, with no rule on the
    /// amount. An amount at or below zero is worth 0, with a floor of 0.
    pub fn price(&self, amount: i128) -> Result<Evaluation, Error> {
        let reference = ref_out(amount.max(0), self.input, self.output)?;

        Ok(Evaluation {
            ref_out: reference,
            floor: floor_out(reference, self.limit.bps)?,
            oracle_time: self.oracle_time,
            market_closed: self.limit.market_closed,
        })
    }
}
