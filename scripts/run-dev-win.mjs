#!/usr/bin/env node

import { existsSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function toForwardSlashes(input) {
  return input.replace(/\\/g, '/');
}

function collectCandidates() {
  const candidates = [];

  if (process.env.OPENHUMAN_GIT_BASH) {
    candidates.push(process.env.OPENHUMAN_GIT_BASH);
  }

  const programFiles = process.env.ProgramFiles || 'C:\\Program Files';
  const programFilesX86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
  candidates.push(path.join(programFiles, 'Git', 'bin', 'bash.exe'));
  candidates.push(path.join(programFilesX86, 'Git', 'bin', 'bash.exe'));

  const where = spawnSync('where.exe', ['bash.exe'], { encoding: 'utf8' });
  if (where.status === 0) {
    for (const line of where.stdout.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (trimmed) {
        candidates.push(trimmed);
      }
    }
  }

  return [...new Set(candidates)];
}

function resolveBashExe() {
  for (const candidate of collectCandidates()) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

if (process.platform !== 'win32') {
  console.error('[run-dev-win] This wrapper is intended for Windows only.');
  process.exit(1);
}

const bashExe = resolveBashExe();
if (!bashExe) {
  console.error('[run-dev-win] Git Bash not found. Install Git for Windows or set OPENHUMAN_GIT_BASH.');
  process.exit(1);
}

const mode = process.argv[2] ?? 'dev';
if (!['dev', 'build'].includes(mode)) {
  console.error(`[run-dev-win] Unsupported mode: ${mode}`);
  console.error('[run-dev-win] Usage: node ../scripts/run-dev-win.mjs [dev|build]');
  process.exit(1);
}

const scriptPath = toForwardSlashes(path.join(__dirname, 'run-dev-win.sh'));
const child = spawn(bashExe, [scriptPath], {
  stdio: 'inherit',
  shell: false,
  env: {
    ...process.env,
    OPENHUMAN_WIN_MODE: mode,
  },
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});

child.on('error', (error) => {
  console.error(`[run-dev-win] Failed to start Git Bash: ${error.message}`);
  process.exit(1);
});
