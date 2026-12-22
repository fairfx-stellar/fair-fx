import { Tube } from './tube.tsx';
import { UNLIT_CLASS } from './venue.constants.ts';

/** The picture of FairFX with its light off: there is nothing to show. */
export function UnlitSign({ className }: { className: string }) {
  return (
    <svg className={`h-auto w-full ${className}`} viewBox="0 0 420 134" aria-hidden="true">
      <Tube d="M4 18.8h412" look={UNLIT_CLASS} widths={[6, 2.2]} />
      <Tube d="M4 48c206 0 320 14 394 78" look={UNLIT_CLASS} widths={[6, 2.2]} />
    </svg>
  );
}
