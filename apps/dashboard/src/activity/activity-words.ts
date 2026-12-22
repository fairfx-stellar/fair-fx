import { GuardRefusal } from '@fair-fx/core';
import { formatAmount, formatReceived, percentOf, shortShortfall } from '../display/index.ts';
import type { IconName } from '../view/icon.tsx';
import { type ActivityEntry, ActivityResult, type LimitActivity, type SwapActivity } from './activity.types.ts';

/** A result as the page shows it: its words, its icon, and whether it is good, past the limit, or neither. */
export interface ResultLook {
  readonly words: string;
  readonly icon: IconName;
  readonly tone: 'good' | 'bad' | 'quiet';
}

const LOOKS: Record<ActivityResult, ResultLook> = {
  [ActivityResult.Sent]: { words: 'Not known yet', icon: 'schedule', tone: 'quiet' },
  [ActivityResult.Swapped]: { words: 'Swapped', icon: 'check_circle', tone: 'good' },
  [ActivityResult.BelowLimit]: { words: 'Below your limit', icon: 'block', tone: 'bad' },
  [ActivityResult.MarketClosed]: { words: 'Market closed', icon: 'schedule', tone: 'quiet' },
  [ActivityResult.Refused]: { words: 'Refused', icon: 'block', tone: 'quiet' },
  [ActivityResult.NotSigned]: { words: 'Not signed', icon: 'edit_off', tone: 'quiet' },
  [ActivityResult.Failed]: { words: 'Failed', icon: 'error', tone: 'quiet' },
  [ActivityResult.LimitSet]: { words: 'Limit set', icon: 'verified_user', tone: 'quiet' },
  [ActivityResult.LimitRemoved]: { words: 'Limit removed', icon: 'remove_moderator', tone: 'quiet' },
};

/** Why the guard refused a swap, in place of the word "Refused". */
const REFUSALS: Partial<Record<string, string>> = {
  [GuardRefusal.NoPolicy]: 'No limit set',
  [GuardRefusal.AmountOutOfRange]: 'Over your most',
  [GuardRefusal.VenueNotAllowed]: 'Venue not allowed',
  [GuardRefusal.OracleMissing]: 'No FX rate',
  [GuardRefusal.OracleStale]: 'FX rate too old',
  [GuardRefusal.OracleInvalid]: 'No FX rate',
};

export function resultLook(entry: ActivityEntry): ResultLook {
  const look = LOOKS[entry.result];
  const refusal = entry.kind === 'swap' && entry.result === ActivityResult.Refused ? REFUSALS[entry.refusal ?? ''] : undefined;

  return refusal === undefined ? look : { ...look, words: refusal };
}

/** What was asked of a limit, and whether it is so: "set to 1%", "not removed". */
export function limitChange({ limitBps, result }: LimitActivity): string {
  const asked = limitBps === undefined ? 'removed' : `set to ${percentOf(limitBps)}`;
  const so = result === ActivityResult.LimitSet || result === ActivityResult.LimitRemoved;

  return `${so ? '' : result === ActivityResult.Sent ? 'to be ' : 'not '}${asked}`;
}

/** A change of a limit in the table: "Limit for USDC to EURC set to 1%". */
export function limitWords(entry: LimitActivity): string {
  return `Limit for ${entry.input} to ${entry.output} ${limitChange(entry)}`;
}

/** What a swap paid, "1,000 USDC", and what came back, "936.41 EURC", or only its token when nothing did. */
export function swapSides({ paid, input, received, output }: SwapActivity): readonly [paid: string, received: string] {
  return [`${formatAmount(paid)} ${input}`, received === undefined ? output : `${formatReceived(received)} ${output}`];
}

/** An entry in one line, for a phone: "1,000 USDC to 936.41 EURC", "5,000 USDC, not swapped", "USDC to EURC limit set to 1%". */
export function lineWords(entry: ActivityEntry): string {
  if (entry.kind === 'limit') {
    return `${entry.input} to ${entry.output} limit ${limitChange(entry)}`;
  }

  const [paid, received] = swapSides(entry);

  return [ActivityResult.Swapped, ActivityResult.Sent].includes(entry.result) ? `${paid} to ${received}` : `${paid}, not swapped`;
}

/** How a swap paid, or would have paid, against the FX rate. `null` when that was not measured. */
export function gapOf(entry: ActivityEntry): string | null {
  return entry.kind === 'limit' || entry.shortfallBps === undefined ? null : shortShortfall(entry.shortfallBps);
}

/** In the place of a transaction, for an entry without one. */
export function noTransactionWords({ result }: ActivityEntry): string {
  return result === ActivityResult.Failed ? 'Not applied' : 'Not sent';
}
