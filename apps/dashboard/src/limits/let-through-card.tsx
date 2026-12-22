import { use } from 'react';
import { ClosedHoursKind } from '@fair-fx/core';
import { Skeleton } from '../anthing/components/skeleton/skeleton';
import { percentOf, reopeningWords } from '../display/index.ts';
import { LetThroughChart } from './let-through-chart.tsx';
import { type LatestRun, limitInForce, rungsLetThrough } from './let-through.ts';
import { SOROSWAP } from './guard.ts';
import { SOROSWAP_VENUE } from './limit-facts.tsx';
import { mostWords } from './limit-words.ts';
import type { LimitTerms } from './limits.types.ts';
import { ReachBar } from './reach-bar.tsx';

interface LetThroughProps {
  readonly run: Promise<LatestRun | null>;
  /** What the form asks for, as it was when its numbers could last be read. */
  readonly terms: LimitTerms;
  readonly token: string;
}

/** How to read the numbers: from which run they are, and what holds them back. */
export function letThroughNote(run: LatestRun, terms: LimitTerms, token: string): string {
  const inForce = limitInForce(terms, run.closed);
  if (!run.judged) {
    return 'The latest Mainnet run is too old to judge.';
  }

  if (inForce === null && terms.closedHours.kind !== ClosedHoursKind.None) {
    return `The FX market is closed, so this limit refuses every swap until ${reopeningWords(terms.closedHours.window.end)}.`;
  }

  if (Number(terms.most) === 0) {
    return `Nothing goes through while the most in one swap is 0 ${token}.`;
  }

  return `The latest Mainnet run, up to ${percentOf(inForce ?? 0)} less and ${mostWords(terms.most, token)} in one swap`;
}

/** What the limit would let through, by the latest quotes of Mainnet. */
export function LetThrough({ run: asked, terms, token }: LetThroughProps) {
  const run = use(asked);
  if (run === null) {
    return <p className="mt-[2px] mb-0 text-pretty text-ink-2">The rates could not be loaded. You can set your limit without them.</p>;
  }

  const inForce = limitInForce(terms, run.closed);
  // The contract calls Soroswap only when the limit names it.
  const inForceAt = (venue: string) => (venue === SOROSWAP_VENUE && !terms.venues.includes(SOROSWAP) ? null : inForce);

  return (
    <div className="grid gap-4 max-md:gap-3">
      <p className="mt-[2px] mb-0 text-pretty text-ink-2">{letThroughNote(run, terms, token)}</p>
      <div className="max-md:hidden"><LetThroughChart run={run} limitBps={inForce ?? terms.limitBps} /></div>
      <ul className="m-0 grid list-none gap-4 p-0 max-md:gap-3">
        {run.rows.map(({ venue, gaps }) => (
          <ReachBar key={venue} venue={venue} ladder={run.ladder} token={token} rungs={run.judged ? rungsLetThrough(gaps, run.ladder, inForceAt(venue), terms.most) : null} />
        ))}
      </ul>
    </div>
  );
}

/** The same before the API answers. */
export function LetThroughShapes() {
  return (
    <div role="status">
      <p className="mt-[2px] mb-0 text-ink-2">Asking for the latest run</p>
      <div className="mt-4 grid animate-late gap-5" aria-hidden="true">{[0, 1, 2].map((at) => <Skeleton key={at} height={20} />)}</div>
    </div>
  );
}
