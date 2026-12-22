import { Choice } from './choice.tsx';
import { limitOptions } from './choices.ts';

interface LimitChoiceProps {
  readonly limitBps: number;
  /** What it is for, where it stands under its words instead of beside them. */
  readonly title?: string;
}

/** How much less than the FX rate the reader takes: what the dashed line and the red follow. */
export function LimitChoice({ limitBps, title }: LimitChoiceProps) {
  return (
    <div className={title === undefined ? 'flex items-center gap-3' : 'grid gap-3 justify-items-start max-md:justify-items-stretch'}>
      <span className={title === undefined ? 'whitespace-nowrap text-ink-2' : 'font-medium'} aria-hidden="true">{title ?? 'Your limit'}</span>
      <Choice label="Your limit" param="limit" options={limitOptions()} value={String(limitBps)} />
    </div>
  );
}
