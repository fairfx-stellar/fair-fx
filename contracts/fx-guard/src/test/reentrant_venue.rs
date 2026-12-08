use soroban_sdk::{Address, Env, Symbol, Val, Vec, contract, contractimpl};

/// A venue that calls `guarded_swap` back on the guard that called it.
#[contract]
pub struct ReentrantVenue;

#[contractimpl]
impl ReentrantVenue {
    pub fn swap(env: Env, guard: Address, guard_args: Vec<Val>) {
        let _: Val = env.invoke_contract(&guard, &Symbol::new(&env, "guarded_swap"), guard_args);
    }
}
