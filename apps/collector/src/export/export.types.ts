/** What an export is asked for on the command line. */
export interface ExportArgs {
  /** `BASE/QUOTE`, for example `USDC/EURC`. */
  readonly pair: string;
  /** Runs whose slot is at or after `from` and before `to`. */
  readonly from: Date;
  readonly to: Date;
}

/** Writes one chunk of the export, and resolves once the destination can take the next. */
export type ChunkWriter = (chunk: string) => Promise<void>;
