import { Dialog } from '../anthing/components/dialog/dialog';
import { Facts } from '../view/facts.tsx';
import { PlainButton } from '../view/plain-button.tsx';
import { type Attempt, AttemptPhase } from './attempt.types.ts';
import { walletFacts } from './review-words.ts';
import { TimeRing } from './time-ring.tsx';
import { WaitMark } from './wait-mark.tsx';

const UNSIGNED: readonly AttemptPhase[] = [AttemptPhase.Checking, AttemptPhase.Signing];

/** Stands over the review until the wallet gave a signature. Until then the swap can be called back. */
export function SignDialog({ attempt, onCancel }: { attempt: Attempt | null; onCancel: () => void }) {
  const open = attempt !== null && UNSIGNED.includes(attempt.phase);
  const name = attempt?.plan.walletName ?? 'your wallet';
  const asked = attempt?.phase === AttemptPhase.Signing ? attempt.asked : null;

  return (
    <Dialog open={open} locked onClose={onCancel} title={asked === null ? 'Getting it ready' : `Confirm in ${name}`} actions={<PlainButton onClick={onCancel}>Cancel</PlainButton>}>
      <div role="status" className="sr-only">{!open ? '' : asked === null ? 'Checking the FX rate once more' : `Waiting for your signature in ${name}`}</div>
      {attempt === null || asked === null ? (
        <p className="m-0 flex min-h-[48px] items-center gap-3"><WaitMark />Your floor and the price are checked once more. Then {name} asks you to sign.</p>
      ) : (
        <div className="grid gap-4">
          <TimeRing until={asked.until} />
          <p className="m-0 text-ink">{name} should show the same:</p>
          <div className="rounded-box bg-surface-3 px-4 py-[14px] text-ink"><Facts facts={walletFacts(attempt.plan, asked.fee)} /></div>
          <p className="m-0 text-pretty">No window? Open {name} yourself, then come back to this tab. Nothing is sent before you sign.</p>
        </div>
      )}
    </Dialog>
  );
}
