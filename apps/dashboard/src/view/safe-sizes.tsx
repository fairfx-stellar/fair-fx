import type { SafeSizeResponse } from '@fair-fx/api-schema';
import { Group } from '../anthing/components/group/group';
import { Row, Rows } from '../anthing/components/row/row';
import { clockTime, PairState, percentOf, safeSizeFact, safeSizeWords, venueName, venueTone } from '../display/index.ts';
import { VenueMark } from './venue-mark.tsx';

interface SafeSizesProps {
  readonly answer: SafeSizeResponse;
  readonly pair: PairState;
  /** The input token and the smallest rung of the ladder, to say a venue that took none. */
  readonly token: string;
  readonly smallest: string;
  /** Where a venue's row leads: that size over time. */
  readonly historyOf: (size: string) => string;
}

/** The largest size each venue took inside the limit, largest first: a row per venue, which opens that size over time. */
export function SafeSizes({ answer, pair, token, smallest, historyOf }: SafeSizesProps) {
  const limit = answer.max_shortfall_bps;
  const venues = answer.venues.toSorted((a, b) => Number(b.safe_size) - Number(a.safe_size));
  const title = `Safe size at ${percentOf(limit)}`;
  if (pair === PairState.Unknown) {
    return (
      <Group title={title} padded>
        <p className="m-0 leading-relaxed">Not judged while the FX rate is unknown.</p>
      </Group>
    );
  }

  return (
    <Group title={title} note={`The largest size each venue took within the limit, at ${clockTime(answer.run_time)}`}>
      <Rows label={title}>
        {venues.map((venue) => (
          <Row
            key={venue.venue}
            title={venueName(venue.venue)}
            detail={safeSizeWords(venue.safe_size, smallest, token, limit)}
            meta={safeSizeFact(venue.safe_size)}
            icon={<VenueMark venue={venue.venue} />}
            tone={venueTone(venue.venue)}
            href={historyOf(venue.safe_size === '0' ? smallest : venue.safe_size)}
          />
        ))}
      </Rows>
    </Group>
  );
}
