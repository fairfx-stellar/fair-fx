import { fileURLToPath } from 'node:url';

/** The repo's `config/` folder, found from this file in `src/config/` or `dist/config/` of the CLI. */
export const DEFAULT_CONFIG_DIR = fileURLToPath(new URL('../../../../config', import.meta.url));

/** The variable that points the CLI at another config folder. */
export const CONFIG_DIR_VARIABLE = 'FAIRFX_CONFIG_DIR';
