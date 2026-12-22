import type { DocPage } from '../docs.types.ts';

export const ERRORS: DocPage = {
  slug: 'errors',
  title: 'Errors',
  lead: 'A refusal by your limit is an answer, not an error: the SDK gives it back. It throws only when a request cannot be asked, or when something on the way failed.',
  blocks: [
    {
      kind: 'terms',
      title: 'Why the guard refuses',
      terms: [
        { name: 'BelowFloor', text: 'The swap would pay, or paid, less than your limit allows' },
        { name: 'NoPolicy', text: 'The owner has no limit for this direction' },
        { name: 'AmountOutOfRange', text: 'The amount is above the most one swap may pay, or the direction is paused' },
        { name: 'VenueNotAllowed', text: 'The limit does not name this venue' },
        { name: 'MarketClosed', text: 'The FX market is closed, and the limit refuses those hours' },
        { name: 'OracleStale', text: 'The FX rate is older than the limit accepts' },
        { name: 'OracleMissing', text: 'The feed has no price for the currency' },
        { name: 'OracleInvalid', text: 'The feed gave a price that cannot be used' },
        { name: 'OverSpent', text: 'The venue took more than the amount of the swap' },
        { name: 'InvalidPolicy', text: 'The limit itself breaks a rule, such as an FX rate that may be only 100 seconds old' },
        { name: 'InvalidAsset', text: 'A token is not a token contract, or both are the same' },
        { name: 'MathOverflow', text: 'A number is too large to count with' },
      ],
    },
    {
      kind: 'terms',
      title: 'What the SDK throws',
      tone: 'danger',
      terms: [
        { name: 'RequestError', text: 'The request cannot be asked: an unknown pair, an amount that is not a number above zero, an account that is not one, a venue swaps do not go through, or a network with no guard' },
        { name: 'NoQuoteError', text: 'SDEX gave no quote to pay through. Nothing was signed or sent' },
        { name: 'ConfigError', text: 'A file of the `config` folder is missing or wrong. The message names the field' },
        { name: 'TransactionError', text: 'A transaction was sent and not applied, or failed for another reason than your limit. With `sent` it was applied and the fee was paid. Look for it by its `name`: the SDK does not export the class' },
      ],
    },
    {
      kind: 'text',
      paragraphs: ['Other failures come as they are: a network that cannot be reached, or whatever the signer you passed throws when a person says no in the wallet.'],
    },
    {
      kind: 'terms',
      title: 'Why a venue has no route',
      terms: [
        { name: 'no_path', text: 'No path, or no pool for the pair' },
        { name: 'unlisted_token', text: 'The venue does not know the token' },
        { name: 'pays_nothing', text: 'The amount is too small: the venue would pay zero' },
      ],
    },
    {
      kind: 'terms',
      title: 'Why a venue failed',
      terms: [
        { name: 'timeout', text: 'No answer in time' },
        { name: 'network', text: 'The request did not reach it' },
        { name: 'unavailable', text: 'It cannot answer now. The same request may work later' },
        { name: 'rejected', text: 'It refused the request. Waiting is not expected to help' },
        { name: 'bad_answer', text: 'The answer could not be read' },
        { name: 'bad_request', text: 'The amount was zero or less, so it was not asked' },
        { name: 'unknown', text: 'Something else' },
      ],
    },
  ],
};
