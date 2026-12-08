#!/usr/bin/env node
import process, { stderr, stdout } from 'node:process';
import { errorMessageWithCause, liveGuardPorts, liveQuotePorts, quoteVenues } from '@fair-fx/sdk';
import { loadConfig } from '@fair-fx/sdk/node';
import { configDir } from './config/index.ts';
import { parseGuardCommand, runGuardCommand } from './guard/index.ts';
import { parseQuoteCommand, QUOTE_COMMAND, quoteLines } from './quote/index.ts';

// fairfx quote: reads mainnet or testnet, prints one line per venue, sends nothing.
// fairfx policy show, floor, check: read the network's fx_guard by simulation, send nothing. A refusal
// by the guard exits with 1, like any error, and prints REFUSED on stdout instead of `fairfx:` on stderr.
const argv = process.argv.slice(2);
try {
  if (argv[0] === QUOTE_COMMAND) {
    const args = parseQuoteCommand(argv);
    const config = await loadConfig(configDir(process.env), args.network);
    const report = await quoteVenues(liveQuotePorts(config.endpoints), config.pairs, args);
    stdout.write(`${quoteLines(report).join('\n')}\n`);
  } else {
    const args = parseGuardCommand(argv);
    const config = await loadConfig(configDir(process.env), args.network);
    const result = await runGuardCommand(liveGuardPorts(config.endpoints), config.pairs, args);
    stdout.write(`${result.lines.join('\n')}\n`);
    process.exitCode = result.refused ? 1 : 0;
  }
} catch (error) {
  stderr.write(`fairfx: ${errorMessageWithCause(error)}\n`);
  process.exitCode = 1;
}
