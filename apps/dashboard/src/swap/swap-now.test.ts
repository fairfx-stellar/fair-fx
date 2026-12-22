import { Direction, GuardRefusal, swapAssets, VenueId } from '@fair-fx/core';
import { TESTNET, TESTNET_PAIRS } from '@fair-fx/dashboard/chain';
import { balanceWords, buttonWords, floorWords, noticeOf, OfferState, type Reading, smallerThan, Stage, type SwapFacts, swapNow, termsOf, waysOf } from '@fair-fx/dashboard/swap';
import { WalletStatus } from '@fair-fx/dashboard/wallet';
import { type FloorOutcome, quoteVenues } from '@fair-fx/sdk';
import { buildGuardPolicy, buildQuotePorts, buildVenueAdapter } from '@fair-fx/sdk/testing';

describe('the state of the page', () => {
  const direction = Direction.BaseToQuote;
  const tokens = swapAssets(TESTNET_PAIRS[0]!, direction);
  const held = (amounts: { readonly input?: string; readonly output?: string; readonly XLM?: string } = {}) => {
    const { input = '12400', output = '0', XLM = '100' } = amounts;

    return { funded: true, amounts: { XLM, [`${tokens.input.code}:${tokens.input.issuer}`]: input, [`${tokens.output.code}:${tokens.output.issuer}`]: output } };
  };

  const policy = buildGuardPolicy({ maxShortfallBps: 100, maxAmountIn: 250_000_000_000n, venues: [TESTNET.soroswapRouter] });
  const floor: FloorOutcome = { floor: { refOut: '912.9000000', floor: '903.7710000', limitBps: 100, oracleTime: 1_795_754_556, marketClosed: false } };
  /** 1,000 USDC: SDEX pays `sdex` and Soroswap `soroswap` ten thousandths of it. */
  const readingOf = async (sdex: bigint, soroswap: bigint, outcome: FloorOutcome | null = floor): Promise<Reading> => {
    const venue = (id: VenueId, share: bigint) => ({ ...buildVenueAdapter(), id, quote: async (_pair: unknown, _direction: unknown, amount: bigint) => ({ status: 'ok', amountOut: (amount * share) / 10_000n, route: null, ledger: 1 }) as never });
    const ports = buildQuotePorts({ venues: [venue(VenueId.Sdex, sdex), venue(VenueId.Soroswap, soroswap)] });

    return { report: await quoteVenues(ports, TESTNET_PAIRS, { pair: 'USDC/EURC', direction, amount: '1000' }), floor: outcome };
  };

  const factsOf = async (over: Partial<SwapFacts> = {}): Promise<SwapFacts> => ({
    wallet: { status: WalletStatus.Connected, account: 'GABC', app: { name: 'Varial' } as never, wrongNetwork: false },
    direction, tokens, amount: '1000', chosen: null, holdings: held(), policy, reading: await readingOf(9_120n, 9_070n), failed: false, ...over,
  });

  it('can be reviewed, with the floor of the guard to the last digit', async () => {
    const { stage, plan } = swapNow(await factsOf());

    expect(stage).toBe(Stage.Ready);
    expect(plan).toMatchObject({ account: 'GABC', amount: '1000', venue: VenueId.Sdex, floor: '903.7710000', limitBps: 100 });
  });

  it.each<[Stage, Partial<SwapFacts>]>([
    [Stage.NoWallet, { wallet: { status: WalletStatus.None, account: null, app: null, wrongNetwork: false } }],
    [Stage.WrongNetwork, { wallet: { status: WalletStatus.Connected, account: 'GABC', app: null, wrongNetwork: true } }],
    [Stage.NoAccount, { holdings: { funded: false, amounts: {} } }],
    [Stage.NoPaidToken, { holdings: { funded: true, amounts: { XLM: '1' } } }],
    [Stage.NoGotToken, { holdings: { funded: true, amounts: { XLM: '1', [`${tokens.input.code}:${tokens.input.issuer}`]: '5000' } } }],
    [Stage.NoFee, { holdings: held({ XLM: '0' }) }],
    [Stage.NoLimit, { policy: null }],
    [Stage.Paused, { policy: { ...policy, maxAmountIn: 0n } }],
    [Stage.NoAmount, { amount: null }],
    [Stage.OverBalance, { holdings: held({ input: '999.9999999' }) }],
    [Stage.OverMost, { policy: { ...policy, maxAmountIn: 9_999_999_999n } }],
    [Stage.Reading, { reading: null }],
    [Stage.NoAnswer, { reading: null, failed: true }],
  ])('is %s and cannot be signed', async (stage, over) => {
    const now = swapNow(await factsOf(over));

    expect(now.stage).toBe(stage);
    expect(now.plan).toBeNull();
    expect(buttonWords(now.stage, now.situation)).not.toBe('Review swap');
  });

  it.each([
    [GuardRefusal.MarketClosed, Stage.MarketClosed],
    [GuardRefusal.OracleStale, Stage.NoRate],
    [GuardRefusal.OracleMissing, Stage.NoRate],
    [GuardRefusal.AmountOutOfRange, Stage.TooSmall],
    [GuardRefusal.NoPolicy, Stage.NoLimit],
    [GuardRefusal.MathOverflow, Stage.LimitBroken],
  ])('takes %s of the guard as %s', async (refusal, stage) => {
    const now = swapNow(await factsOf({ reading: await readingOf(9_120n, 9_070n, { refusal }) }));

    expect(now.stage).toBe(stage);
    expect(now.plan).toBeNull();
  });

  it('does not judge a price without an FX rate', async () => {
    const reading = await readingOf(9_120n, 9_070n, { refusal: GuardRefusal.OracleStale });

    expect(termsOf(reading, policy)).toMatchObject({ fair: null, floor: null });
    expect(swapNow(await factsOf({ reading })).offers[0]).toMatchObject({ state: OfferState.Unjudged, gapBps: null });
  });

  it('takes the venue that pays most over the floor, unless another was chosen', async () => {
    const reading = await readingOf(9_050n, 9_100n);

    expect(swapNow(await factsOf({ reading })).pick?.venue).toBe(VenueId.Soroswap);
    expect(swapNow(await factsOf({ reading, chosen: VenueId.Sdex })).pick?.venue).toBe(VenueId.Sdex);
  });

  it('never picks Aquarius, and shows it as not there yet', async () => {
    const now = swapNow(await factsOf({ chosen: VenueId.Aquarius }));

    expect(now.pick?.venue).toBe(VenueId.Sdex);
    expect(now.offers.find(({ venue }) => venue === VenueId.Aquarius)?.state).toBe(OfferState.NotYet);
  });

  it('leaves out a venue the limit does not allow', async () => {
    const now = swapNow(await factsOf({ reading: await readingOf(9_050n, 9_100n), policy: { ...policy, venues: [] } }));

    expect(now.pick?.venue).toBe(VenueId.Sdex);
    expect(now.offers[2]?.state).toBe(OfferState.Barred);
  });

  it.each([['903.7000001', Stage.UnderFloor], ['903.7000000', Stage.Ready]])('holds 903.70 EURC against a floor of %s to the last digit', async (least, stage) => {
    const reading = await readingOf(9_037n, 9_037n, { floor: { ...floor.floor, floor: least } });

    expect(swapNow(await factsOf({ reading })).stage).toBe(stage);
  });

  it('says what is in the way in plain words', async () => {
    const over = swapNow(await factsOf({ holdings: held({ input: '400' }) }));
    const bare = swapNow(await factsOf({ holdings: { funded: true, amounts: { XLM: '1' } } }));

    expect(balanceWords(over.stage, over.situation)).toBe('600.00 too much');
    expect(buttonWords(over.stage, over.situation)).toBe('Pay 400.00 USDC or less');
    expect(floorWords(over.stage, over.situation, over.terms)).toBe('At least 903.77 EURC, or the swap is undone');
    expect(noticeOf(bare.stage, bare.situation, 'Varial')?.text).toContain('FairFX cannot hand it out');
  });

  it('finds a way at the same size and a smaller one on the same venue', async () => {
    const [same, smaller] = await Promise.all([readingOf(9_120n, 8_900n), readingOf(9_120n, 9_110n)]);

    const ways = waysOf({ amount: '1000', venue: VenueId.Soroswap }, [same, null, smaller], policy);

    expect(smallerThan('1000')).toEqual(['500', '250', '100']);
    expect(ways).toMatchObject([{ amount: '1000', venue: VenueId.Sdex }, { amount: '250', venue: VenueId.Soroswap }]);
  });

  it('does not blame the FX rate when it is the limit that is missing', async () => {
    const bare = swapNow(await factsOf({ policy: null, holdings: { funded: false, amounts: {} }, reading: await readingOf(9_120n, 9_070n, { refusal: GuardRefusal.NoPolicy }) }));

    expect(bare.stage).toBe(Stage.NoAccount);
    expect(floorWords(bare.stage, bare.situation, bare.terms)).toBe('The guard refuses swaps until you set a limit');
  });

  it('offers no way while the guard gives no floor', async () => {
    const closed = await readingOf(9_120n, 9_110n, { refusal: GuardRefusal.MarketClosed });

    expect(waysOf({ amount: '1000', venue: VenueId.Sdex }, [closed], policy)).toEqual([]);
  });
});
