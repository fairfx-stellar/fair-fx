import { useEffect, useState } from 'react';
import { NotSignedError } from '../wallet/index.ts';
import type { LimitWrite } from './limit-write.types.ts';
import { mostFee } from './prepared-transaction.ts';

/** The most the network would take for the change, in XLM. The contract is asked, and nothing is signed. `null` when that cannot be known. */
export async function feeOf(write: LimitWrite): Promise<string | null> {
  let fee: string | null = null;
  await write
    .send((xdr) => {
      fee = mostFee(xdr);

      return Promise.reject(new NotSignedError('only the fee was asked'));
    })
    .catch(() => undefined);

  return fee;
}

/** The fee of `write`: `undefined` while it is asked. */
export function useFee(write: LimitWrite | null): string | null | undefined {
  const [known, setKnown] = useState<{ readonly write: LimitWrite; readonly fee: string | null }>();
  useEffect(() => {
    if (write === null) {
      return;
    }

    let over = false;
    void feeOf(write).then((fee) => (over ? undefined : setKnown({ write, fee })));

    return () => {
      over = true;
    };
  }, [write]);

  return known?.write === write ? known?.fee : undefined;
}
