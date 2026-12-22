'use client';

import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { TESTNET } from '../chain/index.ts';
import { ConnectDialog } from './connect-dialog.tsx';
import { type SavedWallet, savedWallet, saveWallet } from './saved-wallet.ts';
import { useWalletLook } from './use-wallet-look.ts';
import { useWindowAsk } from './use-window-ask.ts';
import { WalletContext } from './wallet-context.ts';
import { type WalletLook, type WalletState, WalletStatus } from './wallet.types.ts';
import { WalletDialog } from './wallet-dialog.tsx';
import { WindowDialog } from './window-dialog.tsx';
import { windowSigner } from './window-signer.ts';

/** Keeps the wallet of the whole app, and the dialog that asks for one. */
export function WalletProvider({ children }: { children: ReactNode }) {
  const [started, setStarted] = useState(false);
  const [wallet, setWallet] = useState<SavedWallet | null>(null);
  const [passphrase, setPassphrase] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const asked = useWindowAsk();
  const { ask } = asked;
  const wrongNetwork = wallet !== null && passphrase !== null && passphrase !== TESTNET.passphrase;

  // The server cannot know the wallet, so the first page is the same for everyone.
  useEffect(() => {
    setWallet(savedWallet());
    setStarted(true);
  }, []);

  const keep = useCallback((next: SavedWallet | null) => {
    saveWallet(next);
    setWallet(next);
    setPassphrase(null);
    setAsking(false);
  }, []);
  const looked = useCallback((look: WalletLook) => {
    setPassphrase(look.passphrase);
    setWallet((now) => {
      if (now === null || now.account === look.account) {
        return now;
      }

      const next = { app: now.app, account: look.account };
      saveWallet(next);

      return next;
    });
  }, []);
  useWalletLook(wallet, wrongNetwork, looked);

  const value = useMemo<WalletState>(
    () => ({
      status: !started ? WalletStatus.Starting : wallet === null ? WalletStatus.None : WalletStatus.Connected,
      account: wallet?.account ?? null,
      app: wallet?.app ?? null,
      wrongNetwork,
      signer: wallet === null ? null : windowSigner(wallet.app, wallet.account, { clicked: () => navigator.userActivation.isActive, ask }),
      open: () => setAsking(true),
      disconnect: () => keep(null),
    }),
    [started, wallet, wrongNetwork, keep, ask],
  );

  return (
    <WalletContext value={value}>
      {children}
      <ConnectDialog open={asking && wallet === null} onClose={() => setAsking(false)} onConnected={keep} />
      <WalletDialog open={asking && wallet !== null} onClose={() => setAsking(false)} />
      <WindowDialog name={wallet?.app.name ?? 'your wallet'} asked={asked} />
    </WalletContext>
  );
}
