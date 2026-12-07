//! Runs the shared rate math cases of `spec/vectors/rate-math.json`, the file the TypeScript
//! twin reads too, so both stay on one definition.

extern crate std;

use serde_json::Value;
use std::{string::String, vec::Vec};

use crate::{
    Error,
    rate_math::{RateLeg, floor_out, ref_out},
};

const VECTORS: &str = include_str!("../../../../spec/vectors/rate-math.json");

/// A case whose result differs from the file: its name, the expected and the actual result.
type Mismatch = (String, Result<i128, Error>, Result<i128, Error>);

#[test]
fn ref_out_matches_every_shared_case() {
    let section = section("ref_out");

    let mismatches = mismatches(&section, |case| {
        ref_out(
            integer(case, "amount_in"),
            leg(case, "price_in", "decimals_in"),
            leg(case, "price_out", "decimals_out"),
        )
    });

    assert_eq!(mismatches, Vec::new());
}

#[test]
fn floor_out_matches_every_shared_case() {
    let section = section("floor");

    let mismatches = mismatches(&section, |case| {
        floor_out(
            integer(case, "ref_out"),
            text(case, "max_shortfall_bps").parse().unwrap(),
        )
    });

    assert_eq!(mismatches, Vec::new());
}

fn section(name: &str) -> Value {
    let vectors: Value = serde_json::from_str(VECTORS).unwrap();
    vectors[name].clone()
}

/// Every case of `section`, the ones that return and the ones refused, run through `compute`.
fn mismatches(section: &Value, compute: impl Fn(&Value) -> Result<i128, Error>) -> Vec<Mismatch> {
    let returns = cases(section, "returns").map(|case| (case, Ok(integer(case, "expected"))));
    let refuses = cases(section, "refuses").map(|case| (case, Err(error(text(case, "error")))));

    returns
        .chain(refuses)
        .map(|(case, expected)| (String::from(text(case, "name")), expected, compute(case)))
        .filter(|(_, expected, actual)| expected != actual)
        .collect()
}

fn cases<'a>(section: &'a Value, kind: &str) -> impl Iterator<Item = &'a Value> {
    let cases = section[kind].as_array().unwrap();
    assert!(!cases.is_empty(), "no {kind} cases");
    cases.iter()
}

fn leg(case: &Value, price: &str, decimals: &str) -> RateLeg {
    RateLeg {
        price: integer(case, price),
        decimals: u32::try_from(case[decimals].as_u64().unwrap()).unwrap(),
    }
}

fn integer(case: &Value, field: &str) -> i128 {
    text(case, field).parse().unwrap()
}

fn text<'a>(case: &'a Value, field: &str) -> &'a str {
    case[field].as_str().unwrap()
}

fn error(name: &str) -> Error {
    match name {
        "OracleInvalid" => Error::OracleInvalid,
        "MathOverflow" => Error::MathOverflow,
        "InvalidPolicy" => Error::InvalidPolicy,
        other => panic!("no contract error is named {other}"),
    }
}
