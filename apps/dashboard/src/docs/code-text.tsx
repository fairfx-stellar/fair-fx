import { codeParts } from './code-parts.ts';
import type { CodeLanguage, CodeTone } from './docs.types.ts';

const TONES: Record<CodeTone, string> = {
  plain: '',
  quiet: 'text-ink-2',
  accent: 'text-accent',
  name: 'text-code-name',
  value: 'text-code-value',
};

/** Code in the colours of its language. */
export function CodeText({ code, language }: { code: string; language: CodeLanguage }) {
  return codeParts(code, language).map(({ text, tone }, at) => (tone === 'plain' ? text : <span key={at} className={TONES[tone]}>{text}</span>));
}
