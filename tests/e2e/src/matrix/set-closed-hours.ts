import { activeLimitBps, ClosedHoursKind, isMarketClosed, secondOfWeek } from '@fair-fx/core';
import { RunError } from '../run/index.ts';
import type { ClosedHoursPolicy, ExpectedLimit } from './closed-hours.types.ts';
import { INSIDE_WINDOW } from './matrix.constants.ts';
import { PolicyWriter, type CasePorts, type MatrixSubject } from './matrix.types.ts';
import { placeWindow } from './place-window.ts';
import { requirePolicy } from './require-policy.ts';

/**
 * Has the owner set the closed hours `policy` places on the latest ledger's clock, and returns the limit
 * the guard must then price with. A window that does not hold the ledger time as placed, or a closed
 * limit equal to the normal one, would prove nothing, so either throws a RunError.
 */
export async function setClosedHours(ports: CasePorts, subject: MatrixSubject, policy: ClosedHoursPolicy): Promise<ExpectedLimit> {
  const current = await requirePolicy(ports.guard, subject.key);
  const ledgerTime = await ports.ledgerTime();
  const window = placeWindow(policy.placement, secondOfWeek(ledgerTime));
  const closedHours = policy.closedHours(window, current);
  const inside = isMarketClosed(window, ledgerTime);
  if (inside !== INSIDE_WINDOW[policy.placement]) {
    throw new RunError(`the window placed ${policy.placement} does not hold the ledger time as placed`);
  }

  if (closedHours.kind === ClosedHoursKind.Limit && closedHours.maxShortfallBps === current.maxShortfallBps) {
    throw new RunError('the closed limit equals the normal one, so the floor cannot show which applied');
  }

  const set = { ...current, closedHours };
  await ports.setPolicy(PolicyWriter.Owner, subject.key, set);
  const marketClosed = inside && closedHours.kind === ClosedHoursKind.Limit;

  return { marketClosed, maxShortfallBps: activeLimitBps(set, marketClosed) };
}
