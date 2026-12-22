'use client';

import { Dialog } from '../anthing/components/dialog/dialog';
import { toast } from '../anthing/components/toast/toast';
import { MainButton } from '../view/main-button.tsx';
import { PlainButton } from '../view/plain-button.tsx';
import { Sheet } from '../view/sheet.tsx';
import { useWallet } from './wallet-context.ts';

/** The wallet that is connected: its whole address, and the way to let go of it. */
export function WalletDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { account, app, disconnect } = useWallet();
  const copy = async () => {
    await navigator.clipboard.writeText(account ?? '');
    onClose();
    toast('Address copied');
  };

  return (
    <Sheet>
      <Dialog
        open={open}
        onClose={onClose}
        title={`Connected with ${app?.name ?? 'your wallet'}`}
        actions={
          <>
            <PlainButton onClick={disconnect}>Disconnect</PlainButton>
            <MainButton kind="tonal" icon="content_copy" onClick={copy}>Copy address</MainButton>
          </>
        }>
        <p className="m-0 rounded-box bg-surface-3 p-4 font-mono text-code break-all text-ink">{account}</p>
        <p className="m-0 mt-3">Disconnecting only makes this browser forget the address. Your limits stay in the contract.</p>
      </Dialog>
    </Sheet>
  );
}
