use soroban_sdk::{Address, Env, contracttype};

use crate::constants::TTL_MARGIN;
use crate::types::Policy;

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum DataKey {
    Oracle,
}

/// Where one owner's policy for one direction is kept: the direction is part of the key.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PolicyKey {
    pub owner: Address,
    pub asset_in: Address,
    pub asset_out: Address,
}

pub fn set_oracle(env: &Env, oracle: &Address) {
    env.storage().instance().set(&DataKey::Oracle, oracle);
}

/// The feed fixed at deployment. The constructor always sets it.
pub fn get_oracle(env: &Env) -> Address {
    env.storage()
        .instance()
        .get(&DataKey::Oracle)
        .expect("the constructor sets the oracle")
}

/// Keeps the contract instance and its code live. Without an admin, only calls keep it alive.
pub fn extend_instance(env: &Env) {
    let max_ttl = env.storage().max_ttl();
    env.storage()
        .instance()
        .extend_ttl(max_ttl.saturating_sub(TTL_MARGIN), max_ttl);
}

pub fn set_policy(
    env: &Env,
    owner: &Address,
    asset_in: &Address,
    asset_out: &Address,
    policy: &Policy,
) {
    env.storage()
        .persistent()
        .set(&policy_key(owner, asset_in, asset_out), policy);
    extend_policy(env, owner, asset_in, asset_out);
}

/// Keeps one policy live, like `extend_instance`. A swap calls it, so a policy in use never
/// expires.
pub fn extend_policy(env: &Env, owner: &Address, asset_in: &Address, asset_out: &Address) {
    let max_ttl = env.storage().max_ttl();
    env.storage().persistent().extend_ttl(
        &policy_key(owner, asset_in, asset_out),
        max_ttl.saturating_sub(TTL_MARGIN),
        max_ttl,
    );
}

/// Removes the policy of one direction. Returns whether there was one.
pub fn remove_policy(env: &Env, owner: &Address, asset_in: &Address, asset_out: &Address) -> bool {
    let key = policy_key(owner, asset_in, asset_out);
    let storage = env.storage().persistent();
    if !storage.has(&key) {
        return false;
    }
    storage.remove(&key);
    true
}

pub fn get_policy(
    env: &Env,
    owner: &Address,
    asset_in: &Address,
    asset_out: &Address,
) -> Option<Policy> {
    env.storage()
        .persistent()
        .get(&policy_key(owner, asset_in, asset_out))
}

pub fn policy_key(owner: &Address, asset_in: &Address, asset_out: &Address) -> PolicyKey {
    PolicyKey {
        owner: owner.clone(),
        asset_in: asset_in.clone(),
        asset_out: asset_out.clone(),
    }
}
