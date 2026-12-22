import { shortId, transactionHref } from '../chain/index.ts';
import { Icon, type IconName } from '../view/icon.tsx';
import { WritePhase, type WriteState } from './limit-write.types.ts';
import { isUnderWay, writeWords } from './write-words.ts';

const ICONS: Partial<Record<WritePhase, IconName>> = { [WritePhase.Done]: 'check_circle', [WritePhase.NotSigned]: 'edit_off', [WritePhase.Refused]: 'block', [WritePhase.Unknown]: 'warning' };

/** What a change of a limit is doing now, or what became of it. It is read aloud as it changes. */
export function WriteStatus({ state, wallet }: { state: WriteState; wallet: string }) {
  const words = writeWords(state, wallet);
  const busy = isUnderWay(state);

  return (
    <div role="status">
      {words === null ? null : (
        <div key={state.phase} className="mt-4 flex gap-4 rounded-box bg-picked px-4 py-3 text-ink transition-opacity duration-(--anth-change) starting:opacity-0">
          <Icon name={busy ? 'progress_activity' : (ICONS[state.phase] ?? 'error')} size={24} className={`mt-[8px] ${busy ? 'animate-spin text-accent motion-reduce:animate-none' : ''} ${state.phase === WritePhase.Unknown ? 'text-warning' : ''}`} />
          <div className="grid min-w-0 gap-[2px]">
            <p className="m-0 font-medium">{words.title}</p>
            <p className="m-0 text-pretty text-ink-2">{words.text}</p>
            {state.hash === undefined ? null : (
              <a href={transactionHref(state.hash)} target="_blank" rel="noreferrer" className="flex w-fit items-center font-medium text-accent max-md:min-h-[48px]">Transaction {shortId(state.hash)}</a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
