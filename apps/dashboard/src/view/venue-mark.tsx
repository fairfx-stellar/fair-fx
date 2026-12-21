import { venueName } from '../display/index.ts';

/** The size of the mark, in the icon box of a catalog row. */
const MARK = 20;

/**
 * The first letter of a venue, standing for the logo it has none of here. An SVG, as the catalog's row
 * takes an icon, so the row paints it white on the venue's colour.
 */
export function VenueMark({ venue }: { venue: string }) {
  return (
    <svg width={MARK} height={MARK} viewBox={`0 0 ${MARK} ${MARK}`} aria-hidden="true">
      <text x={MARK / 2} y={MARK / 2} dominantBaseline="central" textAnchor="middle" fill="currentColor" fontSize={14} fontWeight={700}>
        {venueName(venue).charAt(0)}
      </text>
    </svg>
  );
}
