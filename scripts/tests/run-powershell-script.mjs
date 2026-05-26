#!/usr/bin/env node

import { spawnSync } from 'node:child_process';

const [, , scriptPath, ...scriptArgs] = process.argv;

if (!scriptPath) {
  console.error('Usage: node scripts/tests/run-powershell-script.mjs <script> [args...]');
  process.exit(1);
}

const attempts =
  process.platform === 'win32'
    ? [
        { bin: 'pwsh.exe', args: ['-NoProfile', '-File', scriptPath, ...scriptArgs] },
        {
          bin: 'powershell.exe',
          args: ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', scriptPath, ...scriptArgs],
        },
      ]
    : [{ bin: 'pwsh', args: ['-NoProfile', '-File', scriptPath, ...scriptArgs] }];

let lastError = null;

for (const attempt of attempts) {
  const result = spawnSync(attempt.bin, attempt.args, { stdio: 'inherit' });
  if (!result.error) {
    process.exit(result.status ?? 0);
  }
  if (result.error.code !== 'ENOENT') {
    lastError = result.error;
    break;
  }
  lastError = result.error;
}

console.error(`Unable to run PowerShell script: ${scriptPath}`);
if (lastError) {
  console.error(lastError.message);
}
process.exit(1);
