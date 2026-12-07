use soroban_sdk::{
    Address, Env, IntoVal, Symbol,
    testutils::{Address as _, AuthorizedFunction, AuthorizedInvocation},
    token::{StellarAssetClient, TokenClient},
};

use crate::{TestVenue, TestVenueClient};

/// A venue holding 500 of `asset_out`, and a payer holding 1_000 of `asset_in`. The receiver
/// starts empty and is not the payer, so a payment to the wrong account shows.
struct Market<'a> {
    venue: TestVenueClient<'a>,
    from: Address,
    to: Address,
    asset_in: TokenClient<'a>,
    asset_out: TokenClient<'a>,
}

fn market(env: &Env) -> Market<'_> {
    env.mock_all_auths();
    let venue = TestVenueClient::new(env, &env.register(TestVenue, ()));
    let from = Address::generate(env);
    let asset_in = stellar_asset(env, &from, 1_000);
    let asset_out = stellar_asset(env, &venue.address, 500);

    Market {
        venue,
        from,
        to: Address::generate(env),
        asset_in,
        asset_out,
    }
}

fn stellar_asset<'a>(env: &Env, holder: &Address, amount: i128) -> TokenClient<'a> {
    let asset = env
        .register_stellar_asset_contract_v2(Address::generate(env))
        .address();
    StellarAssetClient::new(env, &asset).mint(holder, &amount);
    TokenClient::new(env, &asset)
}

#[test]
fn a_swap_takes_pays_and_reports_exactly_what_it_is_told() {
    let env = Env::default();
    let m = market(&env);

    let reported = m.venue.swap(
        &m.from,
        &m.to,
        &m.asset_in.address,
        &m.asset_out.address,
        &300,
        &200,
        &999,
    );

    assert_eq!(reported, 999);
    assert_eq!(m.asset_in.balance(&m.from), 700);
    assert_eq!(m.asset_in.balance(&m.venue.address), 300);
    assert_eq!(m.asset_out.balance(&m.to), 200);
    assert_eq!(m.asset_out.balance(&m.venue.address), 300);
    assert_eq!(m.asset_out.balance(&m.from), 0);
}

#[test]
fn the_payer_authorizes_the_swap_and_the_transfer_under_it() {
    let env = Env::default();
    let m = market(&env);

    m.venue.swap(
        &m.from,
        &m.to,
        &m.asset_in.address,
        &m.asset_out.address,
        &300,
        &200,
        &200,
    );

    assert_eq!(
        env.auths(),
        [(
            m.from.clone(),
            AuthorizedInvocation {
                function: AuthorizedFunction::Contract((
                    m.venue.address.clone(),
                    Symbol::new(&env, "swap"),
                    (
                        &m.from,
                        &m.to,
                        &m.asset_in.address,
                        &m.asset_out.address,
                        300_i128,
                        200_i128,
                        200_i128,
                    )
                        .into_val(&env),
                )),
                sub_invocations: [AuthorizedInvocation {
                    function: AuthorizedFunction::Contract((
                        m.asset_in.address.clone(),
                        Symbol::new(&env, "transfer"),
                        (&m.from, &m.venue.address, 300_i128).into_val(&env),
                    )),
                    sub_invocations: [].into(),
                }]
                .into(),
            }
        )]
    );
}
