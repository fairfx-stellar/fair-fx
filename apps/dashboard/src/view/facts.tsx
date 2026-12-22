import type { ReactNode } from 'react';

/** One line of a list of facts. */
export interface Fact {
  readonly name: string;
  readonly value: ReactNode;
  /** The one fact that decides: heavier. */
  readonly strong?: boolean;
}

/** Facts under each other: the name on the left, the value on the right. */
export function Facts({ facts, className = 'gap-3' }: { facts: readonly Fact[]; className?: string }) {
  return (
    <dl className={`m-0 grid ${className}`}>
      {facts.map(({ name, value, strong = false }) => (
        <div key={name} className={`flex items-baseline justify-between gap-4 ${strong ? 'font-medium' : ''}`}>
          <dt className={strong ? '' : 'text-ink-2'}>{name}</dt>
          <dd className="m-0 min-w-0 text-right tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
