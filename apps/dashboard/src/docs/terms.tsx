import type { TermList } from './docs.types.ts';
import { InlineText } from './inline-text.tsx';
import { SectionTitle } from './section-title.tsx';

const ROW = 'border-0 border-solid border-outline-low py-3 md:col-span-2 md:grid md:grid-cols-subgrid md:items-baseline';

/** Names and what each means, a line under each other: flags, fields, parameters, errors. A phone has them on a card, the words under the name. */
export function Terms({ list, names }: { list: TermList; names: string }) {
  const { title, tone, terms } = list;

  return (
    <section className="max-md:rounded-card max-md:bg-surface-1 max-md:px-4 max-md:py-1">
      {title === undefined ? null : <div className="border-0 border-b border-solid border-outline-low pb-3 max-md:pt-3"><SectionTitle title={title} /></div>}
      <dl className={`m-0 gap-x-3 md:grid ${names}`}>
        {terms.map(({ name, text }, at) => (
          <div key={name} className={`${ROW} ${at === 0 ? '' : 'border-t'}`}>
            <dt className={`font-mono text-code break-words ${tone === 'danger' ? 'text-danger' : 'text-code-name'}`}>{name}</dt>
            <dd className="m-0 min-w-0 text-pretty text-ink"><InlineText text={text} /></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
