import { fileURLToPath } from 'node:url';
import { Direction, Network, QuoteStatus, VenueId, type Pair } from '@fair-fx/core';
import { loadConfig, readEnv } from '@fair-fx/core/node';
import { aquariusAdapter, sdexAdapter, soroswapAdapter } from '@fair-fx/venues';

// Calls the live Horizon, a Soroban RPC node and the Aquarius API, so it needs the network:
// FAIRFX_SMOKE=1 pnpm --filter @fair-fx/venues test smoke
const SMOKE = readEnv('FAIRFX_SMOKE') === '1';
const CONFIG_DIR = fileURLToPath(new URL('../../../../config', import.meta.url));

describe.skipIf(!SMOKE)('every live venue', () => {
  it.each([
    { id: VenueId.Sdex, adapterOf: sdexAdapter, route: () => ({ path: expect.any(Array) }), ledger: expect.any(Number) },
    {
      id: VenueId.Soroswap,
      adapterOf: soroswapAdapter,
      route: (pair: Pair) => ({ path: [pair.base.contract, pair.quote.contract] }),
      ledger: expect.any(Number),
    },
    {
      id: VenueId.Aquarius,
      adapterOf: aquariusAdapter,
      route: () => ({ swapChainXdr: expect.any(String), pools: expect.any(Array), tokens: expect.any(Array) }),
      ledger: null,
    },
  ])('$id quotes 100 USDC to EURC on mainnet, at the addresses in config/', async ({ adapterOf, route, ledger }) => {
    const config = await loadConfig(CONFIG_DIR, Network.Mainnet);
    const usdcEurc = config.pairs.find((pair) => pair.id === 'USDC/EURC');
    assert(usdcEurc, 'config/pairs.json has no USDC/EURC pair on mainnet');
    const venue = adapterOf(config.endpoints);

    const quote = await venue.quote(usdcEurc, Direction.BaseToQuote, 1_000_000_000n);

    // EUR has traded between 0.82 and 1.60 USD since 1999, so 100 USDC pays between 50 and 200 EURC.
    expect(quote).toEqual({
      status: QuoteStatus.Ok,
      amountOut: expect.toSatisfy((amount: bigint) => amount > 500_000_000n && amount < 2_000_000_000n),
      route: route(usdcEurc),
      ledger,
    });
  });
});
