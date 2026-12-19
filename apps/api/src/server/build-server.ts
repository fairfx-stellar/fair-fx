import { ApiErrorCode, ApiPath } from '@fair-fx/api-schema';
import rateLimit from '@fastify/rate-limit';
import fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify';
import { answerExport, CSV_CONTENT_TYPE } from '../export/index.ts';
import { answerHealth } from '../health/index.ts';
import { answerHistory } from '../history/index.ts';
import { exportLimit, requestLimit, type ApiLimits } from '../limit/index.ts';
import { pairsResponse, type ApiPlan } from '../plan/index.ts';
import type { ApiPorts } from '../ports/index.ts';
import { answerRates } from '../rates/index.ts';
import { answerSafeSize } from '../safe-size/index.ts';
import { errorReply } from './error-reply.ts';
import { HttpStatus, NOT_FOUND_MESSAGE } from './server.constants.ts';

/**
 * The API over `ports`, serving `plan`: every endpoint answers a GET and changes nothing, and one
 * address is answered `limits` times before it gets a 429. The server is not listening yet. A failure
 * that is not the request's fault is logged with its cause and answered without it.
 */
export async function buildServer(
  ports: ApiPorts,
  plan: ApiPlan,
  limits: ApiLimits,
  options: FastifyServerOptions = {},
): Promise<FastifyInstance> {
  const server = fastify(options);

  server.setErrorHandler((error, request, reply) => {
    const { status, body } = errorReply(error);
    if (body.error.code === ApiErrorCode.Internal) {
      request.log.error(error);
    }

    return reply.code(status).send(body);
  });
  // Awaited before any route is declared: the limit is put on a route as it is declared, not after.
  await server.register(rateLimit, requestLimit(limits));
  server.setNotFoundHandler({ preHandler: server.rateLimit() }, (_request, reply) =>
    reply.code(HttpStatus.NotFound).send({ error: { code: ApiErrorCode.NotFound, message: NOT_FOUND_MESSAGE } }),
  );

  server.get(ApiPath.Pairs, () => Promise.resolve(pairsResponse(plan)));
  server.get(ApiPath.Health, () => answerHealth(ports));
  server.get(ApiPath.Rates, (request) => answerRates(ports, plan, request.query));
  server.get(ApiPath.SafeSize, (request) => answerSafeSize(ports, plan, request.query));
  server.get(ApiPath.History, (request) => answerHistory(ports, plan, request.query));
  // No HEAD: the framework would answer one by reading the whole export and sending none of it.
  server.get(
    ApiPath.Export,
    { config: { rateLimit: exportLimit(limits) }, exposeHeadRoute: false },
    async (request, reply) => reply.type(CSV_CONTENT_TYPE).send(await answerExport(ports, plan, request.query)),
  );

  return server;
}
