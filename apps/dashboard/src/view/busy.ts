import { createContext } from 'react';

/** Puts a choice in the address, as `param`, and tells the page to wait for its numbers. `show` marks it at once. */
export type ChangeChoice = (param: string, chosen: string, show: () => void) => void;

/** How the page that is open takes a new choice. Without a page there is nothing to change. */
export const ChoiceContext = createContext<ChangeChoice>(() => undefined);
