/** What a sample is written in: its colours follow from it. An `exchange` is a request and its answer under each other. */
export type CodeLanguage = 'shell' | 'typescript' | 'json' | 'output' | 'csv' | 'exchange';

/** How one part of a sample is coloured. */
export type CodeTone = 'plain' | 'quiet' | 'accent' | 'name' | 'value';

export interface CodePart {
  readonly text: string;
  readonly tone: CodeTone;
}

/** A sample of code, or what a command or the API answered. */
export interface CodeSample {
  readonly kind: 'code';
  readonly title: string;
  readonly language: CodeLanguage;
  readonly code: string;
  /** What the copy button takes, where the sample is shown broken or shortened. */
  readonly copy?: string;
  /** The day its numbers are from, for an answer that was really given. */
  readonly measured?: string;
  /** A phone's own version of a wide sample. */
  readonly phone?: { readonly title: string; readonly code: string };
}

/** One flag, field, parameter or error, and what it means. */
export interface Term {
  readonly name: string;
  readonly text: string;
}

export interface TermList {
  readonly kind: 'terms';
  readonly title?: string;
  /** `danger` for what goes wrong. */
  readonly tone?: 'danger';
  readonly terms: readonly Term[];
}

export interface TextBlock {
  readonly kind: 'text';
  readonly title?: string;
  /** Each may hold `code` between backticks and [links](/docs). */
  readonly paragraphs: readonly string[];
}

export type PlainBlock = CodeSample | TermList | TextBlock;

/** The same thing done in another way: one is shown at a time. */
export interface SampleTab {
  readonly label: 'CLI' | 'TypeScript' | 'HTTP';
  readonly blocks: readonly PlainBlock[];
}

export interface SampleTabs {
  readonly kind: 'tabs';
  readonly tabs: readonly SampleTab[];
}

export type DocBlock = PlainBlock | SampleTabs;

/** One page of the documentation, as data: every page is drawn by the same few parts. */
export interface DocPage {
  /** Its address under `/docs`. */
  readonly slug: string;
  readonly title: string;
  readonly lead: string;
  /** The path a page about the API is about. */
  readonly endpoint?: string;
  readonly blocks: readonly DocBlock[];
  /** Beside the page on a wide screen, and between its blocks on a phone: the request and its answer. */
  readonly aside?: readonly CodeSample[];
}

export interface DocGroup {
  readonly title: string;
  readonly pages: readonly DocPage[];
}

/** One page as the contents and the search know it. */
export interface DocEntry {
  readonly slug: string;
  readonly title: string;
  readonly group: string;
  /** Every word of the page once, in lower case. */
  readonly words: string;
}
