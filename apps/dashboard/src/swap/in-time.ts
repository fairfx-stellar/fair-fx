import { UnsignedCause } from './attempt.types.ts';
import { UnsignedError } from './unsigned.error.ts';

/** What `work` gives, unless `ms` pass first: then it rejects as timed out, and what comes later is not used. */
export async function inTime<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new UnsignedError(UnsignedCause.TimedOut)), Math.max(0, ms));
  });

  try {
    return await Promise.race([work, late]);
  } finally {
    clearTimeout(timer);
  }
}
