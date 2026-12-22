import { type Box, exitOf, type LabelPlaces, type Point, runsOf, samplesOf, sizeShare } from '../curve/index.ts';
import { venueName } from '../display/index.ts';
import type { Plot } from './less-axis.tsx';

/** One venue over the ladder: how much less it pays at each rung in basis points, and the largest rung inside the limit. */
export interface SizeRow {
  readonly venue: string;
  readonly gaps: readonly (number | null)[];
  /** `0` when not even the smallest rung is inside the limit. */
  readonly safeSize: string;
}

/** One venue's line in the chart, in pixels. */
export interface SizeLine {
  readonly venue: string;
  readonly safeSize: string;
  readonly points: readonly (Point | null)[];
  /** Its point at the size picked, and at the largest size inside the limit. */
  readonly chosen: Point | null;
  readonly reach: Point | null;
  /** Where the line leaves the chart, or ends in it: its name goes beside it. */
  readonly end: Point | null;
}

/** The room of a label, wide enough for its longest words. */
export const REACH_WIDTH = 94;
const REACH_HEIGHT = 20;
const NAME_HEIGHT = 19;
/** The pixels between two points of a line that a label keeps off. */
const SAMPLE_STEP = 6;
/** About the width of one letter of a venue's name. */
const LETTER = 7.6;

/** The lines of the chart of sizes, and where the column of the picked size stands. */
export function sizeLines(rows: readonly SizeRow[], ladder: readonly string[], size: string, { plot, y }: { plot: Plot; y: (bps: number) => number }) {
  const xOf = (rung: string) => plot.left + sizeShare(rung, ladder) * (plot.right - plot.left);
  const venues = rows.map(({ venue, gaps, safeSize }): SizeLine => {
    const points = gaps.map((gap, at) => (gap === null ? null : { x: xOf(ladder[at]), y: y(-gap) }));
    // A stretch that starts under the chart is not drawn: the name goes to the last one a reader sees.
    const last = runsOf(points).findLast(([start]) => start.y <= plot.bottom) ?? [];

    return {
      venue,
      safeSize,
      points,
      chosen: points[ladder.indexOf(size)] ?? null,
      reach: points[ladder.indexOf(safeSize)] ?? null,
      end: exitOf(last, plot.bottom) ?? last.at(-1) ?? null,
    };
  });

  return { venues, columnX: xOf(size) };
}

/** The room every line takes, the FX rate at `fxY` too, for the labels to keep off. */
export function lineBoxes({ venues }: { venues: readonly SizeLine[] }, plot: Plot, fxY: number): Box[] {
  const samples = venues.flatMap(({ points }) => runsOf(points).flatMap((run) => samplesOf(run, SAMPLE_STEP)));

  return [{ x: plot.left, y: fxY - 3, width: plot.right - plot.left, height: 6 }, ...samples.map(({ x, y }) => ({ x: x - 3, y: y - 3, width: 6, height: 6 }))];
}

/** The places each label may take, the names of the venues before how far they reach. */
export function labelsOf({ venues }: { venues: readonly SizeLine[] }, lit: boolean): LabelPlaces[] {
  const names = venues.flatMap(({ venue, end }): LabelPlaces[] => {
    if (end === null) {
      return [];
    }

    const box = { y: end.y - NAME_HEIGHT - 5, width: venueName(venue).length * LETTER, height: NAME_HEIGHT };
    const right = { ...box, x: end.x + 10 };
    const left = { ...box, x: end.x - box.width - 28 };

    const [under, over] = [end.y + 8, box.y - 22];

    // Under its own line before over it: over it, the name can stand on the line of another venue.
    return [{ id: venue, places: [right, left, { ...right, y: under }, { ...left, y: under }, { ...right, y: over }, { ...left, y: over }] }];
  });
  const reaches = venues.flatMap(({ venue, reach }): LabelPlaces[] => {
    if (!lit || reach === null) {
      return [];
    }

    const box = { width: REACH_WIDTH, height: REACH_HEIGHT };
    const [right, left, above, below] = [reach.x + 12, reach.x - 12 - REACH_WIDTH, reach.y - 28, reach.y + 10];

    return [{
      id: `${venue} reach`,
      places: [{ ...box, x: right, y: above }, { ...box, x: left, y: above }, { ...box, x: left, y: below }, { ...box, x: right, y: below }],
    }];
  });

  return [...names, ...reaches];
}
