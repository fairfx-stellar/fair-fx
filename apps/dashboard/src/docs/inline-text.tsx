import Link from 'next/link';
import { CSV_PATH } from '../view/pages.constants.ts';
import { inlineWords } from './inline-words.ts';

const LINK = 'rounded-[2px] text-ink underline underline-offset-3 focus-visible:outline-2 focus-visible:outline-ink';

/** A sentence of the documentation, with its names in code and its links. */
export function InlineText({ text }: { text: string }) {
  return inlineWords(text).map(({ text: words, code = false, href }, at) => {
    if (code) {
      return <code key={at} className={`font-mono text-[0.93em] text-code-name ${words.includes(' ') ? '' : 'whitespace-nowrap'}`}>{words}</code>;
    }

    if (href === undefined) {
      return words;
    }

    // The CSV and the API are not pages of the dashboard: they are left to the browser.
    return href.startsWith('/') && href !== CSV_PATH ? <Link key={at} href={href} className={LINK}>{words}</Link> : <a key={at} href={href} className={LINK}>{words}</a>;
  });
}
