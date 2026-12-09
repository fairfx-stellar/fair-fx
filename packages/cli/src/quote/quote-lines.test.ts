import { quoteLines } from '@fair-fx/cli';
import { Direction, NoRouteCause, QuoteErrorCause, QuoteStatus, quoteVenues, VenueId } from '@fair-fx/sdk';
import {
  buildLedgerSource,
  buildPair,
  buildQuotePorts,
  buildReferenceFeed,
  buildVenueAdapter,
} from '@fair-fx/sdk/testing';

const REQUEST = { pair: 'USDC/EURC', direction: Direction.BaseToQuote, amount: '100' };

describe('quoteLines', () => {
  it('prints the swap, the EUR price with its age, the amount at the FX rate, then each venue with how much more or less it pays', async () => {
    const noRoute = () => Promise.resolve({ status: QuoteStatus.NoRoute as const, cause: NoRouteCause.NoPath });
    const timeout = () =>
      Promise.resolve({ status: QuoteStatus.Error as const, cause: QuoteErrorCause.Timeout, reason: 'no answer within 10000 ms' });
    const ports = buildQuotePorts({
      venues: [
        buildVenueAdapter(),
        buildVenueAdapter({ id: VenueId.Soroswap, quote: noRoute }),
        buildVenueAdapter({ id: VenueId.Aquarius, quote: timeout }),
      ],
    });
    const report = await quoteVenues(ports, [buildPair()], REQUEST);

    const lines = quoteLines(report);

    expect(lines).toEqual([
      'USDC/EURC base_to_quote, 100.0000000 USDC to EURC',
      'Reference EUR 1.09531321156430 USD, set 2026-11-27T04:42:36.000Z, 60 s old at ledger 65693709',
      'Reference state: fresh',
      'At the FX rate: 91.2980861 EURC',
      'sdex      91.8500000 EURC  0.60% more (+0.5519139 EURC)',
      'soroswap  no route (no_path)',
      'aquarius  error (timeout): no answer within 10000 ms',
      'Quotes, not executed trades. Assumes 1 USDC = 1 USD and 1 EURC = 1 EUR.',
    ]);
  });

  it('says why there is no price and no comparison when the feed and the ledger fail', async () => {
    const ports = buildQuotePorts({
      feed: buildReferenceFeed({ lastPrice: () => Promise.reject(new Error('simulation failed')) }),
      ledger: buildLedgerSource({ latestLedger: () => Promise.reject(new Error('fetch failed')) }),
    });
    const report = await quoteVenues(ports, [buildPair()], REQUEST);

    const lines = quoteLines(report);

    expect(lines).toEqual([
      'USDC/EURC base_to_quote, 100.0000000 USDC to EURC',
      'Reference EUR: unavailable, simulation failed',
      'Reference state: unknown',
      'sdex      91.8500000 EURC  no FX rate to compare with',
      'Quotes, not executed trades. Assumes 1 USDC = 1 USD and 1 EURC = 1 EUR.',
    ]);
  });
});
