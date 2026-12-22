import { useSyncExternalStore } from 'react';
import { type Attempt, AttemptPhase, EndKind, type SwapTools } from './attempt.types.ts';
import { askAgain, runSwap } from './run-swap.ts';
import type { SwapPlan } from './swap.types.ts';

/** The one try of this page. It lives outside React, so a swap goes on while the person looks at another page. */
const held: { attempt: Attempt | null; leaving: AbortController | null } = { attempt: null, leaving: null };
const listeners = new Set<() => void>();
const UNSIGNED: readonly AttemptPhase[] = [AttemptPhase.Checking, AttemptPhase.Signing];

export function setAttempt(attempt: Attempt | null): void {
  held.attempt = attempt;
  listeners.forEach((listener) => listener());
}

/** Takes in news of the try `id`, unless another one took its place. */
export function changeAttempt(id: string, change: Partial<Attempt>): void {
  if (held.attempt?.id === id) {
    setAttempt({ ...held.attempt, ...change });
  }
}

/** Starts the swap of `plan`. Does nothing while another one is under way, so a second click cannot send twice. */
export function startAttempt(plan: SwapPlan, tools: SwapTools): void {
  if (held.attempt !== null && held.attempt.phase !== AttemptPhase.Done) {
    return;
  }

  const attempt: Attempt = { id: crypto.randomUUID(), at: tools.now().toISOString(), plan, phase: AttemptPhase.Checking, asked: null, signedAt: null, end: null };
  const leaving = new AbortController();
  held.leaving = leaving;
  setAttempt(attempt);
  void runSwap(attempt, tools, leaving.signal, (change) => changeAttempt(attempt.id, change));
}

/** Looks up a swap again that nobody could tell about. It only reads. */
export function lookAgain(tools: SwapTools): void {
  const { attempt } = held;
  if (attempt?.end?.kind === EndKind.Unknown) {
    void askAgain(attempt, tools, (change) => changeAttempt(attempt.id, change));
  }
}

/** Calls the try back while it is not signed. Once it is, it can only be waited for. */
export function cancelAttempt(): void {
  if (held.attempt !== null && UNSIGNED.includes(held.attempt.phase)) {
    held.leaving?.abort();
  }
}

/** Forgets a try that ended. */
export function clearAttempt(): void {
  if (held.attempt?.phase === AttemptPhase.Done) {
    setAttempt(null);
  }
}

export function onAttempt(listener: () => void): () => void {
  listeners.add(listener);

  return () => listeners.delete(listener);
}

export function useAttempt(): Attempt | null {
  return useSyncExternalStore(onAttempt, () => held.attempt, () => null);
}
