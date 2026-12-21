import { ApiErrorCode, ApiPath, ReferencePath } from '@fair-fx/api-schema';
import rateLimit from '@fastify/rate-limit';
import fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify';
import { answerExport, CSV_CONTENT_TYPE, ExportsUnderWay } from '../export/index.ts';
import { answerHealth } from '../health/index.ts';
import { answerHistory } from '../history/index.ts';
import { exportLimit, requestLimit, type ApiLimits } from '../limit/index.ts';
import { pairsResponse, type ApiPlan } from '../plan/index.ts';
import type { ApiPorts } from '../ports/index.ts';
import { answerRates } from '../rates/index.ts';
import { HTML_CONTENT_TYPE, openApiDocument, PAGE_CONTENT_SECURITY_POLICY, referencePage } from '../reference/index.ts';
import { answerSafeSize } from '../safe-size/index.ts';
import { allowAnySite, answerPreflight } from './any-site.ts';
import { errorOf } from './error-of.ts';
import { sendError } from './send-error.ts';
import { NOT_FOUND_MESSAGE } from './server.constants.ts';

/**
 * The API over `ports`, serving `plan`: every endpoint answers a GET and changes nothing, and one
 * address is answered `limits` times before it gets a 429. A page on any site may read every answer. It describes itself, as a page and as an
 * OpenAPI document, both written once here. The server is not listening yet. A failure that is not the
 * request's fault is logged with its cause and answered without it.
 */
export async function buildServer(
  ports: ApiPorts,
  plan: ApiPlan,
  limits: ApiLimits,
  options: FastifyServerOptions = {},
): Promise<FastifyInstance> {
  const notFound = errorOf(ApiErrorCode.NotFound, NOT_FOUND_MESSAGE);
  const reference = openApiDocument(plan, limits);
  const page = referencePage(reference);
  const server = fastify({
    ...options,
    // A URL the framework cannot decode reaches no route and no hook, so it is counted and answered here.
    // It is counted for the address that opened the connection: the framework reads no proxy header yet.
    frameworkErrors: async (error, request, reply) => {
      allowAnySite(reply);
      try {
        await countRequest.call(server, request, reply);
        sendError(error, request, reply);
      } catch (refusal) {
        sendError(refusal, request, reply);
      }
    },
  });

  // No endpoint reads a body. With a parser, a body it refuses would be answered before it is counted.
  server.removeAllContentTypeParsers();
  server.setErrorHandler(sendError);
  // Added before the limit, so that a 429 can be read by a page on another site too.
  server.addHook('onRequest', (_request, reply, done) => {
    allowAnySite(reply);
    done();
  });
  // Awaited before any route is declared: the limit is put on a route as it is declared, not after.
  await server.register(rateLimit, requestLimit(limits));
  const countRequest = server.rateLimit();
  server.setNotFoundHandler({ preHandler: countRequest }, (_request, reply) =>
    reply.code(notFound.status).send(notFound.body),
  );

  server.options('*', answerPreflight);
  server.get(ReferencePath.Document, () => Promise.resolve(reference));
  server.get(ReferencePath.Page, (_request, reply) =>
    reply.type(HTML_CONTENT_TYPE).header('content-security-policy', PAGE_CONTENT_SECURITY_POLICY).send(page),
  );
  server.get(ApiPath.Pairs, () => Promise.resolve(pairsResponse(plan)));
  server.get(ApiPath.Health, () => answerHealth(ports));
  server.get(ApiPath.Rates, (request) => answerRates(ports, plan, request.query));
  server.get(ApiPath.SafeSize, (request) => answerSafeSize(ports, plan, request.query));
  server.get(ApiPath.History, (request) => answerHistory(ports, plan, request.query));
  const exportsUnderWay = new ExportsUnderWay(limits.exportsAtOnce);
  server.addHook('preClose', (done) => {
    exportsUnderWay.cutAll();
    done();
  });
  // No HEAD: the framework would answer one by reading the whole export and sending none of it.
  server.get(
    ApiPath.Export,
    { config: { rateLimit: exportLimit(limits) }, exposeHeadRoute: false },
    async (request, reply) => {
      exportsUnderWay.add(reply.raw);

      return reply.type(CSV_CONTENT_TYPE).send(await answerExport(ports, plan, request.query));
    },
  );

  return server;
}
