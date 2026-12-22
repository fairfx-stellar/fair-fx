import { FIRST_PAIR, formatAmount } from '../display/index.ts';
import { ROOM } from './landing.constants.ts';
import { share } from './share.ts';

/** The sizes under the picture, a step of ten apart. The first and the last keep off the edges of the screen. */
export function HeroSizes({ ladder }: { ladder: readonly string[] }) {
  const [first = '', ...rest] = ladder.filter((size) => /^10+$/.test(size));
  const last = rest.at(-1) ?? '';

  return (
    <div className="relative text-ink-2 tabular-nums max-md:text-caption" aria-hidden="true">
      <div className={`${ROOM} flex justify-between pt-4 max-md:pt-2`}>
        <span>{formatAmount(first)} {FIRST_PAIR.base.code}</span>
        <span>{formatAmount(last)}</span>
      </div>
      {rest.slice(0, -1).map((size, at) => (
        <span key={size} className={`absolute bottom-0 -translate-x-1/2 ${at === 0 ? 'max-md:hidden' : ''}`} style={{ left: share(at + 1, rest.length) }}>{formatAmount(size)}</span>
      ))}
    </div>
  );
}
