import { contractFailureOf } from '@fair-fx/core/stellar';
import {
  diagnosticEvents,
  GUARD_ERROR_8_EVENT,
  GUARD_PASSES_ON_503_EVENT,
  GUARDED_SWAP_CALL_EVENT,
  ROUTER_ERROR_503_EVENT,
} from '@fair-fx/core/testing';

describe('contractFailureOf', () => {
  it('names the contract that raised the error, not the one that passed it on', () => {
    const events = diagnosticEvents(GUARDED_SWAP_CALL_EVENT, ROUTER_ERROR_503_EVENT, GUARD_PASSES_ON_503_EVENT);

    const failure = contractFailureOf(events);

    expect(failure).toEqual({ contract: 'CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD', code: 503 });
  });

  it('names the guard when the guard raised the error', () => {
    const events = diagnosticEvents(GUARDED_SWAP_CALL_EVENT, GUARD_ERROR_8_EVENT);

    const failure = contractFailureOf(events);

    expect(failure).toEqual({ contract: 'CB77FT5ZIQMEVY7OHB7OUXIJK5TSQI7JMOF3SYEQTURCUBM2OVQ4FH2K', code: 8 });
  });

  it('leaves out an error a caller caught before raising its own', () => {
    const events = diagnosticEvents(ROUTER_ERROR_503_EVENT, GUARD_ERROR_8_EVENT);

    const failure = contractFailureOf(events);

    expect(failure).toEqual({ contract: 'CB77FT5ZIQMEVY7OHB7OUXIJK5TSQI7JMOF3SYEQTURCUBM2OVQ4FH2K', code: 8 });
  });

  it('returns null when no event carries a contract error', () => {
    const events = diagnosticEvents(GUARDED_SWAP_CALL_EVENT);

    const failure = contractFailureOf(events);

    expect(failure).toBeNull();
  });
});
