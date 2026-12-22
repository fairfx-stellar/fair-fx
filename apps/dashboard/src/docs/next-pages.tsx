import Link from 'next/link';
import { Icon } from '../view/icon.tsx';
import { DOCS_PATH } from './docs.constants.ts';
import { besidePage } from './docs-index.ts';

const LINK = 'flex min-h-[48px] items-center gap-2 rounded-full text-body font-medium no-underline focus-visible:outline-2 focus-visible:outline-ink';

/** At the end of a page on a phone, where the contents are out of sight: the page before and the one after. */
export function NextPages({ slug }: { slug: string }) {
  const { before, after } = besidePage(slug);

  return (
    <nav aria-label="Before and after" className="flex items-center justify-between gap-3 pt-1 md:hidden">
      {before === undefined ? <span /> : <Link href={`${DOCS_PATH}/${before.slug}`} className={`${LINK} px-3 text-accent hover:bg-layer-hover`}><Icon name="arrow_back" />{before.title}</Link>}
      {after === undefined ? null : <Link href={`${DOCS_PATH}/${after.slug}`} className={`${LINK} shrink-0 bg-surface-3 px-5 whitespace-nowrap text-ink hover:bg-picked`}>{after.title}</Link>}
    </nav>
  );
}
