use soroban_sdk::{Env, contract, contracterror, contractimpl};

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum BrokenTokenError {
    SameCodeAsInvalidPolicy = 11,
}

/// A token whose `decimals()` fails with a code the guard also uses, to show the guard does not
/// pass that code on as its own.
#[contract]
pub struct BrokenToken;

#[contractimpl]
impl BrokenToken {
    pub fn decimals(_env: Env) -> Result<u32, BrokenTokenError> {
        Err(BrokenTokenError::SameCodeAsInvalidPolicy)
    }
}
