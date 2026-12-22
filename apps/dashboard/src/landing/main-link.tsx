import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon, type IconName } from '../view/icon.tsx';

interface MainLinkProps {
  readonly href: string;
  readonly icon?: IconName;
  /** `main` is lit: what the page is for. */
  readonly kind: 'main' | 'outlined';
  readonly children: ReactNode;
}

const KINDS = {
  main: 'bg-accent text-on-accent shadow-main hover:bg-[color-mix(in_oklab,var(--color-accent)_90%,black)] max-md:grow',
  outlined: 'border border-solid border-outline text-ink hover:bg-layer-hover',
} as const;

/** The large buttons of the landing page. Each leads to a page of the app. */
export function MainLink({ href, icon, kind, children }: MainLinkProps) {
  return (
    <Link
      href={href}
      className={`box-border flex h-[56px] items-center justify-center gap-2 rounded-full px-5 font-medium whitespace-nowrap no-underline transition-colors duration-(--anth-press) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${KINDS[kind]}`}>
      {icon === undefined ? null : <Icon name={icon} />}
      {children}
    </Link>
  );
}
