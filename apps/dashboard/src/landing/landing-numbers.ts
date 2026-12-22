import { type RunStamp, STALE_AFTER_SECONDS } from '@fair-fx/api-schema';
import { DEFAULT_SIZE, formatPaid, fxAmount, pairStateOf } from '../display/index.ts';
import type { LandingAnswers, LandingNumbers } from './landing.types.ts';

const MS_PER_SECOND = 1000;

/**
 * `stamp` with its age counted now. An answer is kept for a while, and longer while nobody visits, so what
 * it said of its own age may be over.
 */
export function agedNow<Stamp extends RunStamp>(stamp: Stamp, now: Date): Stamp {
  return { ...stamp, stale: stamp.stale || now.getTime() - Date.parse(stamp.run_time) > STALE_AFTER_SECONDS * MS_PER_SECOND };
}

/** `answers` judged at `now`. Nothing when no size was measured. */
export function landingNumbers(answers: LandingAnswers, now: Date): LandingNumbers | undefined {
  const rates = answers.rates.map((rate) => agedNow(rate, now));
  const main = rates.find((rate) => rate.amount === DEFAULT_SIZE) ?? rates.at(-1);
  if (main === undefined) {
    return undefined;
  }

  return { ...answers, rates, main, stamp: main, state: pairStateOf(main), fair: fxAmount(answers.pair, main.direction, main.amount, main.reference) };
}

/** How far `paid` is from what the FX rate gives, in the token: "42.94 EURC less". */
export function gapAmount(fair: string, paid: string, token: string): string {
  const less = Number(fair) - Number(paid);

  return `${formatPaid(String(Math.abs(less)))} ${token} ${less < 0 ? 'more' : 'less'}`;
}
