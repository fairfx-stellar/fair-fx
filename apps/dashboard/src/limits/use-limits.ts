import { useCallback, useEffect, useState } from 'react';
import { type AccountLimits, readLimits } from './guard.ts';

/** The limits of an account as far as the page has them. */
export type LimitsState = { readonly status: 'reading' | 'failed' } | { readonly status: 'read'; readonly limits: AccountLimits };

const READING: LimitsState = { status: 'reading' };

/**
 * The limits of `account`, read from the contract, and how to read them again. While they are read again the
 * ones known stay on the page. An answer for another account, or an older one, is left out.
 */
export function useLimits(account: string | null): readonly [state: LimitsState, readAgain: () => void] {
  const [asked, setAsked] = useState(0);
  const [known, setKnown] = useState<{ readonly account: string; readonly state: LimitsState } | null>(null);
  useEffect(() => {
    if (account === null) {
      return;
    }

    let over = false;
    const keep = (state: LimitsState) => {
      if (!over) {
        setKnown({ account, state });
      }
    };

    readLimits(account).then((limits) => keep({ status: 'read', limits }), () => keep({ status: 'failed' }));

    return () => {
      over = true;
    };
  }, [account, asked]);

  const readAgain = useCallback(() => {
    setKnown((now) => (now?.state.status === 'failed' ? null : now));
    setAsked((times) => times + 1);
  }, []);

  return [known !== null && known.account === account ? known.state : READING, readAgain];
}
