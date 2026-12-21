/** The API answered something other than a 200, or could not be reached. */
export class ApiReadError extends Error {
  override readonly name = 'ApiReadError';
}
