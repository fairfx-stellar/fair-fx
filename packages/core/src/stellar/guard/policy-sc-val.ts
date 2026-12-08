import { Address, nativeToScVal, xdr } from '@stellar/stellar-sdk';
import { ClosedHoursKind, type ClosedHours, type GuardPolicy, type WeeklyWindow } from '../../index.ts';

/** `policy` as the contract's `Policy` struct. */
export function policyToScVal(policy: GuardPolicy): xdr.ScVal {
  return structToScVal({
    fiat_in: xdr.ScVal.scvSymbol(policy.fiatIn),
    fiat_out: xdr.ScVal.scvSymbol(policy.fiatOut),
    decimals_in: xdr.ScVal.scvU32(policy.decimalsIn),
    decimals_out: xdr.ScVal.scvU32(policy.decimalsOut),
    max_shortfall_bps: xdr.ScVal.scvU32(policy.maxShortfallBps),
    max_oracle_age: nativeToScVal(policy.maxOracleAge, { type: 'u64' }),
    closed_hours: closedHoursToScVal(policy.closedHours),
    max_amount_in: nativeToScVal(policy.maxAmountIn, { type: 'i128' }),
    venues: xdr.ScVal.scvVec(policy.venues.map((venue) => new Address(venue).toScVal())),
  });
}

/** `closedHours` as the contract's `ClosedHours` enum: the variant name, then its values. */
export function closedHoursToScVal(closedHours: ClosedHours): xdr.ScVal {
  switch (closedHours.kind) {
    case ClosedHoursKind.None:
      return xdr.ScVal.scvVec([xdr.ScVal.scvSymbol('None')]);
    case ClosedHoursKind.Refuse:
      return xdr.ScVal.scvVec([xdr.ScVal.scvSymbol('Refuse'), windowToScVal(closedHours.window)]);
    case ClosedHoursKind.Limit:
      return xdr.ScVal.scvVec([
        xdr.ScVal.scvSymbol('Limit'),
        windowToScVal(closedHours.window),
        xdr.ScVal.scvU32(closedHours.maxShortfallBps),
      ]);
  }
}

export function windowToScVal(window: WeeklyWindow): xdr.ScVal {
  return structToScVal({ start: xdr.ScVal.scvU32(window.start), end: xdr.ScVal.scvU32(window.end) });
}

/** A contract struct: a map from each field name to its value, keys in the sorted order the host requires. */
export function structToScVal(fields: Readonly<Record<string, xdr.ScVal>>): xdr.ScVal {
  const names = Object.keys(fields).sort();

  return xdr.ScVal.scvMap(
    names.map((name) => new xdr.ScMapEntry({ key: xdr.ScVal.scvSymbol(name), val: fields[name] ?? xdr.ScVal.scvVoid() })),
  );
}
