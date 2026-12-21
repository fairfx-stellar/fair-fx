import type { FastifyReply, FastifyRequest } from 'fastify';
import { EXPOSED_HEADERS, PREFLIGHT_MAX_AGE_SECONDS, READ_METHODS } from './server.constants.ts';

/**
 * Lets a page on any site read the answer, its error and its limit headers included. The API takes no
 * cookie and no key, so a page reads nothing it could not fetch itself.
 */
export function allowAnySite(reply: FastifyReply): void {
  reply.header('access-control-allow-origin', '*').header('access-control-expose-headers', EXPOSED_HEADERS);
}

/** The answer to a browser that asks first whether a page may read: any site, a GET or a HEAD, any header. */
export function answerPreflight(request: FastifyRequest, reply: FastifyReply): FastifyReply {
  const askedHeaders = request.headers['access-control-request-headers'];
  if (askedHeaders !== undefined) {
    reply.header('access-control-allow-headers', askedHeaders);
  }

  return reply
    .code(204)
    .header('access-control-allow-methods', READ_METHODS)
    .header('access-control-max-age', PREFLIGHT_MAX_AGE_SECONDS)
    .send();
}
