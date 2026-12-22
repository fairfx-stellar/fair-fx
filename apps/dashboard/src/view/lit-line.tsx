import type { Plot } from './less-axis.tsx';
import { DRAWN } from './motion.constants.ts';
import { Tube } from './tube.tsx';
import { FX_CLASS, UNLIT_CLASS } from './venue.constants.ts';

/** The FX rate across a chart: the tube with its light off, and the light that runs along it as it comes on. */
export function LitLine({ plot, y, lit, widths }: { plot: Plot; y: number; lit: boolean; widths: readonly [tube: number, core: number] }) {
  const d = `M${plot.left},${y}H${plot.right}`;

  return (
    <>
      <Tube d={d} look={UNLIT_CLASS} widths={widths} />
      {lit ? (
        <g className={DRAWN} style={{ transformOrigin: `${plot.left}px 0` }}>
          <Tube d={d} look={FX_CLASS} widths={widths} />
        </g>
      ) : null}
    </>
  );
}
