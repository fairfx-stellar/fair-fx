import { type ReactNode, Suspense } from 'react';
import { HeroPicture } from './hero-picture.tsx';
import { ROOM } from './landing.constants.ts';
import type { Landing } from './landing.types.ts';
import { MainLink } from './main-link.tsx';

/** The top of the landing page: the question, and the picture that answers it, with what each venue pays right now. */
export function Hero({ landing }: { landing: Landing }) {
  return (
    <section className="relative">
      <Wall />
      <h1 className={`${ROOM} relative my-0 pt-[42px] font-neon text-[length:min(136px,9.4vw)] leading-[1.08] font-normal text-shadow-[0_0_8px_#b8ff2e80,0_0_28px_#b8ff2e80] max-md:pt-5 max-md:text-[length:min(72px,18.4vw)]`}>
        Is this <br className="md:hidden" />rate fair?
      </h1>
      <div className="relative">
        <div className={`${ROOM} z-1 md:absolute md:inset-x-0 md:top-[204px] md:mx-auto max-md:pt-5`}>
          <p className="m-0 max-w-[490px] text-[19px] leading-[30px] text-pretty text-ink-2 max-lg:max-w-[380px] max-lg:text-lead max-lg:leading-[26px]">
            Swap USDC for EURC on Stellar and you get whatever one pool pays, not the FX rate. FairFX measures the gap at every venue and every size, every 5 minutes.
          </p>
          <div className="mt-[28px] flex gap-3 max-md:mt-6 max-md:gap-2">
            <MainLink kind="main" href="/overview" icon="show_chart">See today’s rates</MainLink>
            <MainLink kind="outlined" href="/limits">Set a limit</MainLink>
          </div>
        </div>
        <Suspense fallback={<HeroPicture numbers="loading" />}><Measured landing={landing} /></Suspense>
      </div>
    </section>
  );
}

export async function Measured({ landing }: { landing: Landing }): Promise<ReactNode> {
  return <HeroPicture numbers={(await landing) ?? 'failed'} />;
}

/** The light of the headline and the line on the wall behind them. */
export function Wall() {
  return <div className="pointer-events-none absolute inset-x-0 -top-[86px] h-[720px] bg-radial-[ellipse_58%_42%_at_58%_58%] from-wall to-wall-clear max-md:-top-[56px] max-md:h-[640px] max-md:bg-radial-[ellipse_110%_45%_at_60%_55%]" aria-hidden="true" />;
}
