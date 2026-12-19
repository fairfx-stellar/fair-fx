import type { HealthResponse } from '@fair-fx/api-schema';
import { NoRunError } from '../request/index.ts';
import type { ApiPorts } from '../ports/index.ts';
import { healthResponse } from './health-response.ts';

/** `GET /v1/health`. Throws a NoRunError when no run is stored. */
export async function answerHealth(ports: ApiPorts): Promise<HealthResponse> {
  const health = await ports.health();
  if (health === null) {
    throw new NoRunError();
  }

  return healthResponse(health, ports.now());
}
