//! `test_venue`: a venue that takes, pays and reports exactly what its caller tells it to, so a
//! test can make a swap pay too little, take too much, pay someone else or lie about its output.
//!
//! Access model:
//! - No admin and no storage. Every amount comes with the call.
//! - The payer authorizes each swap, as on a real venue.
//! - Anyone can call it, so anyone can empty its reserve: fund it right before a test run, with
//!   only what that run pays out, in a token nobody else values.
//! - It checks nothing on purpose: a venue that refuses bad amounts would hide a guard that
//!   lets them through.
#![no_std]

#[cfg(test)]
mod test;

use soroban_sdk::{Address, Env, contract, contractimpl, token::TokenClient};

#[contract]
pub struct TestVenue;

#[contractimpl]
impl TestVenue {
    /// Takes `take` of `asset_in` from `from`, pays `give` of `asset_out` to `to` out of the
    /// venue's own balance, and returns `report` as the amount it claims to have paid.
    #[allow(
        clippy::too_many_arguments,
        reason = "each case of a test sets every amount and account in the call itself"
    )]
    pub fn swap(
        env: Env,
        from: Address,
        to: Address,
        asset_in: Address,
        asset_out: Address,
        take: i128,
        give: i128,
        report: i128,
    ) -> i128 {
        from.require_auth();
        let venue = env.current_contract_address();
        TokenClient::new(&env, &asset_in).transfer(&from, &venue, &take);
        TokenClient::new(&env, &asset_out).transfer(&venue, &to, &give);
        report
    }
}
