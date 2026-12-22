/** Two columns, what is chosen and what it does. On a phone all of it is one column of the page. */
export const COLUMNS = 'grid grid-cols-[minmax(0,688fr)_minmax(0,600fr)] gap-4 max-md:contents';

export const LEFT = 'flex min-w-0 flex-col gap-4 max-md:contents';

/** The card on the right with the main button at its end. On a phone it is no card: what is in it stands in the page. */
export const PANEL = 'box-border flex min-w-0 flex-col gap-[20px] rounded-card bg-surface-1 px-6 pt-5 pb-6 max-lg:px-5 max-lg:pb-5 max-md:contents';

/** A card on the left of a step after the first. */
export const SHEET = 'box-border flex min-w-0 flex-1 flex-col gap-5 rounded-card bg-surface-1 px-6 pt-5 pb-6 max-lg:px-5 max-lg:pb-5 max-md:contents';

/** A card only a phone has, for a part of a panel. */
export const PHONE_CARD = 'max-md:rounded-card max-md:bg-surface-1 max-md:p-4';

/** Holds the main button: at the end of the card, and after all else on a phone. */
export const LAST = 'max-md:contents max-md:*:order-last md:mt-auto';

/** The heading a step starts with. It takes the focus when the step opens, and shows no ring for it. */
export const STEP_TITLE = 'm-0 text-heading font-medium outline-none max-md:sr-only';

/** The width of a figure in the font of the titles, so that a long one gets smaller instead of leaving its box. */
export const FITS = 'text-[length:min(var(--most),calc(165cqi/var(--chars)))]';
