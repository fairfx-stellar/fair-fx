/** The command line options of an export: `--pair`, `--from` and `--to`, each with a value. */
export const EXPORT_OPTIONS = {
  pair: { type: 'string' },
  from: { type: 'string' },
  to: { type: 'string' },
} as const;
