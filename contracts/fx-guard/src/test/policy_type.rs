use soroban_sdk::{Address, Env, Symbol, symbol_short, testutils::Address as _, vec};

use crate::{ClosedHours, FxGuard, Policy, WeeklyWindow};

use super::test_oracle::TestOracle;

fn policy(env: &Env, closed_hours: ClosedHours) -> Policy {
    Policy {
        fiat_in: symbol_short!("USD"),
        fiat_out: symbol_short!("EUR"),
        decimals_in: 7,
        decimals_out: 7,
        max_shortfall_bps: 150,
        max_oracle_age: 900,
        closed_hours,
        max_amount_in: 10_000_000_000,
        venues: vec![env, Address::generate(env)],
    }
}

fn stored_and_read_back(closed_hours: ClosedHours) {
    let env = Env::default();
    let oracle = env.register(TestOracle, (14_u32,));
    let guard = env.register(FxGuard, (&oracle,));
    let written = policy(&env, closed_hours);
    let key = Symbol::new(&env, "policy");

    let read: Policy = env.as_contract(&guard, || {
        env.storage().persistent().set(&key, &written);
        env.storage().persistent().get(&key).unwrap()
    });

    assert_eq!(read, written);
}

#[test]
fn a_policy_without_closed_hours_reads_back_unchanged() {
    stored_and_read_back(ClosedHours::None);
}

#[test]
fn a_policy_that_refuses_closed_hours_reads_back_unchanged() {
    stored_and_read_back(ClosedHours::Refuse(WeeklyWindow {
        start: 424_800,
        end: 597_600,
    }));
}

#[test]
fn a_policy_with_a_closed_limit_reads_back_unchanged() {
    stored_and_read_back(ClosedHours::Limit(
        WeeklyWindow {
            start: 597_600,
            end: 3_600,
        },
        300,
    ));
}
