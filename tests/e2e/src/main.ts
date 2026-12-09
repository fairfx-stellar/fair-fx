import process, { stderr, stdout } from 'node:process';
import { errorMessageWithCause, Network } from '@fair-fx/core';
import { loadConfig } from '@fair-fx/core/node';
import { liveCasePorts, matrixTable, ORACLE_CASES, RULE_CASES, runMatrix, runSubject, Verdict } from './matrix/index.ts';
import { CONFIG_DIR, runNetwork, startOracleRun, startRun } from './run/index.ts';

// One run of the rule matrix on testnet: fresh accounts, tokens and oracle copy, every case, then the table.
try {
  const config = await loadConfig(CONFIG_DIR, Network.Testnet);
  const run = await startRun(runNetwork(config.endpoints));
  const oracleRun = await startOracleRun(run);
  stderr.write(`e2e: user ${run.user.account}, tokens ${run.key.assetIn} to ${run.key.assetOut}\n`);
  stderr.write(`e2e: oracle copy ${oracleRun.oracleId}, guard copy ${oracleRun.guardId}\n`);

  const results = [
    ...(await runMatrix(liveCasePorts(run), runSubject(run), RULE_CASES)),
    ...(await runMatrix(liveCasePorts(oracleRun), runSubject(oracleRun), ORACLE_CASES)),
  ];
  stdout.write(`${matrixTable(results)}\n`);
  process.exitCode = results.every((result) => result.verdict === Verdict.Pass) ? 0 : 1;
} catch (error) {
  stderr.write(`e2e: ${errorMessageWithCause(error)}\n`);
  process.exitCode = 1;
}
