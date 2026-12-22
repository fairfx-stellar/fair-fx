import { VenueLook } from '../display/index.ts';

/** How one line is lit: the tube, its bright middle, and the light around it. */
export interface TubeClass {
  readonly tube: string;
  readonly core: string;
  /** The light of the line looked at, and the lower light of the others. */
  readonly lit: string;
  readonly dim: string;
}

/** The classes of a venue in its colour, whole words so that Tailwind finds them. */
export interface VenueClass extends TubeClass {
  readonly fill: string;
  readonly background: string;
  readonly coreBackground: string;
}

export const VENUE_CLASS: Record<VenueLook, VenueClass> = {
  [VenueLook.Sdex]: { tube: 'stroke-sdex', core: 'stroke-sdex-core', lit: 'drop-shadow-lit-sdex', dim: 'drop-shadow-dim-sdex', fill: 'fill-sdex', background: 'bg-sdex', coreBackground: 'bg-sdex-core' },
  [VenueLook.Aquarius]: { tube: 'stroke-aquarius', core: 'stroke-aquarius-core', lit: 'drop-shadow-lit-aquarius', dim: 'drop-shadow-dim-aquarius', fill: 'fill-aquarius', background: 'bg-aquarius', coreBackground: 'bg-aquarius-core' },
  [VenueLook.Soroswap]: { tube: 'stroke-soroswap', core: 'stroke-soroswap-core', lit: 'drop-shadow-lit-soroswap', dim: 'drop-shadow-dim-soroswap', fill: 'fill-soroswap', background: 'bg-soroswap', coreBackground: 'bg-soroswap-core' },
  [VenueLook.Other]: { tube: 'stroke-outline', core: 'stroke-ink', lit: '', dim: '', fill: 'fill-outline', background: 'bg-outline', coreBackground: 'bg-ink' },
};

/** The FX rate, always the strongest light. */
export const FX_CLASS: TubeClass = { tube: 'stroke-accent', core: 'stroke-accent-core', lit: 'drop-shadow-lit-accent', dim: 'drop-shadow-lit-accent' };

/** A line with nothing to say: loading, failed or too old to judge. */
export const UNLIT_CLASS: TubeClass = { tube: 'stroke-unlit', core: 'stroke-unlit-core', lit: '', dim: '' };
