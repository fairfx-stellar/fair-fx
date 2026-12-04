import type { NetworkConfig } from '@fair-fx/core';
import { sorobanLedgerSource, sorobanReferenceFeed } from '@fair-fx/core/stellar';
import { aquariusAdapter, sdexAdapter, soroswapAdapter } from '@fair-fx/venues';
import type { QuotePorts } from './quote.types.ts';

/** Every venue, the Reflector fiat feed and the latest ledger of the network of `endpoints`. Only reads. */
export function liveQuotePorts(endpoints: NetworkConfig): QuotePorts {
  return {
    venues: [sdexAdapter(endpoints), soroswapAdapter(endpoints), aquariusAdapter(endpoints)],
    feed: sorobanReferenceFeed(endpoints),
    ledger: sorobanLedgerSource(endpoints),
  };
}
