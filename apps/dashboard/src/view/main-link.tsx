import Link from 'next/link';
import { Icon, type IconName } from './icon.tsx';

interface MainLinkProps {
  readonly href: string;
  readonly icon: IconName;
  /** `large` for the one main action of a page, `normal` for a card. */
  readonly size?: 'large' | 'normal';
  /** `main` is lit: one on a screen. */
  readonly kind?: 'main' | 'tonal';
  readonly children: string;
}

const KINDS = { main: 'bg-accent text-on-accent shadow-main hover:bg-accent/90', tonal: 'bg-surface-3 text-ink hover:bg-picked' } as const;
const SIZES = { large: 'h-[56px]', normal: 'h-[40px] max-md:h-[56px]' } as const;

/** What `MainButton` looks like, for an action that is another page of the dashboard. */
export function MainLink({ href, icon, size = 'normal', kind = 'main', children }: MainLinkProps) {
  return (
    <Link
      href={href}
      className={`box-border inline-flex items-center justify-center gap-2 rounded-full px-[20px] font-medium whitespace-nowrap no-underline transition-colors duration-(--anth-press) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${KINDS[kind]} ${SIZES[size]}`}>
      <Icon name={icon} />
      {children}
    </Link>
  );
}
