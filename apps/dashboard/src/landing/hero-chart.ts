import { type Box, placeLabels, type Point, runsOf, smoothPath } from '../curve/index.ts';
import { byVenue, DEFAULT_LIMIT_BPS, DEFAULT_SIZE, formatAmount, fxAmount, swapTokens, venueName } from '../display/index.ts';
import { DEEPEST_BPS, scaleOf } from '../history/index.ts';
import { sizeLines } from '../view/size-lines.ts';
import { gapAmount } from './landing-numbers.ts';
import type { LandingNumbers } from './landing.types.ts';

/** The picture as it is drawn at 1440 wide. Every other width stretches it, so places are given as shares of it. */
export const HERO = { width: 1440, height: 568 } as const;
/** How far over the FX rate the picture reaches, in basis points: a line that pays more leaves it at the top. */
export const OVER_BPS = 60;
/** The room of a name at the end of its line, as wide as the narrowest screen that shows it needs. */
const NAME = { letter: 13, height: 19, gap: 10 } as const;

/** One venue's line: its path, and where its name goes. */
export interface HeroLine {
  readonly venue: string;
  readonly d: string;
  readonly name: Point | undefined;
}

/** The one point the picture names: how much less a swap got there. */
export interface HeroPoint {
  readonly venue: string;
  readonly at: Point;
  readonly words: string;
  readonly note: string;
}

const Y = scaleOf([OVER_BPS, -DEEPEST_BPS], [0, HERO.height]);

/** Where the FX rate runs. */
export const FX_Y = Y(0);

/** The lines of every venue over the sizes, as the overview draws them. */
export function heroLines({ rates, ladder }: Pick<LandingNumbers, 'rates' | 'ladder'>) {
  const rows = [...new Set(rates.flatMap((rate) => rate.venues.map(({ venue }) => venue)))].toSorted(byVenue).map((venue) => ({
    venue,
    gaps: rates.map((rate) => rate.venues.find((candidate) => candidate.venue === venue)?.shortfall_bps ?? null),
    safeSize: '0',
  }));

  return sizeLines(rows, ladder, DEFAULT_SIZE, { plot: { left: 0, right: HERO.width, top: 0, bottom: HERO.height }, y: Y }).venues;
}

/** What the top of the page draws of `numbers`. */
export function heroChart(numbers: LandingNumbers): { readonly lines: readonly HeroLine[]; readonly point: HeroPoint | undefined } {
  const lines = heroLines(numbers);
  const names = placeLabels(
    lines.flatMap(({ venue, end }) => {
      if (end === null) {
        return [];
      }

      const box: Box = { x: end.x + NAME.gap, y: end.y - NAME.height - 6, width: venueName(venue).length * NAME.letter, height: NAME.height };

      return [{ id: venue, places: [box, { ...box, x: end.x - NAME.gap - box.width }, { ...box, y: box.y - 28 }] }];
    }),
    { x: 0, y: 0, width: HERO.width, height: HERO.height },
  );

  return { lines: lines.map(({ venue, points }) => ({ venue, d: runsOf(points).map(smoothPath).join(''), name: names.get(venue) })), point: heroPoint(numbers) };
}

/**
 * The deepest point of the picture at the size the page is about. When every venue is close to fair there, or
 * off the picture, the deepest one at any size: the page says what a swap can cost.
 */
export function heroPoint(numbers: LandingNumbers): HeroPoint | undefined {
  const { rates, ladder, pair } = numbers;
  const points = heroLines(numbers).flatMap(({ venue, points: places }) =>
    places.flatMap((at, rung) => {
      const rate = rates[rung];
      const quote = rate.venues.find((candidate) => candidate.venue === venue);
      const fair = fxAmount(pair, rate.direction, rate.amount, rate.reference);
      const gap = quote?.shortfall_bps ?? 0;

      return at === null || gap <= 0 || gap > DEEPEST_BPS || fair === null || quote?.amount_out == null ? [] : [{ venue, at, gap, fair, paid: quote.amount_out, size: ladder[rung] }];
    }),
  );
  const deepest = (from: typeof points) => from.toSorted((a, b) => b.gap - a.gap)[0];
  const usual = deepest(points.filter(({ size, gap }) => size === DEFAULT_SIZE && gap > DEFAULT_LIMIT_BPS));
  const named = usual ?? deepest(points);
  if (named === undefined) {
    return undefined;
  }

  const { input, output } = swapTokens(pair, rates[0].direction);

  return { venue: named.venue, at: named.at, words: gapAmount(named.fair, named.paid, output), note: `${formatAmount(named.size)} ${input} on ${venueName(named.venue)}` };
}
