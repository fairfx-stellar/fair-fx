import { fileURLToPath } from 'node:url';

/** The repo's `config/` folder, found from this file in `src/run/` or `dist/run/`. */
export const CONFIG_DIR = fileURLToPath(new URL('../../../../config', import.meta.url));

/** Testnet friendbot: funds a new account with test XLM. */
export const FRIENDBOT_URL = 'https://friendbot.stellar.org';

/** Codes of the two tokens each run issues. A fresh issuer per run makes them new assets each time. */
export const TOKEN_IN_CODE = 'E2EUSD';
export const TOKEN_OUT_CODE = 'E2EEUR';

/** The SAC of a classic asset has 7 decimals. */
export const TOKEN_DECIMALS = 7;
export const TOKEN_UNIT = 10_000_000n;

/** What the user receives of the input token, and each venue of the output token, to swap with. */
export const USER_BALANCE = 100n * TOKEN_UNIT;
export const VENUE_RESERVE = 100n * TOKEN_UNIT;
/** The unlisted venue pays only when the guard wrongly lets it run: enough for one swap at the floor. */
export const UNLISTED_VENUE_RESERVE = 2n * TOKEN_UNIT;

/** The size of the salt that makes each deployed venue copy a new contract. */
export const CONTRACT_SALT_BYTES = 32;

/** How long a classic setup operation stays valid, in seconds. */
export const OPERATION_VALID_SECONDS = 60;

/** The run's policy: a limit that the FX rate of the real feed passes, and no closed hours. */
export const RUN_MAX_SHORTFALL_BPS = 50;
export const RUN_MAX_ORACLE_AGE_SECONDS = 900n;
export const RUN_MAX_AMOUNT_IN = 10n * TOKEN_UNIT;

/** The pair the SDK resolves a Mode B request against: the run's input token as base, its output as quote. */
export const RUN_PAIR_ID = `${TOKEN_IN_CODE}/${TOKEN_OUT_CODE}`;

/** How much of the output token the issuer's SDEX offer sells: enough for every Mode B case. */
export const OFFER_AMOUNT = '10';
/** The offer ID that makes `manage_sell_offer` create an offer instead of moving one. */
export const NEW_OFFER_ID = '0';
/** An offer's price is a fraction of two signed 32-bit integers. */
export const PRICE_PART_MAX = 2_147_483_647n;

/** How often, and for how long at most, a run asks SDEX for a quote until it shows a moved offer, in ms. */
export const QUOTE_POLL_MS = 1_000;
export const QUOTE_WAIT_MS = 30_000;
/**
 * How many ledgers past the one that applied an offer a quote must come from before the run trusts it. Horizon
 * testnet was seen answering from the applying ledger and then from the one before it, which lacks the offer
 * (2026-12-10). A quote from a later ledger means the answers that follow have the offer too.
 */
export const QUOTE_LEDGERS_PAST_OFFER = 1;

/** The decimals of a Reflector fiat feed, which the guard's constructor requires of its oracle. */
export const ORACLE_DECIMALS = 14;
