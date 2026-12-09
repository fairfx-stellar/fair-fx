import { TOKEN_UNIT } from '../run/index.ts';
import { CasePolicyKind } from './closed-hours.types.ts';
import { CaseDirection, CaseKind, CasePayee, CaseVenue } from './matrix-case.types.ts';

/** The usual swap: the policy's direction, the listed venue, paid to the user. Each case changes what its rule tests. */
export const USUAL_SWAP = {
  kind: CaseKind.Swap,
  policy: { kind: CasePolicyKind.Set },
  direction: CaseDirection.Policy,
  venue: CaseVenue.Listed,
  payee: CasePayee.User,
  amountIn: TOKEN_UNIT,
} as const;

/** What the venue moves in a case the guard refuses before it prices anything. */
export const NOTHING_PAID = { fixed: { take: TOKEN_UNIT, give: 0n, report: 0n } } as const;
