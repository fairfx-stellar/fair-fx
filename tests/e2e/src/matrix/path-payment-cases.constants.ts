import { TOKEN_UNIT } from '../run/index.ts';
import { CaseKind, PathPaymentResult, type PathPaymentCase } from './matrix-case.types.ts';

/**
 * The Mode B swaps, through the SDK against the issuer's SDEX offer. The first shows `destMin` is no lower
 * than the floor, the second that it is no higher: together, that it is the floor. The third is the
 * guard's check refusing a quote under the floor before anything is sent.
 */
export const PATH_PAYMENT_CASES: readonly PathPaymentCase[] = [
  {
    kind: CaseKind.PathPayment,
    rules: ['R16'],
    name: 'Mode B: SDEX pays the floor',
    expected: PathPaymentResult.Paid,
    amountIn: TOKEN_UNIT,
    quotedOffset: 0n,
    movedOffset: undefined,
  },
  {
    kind: CaseKind.PathPayment,
    rules: ['R16'],
    name: 'Mode B: quoted at the floor, the offer moves to 1 unit under it before the payment',
    expected: PathPaymentResult.UnderDestMin,
    amountIn: TOKEN_UNIT,
    quotedOffset: 0n,
    movedOffset: -1n,
  },
  {
    kind: CaseKind.PathPayment,
    rules: ['R16'],
    name: 'Mode B: SDEX quotes 1 unit under the floor',
    expected: PathPaymentResult.CheckRefused,
    amountIn: TOKEN_UNIT,
    quotedOffset: -1n,
    movedOffset: undefined,
  },
];
