import process, { stderr, stdout } from 'node:process';
import { loadConfig } from '@fair-fx/core/node';
import { openDatabase } from '@fair-fx/db';
import { readExport } from '@fair-fx/db/reads';
import { parseCollectorEnv } from './env/index.ts';
import { exportQuery, parseExportArgs, streamChunkWriter, writeExport } from './export/index.ts';
import { failureLogLine, LogEvent, writeLogLine } from './log/index.ts';

// The stored quotes of one pair in [--from, --to) as CSV on stdout. Log lines go to stderr.
try {
  const args = parseExportArgs(process.argv.slice(2));
  const env = parseCollectorEnv(process.env);
  const config = await loadConfig(env.configDir, env.network);
  const query = exportQuery(config.pairs, args);
  const database = openDatabase(env.databaseUrl);
  const logDatabaseError = (error: unknown) => writeLogLine(stderr, failureLogLine(LogEvent.DatabaseError, error));
  database.on('error', logDatabaseError);
  try {
    const rows = await writeExport(readExport(database, query), streamChunkWriter(stdout));
    writeLogLine(stderr, {
      event: LogEvent.Export,
      pair: query.pair,
      from: query.from.toISOString(),
      to: query.to.toISOString(),
      rows,
    });
  } finally {
    await database.end().catch(logDatabaseError);
  }
} catch (error) {
  writeLogLine(stderr, failureLogLine(LogEvent.ExportFailed, error));
  process.exitCode = 1;
}
