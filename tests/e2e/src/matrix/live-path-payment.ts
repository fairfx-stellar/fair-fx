import { Direction, formatDecimalAmount, VenueId } from '@fair-fx/core';
import { floorSwap, liveSwapPorts, type SwapPorts } from '@fair-fx/sdk';
import { NEW_OFFER_ID, runPair, sendOffer, TOKEN_DECIMALS, type E2eRun } from '../run/index.ts';
import type { CasePorts } from './matrix.types.ts';
import { waitForQuote } from './wait-for-quote.ts';

/**
 * The issuer's one SDEX offer, made on the first call and moved after, and the SDK's Mode B swap by the
 * run's user against it, through the run's guard.
 */
export function livePathPayment(run: E2eRun): Pick<CasePorts, 'placeOffer' | 'floorSwap'> {
  const ports = liveSwapPorts(run.endpoints, run.user.signer);
  const pair = runPair(run);
  let offerId = NEW_OFFER_ID;

  return {
    placeOffer: async (amountIn, amountOut) => {
      const offer = await sendOffer(run, offerId, amountIn, amountOut);
      offerId = offer.offerId;
      await waitForQuote(ports.pathQuoter, pair, Direction.BaseToQuote, amountIn, amountOut, offer);
    },
    floorSwap: async (amountIn, beforePay) => {
      const request = {
        owner: run.user.account,
        pair: pair.id,
        direction: Direction.BaseToQuote,
        amount: formatDecimalAmount(amountIn, TOKEN_DECIMALS),
        user: run.user.account,
        venue: VenueId.Sdex,
      };
      const report = await floorSwap(payingAfter(ports, beforePay), [pair], request);

      return report.outcome;
    },
  };
}

/** `ports` with `beforePay` run ahead of each payment: after the guard's check, before the network sees the payment. */
export function payingAfter(ports: SwapPorts, beforePay: () => Promise<void>): SwapPorts {
  return {
    ...ports,
    pathPayer: {
      pay: async (payment) => {
        await beforePay();

        return ports.pathPayer.pay(payment);
      },
    },
  };
}
