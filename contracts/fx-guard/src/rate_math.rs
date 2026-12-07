//! The reference output and the floor, in checked `i128` math. The TypeScript twin in
//! `packages/core` runs the same vectors, from `spec/vectors/rate-math.json`.

use crate::{constants::MAX_BPS, error::Error};

/// One side of a swap: the USD price of its currency, 14 decimals, and its token's decimals.
#[derive(Clone, Copy, Debug)]
pub struct RateLeg {
    pub price: i128,
    pub decimals: u32,
}

/// What `amount_in` is worth in the output token at the reference prices, rounded down.
///
/// An amount too small to price gives 0. Refusing it is the caller's decision.
pub fn ref_out(amount_in: i128, input: RateLeg, output: RateLeg) -> Result<i128, Error> {
    if input.price <= 0 || output.price <= 0 {
        return Err(Error::OracleInvalid);
    }

    let value = checked(amount_in.checked_mul(input.price))?;
    let scale = power_of_ten(output.decimals.abs_diff(input.decimals))?;
    if output.decimals >= input.decimals {
        return Ok(checked(value.checked_mul(scale))? / output.price);
    }

    Ok(value / checked(output.price.checked_mul(scale))?)
}

/// The least output that keeps a swap within `max_shortfall_bps` of `reference`, rounded up,
/// so the floor is never below the exact limit.
pub fn floor_out(reference: i128, max_shortfall_bps: u32) -> Result<i128, Error> {
    if max_shortfall_bps > MAX_BPS {
        return Err(Error::InvalidPolicy);
    }

    let kept = checked(reference.checked_mul(i128::from(MAX_BPS - max_shortfall_bps)))?;

    Ok(divide_rounding_up(kept, i128::from(MAX_BPS)))
}

/// `10^exponent`, or `MathOverflow` once it no longer fits an `i128`.
fn power_of_ten(exponent: u32) -> Result<i128, Error> {
    checked(10_i128.checked_pow(exponent))
}

/// `numerator / denominator` rounded toward positive infinity, for a positive `denominator`.
fn divide_rounding_up(numerator: i128, denominator: i128) -> i128 {
    let quotient = numerator / denominator;
    if numerator % denominator > 0 {
        return quotient + 1;
    }

    quotient
}

fn checked(result: Option<i128>) -> Result<i128, Error> {
    result.ok_or(Error::MathOverflow)
}
