import { Choice } from './choice.tsx';
import { limitOptions } from './choices.ts';

/** How much less than the FX rate the reader takes: what the dashed line and the red follow. */
export function LimitChoice({ limitBps }: { limitBps: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="whitespace-nowrap text-ink-2" aria-hidden="true">Your limit</span>
      <Choice label="Your limit" param="limit" options={limitOptions()} value={String(limitBps)} />
    </div>
  );
}
