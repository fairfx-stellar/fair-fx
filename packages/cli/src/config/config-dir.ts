import { CONFIG_DIR_VARIABLE, DEFAULT_CONFIG_DIR } from './config.constants.ts';

/** The config folder: `FAIRFX_CONFIG_DIR` from `env` when it is set and not blank, else the repo's `config/`. */
export function configDir(env: Readonly<Record<string, string | undefined>>): string {
  const dir = env[CONFIG_DIR_VARIABLE]?.trim();

  return dir === undefined || dir === '' ? DEFAULT_CONFIG_DIR : dir;
}
