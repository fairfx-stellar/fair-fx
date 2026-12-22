import { money } from './figures.ts';
import type { SwapPlan } from './swap.types.ts';
import { TwoSums } from './two-sums.tsx';

/** The two amounts of a swap that is reviewed, or on its way. */
export function PlanSums({ plan, from }: { plan: SwapPlan; from: string }) {
  return (
    <TwoSums
      pay={{ token: plan.input, amount: plan.amount, help: from }}
      get={{ token: plan.output, amount: plan.pays, help: `At least ${money(plan.floor)}` }}
    />
  );
}
