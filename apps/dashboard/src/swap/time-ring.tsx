import { TRANSACTION_TIMEOUT_SECONDS } from '@fair-fx/core';
import { countWords } from '../display/index.ts';
import { useSecondsLeft } from './use-seconds-left.ts';

const RADIUS = 21;
const AROUND = 2 * Math.PI * RADIUS;

/** How long the wallet still has: a ring that empties, and the seconds in words. */
export function TimeRing({ until }: { until: number }) {
  const left = useSecondsLeft(until);
  const share = Math.min(1, left / TRANSACTION_TIMEOUT_SECONDS);

  return (
    <div className="flex items-center gap-3">
      <svg className="size-[48px] shrink-0 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r={RADIUS} className="fill-none stroke-surface-3" strokeWidth="4" />
        <circle cx="24" cy="24" r={RADIUS} className="fill-none stroke-accent transition-[stroke-dashoffset] duration-1000 ease-linear motion-reduce:transition-none" strokeWidth="4" strokeDasharray={AROUND} strokeDashoffset={AROUND * (1 - share)} />
      </svg>
      <p className="m-0 text-pretty">{left === 0 ? 'The time to sign is over' : `${countWords(left, 'second')} left to sign. After that nothing can be sent.`}</p>
    </div>
  );
}
