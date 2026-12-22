'use client';

import { shortId } from '../chain/index.ts';
import { Icon } from '../view/icon.tsx';
import { useWallet } from './wallet-context.ts';

/** The wallet, last in the header of every page: connect one, or see which one is connected. */
export function WalletButton() {
  const { account, wrongNetwork, open } = useWallet();

  return (
    <button
      type="button"
      onClick={open}
      className={`relative inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-full border-0 px-4 font-[inherit] text-body font-medium whitespace-nowrap text-ink before:absolute before:inset-x-0 before:-inset-y-1 hover:bg-picked focus-visible:outline-2 focus-visible:outline-ink ${wrongNetwork ? 'bg-warning-low' : 'bg-surface-3'}`}>
      <Icon name={wrongNetwork ? 'warning' : 'account_balance_wallet'} className={wrongNetwork ? 'text-warning' : account === null ? '' : 'text-accent'} />
      {wrongNetwork ? 'Not on Testnet' : account === null ? 'Connect wallet' : shortId(account)}
    </button>
  );
}
