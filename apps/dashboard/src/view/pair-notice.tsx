import { SECONDS_PER_MINUTE, STALE_AFTER_SECONDS, type RunStamp } from '@fair-fx/api-schema';
import { PairState, pairStateOf, reopeningWords } from '../display/index.ts';
import { Notice } from './notice.tsx';

/** What to know about the run on the page: the FX market is closed, or its quotes cannot be judged. Nothing when it is fresh. */
export function PairNotice({ stamp }: { stamp: RunStamp }) {
  const state = pairStateOf(stamp);
  if (state === PairState.Fresh) {
    return null;
  }

  if (state === PairState.Closed) {
    return (
      <Notice
        kind="info"
        title={`The FX market is closed until ${reopeningWords()}`}
        text="The FX rate does not move until then. Venues still quote, and are compared with the last rate."
      />
    );
  }

  const why = stamp.stale ? `The latest run is more than ${STALE_AFTER_SECONDS / SECONDS_PER_MINUTE} minutes old` : 'The latest run read no recent FX rate';

  return <Notice kind="warning" title="These quotes are not judged" text={`${why}, so the amounts are shown without saying if they are fair.`} />;
}
