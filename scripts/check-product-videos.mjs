import { spawnSync } from 'node:child_process';

const result = spawnSync(process.execPath, [
  '--test',
  '--test-name-pattern=11390 details show recorded facts, videos',
  'scripts/build-static-pages.test.mjs',
], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
