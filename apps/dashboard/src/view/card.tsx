import type { ReactNode } from 'react';

interface CardProps {
  /** Named for a screen reader where no heading in the card does it. */
  readonly label?: string;
  readonly className?: string;
  readonly children: ReactNode;
}

/** What belongs together, on one card. */
export function Card({ label, className = 'px-6 py-5', children }: CardProps) {
  return (
    <section className={`@container/card box-border min-w-0 rounded-card bg-surface-1 max-md:px-4 ${className}`} aria-label={label}>
      {children}
    </section>
  );
}
