import { GuardRefusal } from '@fair-fx/core';
import { RUN_MAX_ORACLE_AGE_SECONDS } from '../run/index.ts';
import { CaseKind, type OracleCase } from './matrix-case.types.ts';
import { Expect } from './matrix.types.ts';
import { OracleState } from './oracle-setup.types.ts';
import { NOTHING_PAID, USUAL_SWAP } from './usual-swap.constants.ts';
import { atFloor } from './venue-amounts.ts';

/** The USD price of EUR the oracle copy is given, at its 14 decimals: 1.16. Any positive price serves. */
export const ORACLE_EUR_PRICE = 116_000_000_000_000n;

/**
 * How much younger than `max_oracle_age` the price of the passing case is when set: room for the
 * transactions between setting it and the swap. Testnet's clock cannot be set, so the exact boundary
 * is left to the contract's unit tests.
 */
export const ORACLE_PRICE_MARGIN_SECONDS = 30;

/** The run policy's `max_oracle_age`, in seconds. */
export const ORACLE_MAX_AGE_SECONDS = Number(RUN_MAX_ORACLE_AGE_SECONDS);

/** The usual swap, as an oracle case. */
export const ORACLE_SWAP = { ...USUAL_SWAP, kind: CaseKind.Oracle } as const;

/**
 * The cases against the run's oracle copy, in the order they run. The copy starts with no price, which
 * only the first case can see, so the case with a missing price comes first. Each later case sets the
 * price it needs. The passing case comes last and checks all three rules.
 */
export const ORACLE_CASES: readonly OracleCase[] = [
  {
    ...ORACLE_SWAP,
    rules: ['R8'],
    name: 'the oracle has no price',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.OracleMissing },
    oracle: { kind: OracleState.Missing },
    amounts: NOTHING_PAID,
  },
  {
    ...ORACLE_SWAP,
    rules: ['R9'],
    name: 'the oracle price is zero',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.OracleInvalid },
    oracle: { kind: OracleState.Priced, price: 0n, ageSeconds: 0 },
    amounts: NOTHING_PAID,
  },
  {
    ...ORACLE_SWAP,
    rules: ['R9'],
    name: 'the oracle price is negative',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.OracleInvalid },
    oracle: { kind: OracleState.Priced, price: -ORACLE_EUR_PRICE, ageSeconds: 0 },
    amounts: NOTHING_PAID,
  },
  {
    ...ORACLE_SWAP,
    rules: ['R7'],
    name: 'the oracle price is 1 s older than max_oracle_age, or more',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.OracleStale },
    oracle: { kind: OracleState.Priced, price: ORACLE_EUR_PRICE, ageSeconds: ORACLE_MAX_AGE_SECONDS + 1 },
    amounts: NOTHING_PAID,
  },
  {
    ...ORACLE_SWAP,
    rules: ['R7', 'R8', 'R9'],
    name: `a valid oracle price set ${ORACLE_PRICE_MARGIN_SECONDS} s short of max_oracle_age, received at the floor`,
    expected: { kind: Expect.Accept },
    oracle: { kind: OracleState.Priced, price: ORACLE_EUR_PRICE, ageSeconds: ORACLE_MAX_AGE_SECONDS - ORACLE_PRICE_MARGIN_SECONDS },
    amounts: { fromEvaluation: atFloor },
  },
];
