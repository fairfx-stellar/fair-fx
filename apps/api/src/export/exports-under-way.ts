import type { ServerResponse } from 'node:http';
import { EXPORT_IDLE_MS } from './export.constants.ts';
import { ExportsBusyError } from './export.error.ts';

/**
 * The exports being sent, at most `most` at once. Each holds a page of rows in memory until its client
 * has read it, so one whose connection stops moving is cut, as `EXPORT_IDLE_MS` says.
 */
export class ExportsUnderWay {
  readonly #responses = new Set<ServerResponse>();
  readonly #most: number;
  readonly #idleMs: number;

  constructor(most: number, idleMs: number = EXPORT_IDLE_MS) {
    this.#most = most;
    this.#idleMs = idleMs;
  }

  /** Counts `response` as an export until it ends or its client leaves. Throws an ExportsBusyError when there are `most` already. */
  add(response: ServerResponse): void {
    if (this.#responses.size >= this.#most) {
      throw new ExportsBusyError();
    }

    this.#responses.add(response);
    response.once('close', () => this.#responses.delete(response));
    response.setTimeout(this.#idleMs, () => response.destroy());
  }

  /** Cuts every export short, so a server that stops does not wait for the slowest client. */
  cutAll(): void {
    this.#responses.forEach((response) => response.destroy());
  }
}
