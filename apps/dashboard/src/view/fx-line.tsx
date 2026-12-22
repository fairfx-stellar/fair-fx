import { Current } from './current.tsx';
import { DRAWN } from './motion.constants.ts';

interface FxLineProps {
  readonly lit: boolean;
  readonly y: number;
  /** Whether the page has no numbers yet: a current looks for them in the line. */
  readonly loading?: boolean;
  readonly className?: string;
}

/** The FX rate as a lit tube across a picture made of boxes. With its light off it says there is nothing to compare with. */
export function FxLine({ lit, y, loading = false, className = '' }: FxLineProps) {
  return (
    <div className={`absolute z-1 h-[5px] rounded-full bg-unlit ${className}`} style={{ top: y - 2.5 }} aria-hidden="true">
      <div className="absolute inset-x-[2px] top-[1.6px] h-[1.8px] rounded-full bg-unlit-core" />
      {lit ? (
        <div className={`absolute inset-0 rounded-full bg-accent drop-shadow-lit-accent ${DRAWN}`}>
          <div className="absolute inset-x-[2px] top-[1.6px] h-[1.8px] rounded-full bg-accent-core" />
        </div>
      ) : null}
      <Current whenBusy={!loading} />
    </div>
  );
}
