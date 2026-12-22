import { useCallback, useEffect, useRef, useState } from 'react';
import { ASK_AGAIN_MS } from './swap.constants.ts';

/** An answer older than this is not shown any more when the asking fails. */
const TOO_OLD_MS = 3 * ASK_AGAIN_MS;

interface Kept<T> {
  readonly key: string | null;
  readonly value: T | null;
  readonly at: number;
  readonly failed: boolean;
}

export interface Polled<T> {
  /** The last answer for the key, `null` until there is one. */
  readonly value: T | null;
  /** Whether the last try failed. */
  readonly failed: boolean;
  /** Asks now. Resolves to the answer, or `null` when it failed or another question took its place. */
  readonly refresh: () => Promise<T | null>;
}

/**
 * Asks `read` for the answer to `key`, and again every `everyMs`, or only until it answers when that is
 * `null`. It rests while `on` is false and while nobody sees the page, and asks at once when it goes on.
 */
export function usePolled<T>(key: string | null, read: () => Promise<T>, everyMs: number | null, on = true): Polled<T> {
  const [kept, setKept] = useState<Kept<T>>({ key: null, value: null, at: 0, failed: false });
  const asking = useRef(0);
  const reader = useRef(read);
  useEffect(() => {
    reader.current = read;
  });

  const ask = useCallback(async (): Promise<T | null> => {
    const turn = ++asking.current;
    const answer = await reader.current().then((value) => ({ value }), () => null);
    if (turn !== asking.current) {
      return null;
    }

    const at = Date.now();
    setKept((before) => {
      if (answer !== null) {
        return { key, value: answer.value, at, failed: false };
      }

      return before.key === key && at - before.at < TOO_OLD_MS ? { ...before, failed: true } : { key, value: null, at: before.at, failed: true };
    });

    return answer?.value ?? null;
  }, [key]);

  useEffect(() => {
    if (key === null || !on) {
      return;
    }

    let over = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const go = async () => {
      clearTimeout(timer);
      if (over || document.visibilityState !== 'visible') {
        return;
      }

      const answer = await ask();
      if (!over && (everyMs !== null || answer === null)) {
        clearTimeout(timer);
        timer = setTimeout(() => void go(), everyMs ?? ASK_AGAIN_MS);
      }
    };

    const look = () => void go();
    look();
    document.addEventListener('visibilitychange', look);

    return () => {
      over = true;
      asking.current += 1;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', look);
    };
  }, [key, everyMs, on, ask]);

  const mine = kept.key === key;

  return { value: mine ? kept.value : null, failed: mine && kept.failed, refresh: ask };
}
