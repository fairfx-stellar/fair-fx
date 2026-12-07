//! `fx_guard`: each app sets how far below the FX rate it accepts a swap, per direction.
//!
//! Access model:
//! - No admin and no upgrade. The oracle is fixed at deployment; a new version is a new address.
//! - An owner's policies change only with that owner's authorization.
//! - Read functions are open to anyone.
//! - The contract never holds a token.
#![no_std]

mod constants;
mod error;
mod oracle;
mod storage;
mod types;

#[cfg(test)]
mod test;

pub use error::Error;
pub use types::{ClosedHours, Evaluation, Policy, WeeklyWindow};

use soroban_sdk::{Address, Env, contract, contractimpl};

use constants::ORACLE_DECIMALS;
use oracle::OracleClient;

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
}
