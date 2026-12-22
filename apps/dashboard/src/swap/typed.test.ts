import { Direction, VenueId } from '@fair-fx/core';
import { amountOf, difference, exact, firstChoice, limitHref, money, PICTURE_SIZES, placesOf, secondsTo, swapHref, typedAmount, unitsOf } from '@fair-fx/dashboard/swap';

describe('what is typed', () => {
  it.each([
    ['1000', '', '1000'],
    ['12,400.50', '', '12400.50'],
    ['0,5', '0', '0.5'],
    ['1.12345678', '1.1234567', '1.1234567'],
    ['12a', '12', '12'],
    ['-5', '', ''],
    ['1.2.3', '1.2', '1.2'],
    ['1234567890123', '123456789012', '123456789012'],
  ])('takes %j over %j as %j', (next, before, held) => {
    expect(typedAmount(next, before, 7)).toBe(held);
  });

  it.each([['.50', '0.5'], ['007', '7'], ['1.', '1'], ['', null], ['.', null], ['0.00', null], ['1e5', null]])('reads %j as %j', (typed, amount) => {
    expect(amountOf(typed)).toBe(amount);
  });

  it('counts in the smallest unit without a float', () => {
    expect(unitsOf('9007199254740.9930001', 7)).toBe(90_071_992_547_409_930_001n);
  });
});

describe('figures', () => {
  it.each([['925.8478', '925.84'], ['0.8458847', '0.84'], ['0.0049', '0.0049'], ['12400', '12,400.00'], ['0', '0.00'], ['999.9999999', '999.99']])('cuts %s to %s, never up', (amount, shown) => {
    expect(money(amount)).toBe(shown);
  });

  it('shows every digit where the wallet does', () => {
    expect(exact('1234567.8478000')).toBe('1,234,567.8478');
  });

  it('tells a difference and its side', () => {
    expect(difference('936.41', '935.2')).toMatchObject({ less: false });
    expect(money(difference('930.1', '935.2').by)).toBe('5.10');
  });
});

describe('addresses', () => {
  it('opens with what the address asks for', () => {
    expect(firstChoice({ direction: 'quote_to_base', amount: '2500', venue: 'soroswap' })).toEqual({ direction: Direction.QuoteToBase, typed: '2500', venue: VenueId.Soroswap });
  });

  it.each([[{}], [{ amount: 'all', venue: 'aquarius', direction: 'up' }], [{ amount: '1.123456789' }]])('opens with a common swap for %j', (query) => {
    expect(firstChoice(query)).toEqual({ direction: Direction.BaseToQuote, typed: '1000', venue: null });
  });

  it('leads to the limits and back', () => {
    expect(limitHref(Direction.BaseToQuote, '1000')).toBe('/limits/set?direction=base_to_quote&amount=1000&from=swap');
    expect(swapHref(Direction.QuoteToBase, null, VenueId.Sdex)).toBe('/swap?direction=quote_to_base&venue=sdex');
  });
});

describe('the picture', () => {
  it('puts a price over the FX rate over the line and one under the floor under it', () => {
    const { floorY, points } = placesOf([-20, 50, 150], 100, PICTURE_SIZES.tall);
    const [over = 0, between = 0, under = 0] = points;

    expect(over).toBeLessThan(PICTURE_SIZES.tall.fx);
    expect(between).toBeLessThan(floorY);
    expect(under).toBeGreaterThan(floorY);
  });

  it('keeps a price far under the floor in the picture', () => {
    const { points, close } = placesOf([2_000], 100, PICTURE_SIZES.phone);

    expect(points[0]).toBeLessThanOrEqual(PICTURE_SIZES.phone.deep);
    expect(close).toBe(true);
  });
});

describe('the time to sign', () => {
  it.each([[30_000, 30], [29_001, 30], [1, 1], [0, 0], [-5_000, 0]])('has %i ms as %i seconds', (ms, seconds) => {
    expect(secondsTo(1_000_000 + ms, 1_000_000)).toBe(seconds);
  });
});
