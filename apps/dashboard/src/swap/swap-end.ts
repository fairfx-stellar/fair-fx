import { errorMessageWithCause, NoQuoteError, type SwapReport } from '@fair-fx/sdk';
import { z } from 'zod';
import { isNotSigned } from '../wallet/index.ts';
import { EndKind, type SwapEnd, UnsignedCause } from './attempt.types.ts';
import { UnsignedError } from './unsigned.error.ts';

/** The errors of `core` for a transaction, which the SDK passes on without exporting them. */
const appliedSchema = z.object({ name: z.literal('TransactionError'), message: z.string(), sent: z.object({ hash: z.string() }) });
const notAcceptedSchema = z.object({ name: z.literal('TransactionError'), message: z.string().regex(/did not accept transaction/) });
const otherSignedSchema = z.object({ name: z.literal('SignerError'), message: z.string() });

/** The end a finished swap reports. */
export function endOfReport({ outcome }: SwapReport): SwapEnd {
  if ('refusal' in outcome) {
    return { kind: EndKind.Refused, refusal: outcome.refusal, hash: outcome.sent?.hash ?? null };
  }

  const { swap } = outcome;

  return {
    kind: EndKind.Swapped,
    hash: swap.transaction.hash,
    received: swap.received,
    fair: swap.floor.refOut,
    floor: swap.floor.floor,
    shortfallBps: Number(swap.shortfallBps),
  };
}

/** The end of a swap that failed before there was a signature: nothing was sent, whatever it was. */
export function endBeforeSigning(error: unknown): SwapEnd {
  if (error instanceof UnsignedError) {
    return { kind: EndKind.Unsigned, cause: error.why };
  }

  if (isNotSigned(error)) {
    return { kind: EndKind.Unsigned, cause: UnsignedCause.Refused };
  }

  return error instanceof NoQuoteError ? { kind: EndKind.NoQuote } : { kind: EndKind.NotSent, detail: errorMessageWithCause(error) };
}

/**
 * The end of a swap that failed after it was signed, as far as the error proves one. `null` when it does not:
 * the connection broke, or the network was not heard of in time, and the swap may still have been applied.
 */
export function endAfterSigning(error: unknown): SwapEnd | null {
  const applied = appliedSchema.safeParse(error);
  if (applied.success) {
    const [, code = null] = /: (\w+)$/.exec(applied.data.message) ?? [];

    return { kind: EndKind.Undone, hash: applied.data.sent.hash, code };
  }

  if (otherSignedSchema.safeParse(error).success) {
    return { kind: EndKind.NotSent, detail: errorMessageWithCause(error) };
  }

  return notAcceptedSchema.safeParse(error).success ? { kind: EndKind.NotTaken } : null;
}
