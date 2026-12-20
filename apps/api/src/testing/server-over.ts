import type { FastifyInstance, FastifyServerOptions } from 'fastify';
import { buildApiLimits } from '../limit/limit.factory.ts';
import type { ApiLimits } from '../limit/index.ts';
import { buildApiPlan } from '../plan/plan.factory.ts';
import type { ApiPorts } from '../ports/index.ts';
import { buildApiPorts } from '../ports/ports.factory.ts';
import { buildServer } from '../server/index.ts';

/** The API over the built ports, plan and limits, with `ports` and `limits` on top. It is not listening. */
export function serverOver(
  ports: Partial<ApiPorts> = {},
  limits: Partial<ApiLimits> = {},
  options: FastifyServerOptions = {},
): Promise<FastifyInstance> {
  return buildServer(buildApiPorts(ports), buildApiPlan(), buildApiLimits(limits), options);
}
