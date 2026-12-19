/** A request the API cannot answer as asked: a parameter is missing, unknown or has a value it does not take. */
export class RequestError extends Error {
  override readonly name = 'RequestError';
}

/** The collector has stored no run yet, so there is nothing to answer with. */
export class NoRunError extends Error {
  override readonly name = 'NoRunError';
}
