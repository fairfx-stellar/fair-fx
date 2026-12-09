/** The venue gave no quote to pay through: no route at that size, or no usable answer. Nothing was signed or sent. */
export class NoQuoteError extends Error {
  override readonly name = 'NoQuoteError';
}
