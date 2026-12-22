import { FxLine } from '../view/fx-line.tsx';
import { PART, ROOM } from './landing.constants.ts';
import { MainLink } from './main-link.tsx';

/** The end of the page: the line once more, and the two ways in. */
export function Closing() {
  return (
    <section className={`${ROOM} ${PART} text-center`}>
      <div className="relative h-[5px]"><FxLine lit y={2.5} className="inset-x-0" /></div>
      <h2 className="mt-[56px] mb-0 font-neon text-[64px] leading-[1.15] font-normal text-balance max-lg:text-[48px] max-md:mt-[32px] max-md:text-[36px]">Know the rate before you swap</h2>
      <div className="mt-[36px] flex justify-center gap-3 max-md:mt-6 max-md:flex-col">
        <MainLink kind="main" href="/overview" icon="show_chart">See today’s rates</MainLink>
        <MainLink kind="outlined" href="/limits">Set a limit</MainLink>
      </div>
    </section>
  );
}
