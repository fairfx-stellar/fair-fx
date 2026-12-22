import type { Signer } from '@fair-fx/core';
import { type WalletApp, WalletReach } from './wallet.types.ts';

interface WindowPorts {
  /** Whether the browser still counts the last click, so that a page may open a window. */
  readonly clicked: () => boolean;
  /** Asks the person for a click. Throws a NotSignedError when they do not want to. */
  readonly ask: () => Promise<void>;
}

/**
 * Signs for `account` with `app`. A wallet with a window of its own is asked after the transaction is built,
 * which can take longer than the browser remembers the click: it would then block the window, so a new click
 * is asked for.
 */
export function windowSigner(app: WalletApp, account: string, { clicked, ask }: WindowPorts): Signer {
  const sign = app.signerFor(account);

  return async (xdr, network) => {
    if ((await app.reach()) === WalletReach.Window && !clicked()) {
      await ask();
    }

    return sign(xdr, network);
  };
}
