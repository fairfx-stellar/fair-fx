import {
  baseReference,
  ReferenceStatus,
  toReferenceReading,
  type Fiat,
  type ReferenceFeed,
  type ReferenceReading,
} from '../../index.ts';
import { REFERENCE_BASE } from '../../reference/index.ts';
import { errorMessageWithCause } from '../../shared/index.ts';

/**
 * Reads the reference price of `fiat` from `feed`, and the date the feed keeps it until. The feed's
 * base currency is answered without a call. A failed call is returned as `unavailable`, never thrown
 * and never replaced by an earlier price.
 *
 * The expiry date is asked only once a price came back: for a currency the feed does not hold, that
 * call fails, and the reading would then say `unavailable` instead of `missing`.
 */
export async function readReference(feed: ReferenceFeed, fiat: Fiat): Promise<ReferenceReading> {
  if (fiat === REFERENCE_BASE) {
    return baseReference();
  }

  try {
    const [decimals, lastPrice] = await Promise.all([feed.decimals(), feed.lastPrice(fiat)]);
    const expires = lastPrice === null ? null : await feed.expires(fiat);

    return toReferenceReading(fiat, decimals, lastPrice, expires);
  } catch (error) {
    return { status: ReferenceStatus.Unavailable, fiat, reason: errorMessageWithCause(error) };
  }
}
