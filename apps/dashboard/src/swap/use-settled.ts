import { useEffect, useState } from 'react';
import { TYPING_RESTS_MS } from './swap.constants.ts';

/** `value` once it did not change for a moment, so that the venues are not asked for every key. */
export function useSettled(value: string | null): string | null {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), TYPING_RESTS_MS);

    return () => clearTimeout(timer);
  }, [value]);

  return settled;
}
