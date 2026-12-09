import type { NetworkConfig, VenueAdapter } from '@fair-fx/core';
import { aquariusAdapter } from '../aquarius/index.ts';
import { sdexAdapter } from '../sdex/index.ts';
import { soroswapAdapter } from '../soroswap/index.ts';

/** Every venue FairFX quotes, on the network of `endpoints`, with the default options of each. */
export function liveVenueAdapters(endpoints: NetworkConfig): readonly VenueAdapter[] {
  return [sdexAdapter(endpoints), soroswapAdapter(endpoints), aquariusAdapter(endpoints)];
}
