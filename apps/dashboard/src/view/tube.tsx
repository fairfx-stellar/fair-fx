import type { TubeClass } from './venue.constants.ts';

interface TubeProps {
  /** The line, as an SVG path. */
  readonly d: string;
  readonly look: TubeClass;
  /** The width of the tube in pixels, and of its bright middle. */
  readonly widths: readonly [tube: number, core: number];
  /** Whether this is the line looked at: it gives more light than the others. */
  readonly bright?: boolean;
  /** The id of the clip that ends the line at the edge of the plot. The light passes it. */
  readonly clip?: string;
}

/** A line of a picture as a lit tube: its colour, a bright middle, and the light around them. */
export function Tube({ d, look, widths: [tube, core], bright = false, clip }: TubeProps) {
  const clipPath = clip === undefined ? undefined : `url(#${clip})`;

  return (
    <g className="fill-none" strokeLinecap="round" strokeLinejoin="round">
      <g className={bright ? look.lit : look.dim}>
        <path className={look.tube} d={d} strokeWidth={tube} clipPath={clipPath} />
      </g>
      <path className={look.core} d={d} strokeWidth={core} clipPath={clipPath} />
    </g>
  );
}
