#!/usr/bin/env node
import process, { stderr, stdout } from 'node:process';
import {
  errorMessageWithCause,
  liveGuardPorts,
  liveGuardWritePorts,
  liveQuotePorts,
  liveSwapPorts,
  quoteVenues,
} from '@fair-fx/sdk';
import { loadConfig } from '@fair-fx/sdk/node';
import { configDir } from './config/index.ts';
import { cliSigner, parseGuardCommand, runGuardCommand } from './guard/index.ts';
import { parseQuoteCommand, QUOTE_COMMAND, quoteLines } from './quote/index.ts';

// fairfx quote: reads mainnet or testnet, prints one line per venue, sends nothing.
// fairfx policy show, floor, check: read the network's fx_guard by simulation, send nothing.
// fairfx policy set, swap: sign with FAIRFX_SECRET_KEY and send, on testnet only. A refusal by the guard
// exits with 1, like any error, and prints REFUSED on stdout instead of `fairfx:` on stderr.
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
    const ports = {
      read: () => liveGuardPorts(config.endpoints),
      write: () => cliSigner(process.env, args.network, (signer) => liveGuardWritePorts(config.endpoints, signer)),
      swap: () => cliSigner(process.env, args.network, (signer) => liveSwapPorts(config.endpoints, signer)),
    };
    const result = await runGuardCommand(ports, config.pairs, args);
    stdout.write(`${result.lines.join('\n')}\n`);
    process.exitCode = result.refused ? 1 : 0;
  }
} catch (error) {
  stderr.write(`fairfx: ${errorMessageWithCause(error)}\n`);
  process.exitCode = 1;
}
