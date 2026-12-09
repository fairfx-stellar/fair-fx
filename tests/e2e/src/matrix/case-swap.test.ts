import { CaseDirection, CaseKind, CasePayee, CasePolicyKind, caseSwap, CaseVenue, Expect, type SwapCase } from '@fair-fx/e2e';

const KEY = { owner: 'GOWNER', assetIn: 'CTOKENIN', assetOut: 'CTOKENOUT' };
const SUBJECT = { key: KEY, user: 'GUSER', venueId: 'CLISTED', unlistedVenueId: 'CUNLISTED', thirdParty: 'GTHIRD' };
const USUAL: SwapCase = {
  kind: CaseKind.Swap,
  policy: { kind: CasePolicyKind.Set },
  rules: ['R1'],
  name: 'the usual swap',
  expected: { kind: Expect.Accept },
  direction: CaseDirection.Policy,
  venue: CaseVenue.Listed,
  payee: CasePayee.User,
  amountIn: 1n,
  amounts: { fixed: { take: 1n, give: 1n, report: 1n } },
};

describe('caseSwap', () => {
  it('takes the policy direction, the listed venue and the user for the usual swap', () => {
    expect(caseSwap(SUBJECT, USUAL)).toEqual({ key: KEY, venueId: 'CLISTED', payTo: 'GUSER' });
  });

  it('turns the direction around, picks the unlisted venue and pays the third account when a case asks', () => {
    const reversed = { ...USUAL, direction: CaseDirection.Reverse, venue: CaseVenue.Unlisted, payee: CasePayee.ThirdParty };

    const swap = caseSwap(SUBJECT, reversed);

    expect(swap).toEqual({
      key: { owner: 'GOWNER', assetIn: 'CTOKENOUT', assetOut: 'CTOKENIN' },
      venueId: 'CUNLISTED',
      payTo: 'GTHIRD',
    });
  });
});
