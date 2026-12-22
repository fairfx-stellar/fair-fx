import { ICON_BOX, ICON_PATHS, ICON_PATHS_STRONG } from './icons.constants.ts';

export type IconName = keyof typeof ICON_PATHS;

interface IconProps {
  readonly name: IconName;
  /** The side of its square, in pixels: 24 in the rail, a menu and a notice, 20 in a button, 18 in a segment, 16 in a cell. */
  readonly size?: 16 | 18 | 20 | 24;
  /** Heavier, for the page that is open. */
  readonly strong?: boolean;
  readonly className?: string;
}

/** An icon in the colour of the text around it. It never speaks for itself: the words are beside it. */
export function Icon({ name, size = 20, strong = false, className = '' }: IconProps) {
  const path = strong && name in ICON_PATHS_STRONG ? ICON_PATHS_STRONG[name as keyof typeof ICON_PATHS_STRONG] : ICON_PATHS[name];

  return (
    <svg className={`shrink-0 fill-current ${className}`} width={size} height={size} viewBox={ICON_BOX} aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
