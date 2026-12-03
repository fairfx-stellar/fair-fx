import { Fiat, ReferenceStatus } from '@fair-fx/core';
import { readReference } from '@fair-fx/core/stellar';
import { buildReferenceFeed } from '@fair-fx/core/testing';

describe('readReference', () => {
  it('returns the price the feed holds for the currency, and the date it keeps it until', async () => {
    const feed = buildReferenceFeed();

    const reading = await readReference(feed, Fiat.Eur);

    expect(reading).toEqual({
      status: ReferenceStatus.Ok,
      fiat: Fiat.Eur,
      price: 109_531_321_156_430n, // 1.0953 USD
      decimals: 14,
      oracleTime: 1_795_683_300, // Unix seconds: 2026-11-26 08:55:00 UTC
      expiresAt: 1_801_021_216, // Unix seconds: 2027-01-27 03:40:16 UTC
    });
  });

  it('returns missing without asking the expiry date when the feed has no price for the currency', async () => {
    const expires = vi.fn(() => Promise.reject(new Error('HostError: Error(Contract, #2)')));
    const feed = buildReferenceFeed({ lastPrice: () => Promise.resolve(null), expires });

    const reading = await readReference(feed, Fiat.Eur);

    expect(reading).toEqual({ status: ReferenceStatus.Missing, fiat: Fiat.Eur });
    expect(expires).not.toHaveBeenCalled();
  });

  const fetchFailed = new Error('fetch failed', { cause: new Error('getaddrinfo ENOTFOUND rpc.invalid') });

  it.each([
    { call: 'decimals', feed: buildReferenceFeed({ decimals: () => Promise.reject(fetchFailed) }) },
    { call: 'lastprice', feed: buildReferenceFeed({ lastPrice: () => Promise.reject(fetchFailed) }) },
    { call: 'expires', feed: buildReferenceFeed({ expires: () => Promise.reject(fetchFailed) }) },
  ])('returns unavailable with the reason and its cause when the $call call fails', async ({ feed }) => {
    const reading = await readReference(feed, Fiat.Eur);

    expect(reading).toEqual({
      status: ReferenceStatus.Unavailable,
      fiat: Fiat.Eur,
      reason: 'fetch failed: getaddrinfo ENOTFOUND rpc.invalid',
    });
  });

  it('prices USD without calling the feed', async () => {
    const decimals = vi.fn();
    const lastPrice = vi.fn();
    const expires = vi.fn();

    const reading = await readReference({ decimals, lastPrice, expires }, Fiat.Usd);

    expect(reading).toMatchObject({ status: ReferenceStatus.Ok, fiat: Fiat.Usd, price: 100_000_000_000_000n }); // 1 USD
    expect(decimals).not.toHaveBeenCalled();
    expect(lastPrice).not.toHaveBeenCalled();
    expect(expires).not.toHaveBeenCalled();
  });
});
