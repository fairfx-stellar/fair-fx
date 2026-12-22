interface LimitSliderProps {
  /** In basis points. `null` while what is typed is not a percentage. */
  readonly limitBps: number | null;
  /** The end of the slider, in basis points. */
  readonly mostBps: number;
  readonly onSlide: (bps: number) => void;
}

const STEP_BPS = 5;
const STOPS = [0, 0.25, 0.5, 0.75, 1];
/** Where the share `at` of the slider stands: the middle of the handle, which stays inside the track. */
const PLACE = 'calc(8px + (100% - 16px) * var(--at))';

/** The limit on a scale, with the part it allows lit. The browser's own slider lies over the picture, so keys and fingers work as they do everywhere. */
export function LimitSlider({ limitBps, mostBps, onSlide }: LimitSliderProps) {
  const share = Math.min(1, (limitBps ?? 0) / mostBps);
  const percent = (bps: number) => `${bps / 100}%`;

  return (
    <div>
      <div className="relative h-[44px]" style={{ '--at': share } as React.CSSProperties}>
        <input
          type="range"
          aria-label="How far below the FX rate, in percent"
          aria-valuetext={`${percent(limitBps ?? 0)} below the FX rate`}
          min={0}
          max={mostBps}
          step={STEP_BPS}
          value={Math.min(mostBps, limitBps ?? 0)}
          onChange={(event) => onSlide(Number(event.currentTarget.value))}
          className="peer absolute inset-0 z-1 m-0 size-full cursor-pointer opacity-0"
        />
        <span className="absolute top-[14px] left-0 h-[16px] rounded-l-[8px] rounded-r-[2px] bg-accent" style={{ width: `max(0px, ${PLACE} - 8px)` }} />
        <span className="absolute top-[14px] right-0 h-[16px] rounded-l-[2px] rounded-r-[8px] bg-surface-3" style={{ left: `min(100%, ${PLACE} + 8px)` }} />
        {STOPS.filter((stop) => Math.abs(stop - share) > 0.02).map((stop) => (
          <span key={stop} className={`absolute top-[20px] size-[4px] -translate-x-1/2 rounded-full ${stop < share ? 'bg-on-accent' : 'bg-ink-2'}`} style={{ left: `calc(8px + (100% - 16px) * ${stop})` }} />
        ))}
        <span className="absolute top-0 h-[44px] w-[4px] -translate-x-1/2 rounded-[2px] bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink" style={{ left: PLACE }} />
      </div>
      <div className="mt-2 flex justify-between text-caption text-ink-2" aria-hidden="true">
        {STOPS.map((stop) => <span key={stop}>{percent(stop * mostBps)}</span>)}
      </div>
    </div>
  );
}
