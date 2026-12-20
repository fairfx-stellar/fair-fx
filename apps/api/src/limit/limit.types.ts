/**
 * How much the API answers. The first two are per address: over one, the address gets a 429 until the
 * window is over. Every request counts, one answered with an error included.
 */
export interface ApiLimits {
  /** Counted over every path but the export, a path with no endpoint included. */
  readonly requestsPerMinute: number;
  /** Requests to the export, counted apart: one export reads as much as thousands of the other requests. */
  readonly exportsPerHour: number;
  /** Exports under way from every address together. One more is answered 503 until one of them ends. */
  readonly exportsAtOnce: number;
}
