import { loginOf } from '@fair-fx/db';

describe('loginOf', () => {
  it.each([
    { what: 'a URL with a host', url: 'postgresql://api:secret@db.example:5432/fairfx' },
    { what: 'a URL that connects over a socket', url: 'postgresql://api:secret@/fairfx?host=/cloudsql/p:r:i&options=-c%20a%3Db' },
  ])('reads the login and password of $what', ({ url }) => {
    expect(loginOf(url)).toEqual({ name: 'api', password: 'secret' });
  });

  it('decodes a password with escaped characters', () => {
    expect(loginOf('postgres://api:p%40ss%2Fw@/fairfx?host=/tmp')).toEqual({ name: 'api', password: 'p@ss/w' });
  });

  it.each([
    { what: 'no password', url: 'postgresql://api@/fairfx?host=/tmp' },
    { what: 'no login', url: 'postgresql:///fairfx?host=/tmp' },
  ])('refuses a URL with $what', ({ url }) => {
    expect(() => loginOf(url)).toThrow('The database URL names no login or no password');
  });
});
