/** Where a picture stands, in pixels from its top: the FX rate, the floor when there is room, the deepest point and the end. */
export interface PictureSize {
  readonly fx: number;
  readonly floor: number;
  readonly deep: number;
  readonly end: number;
  /** The highest a point may stand, under the words. */
  readonly top: number;
}

export const PICTURE_SIZES = {
  tall: { fx: 95, floor: 219, deep: 304, end: 330, top: 80 },
  /** Beside a notice, which takes the height. */
  short: { fx: 88, floor: 172, deep: 230, end: 250, top: 77 },
  phone: { fx: 24, floor: 70, deep: 96, end: 109, top: 10 },
} as const satisfies Record<string, PictureSize>;

/** The least room between the FX rate and the floor for the labels to stand under both. */
const LABELS_PART_FROM = 40;

export interface PicturePlaces {
  readonly floorY: number;
  /** Where each point stands, in the order of the gaps. */
  readonly points: readonly number[];
  /** Whether the floor is so close to the FX rate that their labels stand on both sides of it. */
  readonly close: boolean;
}

/**
 * Places the floor and the venues that pay `gaps` less than the FX rate, all at one scale. The floor stands
 * at its place unless a venue is so far under it that the picture has to show more.
 */
export function placesOf(gaps: readonly number[], limitBps: number, size: PictureSize): PicturePlaces {
  const worst = Math.max(1, ...gaps);
  const perBps = Math.min((size.floor - size.fx) / Math.max(1, limitBps), (size.deep - size.fx) / worst);
  const floorY = Math.round(size.fx + limitBps * perBps);

  return { floorY, points: gaps.map((gap) => Math.max(size.top, Math.round(size.fx + gap * perBps))), close: floorY - size.fx < LABELS_PART_FROM };
}
