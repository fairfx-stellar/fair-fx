import { parseArgs } from 'node:util';
import { ConfigError, errorMessageWithCause } from '@fair-fx/sdk';
import { z } from 'zod';
import { GUARD_OPTIONS, GUARD_USAGE } from './guard.constants.ts';
import { guardArgsSchemas } from './guard.schema.ts';
import { GuardCommand, type GuardCommandArgs } from './guard.types.ts';

/**
 * The guard command asked for by `argv`, the arguments after `fairfx`: `policy show`, `policy set`,
 * `floor`, `check` or `swap`, then its options. `--direction` defaults to `base_to_quote` and `--network` to `mainnet`.
 * Throws a ConfigError, with the usage, for another command, an option the command does not take or
 * a value that does not parse.
 */
export function parseGuardCommand(argv: readonly string[]): GuardCommandArgs {
  const command = Object.values(GuardCommand).find(
    (candidate) => argv.slice(0, candidate.split(' ').length).join(' ') === candidate,
  );
  if (command === undefined) {
    throw new ConfigError(`unknown command ${argv.slice(0, 2).join(' ') || '(none)'}\n${GUARD_USAGE}`);
  }

  let values: unknown;
  try {
    const options = argv.slice(command.split(' ').length);
    values = parseArgs({ args: options, options: GUARD_OPTIONS, strict: true }).values;
  } catch (error) {
    throw new ConfigError(`${errorMessageWithCause(error)}\n${GUARD_USAGE}`, { cause: error });
  }

  const parsed = guardArgsSchemas[command].safeParse(values);
  if (!parsed.success) {
    throw new ConfigError(`${z.prettifyError(parsed.error)}\n${GUARD_USAGE}`);
  }

  return parsed.data;
}
