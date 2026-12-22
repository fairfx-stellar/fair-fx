import type { Direction, GuardPolicy } from '@fair-fx/sdk';
import { guardFloor, liveGuardPorts, liveQuotePorts, quoteVenues, showPolicy } from '@fair-fx/sdk';
import { TESTNET, TESTNET_PAIRS } from '../chain/index.ts';
import { NOT_YET } from './swap.constants.ts';
import type { Reading } from './swap.types.ts';

/** The one pair of Testnet. */
export const [PAIR] = TESTNET_PAIRS;

const PAIR_ID = PAIR?.id ?? '';
const LIVE = liveQuotePorts(TESTNET);
/** A venue no swap goes through is not asked. */
const QUOTE_PORTS = { ...LIVE, venues: LIVE.venues.filter(({ id }) => !NOT_YET.includes(id)) };
const GUARD_PORTS = liveGuardPorts(TESTNET);

/** What the venues pay for `amount` now, and the floor of the guard for it when there is an `account`. */
export async function readSwap(direction: Direction, amount: string, account: string | null): Promise<Reading> {
  const request = { pair: PAIR_ID, direction, amount };
  const [report, floor] = await Promise.all([
    quoteVenues(QUOTE_PORTS, TESTNET_PAIRS, request),
    account === null ? null : guardFloor(GUARD_PORTS, TESTNET_PAIRS, { ...request, owner: account }),
  ]);

  return { report, floor: floor?.outcome ?? null };
}

/** The limit `account` set for the direction, in an object since `null` is an answer: there is none. */
export async function readPolicy(direction: Direction, account: string): Promise<{ readonly policy: GuardPolicy | null }> {
  const { policy } = await showPolicy(GUARD_PORTS, TESTNET_PAIRS, { owner: account, pair: PAIR_ID, direction });

  return { policy };
}
