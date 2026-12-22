import { Icon, type IconName } from './icon.tsx';

/** One thing to know: its icon, its name and a sentence. */
export interface SignItem {
  readonly icon: IconName;
  readonly tone?: 'danger' | 'warning';
  readonly name: string;
  readonly text: string;
}

const TONES = { danger: 'text-danger', warning: 'text-warning' } as const;

/** Things to know, each with the icon the pages show it with. */
export function SignList({ items }: { items: readonly SignItem[] }) {
  return (
    <ul className="grid list-none gap-[14px] p-0 text-body">
      {items.map((item) => (
        <li key={item.name} className="flex gap-4">
          <span className="flex size-[24px] shrink-0 items-center justify-center">
            <Icon name={item.icon} className={item.tone === undefined ? '' : TONES[item.tone]} />
          </span>
          <div>
            <p className="m-0 font-medium text-ink">{item.name}</p>
            <p className="m-0">{item.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
