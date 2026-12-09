/** What the test venue does in one swap, each amount in the smallest unit of its token. */
export interface VenueAmounts {
  /** Taken from the user, of the input token. */
  readonly take: bigint;
  /** Paid to the user, of the output token. */
  readonly give: bigint;
  /** What the venue claims to have paid. */
  readonly report: bigint;
}
