//! `fx_guard`: each app sets how far below the FX rate it accepts a swap, per direction.
//!
//! Access model:
//! - No admin and no upgrade. The oracle is fixed at deployment; a new version is a new address.
//! - An owner's policies change only with that owner's authorization.
//! - Read functions are open to anyone.
//! - Anyone may call `guarded_swap` under any owner's policy, and it moves nothing unless the
//!   user authorized that exact call, venue call included. A policy can only refuse a swap the
//!   user signed, never take more from the user.
//! - The contract never holds a token: the venue moves the tokens between the user, its own
//!   reserves and the recipient.
#![no_std]

mod asset_rules;
mod balances;
mod constants;
mod error;
mod evaluation;
mod events;
mod market_hours;
mod oracle;
mod policy_rules;
mod rate_math;
mod reference;
mod storage;
mod swap;
mod types;

#[cfg(test)]
mod test;

pub use error::Error;
pub use events::SwapChecked;
pub use types::{ClosedHours, Evaluation, Policy, SwapResult, WeeklyWindow};

use soroban_sdk::{Address, Env, contract, contractimpl};

use asset_rules::check_assets;
use constants::ORACLE_DECIMALS;
use evaluation::evaluate;
use oracle::OracleClient;
use policy_rules::check_policy_values;

#[contract]
pub struct FxGuard;

#[contractimpl]
impl FxGuard {
    /// Fixes the Reflector fiat feed this guard reads. Refuses a feed that is not 14 decimals,
    /// because every floor assumes that scale.
    pub fn __constructor(env: Env, oracle: Address) -> Result<(), Error> {
        if OracleClient::new(&env, &oracle).decimals() != ORACLE_DECIMALS {
            return Err(Error::OracleInvalid);
        }
        storage::set_oracle(&env, &oracle);

        Ok(())
    }

    /// Sets what `owner` accepts when paying `asset_in` for `asset_out`. Replaces the policy of
    /// that direction, and leaves the opposite direction alone.
    pub fn set_policy(
        env: Env,
        owner: Address,
        asset_in: Address,
        asset_out: Address,
        policy: Policy,
    ) -> Result<(), Error> {
        owner.require_auth();
        check_policy_values(&policy)?;
        check_assets(&env, &asset_in, &asset_out, &policy)?;
        storage::set_policy(&env, &owner, &asset_in, &asset_out, &policy);
        storage::extend_instance(&env);

        Ok(())
    }

    /// Removes what `owner` set for paying `asset_in` for `asset_out`, and leaves the opposite
    /// direction alone.
    pub fn remove_policy(
        env: Env,
        owner: Address,
        asset_in: Address,
        asset_out: Address,
    ) -> Result<(), Error> {
        owner.require_auth();
        if !storage::remove_policy(&env, &owner, &asset_in, &asset_out) {
            return Err(Error::NoPolicy);
        }
        storage::extend_instance(&env);

        Ok(())
    }

    /// The policy of `owner` for paying `asset_in` for `asset_out`, if one is set.
    pub fn get_policy(
        env: Env,
        owner: Address,
        asset_in: Address,
        asset_out: Address,
    ) -> Option<Policy> {
        storage::get_policy(&env, &owner, &asset_in, &asset_out)
    }

    /// The reference output and the least `owner` accepts now for paying `amount_in` of
    /// `asset_in` for `asset_out`. Mode B sets the floor as the path payment minimum.
    pub fn floor(
        env: Env,
        owner: Address,
        asset_in: Address,
        asset_out: Address,
        amount_in: i128,
    ) -> Result<Evaluation, Error> {
        let policy =
            storage::get_policy(&env, &owner, &asset_in, &asset_out).ok_or(Error::NoPolicy)?;

        evaluate(&env, &policy, amount_in)
    }

    /// Like `floor`, and refuses with `BelowFloor` when `amount_out` is under the floor, so a
    /// client reads the reason from simulation.
    pub fn check(
        env: Env,
        owner: Address,
        asset_in: Address,
        asset_out: Address,
        amount_in: i128,
        amount_out: i128,
    ) -> Result<Evaluation, Error> {
        let evaluation = Self::floor(env, owner, asset_in, asset_out, amount_in)?;
        if amount_out < evaluation.floor {
            return Err(Error::BelowFloor);
        }

        Ok(evaluation)
    }
}
