import type { CodeSample } from './docs.types.ts';

/** A command of one line with a line for each of its flags, as a phone shows it. It still runs when it is copied. */
export function narrowCommand(command: string): string {
  return command.replace(/ (--[a-z-]+ )/g, ' \\\n  $1');
}

/** How a phone shows `sample`: its own version, a command with a line per flag, or the same. */
export function phoneSample({ title, code, language, phone }: CodeSample): { readonly title: string; readonly code: string } {
  if (phone !== undefined) {
    return phone;
  }

  return { title, code: language === 'shell' && !code.includes('\n') ? narrowCommand(code) : code };
}
