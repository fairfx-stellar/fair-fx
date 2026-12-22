/** How old the numbers of a page are, or why there are none. */
export type FreshnessTone = 'fresh' | 'closed' | 'stale' | 'loading' | 'failed';

const DOTS: Record<FreshnessTone, string> = {
  fresh: 'bg-accent',
  closed: 'bg-ink-2',
  stale: 'bg-warning',
  loading: 'box-border animate-pulse border-2 border-outline motion-reduce:animate-none',
  failed: 'bg-danger',
};

/** The line beside a page's title: a dot in the colour of its state, and the state in words. */
export function Freshness({ tone, words }: { tone: FreshnessTone; words: string }) {
  return (
    <p className="m-0 flex items-center gap-2 text-ink-2">
      <span className={`size-[8px] shrink-0 rounded-full ${DOTS[tone]}`} aria-hidden="true" />
      {words}
    </p>
  );
}
