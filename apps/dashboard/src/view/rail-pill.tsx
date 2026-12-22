'use client';

import { useLinkStatus } from 'next/link';
import { Icon, type IconName } from './icon.tsx';

const PILL = 'relative flex h-[32px] w-[56px] items-center justify-center rounded-full transition-colors duration-(--anth-press) group-hover:bg-layer-hover group-focus-visible:outline-2 group-focus-visible:outline-ink';

/** The icon of a page in the rail. Its pill opens at once when the page is asked for, and breathes until it is there. */
export function RailPill({ icon, on }: { icon: IconName; on: boolean }) {
  const { pending } = useLinkStatus();

  return (
    <span className={`${PILL} ${on ? 'text-accent' : ''}`}>
      {on || pending ? (
        <span className={`absolute inset-0 rounded-full bg-picked transition-[scale,opacity] duration-(--anth-change) ease-settle starting:scale-x-50 starting:opacity-0 ${on ? '' : 'animate-pulse motion-reduce:animate-none'}`} />
      ) : null}
      <span className="relative flex"><Icon name={icon} size={24} strong={on} /></span>
    </span>
  );
}
