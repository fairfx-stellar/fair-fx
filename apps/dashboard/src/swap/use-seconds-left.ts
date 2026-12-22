import { useEffect, useState } from 'react';

const SECOND_MS = 1000;

/** Whole seconds from now to `until`, never under zero. */
export function secondsTo(until: number, now: number): number {
  return Math.max(0, Math.ceil((until - now) / SECOND_MS));
}

/** The seconds left to `until`, told every second while the page is seen and there are some. */
export function useSecondsLeft(until: number): number {
  const [left, setLeft] = useState(() => secondsTo(until, Date.now()));
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tell = () => {
      clearTimeout(timer);
      const now = secondsTo(until, Date.now());
      setLeft(now);
      if (now > 0 && document.visibilityState === 'visible') {
        timer = setTimeout(tell, SECOND_MS);
      }
    };

    tell();
    document.addEventListener('visibilitychange', tell);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', tell);
    };
  }, [until]);

  return left;
}
