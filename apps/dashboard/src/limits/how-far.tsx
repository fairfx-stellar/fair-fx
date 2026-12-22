import { useId, useState } from 'react';
import { MOST_BPS } from './limits.constants.ts';
import { LimitSlider } from './limit-slider.tsx';
import { bpsIn, percentText } from './numbers.ts';

interface HowFarProps {
  /** The percentage as it was typed. */
  readonly value: string;
  readonly wrong: string | undefined;
  readonly onChange: (value: string) => void;
}

/** The ends the slider can have, in basis points. It starts with 2 %, and grows for a limit past that. */
const ENDS = [200, 500, 1000, 2000, 5000, MOST_BPS];

/** How far below the FX rate a swap may go: on a slider for the usual limits, and typed for any other. */
export function HowFar({ value, wrong, onChange }: HowFarProps) {
  const id = useId();
  const bps = bpsIn(value);
  const [end, setEnd] = useState(ENDS[0]);
  const needed = ENDS.find((candidate) => (bps ?? 0) <= candidate) ?? MOST_BPS;
  // It never shrinks under a finger that slides back.
  if (needed > end) {
    setEnd(needed);
  }

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-4 max-md:gap-2">
        <div className="min-w-0">
          <h2 className="m-0 text-heading font-medium">How far below<span className="max-md:sr-only"> the FX rate</span></h2>
          <p id={`${id}-note`} aria-live="polite" className={`mt-[2px] mb-0 text-pretty ${wrong === undefined ? 'text-ink-2' : 'text-danger'}`}>{wrong ?? 'Under this, the swap is undone'}</p>
        </div>
        <label className={`-mr-1 flex cursor-text items-baseline rounded-box border border-solid px-1 font-neon text-[48px] leading-[59px] hover:bg-surface-2 has-[:focus]:border-accent has-[:focus]:bg-surface-2 ${wrong === undefined ? 'border-transparent' : 'border-danger'}`}>
          <span className="sr-only">Limit in percent</span>
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={value}
            size={Math.max(1, value.length)}
            aria-invalid={wrong !== undefined}
            aria-describedby={`${id}-note`}
            onChange={(event) => onChange(event.currentTarget.value.trim())}
            className="m-0 field-sizing-content min-w-[1ch] max-w-[160px] border-0 bg-transparent p-0 text-right font-neon text-[48px]! text-ink caret-accent outline-none leading-[59px]!"
          />
          <span aria-hidden="true">%</span>
        </label>
      </div>
      <LimitSlider limitBps={bps} mostBps={end} onSlide={(next) => onChange(percentText(next))} />
    </div>
  );
}
