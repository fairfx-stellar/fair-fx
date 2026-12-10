import { NoRouteCause, QuoteStatus } from '@fair-fx/core';
import { showsOffer } from '@fair-fx/e2e';

const OFFER = { offerId: '1164170', ledger: 6_172_755 };
const AMOUNT_OUT = 9_145_225n;

describe('showsOffer', () => {
  it.each([
    { what: 'the ledger after the one that applied the offer', ledger: 6_172_756, shown: true },
    { what: 'a later ledger', ledger: 6_172_760, shown: true },
    { what: 'the ledger that applied the offer', ledger: 6_172_755, shown: false },
    { what: 'a ledger before the offer', ledger: 6_172_754, shown: false },
    { what: 'no ledger', ledger: null, shown: false },
  ])('takes a quote at the offer from $what as shown: $shown', ({ ledger, shown }) => {
    const quote = { status: QuoteStatus.Ok, amountOut: AMOUNT_OUT, route: {}, ledger } as const;

    const result = showsOffer(quote, AMOUNT_OUT, OFFER);

    expect(result).toBe(shown);
  });

  it('does not take a quote at another amount as shown', () => {
    const quote = { status: QuoteStatus.Ok, amountOut: 9_145_224n, route: {}, ledger: 6_172_756 } as const;

    const result = showsOffer(quote, AMOUNT_OUT, OFFER);

    expect(result).toBe(false);
  });

  it('does not take no path as shown', () => {
    const quote = { status: QuoteStatus.NoRoute, cause: NoRouteCause.NoPath } as const;

    const result = showsOffer(quote, AMOUNT_OUT, OFFER);

    expect(result).toBe(false);
  });
});
