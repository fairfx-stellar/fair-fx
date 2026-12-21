/** One page in the sidebar. */
export interface NavPage {
  readonly title: string;
  readonly href: string;
}

/** One answer of a choice kept in the address: its value in the query string and its words. */
export interface ChoiceOption {
  readonly id: string;
  readonly label: string;
}

/** What a page gets from Next for its query string. */
export type PageQuery = Promise<Record<string, string | string[] | undefined>>;
