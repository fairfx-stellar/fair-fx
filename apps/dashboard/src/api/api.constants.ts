/** The public FairFX API. FAIRFX_API_URL points the dashboard at another one. */
export const DEFAULT_API_URL = 'https://api-453742152970.us-east4.run.app';

/**
 * How long an answer from the latest run is kept, in seconds. The collector stores a run every 5
 * minutes, and the API limits each address: every visitor shares the dashboard's, so answers are kept.
 */
export const LATEST_SECONDS = 60;

/** How long a history is kept, in seconds: one run. */
export const HISTORY_SECONDS = 300;

/** A day in milliseconds. */
export const DAY_MS = 24 * 3_600_000;

/** The longest range one history call takes: 7 days, in milliseconds. */
export const HISTORY_WINDOW_MS = 7 * DAY_MS;

/** A history ends at the start of the current 5 minute slot, so its address stays the same for 5 minutes. */
export const SLOT_MS = 300_000;

/** The days one CSV covers: the longest range the API exports. */
export const EXPORT_DAYS = 31;
