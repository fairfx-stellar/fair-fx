import type { PinnedAsset } from '@fair-fx/core';
import type { AccountHoldings } from './account.types.ts';
import { horizonAccountSchema } from './account.schema.ts';

export const NATIVE = 'XLM';

/** The holdings in Horizon's answer for an account. Throws when it has another shape. */
export function holdingsOf(answer: unknown): AccountHoldings {
  const { balances } = horizonAccountSchema.parse(answer);
  const entries = balances.flatMap(({ balance, asset_type: type, asset_code: code, asset_issuer: issuer }): [string, string][] => {
    if (type === 'native') {
      return [[NATIVE, balance]];
    }

    return code === undefined || issuer === undefined ? [] : [[`${code}:${issuer}`, balance]];
  });

  return { funded: true, amounts: Object.fromEntries(entries) };
}

/** How much of `asset` the account holds, in whole units. `null` when it has no trustline for it. */
export function heldOf(holdings: AccountHoldings, asset: Pick<PinnedAsset, 'code' | 'issuer'>): string | null {
  return holdings.amounts[`${asset.code}:${asset.issuer}`] ?? null;
}
