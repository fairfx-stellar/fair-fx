import { DEFAULT_API_URL } from './api.constants.ts';
import { ApiReadError } from './api.error.ts';
import type { AnswerSchema } from './api.types.ts';

/** The address of `path` with `query` on the API: FAIRFX_API_URL, or the public one. */
export function apiUrl(path: string, query: Record<string, string>): URL {
  const url = new URL(path, process.env['FAIRFX_API_URL'] ?? DEFAULT_API_URL);
  url.search = new URLSearchParams(query).toString();

  return url;
}

/**
 * The answer of the API to a GET of `path` with `query`, checked by `schema`. Next keeps it for
 * `keepSeconds`, so many visitors make one call. Throws an ApiReadError for any answer but a 200.
 */
export async function readApi<Answer>(
  path: string,
  query: Record<string, string>,
  schema: AnswerSchema<Answer>,
  keepSeconds: number,
): Promise<Answer> {
  const url = apiUrl(path, query);
  const response = await fetch(url, { next: { revalidate: keepSeconds } }).catch((error: unknown) => {
    throw new ApiReadError(`The API could not be reached for ${path}`, { cause: error });
  });
  if (!response.ok) {
    throw new ApiReadError(`The API answered ${response.status} for ${path}`);
  }

  return schema.parse(await response.json());
}
