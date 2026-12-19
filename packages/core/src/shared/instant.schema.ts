import { z } from 'zod';

/** A day (`2026-11-27`, midnight UTC) or a time with its offset (`2026-11-27T08:20:00Z`), read as a `Date`. */
export const instantSchema = z.union([z.iso.date(), z.iso.datetime({ offset: true })]).transform((text) => new Date(text));
