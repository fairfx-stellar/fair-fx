/**
 * How many runs one page of an export reads: 4 hours of runs, about 2,900 rows for one pair. The server
 * holds a page for every export under way, so it reads smaller pages than the collector's own export,
 * which reads a day at a time. Measured on 31 days of runs with a heap of 128 MB: five exports at once
 * end with this page and run out of memory with a day, and one export takes 3.2 s against 3.0 s.
 */
export const API_EXPORT_PAGE_RUNS = 48;
