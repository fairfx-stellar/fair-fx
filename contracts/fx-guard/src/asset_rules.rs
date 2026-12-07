use soroban_sdk::{Address, Env, Executable, token::TokenClient};

use crate::error::Error;
use crate::types::Policy;

/// Refuses two assets that are the same, are not token contracts, or whose decimals differ from
/// the policy's.
pub fn check_assets(
    env: &Env,
    asset_in: &Address,
    asset_out: &Address,
    policy: &Policy,
) -> Result<(), Error> {
    if asset_in == asset_out {
        return Err(Error::InvalidAsset);
    }
    check_decimals(env, asset_in, policy.decimals_in)?;
    check_decimals(env, asset_out, policy.decimals_out)
}

/// The policy's decimals must be the token's own, or every floor is off by a power of ten.
pub fn check_decimals(env: &Env, asset: &Address, decimals: u32) -> Result<(), Error> {
    if token_decimals(env, asset)? != decimals {
        return Err(Error::InvalidPolicy);
    }
    Ok(())
}

/// Reads `decimals()` without letting the asset fail the call with an error code of ours.
pub fn token_decimals(env: &Env, asset: &Address) -> Result<u32, Error> {
    match asset.executable() {
        Some(Executable::StellarAsset | Executable::Wasm(_)) => {}
        _ => return Err(Error::InvalidAsset),
    }
    match TokenClient::new(env, asset).try_decimals() {
        Ok(Ok(decimals)) => Ok(decimals),
        _ => Err(Error::InvalidAsset),
    }
}
