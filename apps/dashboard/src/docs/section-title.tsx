import { headingId } from './heading-id.ts';

/** The heading of a part of a page. It is a link to itself, to be sent to somebody. */
export function SectionTitle({ title }: { title: string }) {
  const id = headingId(title);

  return (
    <h3 id={id} className="m-0 scroll-mt-[72px] text-lead font-medium">
      <a href={`#${id}`} className="rounded-[2px] text-ink no-underline hover:underline hover:underline-offset-3 focus-visible:outline-2 focus-visible:outline-ink">{title}</a>
    </h3>
  );
}
