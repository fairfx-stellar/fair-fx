import { useCallback, useState } from 'react';
import { NotSignedError } from './not-signed.error.ts';

export interface WindowAsk {
  readonly open: boolean;
  /** Resolves with the click that may open a window. */
  readonly ask: () => Promise<void>;
  readonly agree: () => void;
  readonly refuse: () => void;
}

/** Waits for the click that lets a wallet open its window. */
export function useWindowAsk(): WindowAsk {
  const [waiting, setWaiting] = useState<{ agree: () => void; refuse: () => void } | null>(null);
  const ask = useCallback(() => new Promise<void>((resolve, reject) => {
    setWaiting({ agree: resolve, refuse: () => reject(new NotSignedError('the person did not open the wallet')) });
  }), []);
  const answer = (how: 'agree' | 'refuse') => () => {
    waiting?.[how]();
    setWaiting(null);
  };

  return { open: waiting !== null, ask, agree: answer('agree'), refuse: answer('refuse') };
}
