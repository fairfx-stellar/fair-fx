import { fieldRows, openApiDocument, referencePage } from '@fair-fx/api';
import { buildApiLimits, buildApiPlan } from '@fair-fx/api/testing';

describe('fieldRows', () => {
  it('names a field inside a list or an object by its path, and says when it can be null', () => {
    const at = { anyOf: [{ type: 'string', format: 'date-time' }, { type: 'null' }], description: 'When.' };
    const venue = { type: 'object', properties: { at, sizes: { type: 'array', items: { type: 'integer' } } } };

    const rows = fieldRows({ type: 'object', properties: { venues: { type: 'array', items: venue } } });

    expect(rows).toEqual([
      { name: 'venues', type: 'array of object', description: '' },
      { name: 'venues[].at', type: 'string (date-time) or null', description: 'When.' },
      { name: 'venues[].sizes', type: 'array of integer', description: '' },
    ]);
  });
});

describe('referencePage', () => {
  it('writes the text of the document as text, never as markup, with what is between backticks as code', () => {
    const document = openApiDocument(buildApiPlan(), buildApiLimits());
    const info = { title: '<script>alert(1)</script>', version: '"v1"', description: 'One & `two`.\n\nThree <b>' };

    const page = referencePage({ ...document, info });

    expect(page).toContain('<h1>&lt;script&gt;alert(1)&lt;/script&gt; &quot;v1&quot;</h1>');
    expect(page).toContain('<p>One &amp; <code>two</code>.</p>\n<p>Three &lt;b&gt;</p>');
    expect(page).not.toContain('<script>');
  });

  it('shows a value to copy for a parameter that lists none, and the values of one that lists them', () => {
    const page = referencePage(openApiDocument(buildApiPlan({ ladder: [5n, 10n] }), buildApiLimits()));

    expect(page).toContain('<pre>GET /v1/safe-size?pair=USDC/EURC&amp;direction=base_to_quote&amp;max_shortfall_bps=100</pre>');
    expect(page).toContain('<td><code>max_shortfall_bps</code></td><td>yes</td><td>string, like <code>100</code></td>');
    expect(page).toContain('<td><code>amount</code></td><td>yes</td><td>&quot;5&quot; | &quot;10&quot;</td>');
  });
});
