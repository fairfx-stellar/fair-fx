import { simulationErrorOf } from '@fair-fx/core/stellar';
import { buildSimulationFailure, diagnosticEvents, GUARDED_SWAP_CALL_EVENT, ROUTER_ERROR_503_EVENT } from '@fair-fx/core/testing';

describe('simulationErrorOf', () => {
  it("keeps the node's text, names the contract that raised the error and keeps it as the failure", () => {
    const events = diagnosticEvents(GUARDED_SWAP_CALL_EVENT, ROUTER_ERROR_503_EVENT);
    const simulation = buildSimulationFailure(events, 'HostError: Error(Contract, #503)');

    const error = simulationErrorOf(simulation);

    expect(error).toMatchObject({
      name: 'SimulationError',
      message: 'HostError: Error(Contract, #503), raised by contract CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD',
      failure: { contract: 'CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD', code: 503 },
    });
  });

  it("keeps the node's own text when no event carries a contract error", () => {
    const simulation = buildSimulationFailure(diagnosticEvents(GUARDED_SWAP_CALL_EVENT), 'HostError: Error(Budget, ExceededLimit)');

    const error = simulationErrorOf(simulation);

    expect(error).toMatchObject({ message: 'HostError: Error(Budget, ExceededLimit)', failure: null });
  });
});
