import { xdr } from '@stellar/stellar-sdk';

// Results of `path_payment_strict_send` on testnet, 2026-12-09: 2 USDC to EURC by `fairfx-user`, as the RPC node sent them.

/** Filled at `destMin` 1.8 EURC and delivered 1.8370989 EURC, tx `c5543193…e31b` in ledger 6152878. */
export const PATH_PAYMENT_FILLED_RESULT =
  'AAAAAAAAAGQAAAAAAAAAAQAAAAAAAAANAAAAAAAAAAEAAAABAAAAAJ6n+tKrkK5qjmc4R7wxkk+sHShgw1FE+1edvE1GKdgYAAAAAAARZ1QAAAABRVVSQwAAAADkGwtTqUQJ5G4hozFrci4XiKYxrIYZwmFHZ2xGsKYSGAAAAAABGFGtAAAAAVVTREMAAAAA5BsLU6lECeRuIaMxa3IuF4imMayGGcJhR2dsRrCmEhgAAAAAATEtAAAAAACiCpbp3Eg8w1JEtNJajhgjDdcUbULI74kHaGyfZMVQ6AAAAAFFVVJDAAAAAOQbC1OpRAnkbiGjMWtyLheIpjGshhnCYUdnbEawphIYAAAAAAEYUa0AAAAA';

/** Failed at `destMin` 1.9 EURC, tx `aaf12c8a…7cd3` in ledger 6152879. The fee was paid. */
export const PATH_PAYMENT_UNDER_DEST_MIN_RESULT = 'AAAAAAAAAGT/////AAAAAQAAAAAAAAAN////9AAAAAA=';

/** A transaction applied too late for its time bounds, encoded by hand: result code `txTooLate`, no operation result. */
export const TOO_LATE_RESULT = 'AAAAAAAAAGT////9AAAAAA==';

/** The transaction result of `encoded`. */
export function transactionResult(encoded: string): xdr.TransactionResult {
  return xdr.TransactionResult.fromXDR(encoded, 'base64');
}
