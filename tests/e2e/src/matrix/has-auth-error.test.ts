import { diagnosticEvents, GUARD_ERROR_8_EVENT } from '@fair-fx/core/testing';
import { hasAuthError } from '@fair-fx/e2e';

// `fx_guard` fails `set_policy` with Error(Auth, InvalidAction): another account sent it for the owner,
// testnet transaction 81068325c7dde3be703f78ecdccac3b2e048d754b255c7241f23fc388c0d078a, 2026-12-09.
const AUTH_ERROR_EVENT =
  'AAAAAAAAAAAAAAABf/LPuUQYSuPuOH7qXQlXZygj6WOLuWCQnSIqBZp1YcIAAAACAAAAAAAAAAIAAAAPAAAABWVycm9yAAAAAAAAAgAAAAkAAAAGAAAAEAAAAAEAAAADAAAADgAAAChmYWlsZWQgYWNjb3VudCBhdXRoZW50aWNhdGlvbiB3aXRoIGVycm9yAAAAEgAAAAAAAAAAogqW6dxIPMNSRLTSWo4YIw3XFG1CyO+JB2hsn2TFUOgAAAACAAAACAAAAAg=';

describe('hasAuthError', () => {
  it.each([
    ['finds the authorization error the host raised', [AUTH_ERROR_EVENT], true],
    ['finds none among contract errors', [GUARD_ERROR_8_EVENT], false],
  ])('%s', (_, encoded, expected) => {
    const events = diagnosticEvents(...encoded);

    const found = hasAuthError(events);

    expect(found).toBe(expected);
  });
});
