import { exportHref } from '../../api/index.ts';
import { FIRST_PAIR } from '../../display/index.ts';

/**
 * Sends the browser to the CSV of the last 31 days. The menu is on every page, also on those drawn long
 * before they are read, so its link cannot hold the days itself.
 */
export function GET(): Response {
  return Response.redirect(exportHref(FIRST_PAIR.pair, new Date()), 307);
}
