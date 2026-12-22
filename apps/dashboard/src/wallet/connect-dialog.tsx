'use client';

import { useState } from 'react';
import { Dialog } from '../anthing/components/dialog/dialog';
import { PlainButton } from '../view/plain-button.tsx';
import { Sheet } from '../view/sheet.tsx';
import type { SavedWallet } from './saved-wallet.ts';
import { useWalletReach } from './use-wallet-reach.ts';
import { type WalletApp, WalletId, WalletReach } from './wallet.types.ts';
import { WalletRow } from './wallet-row.tsx';
import { WALLETS } from './wallets.constants.ts';

const NOTES: Record<WalletReach, string> = {
  [WalletReach.Here]: 'Found in this browser',
  [WalletReach.Missing]: 'Not installed',
  [WalletReach.Window]: 'Opens in a new window',
};
/** The name most people still know it by. */
const FORMER: Partial<Record<WalletId, string>> = { [WalletId.Varial]: ', was Freighter' };

interface ConnectDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onConnected: (wallet: SavedWallet) => void;
}

/** Asks which wallet to use. FairFX gets the address, never the key. */
export function ConnectDialog({ open, onClose, onConnected }: ConnectDialogProps) {
  const reach = useWalletReach(open);
  const [asked, setAsked] = useState<WalletId | null>(null);
  const [refused, setRefused] = useState<string | null>(null);
  const first = WALLETS.find(({ id }) => reach[id] === WalletReach.Here) ?? WALLETS.find(({ id }) => reach[id] === WalletReach.Window);

  const connect = async (app: WalletApp) => {
    setAsked(app.id);
    setRefused(null);
    try {
      onConnected({ app, account: await app.connect() });
    } catch {
      setRefused(`${app.name} did not share an account. Try again, and allow this site in the wallet.`);
    } finally {
      setAsked(null);
    }
  };

  return (
    <Sheet>
      <Dialog open={open} onClose={onClose} title="Connect a Stellar wallet" actions={<PlainButton onClick={onClose}>Cancel</PlainButton>}>
        <p className="m-0">FairFX reads your balance and asks you to sign. It never holds your money or your key.</p>
        <ul className="m-0 mt-4 grid list-none p-0">
          {WALLETS.map((app) => {
            const found = reach[app.id];

            return (
              <WalletRow key={app.id} name={app.name} note={`${found === undefined ? 'Looking for it' : NOTES[found]}${FORMER[app.id] ?? ''}`} lit={app === first}>
                {found === WalletReach.Missing ? (
                  <a href={app.installHref} target="_blank" rel="noreferrer" className="rounded-full px-3 py-2 font-medium text-accent no-underline hover:bg-layer-hover focus-visible:outline-2 focus-visible:outline-ink">Install</a>
                ) : (
                  <PlainButton disabled={found === undefined || asked !== null} onClick={() => void connect(app)}>{asked === app.id ? 'Asking' : 'Connect'}</PlainButton>
                )}
              </WalletRow>
            );
          })}
          <WalletRow name="LOBSTR" note="Cannot sign on Testnet, where swaps run" />
        </ul>
        <p role="status" className="m-0 mt-3 text-danger empty:hidden">{refused}</p>
      </Dialog>
    </Sheet>
  );
}
