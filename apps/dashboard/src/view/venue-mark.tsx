import { venueName } from '../display/index.ts';

/** The first letter of a venue, standing for the logo it has none of here. */
export function VenueMark({ venue }: { venue: string }) {
  return (
    <span className="venue-mark" aria-hidden="true">
      {venueName(venue).charAt(0)}
    </span>
  );
}
