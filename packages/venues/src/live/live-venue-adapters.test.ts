import { GuardMode, VenueId } from '@fair-fx/core';
import { buildNetworkConfig } from '@fair-fx/core/testing';
import { liveVenueAdapters } from '@fair-fx/venues';

describe('liveVenueAdapters', () => {
  it('gives every venue once, each named and guarded in its own mode', () => {
    const adapters = liveVenueAdapters(buildNetworkConfig());

    expect(adapters.map(({ id, mode }) => ({ id, mode }))).toEqual([
      { id: VenueId.Sdex, mode: GuardMode.B },
      { id: VenueId.Soroswap, mode: GuardMode.A },
      { id: VenueId.Aquarius, mode: GuardMode.A },
    ]);
  });
});
