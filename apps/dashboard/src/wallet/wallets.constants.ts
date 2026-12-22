import { ALBEDO } from './albedo.ts';
import { VARIAL } from './varial.ts';
import type { WalletApp } from './wallet.types.ts';
import { XBULL } from './xbull.ts';

/** The wallets that sign for Testnet, in the order they are offered. */
export const WALLETS: readonly WalletApp[] = [VARIAL, XBULL, ALBEDO];
