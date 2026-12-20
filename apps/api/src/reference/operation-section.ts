import { exampleUrl } from './example-url.ts';
import { fieldsTable } from './fields-table.ts';
import { escapeHtml, inlineHtml, tableHtml } from './html.ts';
import { asSchema } from './json-schema.ts';
import { parameterRow } from './parameter-row.ts';
import { JSON_MEDIA, SUCCESS_STATUS } from './reference.constants.ts';
import type { OpenApiOperation } from './reference.types.ts';

/** The name a link on the page reaches the section of `path` by. */
export function sectionId(path: string): string {
  return path.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** The section of the page for the GET of `path`: what it does, a request to try, what it takes and what it answers. */
export function operationSection(path: string, operation: OpenApiOperation): string {
  const { [SUCCESS_STATUS]: success, ...errors } = operation.responses;
  const parameters = operation.parameters.map(parameterRow);
  const answer = fieldsTable(asSchema(success?.content[JSON_MEDIA]?.schema));
  const refusals = Object.entries(errors).map(([status, response]) => [status, inlineHtml(response.description)]);

  return [
    `<section id="${sectionId(path)}">`,
    `<h2><code>GET ${escapeHtml(path)}</code></h2>`,
    `<p class="summary">${escapeHtml(operation.summary)}</p>`,
    `<p>${inlineHtml(operation.description)}</p>`,
    `<pre>GET ${escapeHtml(exampleUrl(path, operation.parameters))}</pre>`,
    ...(parameters.length === 0 ? [] : ['<h3>Parameters</h3>', tableHtml(['Name', 'Required', 'Takes', 'Meaning'], parameters)]),
    ...(answer === null ? [] : ['<h3>Answer</h3>', answer]),
    '<h3>Errors</h3>',
    tableHtml(['Status', 'Meaning'], refusals),
    '</section>',
  ].join('\n');
}
