import { ApiErrorCode } from '@fair-fx/api-schema';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { errorReply } from './error-reply.ts';

/** Answers a request that threw `error`, and logs the cause when it is the API's fault. */
export function sendError(error: unknown, request: FastifyRequest, reply: FastifyReply): FastifyReply {
  const { status, body } = errorReply(error);
  if (body.error.code === ApiErrorCode.Internal) {
    request.log.error(error);
  }

  return reply.code(status).send(body);
}
