export const CSV_CONTENT_TYPE = 'text/csv; charset=utf-8';

/**
 * How long an export may move no byte before it is cut. Longer than the two reads of a page may take at
 * `QUERY_TIMEOUT_MS` each, so a slow database is not taken for a client that stopped reading.
 *
 * A client that stops reading is cut after one to two times this: Node starts the wait again once when
 * some of the last write had still left since it was made.
 */
export const EXPORT_IDLE_MS = 60_000;
