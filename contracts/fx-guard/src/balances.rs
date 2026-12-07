use soroban_sdk::{Env, Val, token::TokenClient};

use crate::{
    error::Error,
    swap::{Swap, VenueCall},
};

/// What a venue call moved, read from balances and never from what the venue returns.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct Moved {
    /// How much of `asset_in` left the user.
    pub spent: i128,
    /// How much of `asset_out` reached the recipient.
    pub received: i128,
}

/// Calls the venue, and measures how the user's `asset_in` and the recipient's `asset_out`
/// balances changed across the call.
pub fn call_venue(env: &Env, swap: &Swap, call: &VenueCall) -> Result<Moved, Error> {
    let token_in = TokenClient::new(env, &swap.asset_in);
    let token_out = TokenClient::new(env, &swap.asset_out);
    let in_before = token_in.balance(&swap.user);
    let out_before = token_out.balance(&swap.recipient);

    let _: Val = env.invoke_contract(&call.venue, &call.func, call.args.clone());

    Ok(Moved {
        spent: in_before
            .checked_sub(token_in.balance(&swap.user))
            .ok_or(Error::MathOverflow)?,
        received: token_out
            .balance(&swap.recipient)
            .checked_sub(out_before)
            .ok_or(Error::MathOverflow)?,
    })
}
