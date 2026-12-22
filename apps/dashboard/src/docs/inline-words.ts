/** A stretch of a sentence: words, a name in code, or a link. */
export interface InlineWord {
  readonly text: string;
  readonly code?: boolean;
  readonly href?: string;
}

const MARKS = /`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)/g;

/** `text` cut at its marks: `code` between backticks and [links](/docs). */
export function inlineWords(text: string): InlineWord[] {
  const words: InlineWord[] = [];
  let from = 0;
  for (const mark of text.matchAll(MARKS)) {
    const [whole, code, label, href] = mark;
    if (mark.index > from) {
      words.push({ text: text.slice(from, mark.index) });
    }

    words.push(code === undefined ? { text: label, href } : { text: code, code: true });
    from = mark.index + whole.length;
  }

  return from < text.length ? [...words, { text: text.slice(from) }] : words;
}
