import { venueLook } from '../display/index.ts';
import { DRAWN } from '../view/motion.constants.ts';
import { UNLIT_CLASS, VENUE_CLASS } from '../view/venue.constants.ts';
import { HERO } from './hero-chart.ts';

/**
 * One venue's line over the whole width of the page. The picture is stretched to it without a script: the
 * width of the tube and its light are not stretched with it, so they stay those of the drawing.
 */
export function HeroTube({ venue, d, lit }: { venue: string; d: string; lit: boolean }) {
  const look = lit ? VENUE_CLASS[venueLook(venue)] : UNLIT_CLASS;
  const clip = `hero-${venue}`;

  return (
    <svg className={`absolute inset-0 size-full overflow-visible fill-none ${look.lit}`} viewBox={`0 0 ${HERO.width} ${HERO.height}`} preserveAspectRatio="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <clipPath id={clip}><rect className={DRAWN} width={HERO.width} height={HERO.height} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <path className={`stroke-[7px] max-md:stroke-[5px] ${look.tube}`} d={d} vectorEffect="non-scaling-stroke" />
        <path className={`stroke-[2.4px] max-md:stroke-[1.8px] ${look.core}`} d={d} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}
