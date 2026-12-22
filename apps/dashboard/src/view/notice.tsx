import { Icon } from './icon.tsx';

/** What a reader must know before the numbers, over the cards. */
export function Notice({ kind, title, text }: { kind: 'info' | 'warning'; title: string; text: string }) {
  const warning = kind === 'warning';

  return (
    <div role="status" className={`flex items-center gap-4 rounded-card px-[20px] py-3 max-md:-order-1 max-md:px-4 ${warning ? 'bg-warning-low' : 'bg-surface-2'}`}>
      <Icon name={kind} size={24} className={warning ? 'text-warning' : ''} />
      <div className="grid gap-[2px]">
        <p className="m-0 font-medium">{title}</p>
        <p className="m-0 text-pretty text-ink-2">{text}</p>
      </div>
    </div>
  );
}
