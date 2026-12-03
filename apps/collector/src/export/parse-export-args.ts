import { parseArgs } from 'node:util';
import { ConfigError, errorMessageWithCause } from '@fair-fx/core';
import { z } from 'zod';
import { EXPORT_OPTIONS } from './export.constants.ts';
import { exportArgsSchema } from './export.schema.ts';
import type { ExportArgs } from './export.types.ts';

/**
 * The export asked for by `argv`, the arguments after the script: `--pair`, `--from` and `--to`, all
 * required. Throws a ConfigError for an unknown option, a missing one or a value that does not parse.
 */
export function parseExportArgs(argv: readonly string[]): ExportArgs {
  let values: unknown;
  try {
    values = parseArgs({ args: [...argv], options: EXPORT_OPTIONS, strict: true }).values;
  } catch (error) {
    throw new ConfigError(`export arguments: ${errorMessageWithCause(error)}`, { cause: error });
  }

  const parsed = exportArgsSchema.safeParse(values);
  if (!parsed.success) {
    throw new ConfigError(`export arguments: ${z.prettifyError(parsed.error)}`);
  }

  return parsed.data;
}
