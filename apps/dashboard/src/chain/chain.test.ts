import { heldOf, holdingsOf, shortId, TESTNET, TESTNET_PAIRS } from '@fair-fx/dashboard/chain';

describe('chain', () => {
  it('reads what an account holds from the answer of Horizon', () => {
    const holdings = holdingsOf({
      balances: [
        { balance: '12400.0000000', asset_type: 'credit_alphanum4', asset_code: 'USDC', asset_issuer: 'GISSUER' },
        { balance: '3.0000000', asset_type: 'liquidity_pool_shares' },
        { balance: '9999.5000000', asset_type: 'native' },
      ],
    });

    expect(holdings).toEqual({ funded: true, amounts: { 'USDC:GISSUER': '12400.0000000', XLM: '9999.5000000' } });
    expect(heldOf(holdings, { code: 'USDC', issuer: 'GISSUER' })).toBe('12400.0000000');
    expect(heldOf(holdings, { code: 'USDC', issuer: 'GOTHER' })).toBeNull();
  });

  it('has a guard and a pair on Testnet', () => {
    expect(TESTNET.fxGuard).toMatch(/^C/);
    expect(TESTNET_PAIRS).toHaveLength(1);
  });

  it('shortens an address to its ends', () => {
    expect(shortId('GBK4AAAAAAAAAAAA7QXN')).toBe('GBK4…7QXN');
  });
});
