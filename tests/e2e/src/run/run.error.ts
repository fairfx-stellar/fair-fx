/** The run could not set itself up or carry out a case. Nothing about the guard was judged. */
export class RunError extends Error {
  override readonly name = 'RunError';
}
