import { parseExportArgs } from '@fair-fx/collector';
import { ConfigError } from '@fair-fx/core';

describe('parseExportArgs', () => {
  it('reads a pair and a range given as UTC days or as times with an offset', () => {
    const args = parseExportArgs(['--pair', 'USDC/EURC', '--from', '2026-11-26', '--to', '2026-11-27T09:30:00+07:00']);

    expect(args).toEqual({
      pair: 'USDC/EURC',
      from: new Date('2026-11-26T00:00:00.000Z'),
      to: new Date('2026-11-27T02:30:00.000Z'),
    });
  });

  it.each([
    { what: 'an option is missing', argv: ['--pair', 'USDC/EURC', '--from', '2026-11-26'], says: 'to' },
    { what: 'an option is unknown', argv: ['--pair', 'USDC/EURC', '--from', '2026-11-26', '--to', '2026-11-27', '--venue', 'sdex'], says: '--venue' },
    { what: 'a date does not parse', argv: ['--pair', 'USDC/EURC', '--from', '26/11/2026', '--to', '2026-11-27'], says: 'from' },
    { what: 'a time has no offset', argv: ['--pair', 'USDC/EURC', '--from', '2026-11-26T09:00:00', '--to', '2026-11-27'], says: 'from' },
    { what: 'the range is empty', argv: ['--pair', 'USDC/EURC', '--from', '2026-11-27', '--to', '2026-11-27'], says: '--from must be before --to' },
  ])('refuses when $what', ({ argv, says }) => {
    const parse = () => parseExportArgs(argv);

    expect(parse).toThrow(ConfigError);
    expect(parse).toThrow(says);
  });
});
