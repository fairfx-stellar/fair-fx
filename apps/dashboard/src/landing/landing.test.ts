import { type RatesResponse, STALE_AFTER_SECONDS } from '@fair-fx/api-schema';
import { buildPairsResponse, buildRatesResponse, buildSafeSizeResponse } from '@fair-fx/api-schema/testing';
import { ReferenceState } from '@fair-fx/core';
import { PairState } from '@fair-fx/dashboard/display';
import { agedNow, answersNote, answersTitle, FX_Y, gapAmount, HERO, heroChart, heroPoint, landingNumbers, type LandingNumbers, limitExample, rateWords, reachNote, safeSizeSample } from '@fair-fx/dashboard/landing';

describe('the landing page', () => {
  const { pairs: [PAIR] } = buildPairsResponse();
  const LADDER = ['100', '1000', '5000', '10000', '100000'];
  const FAIR_PER_USDC = 0.8;
  /** How much less each venue pays at each size, in basis points. */
  const GAPS: Record<string, readonly number[]> = {
    aquarius: [5, 10, 30, 50, 5000],
    sdex: [-10, -10, -10, -5, 1800],
    soroswap: [10, 50, 190, 360, 2700],
  };

  function answers(gaps: Record<string, readonly number[]> = GAPS, change: Partial<RatesResponse> = {}) {
    const base = buildRatesResponse();
    const [venue] = base.venues;
    const rates = LADDER.map((amount, at): RatesResponse => ({
      ...base,
      amount,
      reference: base.reference === null ? null : { ...base.reference, symbol: 'EUR', rate: '1.25' },
      venues: Object.entries(gaps).map(([name, less]) => ({ ...venue, venue: name, amount_out: (Number(amount) * FAIR_PER_USDC * (1 - less[at] / 10_000)).toFixed(7), shortfall_bps: less[at] })),
      ...change,
    }));

    return { pair: PAIR, ladder: LADDER, rates, safeSizes: [{ ...buildSafeSizeResponse(), max_shortfall_bps: 100, venues: [{ venue: 'sdex', safe_size: '10000' }, { venue: 'soroswap', safe_size: '0' }] }] };
  }

  const NOW = new Date(Date.parse(buildRatesResponse().run_time) + 60_000);

  function numbers(...given: Parameters<typeof answers>): LandingNumbers {
    const judged = landingNumbers(answers(...given), NOW);
    if (judged === undefined) {
      throw new Error('no numbers');
    }

    return judged;
  }

  const UNKNOWN = { reference_state: ReferenceState.Unknown, reference: null };
  const CLOSED = { reference_state: ReferenceState.Closed };

  describe('the numbers of the landing page', () => {
    it('counts the age of a kept answer at the visit', () => {
      const rate = answers().rates[0];
      const late = new Date(Date.parse(rate.run_time) + (STALE_AFTER_SECONDS + 1) * 1000);
      expect(agedNow(rate, NOW).stale).toBe(false);
      expect(agedNow(rate, late).stale).toBe(true);
      expect(landingNumbers(answers(), late)?.state).toBe(PairState.Unknown);
    });

    it('is about 10,000, and is nothing when no size was measured', () => {
      expect(numbers().main.amount).toBe('10000');
      expect(landingNumbers({ ...answers(), rates: [] }, NOW)).toBeUndefined();
    });

    it('says how far an amount is from the FX rate, less or more', () => {
      expect(gapAmount('9352', '9011.83', 'EURC')).toBe('340.17 EURC less');
      expect(gapAmount('9352', '9363.36', 'EURC')).toBe('11.36 EURC more');
    });
  });

  describe('the words of the landing page', () => {
    it.each([
      ['loading' as const, 'Reading the FX rate', /^Reading what each venue/],
      ['failed' as const, 'No answer from the FairFX API', /does not answer.*Try again/],
      [numbers(), 'The FX rate, 1 EUR = 1.25 USD', /^At the FX rate it is worth 8,000\.00 EURC\..*how far that falls\.$/],
      [numbers(GAPS, CLOSED), 'The last FX rate, 1 EUR = 1.25 USD', /^The FX market is closed until .*last rate/],
      [numbers(GAPS, UNKNOWN), 'No recent FX rate', /last offered.*nothing can say whether it is fair/],
      [numbers(GAPS, { stale: true }), 'No recent FX rate', /last offered/],
    ])('says what state it is in', (state, rate, note) => {
      expect(rateWords(state)).toBe(rate);
      expect(answersNote(state, 'EURC')).toMatch(note);
    });

    it('counts the answers', () => {
      expect(answersTitle('10000', 'USDC', 3)).toBe('10,000 USDC, three answers');
      expect(answersTitle('10000', 'USDC', 1)).toBe('10,000 USDC, one answer');
      expect(answersTitle('10000', 'USDC', 0)).toBe('10,000 USDC, no answers');
    });

    it('calls small swaps fair only when they were at every venue', () => {
      expect(reachNote(['50000', '2500'], 100)).toMatch(/^Small swaps are close to fair everywhere\./);
      expect(reachNote(['50000', '0'], 100)).not.toMatch(/fair/);
      expect(reachNote([], 50)).toMatch(/inside 0\.5%\.$/);
    });
  });

  describe('the picture at the top', () => {
    it('draws a line for each venue, names it, and tells what 10,000 loses', () => {
      const { lines, point } = heroChart(numbers());
      expect(lines.map(({ venue }) => venue).toSorted()).toEqual(['aquarius', 'sdex', 'soroswap']);
      expect(lines.every(({ name }) => name !== undefined)).toBe(true);
      expect(point).toMatchObject({ venue: 'soroswap', words: '288.00 EURC less', note: '10,000 USDC on Soroswap' });
      expect(point?.at.y).toBeGreaterThan(FX_Y);
      expect(point?.at.y).toBeLessThan(HERO.height);
    });

    it('tells the deepest point it can show when 10,000 is off the picture', () => {
      expect(heroPoint(numbers({ ...GAPS, soroswap: [120, 300, 3800, 5500, 9000] }))).toMatchObject({ venue: 'soroswap', note: '1,000 USDC on Soroswap' });
    });

    it('tells nothing when every venue pays the FX rate or more, or without a rate', () => {
      expect(heroPoint(numbers({ sdex: [0, -5, -5, -5, -5] }))).toBeUndefined();
      expect(heroPoint(numbers(GAPS, UNKNOWN))).toBeUndefined();
    });
  });

  describe('the example of a limit', () => {
    it('is the first size from 5,000 up that a limit of 1% stops', () => {
      expect(limitExample(numbers())).toMatchObject({ rate: { amount: '5000' }, quote: { venue: 'soroswap' }, floor: '3960.0000000', stopped: true });
    });

    it('is a swap that goes through where none is stopped, and leaves out a venue swaps cannot use', () => {
      const example = limitExample(numbers({ aquarius: [900, 900, 900, 900, 900], sdex: [1, 1, 1, 1, 1] }));
      expect(example).toMatchObject({ rate: { amount: '5000' }, quote: { venue: 'sdex' }, stopped: false });
    });

    it('is nothing without a rate to judge by', () => {
      expect(limitExample(numbers(GAPS, UNKNOWN))).toBeUndefined();
    });
  });

  describe('the sample of the API', () => {
    it('shows what the request answers now, or the request alone', () => {
      const { code, phone } = safeSizeSample(numbers());
      expect(code).toContain('{ "venue": "soroswap", "safe_size": "0" }');
      expect(phone?.code).toMatch(/sdex +10000\nsoroswap +0$/);
      expect(safeSizeSample(undefined).code).toMatch(/&max_shortfall_bps=100'$/);
    });
  });
});
