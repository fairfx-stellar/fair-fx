use soroban_sdk::{
    Address, Env, IntoVal, Symbol, Val, Vec, symbol_short,
    testutils::{Address as _, Ledger as _},
    token::{StellarAssetClient, TokenClient},
    vec,
};
use test_venue::{TestVenue, TestVenueClient};

use crate::{Error, FxGuard, FxGuardClient, Policy, SwapResult};

use super::fixture::valid_policy;
use super::test_oracle::{TestOracle, TestOracleClient};

/// 110 USD at 7 decimals.
pub const SWAP_IN: i128 = 1_100_000_000;
/// 100 EUR at 7 decimals: what `SWAP_IN` is worth at 1.10 USD a EUR.
pub const SWAP_REF: i128 = 1_000_000_000;
/// The floor of `SWAP_IN` at the policy's 150 bps.
pub const SWAP_FLOOR: i128 = 985_000_000;
/// What the user holds before each swap.
pub const USER_FUNDS: i128 = 2_200_000_000;
/// What the venue holds of the asset it pays out.
pub const VENUE_FUNDS: i128 = 2_000_000_000;

/// What a `try_` client call returns for `guarded_swap`.
pub type SwapOutcome = Result<
    Result<SwapResult, soroban_sdk::ConversionError>,
    Result<Error, soroban_sdk::InvokeError>,
>;

/// A guard, a test venue it allows, and two Stellar assets of 7 decimals. The user holds
/// `USER_FUNDS` of the asset paid, the venue `VENUE_FUNDS` of the asset received, and the
/// recipient starts empty and is not the user, so a payment to the wrong account shows.
pub struct Market<'a> {
    pub guard: FxGuardClient<'a>,
    pub oracle: TestOracleClient<'a>,
    pub venue: TestVenueClient<'a>,
    pub owner: Address,
    pub user: Address,
    pub recipient: Address,
    pub asset_in: TokenClient<'a>,
    pub asset_out: TokenClient<'a>,
    pub policy: Policy,
}

/// The swap a test sends: the defaults pay exactly the reference for `SWAP_IN`.
pub struct Order {
    pub amount_in: i128,
    pub recipient: Address,
    pub venue: Address,
    pub pay_to: Address,
    pub take: i128,
    pub give: i128,
    pub report: i128,
}

/// The market with its policy set, the ledger at `now`, and EUR priced at 1.10 a minute before.
pub fn market_at(env: &Env, now: u64) -> Market<'_> {
    env.mock_all_auths();
    let oracle = TestOracleClient::new(env, &env.register(TestOracle, (14_u32,)));
    let guard = FxGuardClient::new(env, &env.register(FxGuard, (&oracle.address,)));
    let venue = TestVenueClient::new(env, &env.register(TestVenue, ()));
    let user = Address::generate(env);
    let asset_in = stellar_asset(env, &user, USER_FUNDS);
    let asset_out = stellar_asset(env, &venue.address, VENUE_FUNDS);
    let policy = Policy {
        decimals_out: 7,
        venues: vec![env, Address::generate(env), venue.address.clone()],
        ..valid_policy(env)
    };
    let owner = Address::generate(env);
    guard.set_policy(&owner, &asset_in.address, &asset_out.address, &policy);
    env.ledger().set_timestamp(now);
    oracle.set_price(&symbol_short!("EUR"), &110_000_000_000_000, &(now - 60));

    Market {
        guard,
        oracle,
        venue,
        owner,
        user,
        recipient: Address::generate(env),
        asset_in,
        asset_out,
        policy,
    }
}

fn stellar_asset<'a>(env: &Env, holder: &Address, amount: i128) -> TokenClient<'a> {
    let asset = env
        .register_stellar_asset_contract_v2(Address::generate(env))
        .address();
    StellarAssetClient::new(env, &asset).mint(holder, &amount);
    TokenClient::new(env, &asset)
}

impl Market<'_> {
    pub fn order(&self) -> Order {
        Order {
            amount_in: SWAP_IN,
            recipient: self.recipient.clone(),
            venue: self.venue.address.clone(),
            pay_to: self.recipient.clone(),
            take: SWAP_IN,
            give: SWAP_REF,
            report: SWAP_REF,
        }
    }

    /// The arguments of the test venue's `swap` for `order`, paid by the user.
    pub fn venue_args(&self, order: &Order) -> Vec<Val> {
        let env = &self.guard.env;
        (
            &self.user,
            &order.pay_to,
            &self.asset_in.address,
            &self.asset_out.address,
            order.take,
            order.give,
            order.report,
        )
            .into_val(env)
    }

    pub fn try_swap(&self, order: &Order) -> SwapOutcome {
        self.guard.try_guarded_swap(
            &self.owner,
            &self.user,
            &order.recipient,
            &self.asset_in.address,
            &self.asset_out.address,
            &order.amount_in,
            &order.venue,
            &Symbol::new(&self.guard.env, "swap"),
            &self.venue_args(order),
        )
    }

    /// The balances a refused swap must leave as they were: the user's asset paid, the venue's
    /// asset received, and the recipient's asset received.
    pub fn balances(&self) -> [i128; 3] {
        [
            self.asset_in.balance(&self.user),
            self.asset_out.balance(&self.venue.address),
            self.asset_out.balance(&self.recipient),
        ]
    }
}
