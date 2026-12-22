import type { ReactNode } from 'react';

/** A dialog on the surface of the drawing, with buttons a thumb can hit on a phone. While closed it takes no room in the page. */
const LOOK = 'contents [--anth-solid:var(--color-surface-2)] max-[640px]:[&_footer_button]:min-h-[48px]! max-[640px]:[&_footer>.anth-button]:min-h-[56px]!';

/** What a dialog of the catalog stands in, to look like the drawing: in the middle of a screen, or a sheet on a phone. */
export function Sheet({ wide = false, children }: { wide?: boolean; children: ReactNode }) {
  return <div className={`${LOOK} ${wide ? 'min-[641px]:[&_.anth-dialog]:w-[min(520px,100vw-48px)]!' : ''}`}>{children}</div>;
}
