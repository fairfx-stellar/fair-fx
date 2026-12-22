import Link from 'next/link';
import { Icon } from '../view/icon.tsx';
import { Line } from './line.tsx';

/** What looks like a text button and leads to another page. */
export const TEXT_LINK = 'relative rounded-chip font-medium whitespace-nowrap text-accent no-underline before:absolute before:-inset-x-3 before:-inset-y-[14px] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink';

/** The limit of the person, or the one the page is shown with, and the way to change it. */
export function LimitLine({ title, text, href }: { title: string; text: string; href: string | null }) {
  return (
    <Line mark={<Icon name="verified_user" size={24} className={href === null ? 'text-ink-2' : 'text-accent'} />} title={title} text={text}>
      {href === null ? null : <Link href={href} className={TEXT_LINK} aria-label="Change your limit">Change</Link>}
    </Line>
  );
}
