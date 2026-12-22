import type { RunStamp } from '@fair-fx/api-schema';
import { ageWords, PairState, pairStateOf } from '../display/index.ts';
import { Freshness, type FreshnessTone } from './freshness.tsx';

const TONES: Record<PairState, FreshnessTone> = {
  [PairState.Fresh]: 'fresh',
  [PairState.Closed]: 'closed',
  [PairState.Unknown]: 'stale',
};

/** When the run on the page was measured: "Mainnet, measured 2 minutes ago". */
export function RunFreshness({ stamp }: { stamp: RunStamp }) {
  return <Freshness tone={TONES[pairStateOf(stamp)]} words={`Mainnet, measured ${ageWords(stamp.run_time, new Date())}`} />;
}
