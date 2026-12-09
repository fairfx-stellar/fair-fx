import type { LedgerSource } from '../../index.ts';
import { sorobanServer, type SorobanServerNetwork } from '../simulation/index.ts';

export type LedgerSourceNetwork = SorobanServerNetwork;

/** The Soroban RPC node of `network`, asked for its latest ledger. */
export function sorobanLedgerSource(network: LedgerSourceNetwork): LedgerSource {
  const server = sorobanServer(network);

  return {
    // The unparsed call: `getLatestLedger` also decodes the header and meta XDR, which a reading
    // does not use, and throws when it cannot.
    latestLedger: () => server._getLatestLedger(),
  };
}
