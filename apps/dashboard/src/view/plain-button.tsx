import type { ButtonHTMLAttributes } from 'react';
import { Icon, type IconName } from './icon.tsx';

interface PlainButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  /** `text` for what goes beside the main action, `outlined` for a way out of a page. */
  readonly kind?: 'text' | 'outlined';
  readonly size?: 'large' | 'normal';
  readonly icon?: IconName;
}

const KINDS = {
  text: 'border-transparent px-3 text-accent',
  outlined: 'border-outline px-5 text-ink',
} as const;
const SIZES = { large: 'h-[56px] w-full', normal: 'h-[40px]' } as const;

/** An action that is not the main one of the screen. */
export function PlainButton({ kind = 'text', size = 'normal', icon, type = 'button', children, ...rest }: PlainButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={`box-border inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-solid bg-transparent font-[inherit] text-body font-medium whitespace-nowrap transition-colors duration-(--anth-press) hover:bg-layer-hover focus-visible:outline-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-45 ${KINDS[kind]} ${SIZES[size]}`}>
      {icon === undefined ? null : <Icon name={icon} />}
      {children}
    </button>
  );
}
