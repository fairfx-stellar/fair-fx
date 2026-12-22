import { clockTime, dayAndClock, formatAmount, formatPaid, PairState, percentOf, RATE_DIGITS, reopeningWords } from '../display/index.ts';
import type { LandingNumbers } from './landing.types.ts';

/** The state of a page with no numbers: it waits for them, or the API did not answer. */
export type NoNumbers = 'loading' | 'failed';

const COUNTS = ['no', 'one', 'two', 'three', 'four', 'five'] as const;

/** Beside the line of the FX rate: the rate, or why the line has no light. */
export function rateWords(numbers: LandingNumbers | NoNumbers): string {
  if (numbers === 'loading') {
    return 'Reading the FX rate';
  }

  if (numbers === 'failed') {
    return 'No answer from the FairFX API';
  }

  const { state, main: { reference } } = numbers;
  if (state === PairState.Unknown || reference === null) {
    return 'No recent FX rate';
  }

  return `The ${state === PairState.Closed ? 'last ' : ''}FX rate, 1 ${reference.symbol} = ${formatAmount(reference.rate, RATE_DIGITS)} USD`;
}

/** The heading over what each venue pays: "10,000 USDC, three answers". */
export function answersTitle(size: string, token: string, venues: number): string {
  return `${formatAmount(size)} ${token}, ${COUNTS[venues] ?? venues} ${venues === 1 ? 'answer' : 'answers'}`;
}

/** Under it: what the size is worth, when it was measured, or why there is nothing to compare with. */
export function answersNote(numbers: LandingNumbers | NoNumbers, token: string): string {
  if (numbers === 'loading') {
    return 'Reading what each venue offered in the latest run.';
  }

  if (numbers === 'failed') {
    return 'The FairFX API does not answer, so there are no amounts to show. Try again in a minute.';
  }

  const { state, stamp, fair } = numbers;
  if (state === PairState.Unknown || fair === null) {
    return `This is what each venue last offered, on ${dayAndClock(stamp.run_time)}. Without a recent FX rate nothing can say whether it is fair.`;
  }

  const worth = `${formatPaid(fair)} ${token}`;

  return state === PairState.Closed
    ? `The FX market is closed until ${reopeningWords()}. At its last rate this is worth ${worth}, and venues still quote: this is what each offered at ${clockTime(stamp.run_time)}.`
    : `At the FX rate it is worth ${worth}. This is what each venue offered at ${clockTime(stamp.run_time)}, and how far that falls.`;
}

/** Over the bars: what they show, and how small swaps do. It says that those are fair only when they were. */
export function reachNote(sizes: readonly string[], limitBps: number): string {
  const fair = sizes.length > 0 && sizes.every((size) => size !== '0');
  const start = fair ? 'Small swaps are close to fair everywhere. Large ones empty the pool.' : 'The more of a pool one swap takes, the less it pays.';

  return `${start} Each lit bar is a size that stayed inside ${percentOf(limitBps)}.`;
}
