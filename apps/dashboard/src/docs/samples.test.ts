import { type CodeSample, codeParts, type DocBlock, DOC_PAGES, narrowCommand, phoneSample, requestSample, requestUrl, shortHost } from '@fair-fx/dashboard/docs';

describe('the code of the documentation', () => {
  function samplesOf(block: DocBlock): CodeSample[] {
    if (block.kind === 'tabs') {
      return block.tabs.flatMap((tab) => tab.blocks.flatMap(samplesOf));
    }

    return block.kind === 'code' ? [block] : [];
  }

  const SAMPLES = DOC_PAGES.flatMap((page) => [...page.blocks.flatMap(samplesOf), ...(page.aside ?? [])]);

  describe('the samples', () => {
    it('are the same code once they are coloured', () => {
      for (const { code, language } of SAMPLES) {
        expect(codeParts(code, language).map(({ text }) => text).join('')).toBe(code);
      }
    });

    it('hold no key', () => {
      for (const { code, copy = '' } of SAMPLES) {
        expect(`${code} ${copy}`).not.toMatch(/\b[SG][A-Z2-7]{55}\b/);
      }
    });

    it('give an example of an answer its day', () => {
      for (const { language, measured, title } of SAMPLES.filter((sample) => sample.language === 'json' || sample.language === 'csv')) {
        expect(measured, `${language} ${title}`).toBeDefined();
      }
    });

    it('colour a command, its flags and its numbers', () => {
      expect(codeParts('pnpm fairfx quote --amount 100', 'shell')).toEqual([
        { text: 'pnpm', tone: 'accent' },
        { text: ' fairfx quote ', tone: 'plain' },
        { text: '--amount', tone: 'name' },
        { text: ' ', tone: 'plain' },
        { text: '100', tone: 'value' },
      ]);
    });

    it('take a line for each flag on a phone, and still run', () => {
      const narrow = narrowCommand('pnpm fairfx quote --pair USDC/EURC --amount 100');
      expect(narrow).toBe('pnpm fairfx quote \\\n  --pair USDC/EURC \\\n  --amount 100');
      expect(phoneSample({ kind: 'code', title: 'T', language: 'output', code: 'a --b c' })).toEqual({ title: 'T', code: 'a --b c' });
    });

    it('show a request short and copy it whole', () => {
      const { code, copy } = requestSample('/v1/rates', { pair: 'USDC/EURC', amount: '100' }, { save: 'a.csv' });
      expect(shortHost('https://api.us.run.app')).toBe('https://…run.app');
      expect(code).toMatch(/^curl 'https:\/\/…run\.app\/v1\/rates\n {2}\?pair=USDC\/EURC\n {2}&amount=100' > a\.csv$/);
      expect(copy).toBe(`curl '${requestUrl('/v1/rates', { pair: 'USDC/EURC', amount: '100' })}' > a.csv`);
    });
  });
});
