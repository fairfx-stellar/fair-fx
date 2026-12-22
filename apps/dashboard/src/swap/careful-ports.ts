import { GuardRefusalError, readGuardFloor } from '@fair-fx/core';
import type { SwapPorts } from '@fair-fx/sdk';
import { unitsOf } from './amount.ts';
import { UnsignedCause } from './attempt.types.ts';
import type { SwapPlan } from './swap.types.ts';
import { UnsignedError } from './unsigned.error.ts';

/** Throws unless what is about to be signed is what the person reviewed, to the last digit. */
export function holdToPlan(plan: SwapPlan, signing: { readonly amountIn: bigint; readonly floor: bigint }): void {
  const reviewed = unitsOf(plan.amount, plan.input.decimals) === signing.amountIn && unitsOf(plan.floor, plan.output.decimals) === signing.floor;
  if (!reviewed) {
    throw new UnsignedError(UnsignedCause.FloorMoved);
  }
}

/**
 * `ports`, with the floor of `plan` held against the floor of this moment before the wallet is asked. On SDEX
 * that is the minimum the payment carries. The guard contract works its floor out again when the ledger
 * closes, so there it is the floor it gives now.
 */
export function carefulPorts(ports: SwapPorts, plan: SwapPlan): SwapPorts {
  return {
    ...ports,
    pathPayer: {
      pay: async (payment) => {
        holdToPlan(plan, { amountIn: payment.sendAmount, floor: payment.destMin });

        return ports.pathPayer.pay(payment);
      },
    },
    swapperFor: (venue) => {
      const swapper = ports.swapperFor(venue);

      return {
        swap: async (swap) => {
          const reading = await readGuardFloor(ports.guard, swap.key, swap.amountIn);
          if ('refusal' in reading) {
            throw new GuardRefusalError(reading.refusal);
          }

          holdToPlan(plan, { amountIn: swap.amountIn, floor: reading.value.floor });

          return swapper.swap(swap);
        },
      };
    },
  };
}
