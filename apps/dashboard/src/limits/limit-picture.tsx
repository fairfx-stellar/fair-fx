import { percentOf } from '../display/index.ts';
import { FxLine } from '../view/fx-line.tsx';

/** Where the FX rate and the limit stand, in pixels. The distance is not to scale: a limit of 0.1% would lie on the line. */
const FX_Y = 12;

/** The limit under the FX rate: the same picture as on every page, with the part that is undone. */
export function LimitPicture({ limitBps }: { limitBps: number }) {
  return (
    <div className="relative h-[112px] text-caption font-medium [--left:72px] max-md:h-[96px] max-md:[--left:60px]" aria-hidden="true">
      <span className="absolute left-0 -translate-y-1/2 text-accent" style={{ top: FX_Y }}>FX rate</span>
      <FxLine lit y={FX_Y} className="right-0 left-(--left)" />
      <span className="absolute top-[50px] left-0 -translate-y-1/2 text-danger max-md:top-[45px]">{percentOf(limitBps)} less</span>
      <div className="absolute top-[50px] right-0 bottom-0 left-(--left) flex items-end rounded-b-box bg-linear-to-b from-undone to-undone-low p-3 pt-0 text-danger max-md:top-[45px]">
        <svg className="absolute inset-x-0 top-0 h-px w-full overflow-visible"><line x2="100%" className="stroke-danger" strokeWidth={1.5} strokeDasharray="6 6" /></svg>
        <span className="font-normal">Every swap under this is undone</span>
      </div>
    </div>
  );
}
