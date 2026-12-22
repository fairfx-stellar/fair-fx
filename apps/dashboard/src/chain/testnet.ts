import { Network, parseNetworkConfig, parsePairsConfig } from '@fair-fx/core';
import networks from '../../../../config/networks.json';
import pairs from '../../../../config/pairs.json';

/** Where swaps and limits run: Testnet, the one network with an `fx_guard`. */
export const TESTNET = parseNetworkConfig(networks, Network.Testnet);

/** The pairs of Testnet. The tokens have other issuers than on Mainnet. */
export const TESTNET_PAIRS = parsePairsConfig(pairs, Network.Testnet).pairs;
