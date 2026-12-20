import { ReferencePath } from '@fair-fx/api-schema';
import { fieldsTable } from './fields-table.ts';
import { escapeHtml, paragraphsHtml } from './html.ts';
import { asSchema } from './json-schema.ts';
import { operationSection, sectionId } from './operation-section.ts';
import { PAGE_STYLE } from './page-style.constants.ts';
import { ERROR_SCHEMA_NAME } from './reference.constants.ts';
import type { OpenApiDocument } from './reference.types.ts';

/**
 * `document` as a page for a person to read: one section an endpoint, in the document's order. Plain
 * HTML with its style inside, so it loads nothing else and runs nothing.
 */
export function referencePage(document: OpenApiDocument): string {
  const title = escapeHtml(`${document.info.title} ${document.info.version}`);
  const endpoints = Object.entries(document.paths);
  const contents = endpoints.map(
    ([path, { get }]) =>
      `<li><a href="#${sectionId(path)}"><code>GET ${escapeHtml(path)}</code></a> ${escapeHtml(get.summary)}</li>`,
  );
  const errorBody = fieldsTable(asSchema(document.components.schemas[ERROR_SCHEMA_NAME])) ?? '';

  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${title}</title>`,
    `<style>${PAGE_STYLE}</style>`,
    '</head>',
    '<body>',
    '<main>',
    `<h1>${title}</h1>`,
    paragraphsHtml(document.info.description),
    `<p>For a tool: the same reference as an <a href="${ReferencePath.Document}">OpenAPI ${escapeHtml(document.openapi)} document</a>.</p>`,
    `<ul class="contents">\n${contents.join('\n')}\n</ul>`,
    ...endpoints.map(([path, { get }]) => operationSection(path, get)),
    '<section id="error-body">',
    '<h2>The body of an error</h2>',
    errorBody,
    '</section>',
    '</main>',
    '</body>',
    '</html>',
    '',
  ].join('\n');
}
