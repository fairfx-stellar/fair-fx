/** The FX rate as a lit tube across a picture made of boxes. With its light off it says there is nothing to compare with. */
export function FxLine({ lit, y, className = '' }: { lit: boolean; y: number; className?: string }) {
  return (
    <div className={`absolute z-1 h-[5px] rounded-full ${lit ? 'bg-accent drop-shadow-lit-accent' : 'bg-unlit'} ${className}`} style={{ top: y - 2.5 }} aria-hidden="true">
      <div className={`absolute inset-x-[2px] top-[1.6px] h-[1.8px] rounded-full ${lit ? 'bg-accent-core' : 'bg-unlit-core'}`} />
    </div>
  );
}
