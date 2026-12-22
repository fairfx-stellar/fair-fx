import type { Signer } from '@fair-fx/core';

export enum WalletId {
  Varial = 'varial',
  XBull = 'xbull',
  Albedo = 'albedo',
}

/** How a wallet is reached. */
export enum WalletReach {
  /** An extension that is there. */
  Here = 'here',
  /** An extension that has to be installed first. */
  Missing = 'missing',
  /** A window of its own that it opens. */
  Window = 'window',
}

/** What a wallet tells about itself without asking the person. */
export interface WalletLook {
  readonly account: string;
  /** The network it is set to. */
  readonly passphrase: string;
}

/** One wallet FairFX can ask to sign. It never sees a key. */
export interface WalletApp {
  readonly id: WalletId;
  readonly name: string;
  readonly installHref: string;
  reach(): Promise<WalletReach>;
  /** Asks the person for their account. Throws when they refuse. */
  connect(): Promise<string>;
  /** The account and the network now, asked in silence. `null` when the wallet cannot tell. */
  look(): Promise<WalletLook | null>;
  /** Asks the person to sign. Throws a NotSignedError when no signature comes back. */
  signerFor(account: string): Signer;
}

export enum WalletStatus {
  /** The browser has not said yet whether a wallet was connected. */
  Starting = 'starting',
  None = 'none',
  Connected = 'connected',
}

/** The wallet of the page. `useWallet` returns it. */
export interface WalletState {
  readonly status: WalletStatus;
  readonly account: string | null;
  readonly app: WalletApp | null;
  /** Whether the wallet says that it is set to another network than Testnet. */
  readonly wrongNetwork: boolean;
  /** Signs for the account. `null` without a wallet. */
  readonly signer: Signer | null;
  /** Opens the dialog that asks which wallet, or shows the one that is connected. */
  readonly open: () => void;
  readonly disconnect: () => void;
}
