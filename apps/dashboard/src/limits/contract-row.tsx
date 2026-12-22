import { contractHref } from '../chain/index.ts';
import { Icon } from '../view/icon.tsx';
import { GUARD } from './guard.ts';

/** Who can change a limit, and where to see the contract that keeps it. The row is one link on a phone. */
export function ContractRow() {
  return (
    <a
      href={contractHref(GUARD)}
      target="_blank"
      rel="noreferrer"
      className="group/row flex min-h-[88px] items-center gap-4 box-border rounded-card bg-surface-1 px-6 max-md:px-[24px] py-4 text-ink no-underline focus-visible:outline-2 focus-visible:outline-ink max-md:min-h-[80px]">
      <Icon name="lock" size={24} className="text-accent" />
      <span className="grid flex-1">
        <span className="font-medium">Only your signature changes a limit</span>
        <span className="text-pretty text-ink-2 max-md:hidden">FairFX cannot change it, and the contract has no admin who could. It never holds a token.</span>
        <span className="text-ink-2 md:hidden">The contract has no admin</span>
      </span>
      <span className="font-medium whitespace-nowrap text-accent group-hover/row:underline max-md:sr-only">See the contract</span>
      <Icon name="chevron_right" size={24} className="md:hidden" />
    </a>
  );
}
