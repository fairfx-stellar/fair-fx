import { RequestError } from './request.error.ts';

/** `value` when it is a whole number of zero or more. Throws a RequestError naming `name` otherwise. */
export function requestWholeNumber(value: number, name: string): number {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RequestError(`${name} ${value} is not a whole number of zero or more`);
  }

  return value;
}
