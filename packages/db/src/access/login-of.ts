import { parse } from 'pg-connection-string';
import type { Login } from './access.types.ts';

/**
 * The login and password in `databaseUrl`, read the way the driver reads them: a URL with no host, which
 * connects over a socket named in `?host=`, included. Throws when the URL names no user or no password.
 */
export function loginOf(databaseUrl: string): Login {
  const { user, password } = parse(databaseUrl);
  if (user === undefined || user === '' || password === undefined || password === '') {
    throw new Error('The database URL names no login or no password');
  }

  return { name: user, password };
}
