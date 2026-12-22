import { DEFAULT_API_URL } from '../api/index.ts';
import type { CodeSample } from './docs.types.ts';

/** The API's address, short enough for a narrow sample: "https://…run.app". */
export function shortHost(url: string): string {
  return `https://…${new URL(url).host.split('.').slice(-2).join('.')}`;
}

/** The whole address of `path` with `query`, as a person would type it. */
export function requestUrl(path: string, query: Readonly<Record<string, string>>): string {
  const parts = Object.entries(query).map(([name, value]) => `${name}=${value}`);

  return `${DEFAULT_API_URL}${path}${parts.length === 0 ? '' : `?${parts.join('&')}`}`;
}

/** The request as a sample with a line per parameter. The copy button takes the whole command, which works as it is. */
export function requestSample(path: string, query: Readonly<Record<string, string>>, { title = 'Request', save }: { title?: string; save?: string } = {}): CodeSample {
  const lines = Object.entries(query).map(([name, value], at) => `  ${at === 0 ? '?' : '&'}${name}=${value}`);
  const end = save === undefined ? '' : ` > ${save}`;

  return {
    kind: 'code',
    title,
    language: 'shell',
    code: `${[`curl '${shortHost(DEFAULT_API_URL)}${path}`, ...lines].join('\n')}'${end}`,
    copy: `curl '${requestUrl(path, query)}'${end}`,
  };
}
