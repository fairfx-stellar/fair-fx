import { VenueLook, venueLook } from '../display/index.ts';
import { APPEAR } from '../view/motion.constants.ts';
import { HERO, type HeroPoint } from './hero-chart.ts';
import { share } from './share.ts';

/** The ring of the point, in the colour of its venue. */
const RING: Record<VenueLook, string> = {
  [VenueLook.Sdex]: 'ring-sdex',
  [VenueLook.Aquarius]: 'ring-aquarius',
  [VenueLook.Soroswap]: 'ring-soroswap',
  [VenueLook.Other]: 'ring-outline',
};
/** From here on the words of a point stand on its left, where the picture has the room. */
const LEFT_FROM = 0.58;

/** The one point with words: what a swap of that size loses there. */
export function HeroPointWords({ point: { venue, at, words, note } }: { point: HeroPoint }) {
  const onLeft = at.x / HERO.width > LEFT_FROM;

  return (
    <div className="animate-marks absolute z-1" style={{ left: share(at.x, HERO.width), top: share(at.y, HERO.height) }}>
      <span className={`absolute -top-[11px] -left-[11px] box-border size-[22px] rounded-full bg-bg ring-4 ring-inset ${RING[venueLook(venue)]} max-md:-top-[9px] max-md:-left-[9px] max-md:size-[18px]`} />
      <p className={`absolute m-0 w-max -translate-y-1/2 rounded-box bg-surface-2 px-4 py-3 ${APPEAR} ${onLeft ? 'right-[28px] max-md:right-[20px]' : 'left-[28px] max-md:left-[20px]'}`}>
        <span className="block text-lead font-medium tabular-nums max-md:text-body">{words}</span>
        <span className="text-ink-2 max-md:text-[13px]">{note}</span>
      </p>
    </div>
  );
}
