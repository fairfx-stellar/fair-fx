import { once } from 'node:events';
import type { Writable } from 'node:stream';
import type { ChunkWriter } from './export.types.ts';

/** Writes to `stream`, waiting for it to drain when its buffer is full, so a large export is not held in memory. */
export function streamChunkWriter(stream: Writable): ChunkWriter {
  return async (chunk) => {
    if (!stream.write(chunk)) {
      await once(stream, 'drain');
    }
  };
}
