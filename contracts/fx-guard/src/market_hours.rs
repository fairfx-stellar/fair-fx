use crate::{
    constants::{SECONDS_PER_WEEK, UNIX_EPOCH_SECONDS_AFTER_MONDAY},
    error::Error,
    types::{ClosedHours, Policy, WeeklyWindow},
};

/// The shortfall limit in force at one time, and whether the market counts as closed then.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct ActiveLimit {
    pub bps: u32,
    pub market_closed: bool,
}

/// The limit `policy` applies at Unix time `timestamp`, or `MarketClosed` when the policy
/// refuses that time.
pub fn active_limit(policy: &Policy, timestamp: u64) -> Result<ActiveLimit, Error> {
    let open = ActiveLimit {
        bps: policy.max_shortfall_bps,
        market_closed: false,
    };

    match &policy.closed_hours {
        ClosedHours::Refuse(window) if is_inside(window, timestamp) => Err(Error::MarketClosed),
        ClosedHours::Limit(window, bps) if is_inside(window, timestamp) => Ok(ActiveLimit {
            bps: *bps,
            market_closed: true,
        }),
        _ => Ok(open),
    }
}

/// Whether Unix time `timestamp` falls inside `window`, which wraps the week when `end` is
/// below `start`.
pub fn is_inside(window: &WeeklyWindow, timestamp: u64) -> bool {
    let week = u64::from(SECONDS_PER_WEEK);
    let second_of_week = (timestamp % week + UNIX_EPOCH_SECONDS_AFTER_MONDAY) % week;
    let (start, end) = (u64::from(window.start), u64::from(window.end));
    if start < end {
        return start <= second_of_week && second_of_week < end;
    }

    second_of_week >= start || second_of_week < end
}
