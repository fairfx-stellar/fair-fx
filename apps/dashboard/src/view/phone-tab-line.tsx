'use client';

import { useLinkStatus } from 'next/link';

/** The line under the open page. It opens at once when a page is asked for, and breathes until it is there. */
export function PhoneTabLine({ on }: { on: boolean }) {
  const { pending } = useLinkStatus();
  if (!on && !pending) {
    return null;
  }

  return <span className={`absolute bottom-0 h-[3px] w-[48px] rounded-t-[3px] bg-ink transition-[scale,opacity] duration-(--anth-change) ease-settle starting:scale-x-50 starting:opacity-0 ${on ? '' : 'animate-pulse motion-reduce:animate-none'}`} />;
}
