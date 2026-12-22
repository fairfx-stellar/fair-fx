import { Direction } from '@fair-fx/core';
import { readPairs, readRates, readSafeSize } from '../api/index.ts';
import { LIMITS_BPS } from '../display/index.ts';
import type { LandingAnswers } from './landing.types.ts';

/** What the landing page shows, read from the API. Nothing when it does not answer: the page stands without numbers. */
export async function loadLanding(): Promise<LandingAnswers | undefined> {
  try {
    const { pairs: [pair], ladder } = await readPairs();
    const [rates, safeSizes] = await Promise.all([
      Promise.all(ladder.map((rung) => readRates(pair.pair, Direction.BaseToQuote, rung))),
      Promise.all(LIMITS_BPS.map((limit) => readSafeSize(pair.pair, Direction.BaseToQuote, limit))),
    ]);

    return { pair, ladder, rates, safeSizes };
  } catch {
    return undefined;
  }
}
