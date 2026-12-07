use crate::{WeeklyWindow, market_hours::is_inside};

/// Sunday 21:59:59, Sunday 22:00, Monday 00:30 and Monday 01:00 UTC, 2026-12-13 and 14.
const AROUND_THE_WEEK_BOUNDARY: [u64; 4] =
    [1_797_199_199, 1_797_199_200, 1_797_208_200, 1_797_210_000];

/// Friday 21:00, Wednesday 12:00 and Sunday 22:00 UTC, in the week of 2026-12-09.
const AROUND_THE_WEEKEND: [u64; 3] = [1_797_022_800, 1_796_817_600, 1_797_199_200];

#[test]
fn a_wrapping_window_holds_both_sides_of_the_week_boundary() {
    let window = WeeklyWindow {
        start: 597_600,
        end: 3_600,
    };

    let inside = AROUND_THE_WEEK_BOUNDARY.map(|timestamp| is_inside(&window, timestamp));

    assert_eq!(inside, [false, true, true, false]);
}

#[test]
fn a_window_inside_one_week_starts_inclusive_and_ends_exclusive() {
    let window = WeeklyWindow {
        start: 421_200,
        end: 597_600,
    };

    let inside = AROUND_THE_WEEKEND.map(|timestamp| is_inside(&window, timestamp));

    assert_eq!(inside, [true, false, false]);
}
