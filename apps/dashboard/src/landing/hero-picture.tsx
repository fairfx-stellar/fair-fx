import { FIRST_LADDER, PairState, venueName } from '../display/index.ts';
import { FxLine } from '../view/fx-line.tsx';
import { FX_Y, HERO, heroChart } from './hero-chart.ts';
import { HeroPointWords } from './hero-point.tsx';
import { HeroSizes } from './hero-sizes.tsx';
import { HeroTube } from './hero-tube.tsx';
import { type NoNumbers, rateWords } from './landing-words.ts';
import { ROOM } from './landing.constants.ts';
import type { LandingNumbers } from './landing.types.ts';
import { share } from './share.ts';

const FX_TOP = share(FX_Y, HERO.height);
/** The lines go dim where the words of the page stand in front of them. */
const BEHIND_WORDS = 'md:mask-[radial-gradient(ellipse_360px_190px_at_max(300px,calc(50%_-_400px))_300px,rgb(0_0_0/0.18)_72%,black)]';

/** What each venue pays as a swap grows, over the whole width of the page. With nothing to judge only its shape stays, unlit. */
export function HeroPicture({ numbers }: { numbers: LandingNumbers | NoNumbers }) {
  const loaded = typeof numbers === 'string' ? undefined : numbers;
  const lit = loaded !== undefined && loaded.state !== PairState.Unknown;
  const { lines, point } = loaded === undefined ? { lines: [], point: undefined } : heroChart(loaded);

  return (
    <div className="max-md:pt-[44px]">
      <div className="relative h-[568px] max-md:h-[300px] md:-mt-[14px]">
        <p role="status" className={`${ROOM} absolute inset-x-0 z-1 mt-[-38px] font-medium md:text-right max-md:text-[13px] ${lit ? 'text-accent' : 'text-ink-2'}`} style={{ top: FX_TOP }}>{rateWords(numbers)}</p>
        <div className="absolute inset-x-0" style={{ top: FX_TOP }}><FxLine lit={lit} loading={numbers === 'loading'} y={0} className="inset-x-0 rounded-none!" /></div>
        <div className={`absolute inset-0 ${BEHIND_WORDS}`} role="img" aria-label="What each venue pays as the swap grows, against the FX rate. The overview has every number.">
          {lines.map(({ venue, d }) => <HeroTube key={venue} venue={venue} d={d} lit={lit} />)}
        </div>
        <div className="animate-marks max-md:hidden" aria-hidden="true">
          {lines.map(({ venue, name }) => (name === undefined ? null : (
            <span key={venue} className="absolute text-[13px] font-medium" style={{ left: share(name.x, HERO.width), top: share(name.y, HERO.height) }}>{venueName(venue)}</span>
          )))}
        </div>
        {lit && point !== undefined ? <HeroPointWords point={point} /> : null}
      </div>
      <HeroSizes ladder={loaded?.ladder ?? FIRST_LADDER} />
    </div>
  );
}
