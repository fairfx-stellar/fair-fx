import { Fiat, type Pair } from '@fair-fx/core';
import { RUN_PAIR_ID, TOKEN_DECIMALS, TOKEN_IN_CODE, TOKEN_OUT_CODE } from './run.constants.ts';
import type { E2eRun } from './run.types.ts';

/** The run's two tokens as a pair, pinned by their SACs: the input token priced as USD, the output as EUR, as the run's policy does. */
export function runPair(run: E2eRun): Pair {
  const issuer = run.issuer.account;

  return {
    id: RUN_PAIR_ID,
    base: { contract: run.key.assetIn, code: TOKEN_IN_CODE, issuer, fiat: Fiat.Usd, decimals: TOKEN_DECIMALS },
    quote: { contract: run.key.assetOut, code: TOKEN_OUT_CODE, issuer, fiat: Fiat.Eur, decimals: TOKEN_DECIMALS },
  };
}
