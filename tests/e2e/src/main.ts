import process, { stderr, stdout } from 'node:process';
import { errorMessageWithCause, Network } from '@fair-fx/core';
import { loadConfig } from '@fair-fx/core/node';
import { liveCasePorts, matrixTable, RULE_CASES, runMatrix, runSubject, Verdict } from './matrix/index.ts';
import { CONFIG_DIR, runNetwork, startRun } from './run/index.ts';

// One run of the rule matrix on testnet: fresh accounts and tokens, every case, then the table.
try {
  const config = await loadConfig(CONFIG_DIR, Network.Testnet);
  const run = await startRun(runNetwork(config.endpoints));
  stderr.write(`e2e: user ${run.user.account}, tokens ${run.key.assetIn} to ${run.key.assetOut}\n`);

  const results = await runMatrix(liveCasePorts(run), runSubject(run), RULE_CASES);
  stdout.write(`${matrixTable(results)}\n`);
  process.exitCode = results.every((result) => result.verdict === Verdict.Pass) ? 0 : 1;
} catch (error) {
  stderr.write(`e2e: ${errorMessageWithCause(error)}\n`);
  process.exitCode = 1;
}
