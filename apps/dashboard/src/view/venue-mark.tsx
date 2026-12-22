import type { Point } from '../curve/index.ts';
import { VenueLook, venueLook } from '../display/index.ts';
import { VENUE_CLASS } from './venue.constants.ts';

const SHAPES: Record<VenueLook, string> = {
  [VenueLook.Sdex]: 'M5 0a5 5 0 1 0 0 10a5 5 0 1 0 0-10Z',
  [VenueLook.Aquarius]: 'M2 0h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z',
  [VenueLook.Soroswap]: 'M5 .8 10 9.2H0Z',
  [VenueLook.Other]: 'M5 0 10 5 5 10 0 5Z',
};

interface VenueMarkProps {
  readonly venue: string;
  readonly faded?: boolean;
  /** Its middle, when it is drawn in a chart. */
  readonly at?: Point;
}

const SIZE = 10;

/** The mark of a venue: its colour and its shape, so it is never told by the colour alone. Its name goes beside it. */
export function VenueMark({ venue, faded = false, at }: VenueMarkProps) {
  const look = venueLook(venue);

  return (
    <svg className={`shrink-0 ${VENUE_CLASS[look].fill} ${faded ? 'opacity-50' : ''}`} {...(at ? { x: at.x - SIZE / 2, y: at.y - SIZE / 2 } : {})} width={SIZE} height={SIZE} viewBox="0 0 10 10" aria-hidden="true">
      <path d={SHAPES[look]} />
    </svg>
  );
}
