'use client';

import type { ReactNode } from 'react';
import { Toasts } from '../anthing/components/toast/toast';
import { WalletProvider } from '../wallet/wallet-provider.tsx';
import { Shell } from './shell.tsx';

/** What every page of the app has around it: the menu, the wallet and the messages. The landing page has none of it. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <WalletProvider>
      <Shell>
        {children}
        <div className="[--toast-over:8px] in-[:has([data-phone-action])]:[--toast-over:80px] max-md:[&_.anth-toasts]:bottom-[calc(var(--phone-end)+var(--toast-over))]!"><Toasts /></div>
      </Shell>
    </WalletProvider>
  );
}
