import { toast } from '../anthing/components/toast/toast';
import { shortId } from '../chain/index.ts';
import { Icon } from '../view/icon.tsx';

/** The transaction, short, with a button that copies all of it. */
export function HashCopy({ hash }: { hash: string }) {
  const copy = async () => {
    await navigator.clipboard.writeText(hash);
    toast('Transaction copied');
  };

  return (
    <button
      type="button"
      aria-label={`Copy the transaction ${shortId(hash)}`}
      onClick={() => void copy()}
      className="relative inline-flex cursor-pointer items-center gap-2 rounded-chip border-0 bg-transparent p-0 font-[inherit] text-body text-ink before:absolute before:-inset-x-3 before:-inset-y-[14px] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
      {shortId(hash)}
      <Icon name="content_copy" size={18} className="text-ink-2" />
    </button>
  );
}
