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
