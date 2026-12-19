import { buildExportRow, buildHistoryRow, buildLatestQuotes, buildRunHealth, pagesOf } from '@fair-fx/db/testing';
import type { ApiPorts } from './ports.types.ts';

/** One minute after the run every built row belongs to started. */
export const NOW = new Date('2026-11-26T08:57:00.000Z');

/** Ports answering with one stored run, read at `NOW`, `overrides` on top. */
export function buildApiPorts(overrides: Partial<ApiPorts> = {}): ApiPorts {
  return {
    latestQuotes: () => Promise.resolve(buildLatestQuotes()),
    health: () => Promise.resolve(buildRunHealth()),
    history: () => Promise.resolve([buildHistoryRow()]),
    exportPages: () => pagesOf([buildExportRow()]),
    now: () => NOW,
    ...overrides,
  };
}
