import type { ApiPair } from '@fair-fx/api-schema';
import { readPairs } from '../api/index.ts';
import { pairOfSlug } from '../display/index.ts';

/** The pair a page's address names and the ladder, or `undefined` for a pair the collector does not quote. */
export async function readPairOf(slug: string): Promise<{ pair: ApiPair; ladder: readonly string[] } | undefined> {
  const { pairs, ladder } = await readPairs();
  const pair = pairOfSlug(pairs, slug);

  return pair === undefined ? undefined : { pair, ladder };
}
