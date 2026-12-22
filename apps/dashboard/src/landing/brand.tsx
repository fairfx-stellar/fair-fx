import { Sign } from '../view/sign.tsx';

/** The sign of FairFX with its name. */
export function Brand() {
  return (
    <span className="flex items-center gap-[10px] font-neon text-[26px] leading-8 max-md:text-[22px]">
      <Sign className="max-md:h-[25px] max-md:w-[30px]" />
      FairFX
    </span>
  );
}
