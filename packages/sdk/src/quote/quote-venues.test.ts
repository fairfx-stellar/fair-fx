import { Direction, NoRouteCause, QuoteErrorCause, QuoteStatus, VenueId } from '@fair-fx/core';
import { buildLedgerSource, buildPair, buildVenueAdapter } from '@fair-fx/core/testing';
import { QuoteRequestError, quoteVenues } from '@fair-fx/sdk';
import { buildQuotePorts } from '@fair-fx/sdk/testing';

const PAIRS = [buildPair()];
const NO_ROUTE = { status: QuoteStatus.NoRoute as const, cause: NoRouteCause.NoPath };
const TIMEOUT = { status: QuoteStatus.Error as const, cause: QuoteErrorCause.Timeout, reason: 'no answer within 10000 ms' };

describe('quoteVenues', () => {
  it('gives what each venue pays and how far below or above the FX rate, with the prices it was judged by', async () => {
    const ports = buildQuotePorts({
      venues: [
        buildVenueAdapter(),
        buildVenueAdapter({ id: VenueId.Soroswap, quote: () => Promise.resolve(NO_ROUTE) }),
        buildVenueAdapter({ id: VenueId.Aquarius, quote: () => Promise.resolve(TIMEOUT) }),
      ],
    });

    const report = await quoteVenues(ports, PAIRS, { pair: 'USDC/EURC', direction: Direction.BaseToQuote, amount: '100' });

    expect(report).toMatchObject({
      amountIn: '100.0000000',
      input: { code: 'USDC' },
      output: { code: 'EURC' },
      ledger: { status: 'ok', sequence: 65_693_709, closeTime: 1_795_754_616 },
      references: [
        { status: 'ok', fiat: 'USD', price: 100_000_000_000_000n, decimals: 14, oracleTime: null },
        { status: 'ok', fiat: 'EUR', price: 109_531_321_156_430n, decimals: 14, oracleTime: 1_795_754_556 },
      ],
      referenceState: 'fresh',
      fxAmountOut: '91.2980861',
    });
    expect(report.venues).toEqual([
      {
        venue: 'sdex',
        quote: { status: 'ok', amountOut: 918_500_000n, route: { path: [] }, ledger: 65_693_709 },
        amountOut: '91.8500000',
        comparison: 'measured',
        shortfallBps: -60n,
        shortfallAmount: '-0.5519139',
      },
      { venue: 'soroswap', quote: NO_ROUTE, amountOut: null, comparison: 'no_quote', shortfallBps: null, shortfallAmount: null },
      { venue: 'aquarius', quote: TIMEOUT, amountOut: null, comparison: 'no_quote', shortfallBps: null, shortfallAmount: null },
    ]);
  });

  it('gives no shortfall, saying there is no FX rate, when the latest ledger cannot be read to date the prices', async () => {
    const ports = buildQuotePorts({ ledger: buildLedgerSource({ latestLedger: () => Promise.reject(new Error('fetch failed')) }) });

    const report = await quoteVenues(ports, PAIRS, { pair: 'USDC/EURC', direction: Direction.QuoteToBase, amount: '100' });

    expect(report).toMatchObject({ referenceState: 'unknown', fxAmountOut: null });
    expect(report.venues).toEqual([
      expect.objectContaining({ amountOut: '91.8500000', comparison: 'no_reference', shortfallBps: null, shortfallAmount: null }),
    ]);
  });

  it('gives no shortfall, saying it is not measurable, for an amount worth less than one smallest unit out', async () => {
    const ports = buildQuotePorts();

    const report = await quoteVenues(ports, PAIRS, { pair: 'USDC/EURC', direction: Direction.BaseToQuote, amount: '0.0000001' });

    expect(report).toMatchObject({ referenceState: 'fresh', fxAmountOut: null });
    expect(report.venues).toEqual([
      expect.objectContaining({ comparison: 'not_measurable', shortfallBps: null, shortfallAmount: null }),
    ]);
  });

  it.each([
    { what: 'a pair that is not configured', pair: 'USDC/XLM', amount: '100', says: 'pair USDC/XLM is not configured (USDC/EURC)' },
    { what: 'an amount that is not a number', pair: 'USDC/EURC', amount: '1e4', says: 'amount 1e4 is not a number of USDC above zero' },
    { what: 'an amount of zero', pair: 'USDC/EURC', amount: '0', says: 'amount 0 is not a number of USDC above zero' },
  ])('refuses $what before asking any venue', async ({ pair, amount, says }) => {
    const quote = vi.fn();
    const ports = buildQuotePorts({ venues: [buildVenueAdapter({ quote })] });

    const asking = quoteVenues(ports, PAIRS, { pair, direction: Direction.BaseToQuote, amount });

    await expect(asking).rejects.toThrow(new QuoteRequestError(says));
    expect(quote).not.toHaveBeenCalled();
  });
});
