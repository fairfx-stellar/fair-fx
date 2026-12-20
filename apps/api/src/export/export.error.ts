/** As many exports as the API sends at once are under way already. */
export class ExportsBusyError extends Error {
  override readonly name = 'ExportsBusyError';
}
