import { ApiPath } from '@fair-fx/api-schema';
import type { CodeSample } from '../docs/docs.types.ts';
import { requestSample } from '../docs/request-sample.ts';
import { DEFAULT_LIMIT_BPS } from '../display/index.ts';
import type { LandingNumbers } from './landing.types.ts';

const TITLE = 'Which size is safe right now?';

/** The request for the safe sizes and what it answers now, or the request alone while there is no answer. */
export function safeSizeSample(numbers: Pick<LandingNumbers, 'safeSizes'> | undefined): CodeSample {
  const request = requestSample(ApiPath.SafeSize, { pair: 'USDC/EURC', direction: 'base_to_quote', max_shortfall_bps: String(DEFAULT_LIMIT_BPS) }, { title: TITLE });
  const answer = numbers?.safeSizes.find((safe) => safe.max_shortfall_bps === DEFAULT_LIMIT_BPS)?.venues ?? [];
  if (answer.length === 0) {
    return request;
  }

  const width = Math.max(...answer.map(({ venue }) => venue.length)) + 1;
  const rows = answer.map(({ venue, safe_size: size }) => `  { "venue": ${`"${venue}",`.padEnd(width + 2)} "safe_size": "${size}" }`);

  return {
    ...request,
    language: 'exchange',
    code: `${request.code}\n\n{ "venues": [\n${rows.join(',\n')}\n] }`,
    phone: { title: TITLE, code: `${request.code}\n\n${answer.map(({ venue, safe_size: size }) => `${venue.padEnd(width)} ${size}`).join('\n')}` },
  };
}
