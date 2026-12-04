import { parseArgs } from 'node:util';
import { ConfigError, errorMessageWithCause } from '@fair-fx/sdk';
import { z } from 'zod';
import { QUOTE_COMMAND, QUOTE_OPTIONS, QUOTE_USAGE } from './quote.constants.ts';
import { quoteArgsSchema } from './quote.schema.ts';
import type { QuoteArgs } from './quote.types.ts';

/**
 * The quote asked for by `argv`, the arguments after `fairfx`: `quote`, then `--pair` and `--amount`,
 * and optionally `--direction` (default `base_to_quote`) and `--network` (default `mainnet`). Throws a
 * ConfigError, with the usage, for another command, an unknown option or a value that does not parse.
 */
export function parseQuoteCommand(argv: readonly string[]): QuoteArgs {
  const [command, ...options] = argv;
  if (command !== QUOTE_COMMAND) {
    throw new ConfigError(`unknown command ${command ?? '(none)'}\n${QUOTE_USAGE}`);
  }

  let values: unknown;
  try {
    values = parseArgs({ args: options, options: QUOTE_OPTIONS, strict: true }).values;
  } catch (error) {
    throw new ConfigError(`${errorMessageWithCause(error)}\n${QUOTE_USAGE}`, { cause: error });
  }

  const parsed = quoteArgsSchema.safeParse(values);
  if (!parsed.success) {
    throw new ConfigError(`${z.prettifyError(parsed.error)}\n${QUOTE_USAGE}`);
  }

  return parsed.data;
}
