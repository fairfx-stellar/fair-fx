import { csvField, csvLine } from '@fair-fx/core';

describe('csvField', () => {
  it.each([
    { value: null, field: '' },
    { value: -60, field: '-60' },
    { value: new Date('2026-11-26T08:55:00.000Z'), field: '2026-11-26T08:55:00.000Z' },
    { value: 'no answer within 10000 ms', field: 'no answer within 10000 ms' },
    { value: 'fetch failed, retried', field: '"fetch failed, retried"' },
    { value: 'answered "busy"', field: '"answered ""busy"""' },
    { value: 'line one\nline two', field: '"line one\nline two"' },
    { value: 'line one\r\nline two', field: '"line one\r\nline two"' },
  ])('writes $value as $field', ({ value, field }) => {
    const written = csvField(value);

    expect(written).toBe(field);
  });
});

describe('csvLine', () => {
  it('joins the fields with commas and ends the line with CRLF', () => {
    expect(csvLine(['sdex', null, 'a, b', 12])).toBe('sdex,,"a, b",12\r\n');
  });
});
