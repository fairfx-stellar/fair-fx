import type { SafeSizeResponse } from '@fair-fx/api-schema';
import { Group } from '../anthing/components/group/group';
import { clockTime, PairState, percentOf, safeSizeWords, venueName, venueTone } from '../display/index.ts';
import { VenueMark } from './venue-mark.tsx';

interface SafeSizesProps {
  readonly answer: SafeSizeResponse;
  readonly pair: PairState;
  /** The input token and the smallest rung of the ladder, to say a venue that took none. */
  readonly token: string;
  readonly smallest: string;
}

/** The largest size each venue took inside the limit, as a sentence with its time, largest first. */
export function SafeSizes({ answer, pair, token, smallest }: SafeSizesProps) {
  const limit = answer.max_shortfall_bps;
  const venues = answer.venues.toSorted((a, b) => Number(b.safe_size) - Number(a.safe_size));

  return (
    <Group title={`Safe size at ${percentOf(limit)}`} note="The largest size each venue took within the limit" padded>
      {pair === PairState.Unknown ? (
        <p className="page-text">Not judged while the FX rate is unknown.</p>
      ) : (
        <ul className="sentences">
          {venues.map((venue) => (
            <li key={venue.venue} data-tone={venue.safe_size === '0' ? 'bad' : undefined}>
              <span className="sentences-mark" style={{ background: `var(--anth-data-${venueTone(venue.venue)})` }}>
                <VenueMark venue={venue.venue} />
              </span>
              <span>
                <strong>{venueName(venue.venue)}</strong>
                <br />
                {safeSizeWords(venue.safe_size, smallest, token, limit, clockTime(answer.run_time))}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Group>
  );
}
