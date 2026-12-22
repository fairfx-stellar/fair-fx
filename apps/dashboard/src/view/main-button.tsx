import type { ComponentProps } from 'react';
import { Button, type ButtonProps } from '../anthing/components/button/button';
import { Icon, type IconName } from './icon.tsx';

interface MainButtonProps extends Omit<ButtonProps, 'icon' | 'kind' | 'className'> {
  readonly icon?: IconName;
  /** `large` for the one main action of a page, `normal` for a dialog or an empty card. */
  readonly size?: 'large' | 'normal';
  readonly kind?: 'main' | 'tonal' | 'danger';
}

/** The catalog's button draws its icon as an outline. Ours are filled shapes. */
export const FILLED_ICON = '[&_path]:fill-current! [&_path]:stroke-none!';
const SIZES = { large: 'min-h-[56px]! px-5! rounded-full!', normal: 'min-h-[40px]! px-[20px]!' } as const;

/**
 * The button that does what the page or the dialog is for. One `main` on a screen: it is lit. When it cannot
 * be used its label says why.
 */
export function MainButton({ icon, size = 'normal', kind = 'main', disabled, ...rest }: MainButtonProps) {
  const look: { kind: ComponentProps<typeof Button>['kind']; className: string } =
    disabled === true || kind === 'tonal' ? { kind: 'quiet', className: 'bg-surface-3!' } : { kind, className: kind === 'main' ? 'shadow-main' : 'text-on-danger!' };

  return (
    <Button
      {...rest}
      kind={look.kind}
      disabled={disabled}
      className={`font-medium! ${FILLED_ICON} ${SIZES[size]} ${look.className}`}
      icon={icon === undefined ? undefined : <Icon name={icon} />}
    />
  );
}
