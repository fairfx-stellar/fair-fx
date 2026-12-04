#!/usr/bin/env node
import process, { stderr, stdout } from 'node:process';
import { errorMessageWithCause, liveQuotePorts, quoteVenues } from '@fair-fx/sdk';
import { loadConfig } from '@fair-fx/sdk/node';
import { configDir } from './config/index.ts';
import { parseQuoteCommand, quoteLines } from './quote/index.ts';

// fairfx quote: reads mainnet or testnet, prints one line per venue, sends nothing.
try {
  const args = parseQuoteCommand(process.argv.slice(2));
  const config = await loadConfig(configDir(process.env), args.network);
  const report = await quoteVenues(liveQuotePorts(config.endpoints), config.pairs, args);
  stdout.write(`${quoteLines(report).join('\n')}\n`);
} catch (error) {
  stderr.write(`fairfx: ${errorMessageWithCause(error)}\n`);
  process.exitCode = 1;
}
