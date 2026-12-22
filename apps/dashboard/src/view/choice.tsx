'use client';

import { Menu } from './menu.tsx';
import { Segments } from './segments.tsx';
import { useChoice } from './use-choice.ts';
import type { ChoiceOption } from './view.types.ts';

interface ChoiceProps {
  readonly label: string;
  /** The query parameter the choice is kept in. */
  readonly param: string;
  readonly options: readonly ChoiceOption[];
  readonly value: string;
  /** A menu in place of choices side by side: for more than three. */
  readonly menu?: boolean;
}

/** A choice of a page or a card, kept in the address. */
export function Choice({ label, param, options, value, menu = false }: ChoiceProps) {
  const [shown, choose] = useChoice(param, value);
  const Control = menu ? Menu : Segments;

  return <Control label={label} options={options} value={shown} onChoose={choose} />;
}
