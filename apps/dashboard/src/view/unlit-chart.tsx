import { sizeShare } from '../curve/index.ts';
import { formatAmount } from '../display/index.ts';
import { FxLine } from './fx-line.tsx';

/** Where the FX rate and the end of the plot stand in the chart of sizes, in pixels from its top and its bottom. */
const FX_Y = 46;
const FOOT = 48;
/** The percents named under the FX rate, and the deepest the chart shows. */
const LESS = [1, 2, 3, 4];
const DEEPEST = 4.2;
const ROOM = '[--left:72px] [--right:36px] @max-[760px]/card:[--left:56px] @max-[760px]/card:[--right:12px]';
const SIZE = 'absolute bottom-0 box-border h-[32px] w-[72px] -translate-x-1/2 items-center justify-center rounded-full text-[13px] tabular-nums @max-[760px]/card:last:translate-x-[-70%]';

/**
 * The chart of sizes before its numbers: the FX rate, unlit, and the scales. Drawn without measuring, since
 * a page that still loads runs no script: the lit chart would be as wide as the drawing on every screen.
 */
export function UnlitChart({ ladder, size }: { ladder: readonly string[]; size: string }) {
  return (
    <div className={`relative min-h-[322px] flex-1 text-caption text-ink-2 ${ROOM}`} aria-hidden="true">
      <span className="absolute left-0 -translate-y-1/2 font-medium" style={{ top: FX_Y }}>FX rate</span>
      <FxLine lit={false} loading y={FX_Y} className="right-(--right) left-(--left)" />
      {LESS.map((percent) => (
        <div key={percent} className="absolute inset-x-0" style={{ top: `calc(${FX_Y}px + (100% - ${FX_Y + FOOT}px) * ${percent / DEEPEST})` }}>
          <span className="absolute left-0 -translate-y-1/2 whitespace-nowrap">{percent}% less</span>
          <div className="absolute right-(--right) left-(--left) h-px bg-grid" />
        </div>
      ))}
      {ladder.map((rung) => (
        <span
          key={rung}
          className={`${SIZE} ${/^10+$/.test(rung) ? 'flex' : 'flex @max-[760px]/card:hidden'} ${rung === size ? 'bg-inverse font-medium text-on-inverse @max-[760px]/card:bg-transparent @max-[760px]/card:font-normal @max-[760px]/card:text-ink-2' : ''}`}
          style={{ left: `calc(var(--left) + (100% - var(--left) - var(--right)) * ${sizeShare(rung, ladder)})` }}>
          {formatAmount(rung)}
        </span>
      ))}
    </div>
  );
}
