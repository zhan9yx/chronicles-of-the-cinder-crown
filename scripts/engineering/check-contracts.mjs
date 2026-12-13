#!/usr/bin/env node
/**
 * @file scripts/engineering/check-contracts.mjs
 * WP-00-02 Frozen Contract Integrity & SHA-256 Lock Gate.
 *
 * Verifies:
 *   - src/contracts/contract-lock.json exists, is valid JSON, and matches
 *     CONTRACT_VERSION, canonical units/coordinates, stateOwnership, and assetBudgets
 *     via validateContractLock() from src/contracts/validators.js.
 *   - Every required contract file (18 .d.ts + validators.js) exists on disk with
 *     exact matching SHA-256 digest and byte length, with zero untracked files.
 *   - Every .d.ts file upholds zero-emoji / zero-spaced-middle-dot text hygiene and
 *     valid cross-contract relative imports.
 *   - src/registry/PolymorphicBaseClasses.js (when present) exports all 26 frozen
 *     POLYMORPHIC_BASE_CLASSES.
 *
 * Usage:
 *   node scripts/engineering/check-contracts.mjs [--root <dir>] [--contracts-dir <dir>] [--lock <file>] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

import {
  CONTRACT_VERSION,
  POLYMORPHIC_BASE_CLASSES,
  validateContractLock,
  validateTextHygiene,
} from '../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../..');

export const REQUIRED_CONTRACT_FILES = Object.freeze([
  'AssetPackContract.d.ts',
  'Assets.d.ts',
  'Character.d.ts',
  'Combat.d.ts',
  'Commands.d.ts',
  'Economy.d.ts',
  'Events.d.ts',
  'Features.d.ts',
  'Input.d.ts',
  'Interaction.d.ts',
  'Lifecycle.d.ts',
  'Multiplayer.d.ts',
  'Performance.d.ts',
  'Rig.d.ts',
  'Save.d.ts',
  'Spatial.d.ts',
  'Time.d.ts',
  'UI.d.ts',
  'validators.js',
]);

function collectContractFiles(contractsDir) {
  const results = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(abs);
      } else if (entry.isFile()) {
        const rel = path.relative(contractsDir, abs).split(path.sep).join('/');
        if (rel !== 'contract-lock.json') {
          results.push(rel);
        }
      }
    }
  }
  walk(contractsDir);
  results.sort();
  return results;
}

/**
 * Run complete frozen contract verification.
 */
export function checkContracts(options = {}) {
  const repoRoot = path.resolve(options.root || DEFAULT_REPO_ROOT);
  const contractsDir = path.resolve(options.contractsDir || path.join(repoRoot, 'src/contracts'));
  const lockPath = path.resolve(options.lock || path.join(contractsDir, 'contract-lock.json'));
  const polyBasePath = path.join(repoRoot, 'src/registry/PolymorphicBaseClasses.js');

  const errors = [];
  const stats = {
    contractVersion: CONTRACT_VERSION,
    lockedFilesCount: 0,
    verifiedFilesCount: 0,
    polymorphicClassesVerified: 0,
  };

  if (!fs.existsSync(contractsDir) || !fs.statSync(contractsDir).isDirectory()) {
    errors.push({
      path: contractsDir,
      code: 'MISSING_CONTRACTS_DIR',
      message: `Contracts directory does not exist: ${contractsDir}`,
    });
    return { ok: false, errors, stats };
  }

  if (!fs.existsSync(lockPath)) {
    errors.push({
      path: lockPath,
      code: 'MISSING_CONTRACT_LOCK',
      message: `Missing contract lock file: ${lockPath}`,
    });
    return { ok: false, errors, stats };
  }

  let lock;
  try {
    lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
  } catch (err) {
    errors.push({
      path: lockPath,
      code: 'INVALID_LOCK_JSON',
      message: `Failed to parse contract-lock.json: ${err.message}`,
    });
    return { ok: false, errors, stats };
  }

  stats.lockedFilesCount = lock?.files ? Object.keys(lock.files).length : 0;

  // Verify every required contract file is listed in lock.files
  for (const reqFile of REQUIRED_CONTRACT_FILES) {
    if (!lock?.files || !(reqFile in lock.files)) {
      errors.push({
        path: `files.${reqFile}`,
        code: 'REQUIRED_CONTRACT_NOT_LOCKED',
        message: `Required contract file "${reqFile}" is missing from contract-lock.json`,
      });
    }
  }

  // Compute real SHA-256 digests and byte sizes for all files on disk under contractsDir
  const onDiskFiles = collectContractFiles(contractsDir);
  const actualDigests = {};
  const actualBytes = {};

  for (const relName of onDiskFiles) {
    const absPath = path.join(contractsDir, relName);
    const buf = fs.readFileSync(absPath);
    actualDigests[relName] = crypto.createHash('sha256').update(buf).digest('hex');
    actualBytes[relName] = buf.byteLength;

    if (lock?.files?.[relName] && lock.files[relName].bytes !== buf.byteLength) {
      errors.push({
        path: `files.${relName}.bytes`,
        code: 'BYTE_SIZE_MISMATCH',
        message: `Byte size mismatch for ${relName}: locked ${lock.files[relName].bytes} !== actual ${buf.byteLength}`,
      });
    }

    if (relName.endsWith('.d.ts')) {
      const text = buf.toString('utf8');
      const hygiene = validateTextHygiene(text, relName);
      if (!hygiene.ok) {
        errors.push(...hygiene.errors);
      }
      // Verify relative cross-contract imports point to real .d.ts files
      const importMatches = text.matchAll(/from\s+['"]\.\/([A-Za-z0-9_-]+)\.js['"]/g);
      for (const m of importMatches) {
        const target = path.join(contractsDir, `${m[1]}.d.ts`);
        if (!fs.existsSync(target)) {
          errors.push({
            path: relName,
            code: 'BROKEN_CONTRACT_IMPORT',
            message: `${relName} imports ./${m[1]}.js but ${m[1]}.d.ts does not exist`,
          });
        }
      }
    }
  }

  // Run canonical lock validator from src/contracts/validators.js
  const lockRes = validateContractLock(lock, actualDigests);
  if (!lockRes.ok) {
    errors.push(...lockRes.errors);
  }
  stats.verifiedFilesCount = onDiskFiles.length;

  // Verify PolymorphicBaseClasses.js matches the 26 frozen base classes (when present)
  if (options.checkPolymorphicBase !== false && fs.existsSync(polyBasePath)) {
    const polySource = fs.readFileSync(polyBasePath, 'utf8');
    const foundClasses = [
      ...polySource.matchAll(/^export\s+class\s+([A-Za-z0-9_]+)\s+extends\s+/gm),
    ].map((m) => m[1]);
    const foundSet = new Set(foundClasses);
    stats.polymorphicClassesVerified = foundSet.size;

    for (const expectedCls of POLYMORPHIC_BASE_CLASSES) {
      if (!foundSet.has(expectedCls)) {
        errors.push({
          path: 'src/registry/PolymorphicBaseClasses.js',
          code: 'MISSING_POLYMORPHIC_BASE_CLASS',
          message: `Expected polymorphic base class "${expectedCls}" missing from PolymorphicBaseClasses.js`,
        });
      }
    }
    if (foundSet.size !== POLYMORPHIC_BASE_CLASSES.length) {
      errors.push({
        path: 'src/registry/PolymorphicBaseClasses.js',
        code: 'POLYMORPHIC_BASE_CLASS_COUNT_DRIFT',
        message: `Expected ${POLYMORPHIC_BASE_CLASSES.length} concrete polymorphic base classes, found ${foundSet.size}`,
      });
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    stats,
  };
}

function parseCliArgs(argv) {
  const opts = {
    root: DEFAULT_REPO_ROOT,
    contractsDir: null,
    lock: null,
    json: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--root' && argv[i + 1]) {
      opts.root = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--contracts-dir' && argv[i + 1]) {
      opts.contractsDir = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--lock' && argv[i + 1]) {
      opts.lock = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--json') {
      opts.json = true;
    }
  }
  return opts;
}

function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  const result = checkContracts(opts);

  if (opts.json) {
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  } else if (result.ok) {
    console.log(
      `[check-contracts] PASS: contractVersion=${result.stats.contractVersion}, ` +
        `${result.stats.verifiedFilesCount}/${result.stats.lockedFilesCount} locked files verified via SHA-256` +
        (result.stats.polymorphicClassesVerified > 0
          ? `, ${result.stats.polymorphicClassesVerified} polymorphic base classes aligned.`
          : '.')
    );
  } else {
    console.error(`[check-contracts] FAIL: ${result.errors.length} contract integrity error(s):`);
    for (const err of result.errors) {
      console.error(`  - [${err.code}] ${err.path}: ${err.message}`);
    }
  }

  process.exit(result.ok ? 0 : 1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
