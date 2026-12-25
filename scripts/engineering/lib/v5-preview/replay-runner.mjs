/**
 * @file scripts/engineering/lib/v5-preview/replay-runner.mjs
 * Deterministic programmatic driver for V5-04 Offline CPU PBR Material &
 * Lighting Diagnostic Replay (used by both tooling and tests/v5_04).
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseAovList } from './provenance.mjs';

const DEFAULT_ROOT = fileURLToPath(new URL('../../../../', import.meta.url));

function runOrThrow(cmd, argv, cwd) {
  const res = spawnSync(cmd, argv, { cwd, encoding: 'utf8' });
  if (res.error) throw res.error;
  if (res.status !== 0) {
    throw new Error(`${cmd} ${argv.join(' ')} failed (${res.status}):\nSTDOUT:\n${res.stdout}\nSTDERR:\n${res.stderr}`);
  }
  return res;
}

export function runV5OfflineReplay({
  snapshotDir,
  outDir,
  shots = [],
  width = 1920,
  height = 1080,
  scale = 1,
  aovs = 'all',
  disableFrustumCull = false,
  strictV5 = false,
  legacyV1 = false,
  repoRoot = DEFAULT_ROOT,
}) {
  const aovList = parseAovList(Array.isArray(aovs) ? aovs.join(',') : aovs);
  const absSnap = path.resolve(snapshotDir);
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'v5-04-replay-'));
  try {
    const inputDir = path.join(tmp, 'input');
    const packArgs = [
      'scripts/engineering/render-round4-cpu-input.mjs',
      '--snapshot-dir', absSnap,
      '--out-dir', inputDir,
      '--width', String(width),
      '--height', String(height),
    ];
    if (shots.length) packArgs.push('--shots', shots.join(','));
    if (disableFrustumCull) packArgs.push('--disable-frustum-cull');
    if (strictV5) packArgs.push('--strict-v5');
    if (legacyV1) packArgs.push('--legacy-v1');
    runOrThrow(process.execPath, packArgs, repoRoot);

    const pyBin = process.env.SEED_PROOF_PYTHON || 'python3';
    const pyArgs = [
      'scripts/engineering/render-round4-cpu.py',
      '--input', inputDir,
      '--out', absOut,
      '--scale', String(scale),
      '--aovs', aovList.join(','),
      ...shots,
    ];
    runOrThrow(pyBin, pyArgs, repoRoot);

    const resolvedShots = shots.length
      ? shots
      : fs.readdirSync(inputDir).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort();

    const results = {};
    for (const id of resolvedShots) {
      const provPath = path.join(absOut, `${id}.provenance.json`);
      const provenance = JSON.parse(fs.readFileSync(provPath, 'utf8'));
      results[id] = {
        provenancePath: provPath,
        provenance,
      };
    }
    return { shots: resolvedShots, outDir: absOut, results };
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
