import type { CodeLanguage, CodePart, CodeTone } from './docs.types.ts';

type Rule = readonly [pattern: RegExp, tone: CodeTone];

const VENUE: Rule = [/(?<![^\n])(?:sdex|soroswap|aquarius)\b/y, 'name'];

const SHELL: readonly Rule[] = [
  [/(?<![^\n])(?:pnpm|curl|git|cd|read)\b/y, 'accent'],
  [/FAIRFX_[A-Z_]+/y, 'name'],
  [/(?<=\s)--[a-z][a-z-]*/y, 'name'],
  [/[?&][a-z_]+=/y, 'quiet'],
  [/(?<=[a-z_]=)[^&'\s]+/y, 'value'],
  [/(?<=\s)\d[\d.]*(?!\S)/y, 'value'],
];

const JSON_RULES: readonly Rule[] = [
  [/"[^"]*"(?=\s*:)/y, 'name'],
  [/"fresh"/y, 'accent'],
  [/"[^"]*"/y, 'plain'],
  [/-?\b\d[\d.]*\b/y, 'value'],
];

/** What each language colours, the first rule that fits. Everything else is plain. */
const RULES: Record<CodeLanguage, readonly Rule[]> = {
  shell: SHELL,
  typescript: [
    [/'[^'\n]*'/y, 'value'],
    [/\b(?:import|from|const|await|for|of|if|else|type|function|readonly)\b/y, 'name'],
    [/\b\d[\d_]*n?\b/y, 'value'],
  ],
  json: JSON_RULES,
  output: [
    [/(?<![^\n])Reference [A-Z]{3}.*/y, 'quiet'],
    [/(?<=Reference state: )fresh/y, 'accent'],
    [/(?<=At the FX rate: )\S+ [A-Z]+/y, 'accent'],
    [/(?<![^\n])[A-Z][A-Za-z ]+: /y, 'quiet'],
    [/(?<![^\n])ALLOWED/y, 'accent'],
    VENUE,
    [/(?<![^\n])Quotes, not executed.*/y, 'quiet'],
  ],
  csv: [[/(?<![^\n])slot,.*/y, 'name']],
  exchange: [VENUE, ...SHELL, ...JSON_RULES],
};

/** `code` cut into parts, each with its colour. Joined again they are the code. */
export function codeParts(code: string, language: CodeLanguage): CodePart[] {
  const parts: CodePart[] = [];
  const add = (text: string, tone: CodeTone) => {
    const last = parts.at(-1);
    if (last?.tone === tone) {
      parts[parts.length - 1] = { text: last.text + text, tone };
    } else {
      parts.push({ text, tone });
    }
  };

  for (let at = 0; at < code.length;) {
    const [text, tone] = partAt(code, at, RULES[language]);
    add(text, tone);
    at += text.length;
  }

  return parts;
}

/** What starts at `at`: the match of the first rule that fits there, or one plain character. */
export function partAt(code: string, at: number, rules: readonly Rule[]): [text: string, tone: CodeTone] {
  for (const [pattern, tone] of rules) {
    pattern.lastIndex = at;
    const found = pattern.exec(code)?.[0];
    if (found !== undefined && found !== '') {
      return [found, tone];
    }
  }

  return [code[at], 'plain'];
}
