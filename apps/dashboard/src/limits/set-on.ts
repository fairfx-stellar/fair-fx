import { type ActivityEntry, ActivityResult } from '../activity/index.ts';
import type { SwapTokens } from '../display/index.ts';

/**
 * When the limit in force was set, as far as this browser knows: the contract does not keep it. `null` when
 * the last change made here was another one, so the limit comes from elsewhere.
 */
export function setOn(entries: readonly ActivityEntry[], { input, output }: SwapTokens, limitBps: number): string | null {
  const last = entries.find((entry) => entry.kind === 'limit' && entry.input === input && entry.output === output && [ActivityResult.LimitSet, ActivityResult.LimitRemoved].includes(entry.result));

  return last?.kind === 'limit' && last.result === ActivityResult.LimitSet && last.limitBps === limitBps ? last.at : null;
}
