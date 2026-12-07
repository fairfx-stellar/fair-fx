import { errorMessageWithCause } from '@fair-fx/core';
import type { FailureEvent, FailureLogLine } from './log.types.ts';

/** The line logged for `error`, with its message and the messages of its causes. */
export function failureLogLine(event: FailureEvent, error: unknown): FailureLogLine {
  return { event, reason: errorMessageWithCause(error) };
}
