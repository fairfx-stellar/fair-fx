/** A point of the drawing, in pixels. */
export interface Point {
  readonly x: number;
  readonly y: number;
}

/** A rectangle of the drawing, in pixels. */
export interface Box extends Point {
  readonly width: number;
  readonly height: number;
}

/** One label to place: where it may go, the best place first. */
export interface LabelPlaces {
  readonly id: string;
  readonly places: readonly Box[];
}
