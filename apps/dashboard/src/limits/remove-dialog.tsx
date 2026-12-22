import { useState } from 'react';
import { Direction, GuardRefusal } from '@fair-fx/core';
import { toast } from '../anthing/components/toast/toast';
import { directionWords } from '../display/index.ts';
import { useWallet } from '../wallet/index.ts';
import { PAIR_CODES, removalOf } from './guard.ts';
import { WritePhase, type WriteState } from './limit-write.types.ts';
import { useLimitWrite } from './use-limit-write.ts';
import { WriteDialog } from './write-dialog.tsx';

interface RemoveDialogProps {
  readonly account: string;
  /** The direction whose limit is to go. `null` when nothing was asked. */
  readonly direction: Direction | null;
  readonly onClose: () => void;
  /** Told when the limit may not be there any more, so that it is read again. */
  readonly onChanged: () => void;
}

/** Asks before a limit is removed, since every swap that way is refused after it. */
export function RemoveDialog({ account, direction, onClose, onChanged }: RemoveDialogProps) {
  const { app } = useWallet();
  const writer = useLimitWrite();
  const [asked, setAsked] = useState(direction);
  // The words stay while the dialog fades out.
  if (direction !== null && direction !== asked) {
    setAsked(direction);
  }

  const shown = asked ?? Direction.BaseToQuote;
  const words = directionWords(PAIR_CODES, shown);
  const other = directionWords(PAIR_CODES, shown === Direction.BaseToQuote ? Direction.QuoteToBase : Direction.BaseToQuote);
  const close = () => {
    onClose();
    writer.reset();
  };

  const ended = ({ phase, refusal }: WriteState) => {
    // It can be removed from another page or device while this one is open.
    const gone = refusal === GuardRefusal.NoPolicy;
    if (gone || phase === WritePhase.Done) {
      close();
      toast(gone ? `Your ${words} limit was already removed.` : `Your ${words} limit is removed.`);
    }

    onChanged();
  };

  return (
    <WriteDialog
      open={direction !== null}
      title={`Remove your ${words} limit?`}
      writer={writer}
      action="Remove limit"
      keep="Keep it"
      kind="danger"
      onSign={() => void writer.start(removalOf(account, shown)).then(ended)}
      onCheckAgain={() => void writer.checkAgain().then(ended)}
      onClose={close}>
      <p className="m-0">Every swap this way is then refused until you set a new limit. Your {other} side does not change. You sign this in {app?.name ?? 'your wallet'}, on Stellar Testnet.</p>
    </WriteDialog>
  );
}
