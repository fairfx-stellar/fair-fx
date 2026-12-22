import Link from 'next/link';
import { DOCS_PATH } from './docs.constants.ts';
import type { DocEntry } from './docs.types.ts';
import { findDocs } from './search.ts';

interface ContentsListProps {
  readonly entries: readonly DocEntry[];
  readonly query: string;
  /** The page that is open. */
  readonly slug: string | undefined;
  readonly onChoose?: () => void;
}

const ENTRY = 'flex h-[36px] items-center rounded-full px-3 no-underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink max-md:h-[44px] max-md:px-4';

/** Every page of the documentation under the name of its part, or those that have the words that are searched. */
export function ContentsList({ entries, query, slug, onChoose }: ContentsListProps) {
  const found = findDocs(entries, query);
  const groups = [...new Set(entries.map(({ group }) => group))].filter((group) => found.some((entry) => entry.group === group));

  return (
    <>
      <p role="status" className={found.length === 0 ? 'm-0 px-3 pt-3 pb-1 text-ink-2 max-md:px-4' : 'sr-only'}>
        {found.length === 0 ? `Nothing about “${query.trim()}”` : query.trim() === '' ? '' : `${found.length} found`}
      </p>
      {groups.map((group) => (
        <section key={group} aria-label={group}>
          <p className="m-0 flex h-[36px] items-center px-3 pt-1 font-medium text-ink max-md:h-[40px] max-md:px-4 max-md:pt-2" aria-hidden="true">{group}</p>
          <ul className="m-0 list-none p-0">
            {entries.filter((entry) => entry.group === group && found.includes(entry)).map((entry) => (
              <li key={entry.slug}>
                <Link
                  href={`${DOCS_PATH}/${entry.slug}`}
                  aria-current={entry.slug === slug ? 'page' : undefined}
                  onClick={onChoose}
                  className={`${ENTRY} ${entry.slug === slug ? 'bg-picked font-medium text-ink' : 'text-ink-2 hover:bg-layer-hover'}`}>
                  {entry.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
