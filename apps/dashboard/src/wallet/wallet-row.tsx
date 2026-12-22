import type { ReactNode } from 'react';
import { Icon } from '../view/icon.tsx';

interface WalletRowProps {
  readonly name: string;
  readonly note: string;
  /** Whether it is the one to take: the first that is there. */
  readonly lit?: boolean;
  readonly children?: ReactNode;
}

/** One wallet in the dialog: its name, whether it is there, and what to do. */
export function WalletRow({ name, note, lit = false, children }: WalletRowProps) {
  return (
    <li className={`flex min-h-[64px] items-center gap-4 rounded-box px-4 ${lit ? 'bg-picked' : ''}`}>
      <Icon name="account_balance_wallet" size={24} className={lit ? 'text-accent' : 'text-ink-2'} />
      <div className="grid flex-1 text-ink">
        <span className="font-medium">{name}</span>
        <span className="text-ink-2">{note}</span>
      </div>
      {children}
    </li>
  );
}
