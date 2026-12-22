import { formatDecimalAmount, shortfallBps, type PinnedAsset } from '@fair-fx/core';
import { TESTNET } from '../chain/index.ts';
import { unitsOf } from './amount.ts';
import { type AskedToSign, EndKind, type SwapEnd } from './attempt.types.ts';
import { horizonEffectsSchema, horizonLedgersSchema, horizonTransactionSchema } from './horizon.schema.ts';
import { XLM_DECIMALS } from './swap.constants.ts';
import type { SwapPlan } from './swap.types.ts';

const NOT_FOUND = 404;
const ANSWER_WITHIN_MS = 10_000;

/** What the network says about a transaction it applied. */
export interface SentFacts {
  readonly successful: boolean;
  readonly ledger: number;
  /** When its ledger closed, as an ISO time. */
  readonly closedAt: string;
  /** What it cost, in XLM. */
  readonly fee: string;
}

/** What Horizon answers for `path`, `null` when it knows no such thing. Throws when it does not answer. */
export async function askHorizon(path: string): Promise<unknown> {
  const response = await fetch(`${TESTNET.horizonUrl}${path}`, { cache: 'no-store', signal: AbortSignal.timeout(ANSWER_WITHIN_MS) });
  if (response.status === NOT_FOUND) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Horizon answered ${response.status} for ${path}`);
  }

  return response.json();
}

/** The transaction `hash` as the network applied it, `null` when Horizon has not seen it. */
export async function readSent(hash: string): Promise<SentFacts | null> {
  const answer = await askHorizon(`/transactions/${hash}`);
  if (answer === null) {
    return null;
  }

  const { successful, ledger, created_at: closedAt, fee_charged: fee } = horizonTransactionSchema.parse(answer);

  return { successful, ledger, closedAt, fee: formatDecimalAmount(BigInt(fee), XLM_DECIMALS) };
}

/** How much of `token` the transaction brought to `account`, `null` when Horizon does not tell. */
export async function readReceived(hash: string, account: string, token: PinnedAsset): Promise<string | null> {
  const { records } = horizonEffectsSchema.parse(await askHorizon(`/transactions/${hash}/effects?limit=200`))._embedded;
  const units = records
    .filter((effect) => effect.type === 'account_credited' && effect.account === account && effect.asset_code === token.code && effect.asset_issuer === token.issuer)
    .reduce((sum, { amount = '0' }) => sum + unitsOf(amount, token.decimals), 0n);

  return units === 0n ? null : formatDecimalAmount(units, token.decimals);
}

/**
 * What became of a sent swap whose answer was lost. One that Horizon does not know is gone for good only when
 * a ledger closed after its time: the ledger is read first, so everything up to it is in the answer.
 */
export async function lookUpSent({ hash, until }: AskedToSign, { account, output, fair, floor }: SwapPlan): Promise<SwapEnd | null> {
  const [latest] = horizonLedgersSchema.parse(await askHorizon('/ledgers?order=desc&limit=1'))._embedded.records;
  const sent = await readSent(hash);
  if (sent === null) {
    return latest !== undefined && Date.parse(latest.closed_at) > until ? { kind: EndKind.NotTaken } : null;
  }

  if (!sent.successful) {
    return { kind: EndKind.Undone, hash, code: null };
  }

  const received = await readReceived(hash, account, output).catch(() => null);
  const paid = received === null ? null : unitsOf(received, output.decimals);

  return { kind: EndKind.Swapped, hash, received, fair, floor, shortfallBps: paid === null ? null : Number(shortfallBps(unitsOf(fair, output.decimals), paid)) };
}
