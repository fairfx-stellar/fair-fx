import { ApiErrorCode, ApiPath, ERROR_STATUS, SECONDS_PER_MINUTE, STALE_AFTER_SECONDS } from '@fair-fx/api-schema';
import type { ApiLimits } from '../limit/index.ts';
import type { ApiPlan } from '../plan/index.ts';
import { ERROR_MEANING } from './reference.constants.ts';

/** What the reference says before its endpoints: what the API serves and how much of it one address gets. */
export function apiDescription(plan: ApiPlan, limits: ApiLimits): string {
  const pairs = plan.pairs.map(({ pair }) => `\`${pair.id}\``).join(', ');

  return [
    'Read-only: every endpoint answers a GET and changes nothing. No account and no key.',
    `\`${ApiPath.Rates}\`, \`${ApiPath.SafeSize}\` and \`${ApiPath.Health}\` answer from one collector run, the ` +
      'latest one stored, and carry its time as `run_time`. Such an answer is `stale` when its run started more ' +
      `than ${STALE_AFTER_SECONDS / SECONDS_PER_MINUTE} minutes ago. The amounts are quotes, not executed trades. ` +
      'Amounts and rates are decimal numbers in strings.',
    `This API serves ${plan.network}: ${pairs}, at ${plan.ladder.join(', ')} whole units of the input token.`,
    `One address gets ${limits.requestsPerMinute} requests a minute over every path, and ` +
      `${limits.exportsPerHour} an hour to \`${ApiPath.Export}\`, counted apart. A request answered with an error ` +
      `counts too. Past a limit the answer is ${ERROR_STATUS[ApiErrorCode.RateLimited]} ` +
      `\`${ApiErrorCode.RateLimited}\`, and its \`retry-after\` header says how many seconds to wait.`,
    `At most ${limits.exportsAtOnce} exports are under way at once, whoever asked for them. One more answers ` +
      `${ERROR_STATUS[ApiErrorCode.Busy]} \`${ApiErrorCode.Busy}\`.`,
    'An answer that is not a 200 is JSON with an `error` that has a `code` and a `message`. A path with no ' +
      `endpoint answers ${ERROR_STATUS[ApiErrorCode.NotFound]} \`${ApiErrorCode.NotFound}\`: ` +
      `${ERROR_MEANING[ApiErrorCode.NotFound]}`,
  ].join('\n\n');
}
