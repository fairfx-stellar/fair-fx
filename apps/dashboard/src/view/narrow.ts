/** Where a column goes on a phone, in the catalog's table. */
export type Narrow = 'fact' | 'detail' | 'away';

/**
 * Where the column at `at` goes on a phone when every column is alike, such as one per venue: the
 * catalog's table has room for one fact and two details there, so a fourth column is left out.
 */
export function narrowAt(at: number): Narrow {
  if (at === 0) {
    return 'fact';
  }

  return at <= 2 ? 'detail' : 'away';
}
