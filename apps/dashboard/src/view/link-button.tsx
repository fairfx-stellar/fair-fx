import type { ReactNode } from 'react';
import { Icon, type IconName } from './icon.tsx';

interface LinkButtonProps {
  readonly href: string;
  readonly icon: IconName;
  /** `tonal` for what the card is for, `text` for what goes with it. */
  readonly kind?: 'tonal' | 'text';
  readonly download?: boolean;
  readonly children: ReactNode;
}

const KINDS = { tonal: 'bg-surface-3 px-[20px] text-ink hover:bg-picked', text: 'px-3 text-accent hover:bg-layer-hover' } as const;

/** A link that looks like a button: it leaves the dashboard, for a file or another site. */
export function LinkButton({ href, icon, kind = 'tonal', download, children }: LinkButtonProps) {
  return (
    <a
      href={href}
      download={download}
      className={`flex h-[40px] items-center justify-center gap-2 max-md:h-[48px] rounded-full text-body font-medium whitespace-nowrap no-underline focus-visible:outline-2 focus-visible:outline-ink ${KINDS[kind]}`}>
      <Icon name={icon} />
      {children}
    </a>
  );
}
