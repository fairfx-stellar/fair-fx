import { type rpc, xdr } from '@stellar/stellar-sdk';

// Diagnostic events from simulations of `guarded_swap` on testnet, 2026-12-08, as the RPC node sent them.

/** The `fn_call` of `guarded_swap`. It names no contract and carries no error. */
export const GUARDED_SWAP_CALL_EVENT =
  'AAAAAAAAAAAAAAAAAAAAAgAAAAAAAAADAAAADwAAAAdmbl9jYWxsAAAAAA0AAAAgf/LPuUQYSuPuOH7qXQlXZygj6WOLuWCQnSIqBZp1YcIAAAAPAAAADGd1YXJkZWRfc3dhcAAAABAAAAABAAAACQAAABIAAAAAAAAAAKIKluncSDzDUkS00lqOGCMN1xRtQsjviQdobJ9kxVDoAAAAEgAAAAAAAAAAogqW6dxIPMNSRLTSWo4YIw3XFG1CyO+JB2hsn2TFUOgAAAASAAAAAAAAAACiCpbp3Eg8w1JEtNJajhgjDdcUbULI74kHaGyfZMVQ6AAAABIAAAABU5Cv4/ljhOBJqsFF2G4z3Cl586LrgYlI395dgRFrtNkAAAASAAAAAQVW1olPunYVSSP+3NMpmNaCL7HHH1nN6Ss4C2366YqpAAAACgAAAAAAAAAAAAAAADuaygAAAAASAAAAAZNB96A3rdOBHVxq1QCdsN/bmyGg5ds2aKjp92vcpnJPAAAADwAAABxzd2FwX2V4YWN0X3Rva2Vuc19mb3JfdG9rZW5zAAAAEAAAAAEAAAAFAAAACgAAAAAAAAAAAAAAADuaygAAAAAKAAAAAAAAAAAAAAAAAAAAAAAAABAAAAABAAAAAgAAABIAAAABU5Cv4/ljhOBJqsFF2G4z3Cl586LrgYlI395dgRFrtNkAAAASAAAAAQVW1olPunYVSSP+3NMpmNaCL7HHH1nN6Ss4C2366YqpAAAAEgAAAAAAAAAAogqW6dxIPMNSRLTSWo4YIw3XFG1CyO+JB2hsn2TFUOgAAAAFAAAAAGsXuCg=';

/** The Soroswap router `CCJUD55A…7BRD` raises its error 503: the deadline passed. */
export const ROUTER_ERROR_503_EVENT =
  'AAAAAAAAAAAAAAABk0H3oDet04EdXGrVAJ2w39ubIaDl2zZoqOn3a9ymck8AAAACAAAAAAAAAAIAAAAPAAAABWVycm9yAAAAAAAAAgAAAAAAAAH3AAAADgAAADZlc2NhbGF0aW5nIE9rKFNjRXJyb3JUeXBlOjpDb250cmFjdCkgZnJhbWUtZXhpdCB0byBFcnIAAA==';

/** `fx_guard` `CB77FT5Z…FH2K` passes on the router's error 503. */
export const GUARD_PASSES_ON_503_EVENT =
  'AAAAAAAAAAAAAAABf/LPuUQYSuPuOH7qXQlXZygj6WOLuWCQnSIqBZp1YcIAAAACAAAAAAAAAAIAAAAPAAAABWVycm9yAAAAAAAAAgAAAAAAAAH3AAAAEAAAAAEAAAADAAAADgAAABRjb250cmFjdCBjYWxsIGZhaWxlZAAAAA8AAAAcc3dhcF9leGFjdF90b2tlbnNfZm9yX3Rva2VucwAAABAAAAABAAAABQAAAAoAAAAAAAAAAAAAAAA7msoAAAAACgAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAQAAAAIAAAASAAAAAVOQr+P5Y4TgSarBRdhuM9wpefOi64GJSN/eXYERa7TZAAAAEgAAAAEFVtaJT7p2FUkj/tzTKZjWgi+xxx9ZzekrOAtt+umKqQAAABIAAAAAAAAAAKIKluncSDzDUkS00lqOGCMN1xRtQsjviQdobJ9kxVDoAAAABQAAAABrF7go';

/** `fx_guard` `CB77FT5Z…FH2K` raises its own error 8, `BelowFloor`. */
export const GUARD_ERROR_8_EVENT =
  'AAAAAAAAAAAAAAABf/LPuUQYSuPuOH7qXQlXZygj6WOLuWCQnSIqBZp1YcIAAAACAAAAAAAAAAIAAAAPAAAABWVycm9yAAAAAAAAAgAAAAAAAAAIAAAADgAAADZlc2NhbGF0aW5nIE9rKFNjRXJyb3JUeXBlOjpDb250cmFjdCkgZnJhbWUtZXhpdCB0byBFcnIAAA==';

/** The diagnostic events of `encoded`, in order. */
export function diagnosticEvents(...encoded: readonly string[]): xdr.DiagnosticEvent[] {
  return encoded.map((event) => xdr.DiagnosticEvent.fromXDR(event, 'base64'));
}

/** A failed simulation that carries `events`, with the node's own error text. */
export function buildSimulationFailure(
  events: xdr.DiagnosticEvent[],
  error = 'HostError: Error(Contract, #13)',
): rpc.Api.SimulateTransactionErrorResponse {
  return { id: '1', latestLedger: 6_138_900, events, error, _parsed: true };
}
