import { useCallback, useMemo, useRef, useState } from 'react';
import { readTransaction, recordActivity } from '../activity/index.ts';
import { readHoldings } from '../chain/index.ts';
import { NotSignedError, useWallet } from '../wallet/index.ts';
import { type LimitWrite, WritePhase, type WritePorts, type WriteState } from './limit-write.types.ts';
import { lookAgain, writeLimit } from './write-limit.ts';
import { isUnderWay } from './write-words.ts';

const IDLE: WriteState = { phase: WritePhase.Idle };

export interface LimitWriter {
  readonly state: WriteState;
  /** Starts a change. While one is under way nothing starts. Resolves to where it ended. */
  readonly start: (write: LimitWrite) => Promise<WriteState>;
  /** Asks again about the change nobody could say anything about. It sends nothing. */
  readonly checkAgain: () => Promise<WriteState>;
  /** Stops waiting for the wallet. A signature that still comes is not sent. */
  readonly giveUp: () => void;
  readonly reset: () => void;
}

/** One change of a limit at a time, signed by the wallet that is connected. */
export function useLimitWrite(): LimitWriter {
  const { account, signer } = useWallet();
  const [state, setState] = useState(IDLE);
  const running = useRef(false);
  const giveUp = useRef<() => void>(() => undefined);

  const last = useRef<LimitWrite>(undefined);

  const run = useCallback(async (work: (ports: WritePorts) => Promise<WriteState>) => {
    if (running.current || account === null || signer === null) {
      return IDLE;
    }

    running.current = true;
    const givenUp = new Promise<never>((_, reject) => {
      giveUp.current = () => reject(new NotSignedError('the person stopped waiting for the wallet'));
    });
    // Given up before the wallet is asked, nobody listens yet.
    givenUp.catch(() => undefined);
    try {
      return await work({
        signer,
        givenUp,
        tell: setState,
        keep: (entry) => recordActivity(account, entry),
        look: readTransaction,
        funded: async () => (await readHoldings(account)).funded,
        now: () => Date.now(),
        wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
      });
    } finally {
      running.current = false;
    }
  }, [account, signer]);
  const start = useCallback((write: LimitWrite) => {
    last.current = write;

    return run((ports) => writeLimit(write, ports));
  }, [run]);
  const checkAgain = useCallback(async () => {
    const [write, { hash }] = [last.current, state];

    return write === undefined || hash === undefined ? state : run((ports) => lookAgain(write, hash, ports));
  }, [run, state]);
  const reset = useCallback(() => setState((now) => (isUnderWay(now) ? now : IDLE)), []);

  return useMemo(() => ({ state, start, checkAgain, giveUp: () => giveUp.current(), reset }), [state, start, checkAgain, reset]);
}
