import { byVenue, DEFAULT_LIMIT_BPS, FIRST_LADDER, FIRST_PAIR, FIRST_VENUES, PairState } from '../display/index.ts';
import type { NoNumbers } from './landing-words.ts';
import type { Landing, LandingNumbers } from './landing.types.ts';
import { ReachBars } from './reach-bars.tsx';

/** How far each venue goes inside a limit. */
export function Reach({ numbers }: { numbers: LandingNumbers | NoNumbers }) {
  const loaded = typeof numbers === 'string' || numbers.state === PairState.Unknown ? undefined : numbers;

  return (
    <ReachBars
      ladder={loaded?.ladder ?? FIRST_LADDER}
      token={(loaded?.pair ?? FIRST_PAIR).base.code}
      start={DEFAULT_LIMIT_BPS}
      reaches={loaded?.safeSizes.map(({ max_shortfall_bps: limitBps, venues }) => ({ limitBps, venues: venues.map(({ venue, safe_size: size }) => ({ venue, size })).toSorted((a, b) => byVenue(a.venue, b.venue)) })) ?? []}
      names={loaded === undefined ? FIRST_VENUES : []}
      blank={numbers === 'loading' ? '' : 'Not judged'}
    />
  );
}

export async function MeasuredReach({ landing }: { landing: Landing }) {
  return <Reach numbers={(await landing) ?? 'failed'} />;
}
