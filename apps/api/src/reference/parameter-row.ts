import { exampleValue } from './example-url.ts';
import { escapeHtml, inlineHtml } from './html.ts';
import type { OpenApiParameter } from './reference.types.ts';
import { typeText } from './type-text.ts';

/**
 * The cells of `parameter` in the table of parameters: its name, whether a request must name it, what
 * it takes and what it means. A parameter whose schema lists no value shows one to copy.
 */
export function parameterRow(parameter: OpenApiParameter): string[] {
  const takes = escapeHtml(typeText(parameter.schema));
  const example = parameter.schema.enum === undefined ? exampleValue(parameter) : null;

  return [
    `<code>${escapeHtml(parameter.name)}</code>`,
    parameter.required ? 'yes' : 'no',
    example === null ? takes : `${takes}, like <code>${escapeHtml(example)}</code>`,
    inlineHtml(parameter.description),
  ];
}
