'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Segmented } from '../anthing/components/segmented/segmented';
import { Select } from '../anthing/components/select/select';
import type { ChoiceOption } from './view.types.ts';

interface ChoiceProps {
  readonly label: string;
  /** The query parameter the choice is kept in, so a link or a reload shows the same. */
  readonly param: string;
  readonly options: readonly ChoiceOption[];
  readonly value: string;
  /** A menu in place of choices side by side: for five or more. */
  readonly menu?: boolean;
}

/** A choice kept in the page's address. Choosing one replaces the address and the page reads again. */
export function Choice({ label, param, options, value, menu = false }: ChoiceProps) {
  const router = useRouter();
  const path = usePathname();
  const query = useSearchParams();
  const choose = (chosen: string) => {
    const next = new URLSearchParams(query);
    next.set(param, chosen);
    router.replace(`${path}?${next}`, { scroll: false });
  };

  // The menu is a row of the catalog, its name beside its value: it gets the room of one among the choices.
  return menu ? (
    <div className="w-56">
      <Select label={label} options={[...options]} value={value} onChange={choose} />
    </div>
  ) : (
    <Segmented label={label} options={[...options]} value={value} onChange={choose} />
  );
}
