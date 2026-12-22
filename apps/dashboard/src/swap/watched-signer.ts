import type { Signer } from '@fair-fx/core';
import { askedToSign } from './asked-to-sign.ts';
import { type AskedToSign, type SwapTools, UnsignedCause } from './attempt.types.ts';
import { inTime } from './in-time.ts';
import { UnsignedError } from './unsigned.error.ts';

/** Throws when the try was called back, or when the wallet is not the one the swap was reviewed with. */
export async function goOnOnlyIfSame(isSame: SwapTools['isSame'], leaving: AbortSignal): Promise<void> {
  const same = await isSame();
  if (leaving.aborted) {
    throw new UnsignedError(UnsignedCause.Canceled);
  }

  if (!same) {
    throw new UnsignedError(UnsignedCause.WalletChanged);
  }
}

/**
 * The signer of the wallet, watched: it tells when the wallet is asked, and when there is a signature that
 * will be sent. A signature that comes too late, after a cancel, or from a wallet that changed meanwhile is
 * thrown away, and nothing is sent.
 */
export function watchedSigner(
  { signer, isSame, now }: Pick<SwapTools, 'signer' | 'isSame' | 'now'>,
  leaving: AbortSignal,
  tell: { readonly asked: (asked: AskedToSign) => void; readonly signed: (asked: AskedToSign) => void },
): Signer {
  return async (xdr, passphrase) => {
    const asked = askedToSign(xdr, passphrase);
    const soon = <T>(work: Promise<T>): Promise<T> => inTime(work, asked.until - now().getTime());
    await soon(goOnOnlyIfSame(isSame, leaving));
    tell.asked(asked);
    const signed = await soon(signer(xdr, passphrase));
    await soon(goOnOnlyIfSame(isSame, leaving));
    if (now().getTime() >= asked.until) {
      throw new UnsignedError(UnsignedCause.TimedOut);
    }

    // Nothing is awaited between here and the sending, so a cancel cannot come in between.
    tell.signed(asked);

    return signed;
  };
}
