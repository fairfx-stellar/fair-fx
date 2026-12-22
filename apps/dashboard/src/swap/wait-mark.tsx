import { Icon } from '../view/icon.tsx';

/** A wait that is real: the network or the wallet has it. With less motion asked for it stands still, and the words say it. */
export function WaitMark() {
  return <Icon name="progress_activity" size={24} className="animate-spin text-accent motion-reduce:animate-none" />;
}
