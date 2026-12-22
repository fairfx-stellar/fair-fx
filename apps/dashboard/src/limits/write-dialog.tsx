import type { ReactNode } from 'react';
import { Dialog } from '../anthing/components/dialog/dialog';
import { MainButton } from '../view/main-button.tsx';
import { PlainButton } from '../view/plain-button.tsx';
import { Sheet } from '../view/sheet.tsx';
import { useWallet } from '../wallet/index.ts';
import { WritePhase } from './limit-write.types.ts';
import type { LimitWriter } from './use-limit-write.ts';
import { isUnderWay, waitingLabel } from './write-words.ts';
import { WriteStatus } from './write-status.tsx';

interface WriteDialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly writer: LimitWriter;
  /** The button that signs, and the one that changes nothing. */
  readonly action: string;
  readonly keep: string;
  readonly kind?: 'main' | 'danger';
  readonly onSign: () => void;
  readonly onClose: () => void;
  readonly onCheckAgain: () => void;
  readonly children: ReactNode;
}

/**
 * Asks before a limit is changed, and stays while the wallet and the network work on it: it closes once
 * nothing can be sent any more without a new question.
 */
export function WriteDialog({ open, title, writer, action, keep, kind = 'main', onSign, onClose, onCheckAgain, children }: WriteDialogProps) {
  const { app, wrongNetwork } = useWallet();
  const { state, giveUp } = writer;
  const wallet = app?.name ?? 'your wallet';
  const [busy, signing] = [isUnderWay(state), state.phase === WritePhase.Signing];
  const waits = waitingLabel(state, wallet) ?? (wrongNetwork ? 'Waiting for Testnet' : null);
  const leave = () => {
    if (signing) {
      giveUp();
    } else if (!busy) {
      onClose();
    }
  };

  return (
    <Sheet wide={kind === 'main'}>
      <Dialog
        open={open}
        onClose={leave}
        title={title}
        locked={busy}
        actions={
          <>
            {busy && !signing ? null : <PlainButton onClick={leave}>{signing ? 'Cancel' : state.phase === WritePhase.Unknown ? 'Close' : keep}</PlainButton>}
            {state.phase === WritePhase.Unknown ? <MainButton icon="refresh" onClick={onCheckAgain}>Look it up again</MainButton> : (
              <MainButton kind={kind} icon={waits === null && kind === 'main' ? 'edit_square' : undefined} disabled={waits !== null} onClick={onSign}>{waits ?? action}</MainButton>
            )}
          </>
        }>
        {children}
        <WriteStatus state={state} wallet={wallet} />
      </Dialog>
    </Sheet>
  );
}
