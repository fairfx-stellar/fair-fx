import type { ApiPorts } from '../ports/index.ts';
import { serverOver } from './server-over.ts';

/** An answer of the API, with its body read as JSON. */
export interface Answer {
  readonly status: number;
  readonly body: unknown;
}

/**
 * What the API answers a GET of `url` with `query`, over the built ports with `ports` on top and the
 * built plan. Nothing listens: the request is handed to the server in memory.
 */
export async function getFrom(ports: Partial<ApiPorts>, url: string, query: Record<string, string> = {}): Promise<Answer> {
  const server = await serverOver(ports);
  const response = await server.inject({ method: 'GET', url, query });

  return { status: response.statusCode, body: response.json() };
}
