import { useId, useLayoutEffect, useRef } from 'react';
import { formatAmount } from '../display/index.ts';

interface SizeStripProps {
  readonly ladder: readonly string[];
  /** The size picked, also while its numbers are on their way. */
  readonly shown: string;
  readonly onChoose: (size: string) => void;
  /** The width of the chart over it: when it changes, the picked size is brought back to the middle. */
  readonly width: number;
}

/** The row under a narrow chart, and one size in it: 48 pixels for a finger, 40 to look at. */
export const STRIP = 'relative -mx-4 -my-1 hidden gap-1 overflow-x-auto overscroll-x-contain px-4 [scrollbar-width:none] motion-safe:scroll-smooth @max-[780px]/card:flex';
export const STRIP_SIZE = 'relative flex h-[48px] w-[72px] shrink-0 items-center';
export const STRIP_PILL = 'flex h-[40px] flex-1 items-center justify-center rounded-full tabular-nums';

/** The sizes of a narrow chart, side by side: they slide under a finger, with the picked one in the middle. */
export function SizeStrip({ ladder, shown, onChoose, width }: SizeStripProps) {
  const name = useId();
  const strip = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  useLayoutEffect(() => {
    const box = strip.current;
    const picked = box?.querySelector<HTMLElement>('[data-picked]');
    if (!box || !picked) {
      return;
    }

    const left = picked.offsetLeft - (box.clientWidth - picked.offsetWidth) / 2;
    box.scrollTo(seen.current ? { left } : { left, behavior: 'instant' });
    seen.current = true;
  }, [shown, width]);

  return (
    <div ref={strip} role="radiogroup" aria-label="Size of the swap" className={STRIP}>
      {ladder.map((rung) => {
        const on = rung === shown;

        return (
          <label key={rung} className={`${STRIP_SIZE} group/size cursor-pointer select-none`} data-picked={on ? '' : undefined}>
            <input type="radio" className="sr-only" name={name} checked={on} onChange={() => onChoose(rung)} />
            <span className={`${STRIP_PILL} transition-colors duration-(--anth-press) group-has-[:focus-visible]/size:outline-2 group-has-[:focus-visible]/size:-outline-offset-2 group-has-[:focus-visible]/size:outline-ink ${on ? 'bg-inverse font-medium text-on-inverse' : 'text-ink-2'}`}>
              {formatAmount(rung)}
            </span>
          </label>
        );
      })}
    </div>
  );
}
