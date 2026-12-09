import { placeWindow, WindowPlacement } from '@fair-fx/e2e';

// Wednesday 12:00 UTC, as seconds since Monday 00:00 UTC.
const MIDWEEK = 216_000;

describe('placeWindow', () => {
  it.each([
    { placement: WindowPlacement.Around, window: { start: 215_400, end: 216_600 } },
    { placement: WindowPlacement.WrapsAfterStart, window: { start: 215_400, end: 214_800 } },
    { placement: WindowPlacement.WrapsBeforeEnd, window: { start: 217_200, end: 216_600 } },
    { placement: WindowPlacement.WrapsAround, window: { start: 216_600, end: 215_400 } },
  ])('places the window $placement', ({ placement, window }) => {
    const placed = placeWindow(placement, MIDWEEK);

    expect(placed).toEqual(window);
  });

  it.each([
    { what: 'Monday 00:19:59 UTC', second: 1_199 },
    { what: 'Sunday 23:40:00 UTC', second: 603_600 },
  ])('refuses to place a window at $what, too close to the week boundary', ({ second }) => {
    const place = (): unknown => placeWindow(WindowPlacement.Around, second);

    expect(place).toThrow('too close to the week boundary');
  });

  it.each([
    { what: 'Monday 00:20:00 UTC', second: 1_200, window: { start: 1_800, end: 600 } },
    { what: 'Sunday 23:39:59 UTC', second: 603_599, window: { start: 604_199, end: 602_999 } },
  ])('places a wrapping window inside the week at $what', ({ second, window }) => {
    const placed = placeWindow(WindowPlacement.WrapsAround, second);

    expect(placed).toEqual(window);
  });
});
