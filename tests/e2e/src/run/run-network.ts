import type { NetworkConfig } from '@fair-fx/core';
import { RunError } from './run.error.ts';
import type { RunNetwork } from './run.types.ts';

/** The guard and the test venue of `endpoints`. Throws a RunError when the network has either missing. */
export function runNetwork(endpoints: NetworkConfig): RunNetwork {
  const { fxGuard, testVenue } = endpoints;
  if (fxGuard === undefined || testVenue === undefined) {
    throw new RunError('config/networks.json names no fxGuard or no testVenue for this network');
  }

  return { endpoints, guardId: fxGuard, venueId: testVenue };
}
