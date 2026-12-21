/** A login meant to only read can do more: it may create, change or drop something. */
export class ExtraRightsError extends Error {
  override readonly name = 'ExtraRightsError';
}
