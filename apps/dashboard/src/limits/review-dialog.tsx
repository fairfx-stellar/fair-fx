import { useMemo, useState } from 'react';
import type { Direction } from '@fair-fx/core';
import { Skeleton } from '../anthing/components/skeleton/skeleton';
import { shortId } from '../chain/index.ts';
import { directionWords, percentOf, swapTokens } from '../display/index.ts';
import { Facts } from '../view/facts.tsx';
import { useWallet } from '../wallet/index.ts';
import { GUARD, PAIR_CODES, settingOf } from './guard.ts';
import { limitFacts } from './limit-facts.tsx';
import { WritePhase, type WriteState } from './limit-write.types.ts';
import { feeWords } from './limit-words.ts';
import type { LimitTerms } from './limits.types.ts';
import { useFee } from './use-fee.ts';
import { useLimitWrite } from './use-limit-write.ts';
import { WriteDialog } from './write-dialog.tsx';

interface ReviewDialogProps {
  readonly account: string | null;
  readonly direction: Direction;
  /** The limit to be signed. `null` while nothing is asked. */
  readonly terms: LimitTerms | null;
  readonly onClose: () => void;
  readonly onSet: (terms: LimitTerms) => void;
}

/** Shows everything the signature is for, asks for it, and stays until the limit is set or is not. */
export function ReviewDialog({ account, direction, terms, onClose, onSet }: ReviewDialogProps) {
  const { app } = useWallet();
  const writer = useLimitWrite();
  const [shown, setShown] = useState(terms);
  // The words stay while the dialog fades out.
  if (terms !== null && terms !== shown) {
    setShown(terms);
  }

  const fee = useFee(useMemo(() => (account === null || terms === null ? null : settingOf(account, direction, terms)), [account, direction, terms]));
  const ended = ({ phase }: WriteState) => {
    if (phase === WritePhase.Done && shown !== null) {
      onSet(shown);
    }
  };

  const sign = () => {
    if (account !== null && shown !== null) {
      void writer.start(settingOf(account, direction, shown)).then(ended);
    }
  };

  const close = () => {
    onClose();
    writer.reset();
  };

  const feeFact = fee === null ? [] : [{ name: 'Network fee', value: fee === undefined ? <span className="block w-[96px]"><Skeleton /></span> : feeWords(fee) }];

  return (
    <WriteDialog
      open={terms !== null}
      title="Set this limit?"
      writer={writer}
      action={`Sign in ${app?.name ?? 'your wallet'}`}
      keep="Back"
      onSign={sign}
      onCheckAgain={() => void writer.checkAgain().then(ended)}
      onClose={close}>
      <p className="m-0 text-pretty">You sign one transaction on Stellar Testnet. The limit holds for every swap from {directionWords(PAIR_CODES, direction)} until you change or remove it.</p>
      {shown === null ? null : (
        <div className="mt-4 max-md:-mx-2 rounded-box bg-surface-3 p-4 text-ink">
          <Facts facts={[{ name: 'Below the FX rate', value: `${percentOf(shown.limitBps)} at most`, strong: true }, ...limitFacts(shown, swapTokens(PAIR_CODES, direction).input)]} />
          <hr className="mx-0 my-3 h-px border-0 bg-outline" />
          <Facts facts={[{ name: 'Contract', value: `fx_guard, ${shortId(GUARD)}` }, ...feeFact]} />
        </div>
      )}
    </WriteDialog>
  );
}
