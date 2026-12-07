use soroban_sdk::{Address, Env, Symbol, Val, Vec, contractimpl};

use crate::{
    FxGuard, FxGuardArgs, FxGuardClient,
    balances::call_venue,
    error::Error,
    evaluation::{Quote, evaluate_with_quote},
    events::SwapChecked,
    storage,
    types::{Policy, SwapResult},
};

#[contractimpl]
impl FxGuard {
    /// Pays `amount_in` of `asset_in` for `asset_out` through `venue.func(args)`, under the
    /// policy of `owner`, and undoes the swap unless `recipient` received at least the floor.
    /// Both amounts are read from token balances. When the venue takes less than `amount_in`,
    /// the floor is that of what it took, at the same prices.
    #[allow(
        clippy::too_many_arguments,
        reason = "the user signs the accounts, the amount and the venue call as one call; \
                  `allow` because `expect` does not reach the functions `contractimpl` generates"
    )]
    pub fn guarded_swap(
        env: Env,
        owner: Address,
        user: Address,
        recipient: Address,
        asset_in: Address,
        asset_out: Address,
        amount_in: i128,
        venue: Address,
        func: Symbol,
        args: Vec<Val>,
    ) -> Result<SwapResult, Error> {
        user.require_auth();
        let swap = Swap {
            owner,
            user,
            recipient,
            asset_in,
            asset_out,
            amount_in,
        };

        guarded_swap(&env, &swap, &VenueCall { venue, func, args })
    }
}

/// Who pays, who receives, and how much, under whose policy.
pub struct Swap {
    pub owner: Address,
    pub user: Address,
    pub recipient: Address,
    pub asset_in: Address,
    pub asset_out: Address,
    pub amount_in: i128,
}

/// The call that performs the swap, passed through to the venue as it is.
pub struct VenueCall {
    pub venue: Address,
    pub func: Symbol,
    pub args: Vec<Val>,
}

/// Runs the venue call, then refuses it, undoing the whole swap, when the user spent more than
/// `amount_in` or the recipient received less than the floor of what was spent. The caller has
/// already checked the user's authorization.
pub fn guarded_swap(env: &Env, swap: &Swap, call: &VenueCall) -> Result<SwapResult, Error> {
    let policy = storage::get_policy(env, &swap.owner, &swap.asset_in, &swap.asset_out)
        .ok_or(Error::NoPolicy)?;
    let quote = check_before_call(env, &policy, swap.amount_in, &call.venue)?;

    let moved = call_venue(env, swap, call)?;
    if moved.spent > swap.amount_in {
        return Err(Error::OverSpent);
    }
    let evaluation = quote.price(moved.spent)?;
    if moved.received < evaluation.floor {
        return Err(Error::BelowFloor);
    }

    storage::extend_policy(env, &swap.owner, &swap.asset_in, &swap.asset_out);
    storage::extend_instance(env);
    SwapChecked {
        owner: swap.owner.clone(),
        user: swap.user.clone(),
        recipient: swap.recipient.clone(),
        asset_in: swap.asset_in.clone(),
        asset_out: swap.asset_out.clone(),
        venue: call.venue.clone(),
        spent: moved.spent,
        received: moved.received,
        floor: evaluation.floor,
        oracle_time: evaluation.oracle_time,
    }
    .publish(env);

    Ok(SwapResult {
        spent: moved.spent,
        received: moved.received,
        ref_out: evaluation.ref_out,
        floor: evaluation.floor,
        oracle_time: evaluation.oracle_time,
        market_closed: evaluation.market_closed,
    })
}

/// Everything refused before the venue runs, in this order: a venue the policy does not allow,
/// then the rules `floor` applies to `amount_in`. Returns the prices and limit to price `spent`.
fn check_before_call(
    env: &Env,
    policy: &Policy,
    amount_in: i128,
    venue: &Address,
) -> Result<Quote, Error> {
    if !policy.venues.contains(venue) {
        return Err(Error::VenueNotAllowed);
    }
    let (quote, _) = evaluate_with_quote(env, policy, amount_in)?;

    Ok(quote)
}
