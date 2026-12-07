use soroban_sdk::{Address, Vec};

use crate::constants::{MAX_BPS, MAX_VENUES, MIN_ORACLE_AGE, SECONDS_PER_WEEK};
use crate::error::Error;
use crate::types::{ClosedHours, Policy, WeeklyWindow};

/// Refuses a policy value that breaks a rule checked when it is set. A `max_amount_in` of 0 is
/// allowed: it pauses the direction, since a policy cannot be removed yet.
pub fn check_policy_values(policy: &Policy) -> Result<(), Error> {
    check_limit(policy.max_shortfall_bps)?;
    check_closed_hours(&policy.closed_hours)?;
    check_venues(&policy.venues)?;
    if policy.max_amount_in < 0 || policy.max_oracle_age < MIN_ORACLE_AGE {
        return Err(Error::InvalidPolicy);
    }
    Ok(())
}

pub fn check_limit(bps: u32) -> Result<(), Error> {
    if bps > MAX_BPS {
        return Err(Error::InvalidPolicy);
    }
    Ok(())
}

pub fn check_closed_hours(closed_hours: &ClosedHours) -> Result<(), Error> {
    match closed_hours {
        ClosedHours::None => Ok(()),
        ClosedHours::Refuse(window) => check_window(window),
        ClosedHours::Limit(window, bps) => {
            check_window(window)?;
            check_limit(*bps)
        }
    }
}

/// A window needs a length, and both ends inside the week. `end` below `start` wraps the week.
pub fn check_window(window: &WeeklyWindow) -> Result<(), Error> {
    if window.start == window.end
        || window.start >= SECONDS_PER_WEEK
        || window.end >= SECONDS_PER_WEEK
    {
        return Err(Error::InvalidPolicy);
    }
    Ok(())
}

/// An empty list is allowed: the policy then serves only `floor` and `check`, not `guarded_swap`.
pub fn check_venues(venues: &Vec<Address>) -> Result<(), Error> {
    if venues.len() > MAX_VENUES || has_duplicate(venues) {
        return Err(Error::InvalidPolicy);
    }
    Ok(())
}

pub fn has_duplicate(venues: &Vec<Address>) -> bool {
    venues
        .iter()
        .enumerate()
        .any(|(index, venue)| venues.iter().skip(index + 1).any(|other| other == venue))
}
