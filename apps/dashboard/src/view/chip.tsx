import { Icon, type IconName } from './icon.tsx';

const TONES = { good: 'bg-accent-low [&_svg]:text-accent', bad: 'bg-danger-low [&_svg]:text-danger', quiet: 'bg-surface-3' } as const;

/** The state a thing is in, in one or two words, with an icon so that it does not rest on colour. */
export function Chip({ tone, icon, children }: { tone: keyof typeof TONES; icon: IconName; children: string }) {
  return (
    <span className={`inline-flex h-[28px] items-center gap-1.5 rounded-chip px-2.5 font-medium whitespace-nowrap ${TONES[tone]}`}>
      <Icon name={icon} size={18} />
      {children}
    </span>
  );
}
