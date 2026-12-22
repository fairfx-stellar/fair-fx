import { firstChoice } from '../../../swap/first-choice.ts';
import { SwapPage } from '../../../swap/swap-page.tsx';
import type { PageQuery } from '../../../view/view.types.ts';

/** The place where a swap is made. All of it runs in the browser, with the wallet of the person. */
export default async function Swap({ searchParams }: { searchParams: PageQuery }) {
  return <SwapPage first={firstChoice(await searchParams)} />;
}
