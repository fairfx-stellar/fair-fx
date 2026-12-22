import { sizeShare } from '../curve/index.ts';
import { formatAmount } from '../display/index.ts';
import { FxLine } from './fx-line.tsx';
import { STRIP, STRIP_PILL, STRIP_SIZE } from './size-strip.tsx';

/** Where the FX rate and the end of the plot stand in the chart of sizes, in pixels from its top. */
const FX_Y = 46;
/** The percents named under the FX rate, and the deepest the chart shows. */
const LESS = [1, 2, 3, 4];
const DEEPEST = 4.2;
const ROOM = '[--left:72px] [--right:36px] [--foot:48px] @max-[780px]/card:[--left:54px] @max-[780px]/card:[--right:22px] @max-[780px]/card:[--foot:28px]';
const SIZE = 'absolute bottom-0 box-border h-[32px] w-[72px] -translate-x-1/2 items-center justify-center rounded-full text-[13px] tabular-nums @max-[780px]/card:h-auto @max-[780px]/card:text-caption';

/**
 * The chart of sizes before its numbers: the FX rate, unlit, and the scales. Drawn without measuring, since
 * a page that still loads runs no script: the lit chart would be as wide as the drawing on every screen.
 */
export function UnlitChart({ ladder, size }: { ladder: readonly string[]; size: string }) {
  // The row of sizes cannot slide yet, so it starts with the two before the picked one.
  const from = Math.max(0, Math.min(ladder.length - 5, ladder.indexOf(size) - 2));

  return (
    <>
      <div className={`relative min-h-[322px] flex-1 text-caption @max-[780px]/card:min-h-[258px] text-ink-2 ${ROOM}`} aria-hidden="true">
        <span className="absolute left-0 -translate-y-1/2 font-medium" style={{ top: FX_Y }}>FX rate</span>
        <FxLine lit={false} loading y={FX_Y} className="right-(--right) left-(--left)" />
        {LESS.map((percent) => (
          <div key={percent} className="absolute inset-x-0" style={{ top: `calc(${FX_Y}px + (100% - ${FX_Y}px - var(--foot)) * ${percent / DEEPEST})` }}>
            <span className="absolute left-0 -translate-y-1/2 whitespace-nowrap">{percent}% less</span>
            <div className="absolute right-(--right) left-(--left) h-px bg-grid" />
          </div>
        ))}
        {ladder.map((rung) => (
          <span
            key={rung}
            className={`${SIZE} ${/^10+$/.test(rung) ? 'flex' : 'flex @max-[780px]/card:hidden'} ${rung === size ? 'bg-inverse font-medium text-on-inverse @max-[780px]/card:bg-transparent @max-[780px]/card:font-normal @max-[780px]/card:text-ink-2' : ''}`}
            style={{ left: `calc(var(--left) + (100% - var(--left) - var(--right)) * ${sizeShare(rung, ladder)})` }}>
            {formatAmount(rung)}
          </span>
        ))}
      </div>
      <div className={`${STRIP} overflow-x-hidden`} aria-hidden="true">
        {ladder.slice(from).map((rung) => (
          <span key={rung} className={STRIP_SIZE}>
            <span className={`${STRIP_PILL} ${rung === size ? 'bg-inverse font-medium text-on-inverse' : 'text-ink-2'}`}>{formatAmount(rung)}</span>
          </span>
        ))}
      </div>
    </>
  );
}
