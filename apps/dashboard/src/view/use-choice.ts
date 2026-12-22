import { use, useOptimistic } from 'react';
import { ChoiceContext } from './busy.ts';

/**
 * A choice kept in the page's address, as `param`: a link or a reload shows the same. Choosing shows at
 * once, while the server reads the page again. If that fails, the choice goes back to what is shown.
 */
export function useChoice(param: string, value: string): [shown: string, choose: (chosen: string) => void] {
  const change = use(ChoiceContext);
  const [shown, show] = useOptimistic(value);

  return [shown, (chosen) => change(param, chosen, () => show(chosen))];
}
