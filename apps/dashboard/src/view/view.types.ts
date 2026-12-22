import type { IconName } from './icon.tsx';

/** One page in the rail. */
export interface NavPage {
  readonly title: string;
  readonly href: string;
  readonly icon: IconName;
}

/** One row of the menu of a phone. */
export interface MenuLink {
  readonly title: string;
  /** What is there, in a few words. */
  readonly text: string;
  readonly href: string;
  readonly icon: IconName;
  /** Whether it is a page of the dashboard. */
  readonly page?: boolean;
}

/** One answer of a choice kept in the address: its value in the query string and its words. */
export interface ChoiceOption {
  readonly id: string;
  readonly label: string;
}

/** What a page gets from Next for its query string. */
export type PageQuery = Promise<Record<string, string | string[] | undefined>>;
