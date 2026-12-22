import type { CSSProperties } from 'react';
import { venueLook } from '../display/index.ts';
import { VENUE_CLASS } from '../view/venue.constants.ts';

interface VenueDropProps {
  readonly venue: string;
  /** The FX rate and the point, in pixels from the top of the picture. */
  readonly fxY: number;
  readonly y: number;
  readonly lit: boolean;
}

/** The FX line stays whole: the tube starts at its edge. */
const HALF_LINE = 2;
const FALLS = 'duration-(--anth-screen) ease-settle';

/** How far a venue is from the FX rate: a tube from the green line to its point, under it or a little over. */
export function VenueDrop({ venue, fxY, y, lit }: VenueDropProps) {
  const look = VENUE_CLASS[venueLook(venue)];

  return (
    <div aria-hidden="true" className={`relative z-2 ${lit ? look.lit : ''}`}>
      <div className={`absolute -left-[2px] h-(--fall) w-[4px] transition-[height] starting:h-0 ${FALLS} ${look.background}`} style={{ top: y > fxY ? fxY + HALF_LINE : y, '--fall': `${Math.max(0, Math.abs(y - fxY) - HALF_LINE)}px` } as CSSProperties}>
        <div className={`absolute inset-y-0 left-[1.3px] w-[1.4px] ${look.coreBackground}`} />
      </div>
      <div className={`absolute -left-[8px] box-border size-[16px] rounded-full border-[2px] border-solid border-surface-1 transition-[top] ${FALLS} ${look.background}`} style={{ top: y - 8 }} />
    </div>
  );
}
