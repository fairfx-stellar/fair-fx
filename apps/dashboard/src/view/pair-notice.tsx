import { SECONDS_PER_MINUTE, STALE_AFTER_SECONDS } from '@fair-fx/api-schema';
import { Badge } from '../anthing/components/badge/badge';
import { PairState } from '../display/index.ts';

/**
 * What a reader must know before the numbers: the FX market is closed, or the pair cannot be judged.
 * Nothing when the rate is fresh.
 */
export function PairNotice({ state }: { state: PairState }) {
  if (state === PairState.Fresh) {
    return null;
  }

  const closed = state === PairState.Closed;

  return (
    <p className="m-0 flex flex-wrap items-baseline gap-x-2 gap-y-1 leading-normal text-pretty" role="status">
      <Badge tone="warning">{closed ? 'Market closed' : 'Not judged'}</Badge>
      <span className="text-ink-2">
        {closed
          ? 'The FX rate does not move while the market is closed. Venues still quote, and may drift from it.'
          : `The latest run is more than ${STALE_AFTER_SECONDS / SECONDS_PER_MINUTE} minutes old, or it read no recent FX rate, so these quotes are shown without a judgement.`}
      </span>
    </p>
  );
}
