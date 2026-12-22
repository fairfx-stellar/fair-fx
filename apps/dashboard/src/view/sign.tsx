/** The sign of FairFX: the FX rate as a lit tube, and a venue that falls away from it. */
export function Sign({ className = '' }: { className?: string }) {
  return (
    <svg className={`overflow-visible fill-none ${className}`} width={38.4} height={32} viewBox="0 0 38.4 32" strokeLinecap="round" aria-hidden="true">
      <g className="drop-shadow-lit-accent">
        <path className="stroke-accent" strokeWidth={4} d="M2 10.2h34.4" />
      </g>
      <path className="stroke-accent-core" strokeWidth={1.4} d="M2 10.2h34.4" />
      <g className="drop-shadow-lit-sdex">
        <path className="stroke-sdex" strokeWidth={4} d="M2 18.6c17.2 0 26.8 1.2 34.4 11.5" />
      </g>
      <path className="stroke-sdex-core" strokeWidth={1.4} d="M2 18.6c17.2 0 26.8 1.2 34.4 11.5" />
    </svg>
  );
}
