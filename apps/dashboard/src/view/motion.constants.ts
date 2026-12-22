/*
 * Motion says what happened and then stops: at rest nothing on a page moves. An amount or a line is never
 * shown on its way to another, since those in between were not measured: it is drawn or faded in as it is.
 */

/** Numbers that take the place of others: they fade in where the grey shapes were, and do not slide. */
export const APPEAR = 'transition-opacity duration-(--anth-change) ease-settle starting:opacity-0';

/** Numbers of the choice before, once the page waits for those of the new one: half as strong, after a moment. */
export const NUMBERS = `${APPEAR} group-data-busy/page:opacity-50 group-data-busy/page:delay-(--anth-wait)`;

/** A line, or the clip of many, drawn from its left end. */
export const DRAWN = 'origin-left transition-[scale] duration-(--fx-draw) ease-in-out starting:scale-x-0';

/** What follows a choice or a limit to its new place. A page that changes its size does not move it slowly. */
export const FOLLOWS = 'duration-(--anth-change) ease-settle in-data-sizing:transition-none';
