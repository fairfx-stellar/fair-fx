/**
 * How many requests the API answers from one address before it answers 429 until the window is over.
 * Every request counts, one answered with an error included.
 */
export interface ApiLimits {
  /** Counted over every path but the export, a path with no endpoint included. */
  readonly requestsPerMinute: number;
  /** Requests to the export, counted apart: one export reads as much as thousands of the other requests. */
  readonly exportsPerHour: number;
}
