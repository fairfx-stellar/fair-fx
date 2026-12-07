use soroban_sdk::{Env, contractclient};

/// The functions of a Reflector feed this contract calls.
#[contractclient(name = "OracleClient")]
#[expect(dead_code, reason = "only the generated OracleClient is called")]
pub trait Oracle {
    fn decimals(env: Env) -> u32;
}
