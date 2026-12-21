import { SECONDS_PER_MINUTE, STALE_AFTER_SECONDS } from '@fair-fx/api-schema';
import { PairState } from '../display/index.ts';

/**
 * What a reader must know before the numbers: the FX market is closed, or the pair cannot be judged.
 * Nothing when the rate is fresh.
 */
export function PairNotice({ state }: { state: PairState }) {
  if (state === PairState.Fresh) {
    return null;
  }

  return (
    <p className="page-notice" role="status" data-state={state}>
      {state === PairState.Closed
        ? 'The FX market is closed, so the FX rate is not moving. Venues still quote, and may drift from it.'
        : `The latest run is more than ${STALE_AFTER_SECONDS / SECONDS_PER_MINUTE} minutes old, or it read no recent FX rate, so these quotes are shown without a judgement.`}
    </p>
  );
}
