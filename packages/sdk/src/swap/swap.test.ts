import { Direction, GuardMode, VenueId } from '@fair-fx/core';
import { buildPair } from '@fair-fx/core/testing';
import { swap } from '@fair-fx/sdk';
import { buildSwapPorts } from '@fair-fx/sdk/testing';

const OWNER = 'GCPKP6WSVOIK42UOM44EPPBRSJH2YHJIMDBVCRH3K6O3YTKGFHMBRPAR';
const USER = 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y';

describe('swap', () => {
  it.each([
    { venue: VenueId.Sdex, mode: GuardMode.B, received: '91.8500000' },
    { venue: VenueId.Soroswap, mode: GuardMode.A, received: '91.6784138' },
  ])('swaps through $venue in mode $mode', async ({ venue, mode, received }) => {
    const request = { owner: OWNER, user: USER, pair: 'USDC/EURC', direction: Direction.BaseToQuote, amount: '100', venue };

    const report = await swap(buildSwapPorts(), [buildPair()], request);

    expect(report).toMatchObject({ mode, outcome: { swap: { received } } });
  });
});
