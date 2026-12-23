import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  classifyThreeImports,
  detectThreeImports,
  runSelfCheck,
} from '../scripts/engineering/check-no-new-pack-three.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const SCRIPT_PATH = path.join(REPO_ROOT, 'scripts/engineering/check-no-new-pack-three.mjs');
const ALLOWLIST_PATH = path.join(REPO_ROOT, 'docs/architecture_research/pack_three_allowlist.json');
// Wave 8D (e7714200) removed the final three exceptions and froze this baseline.
const EXPECTED_BASELINE_SHA = '6dc89d59';

test('check-no-new-pack-three --self-check passes all built-in fixture cases', () => {
  const stdout = execFileSync(process.execPath, [SCRIPT_PATH, '--self-check', '--json'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const summary = JSON.parse(stdout);
  assert.equal(summary.ok, true);
  assert.ok(summary.totalCases >= 6, `Expected at least 6 self-check cases, got ${summary.totalCases}`);
  assert.equal(summary.passedCases, summary.totalCases);
  assert.equal(summary.failedCases, 0);

  const direct = runSelfCheck();
  assert.equal(direct.ok, true);
  assert.equal(direct.passedCases, direct.totalCases);
});

test('check-no-new-pack-three --json reports zero new violations on current repository', () => {
  const stdout = execFileSync(process.execPath, [SCRIPT_PATH, '--json'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const report = JSON.parse(stdout);

  assert.equal(report.ok, true);
  assert.equal(report.baselineSha, EXPECTED_BASELINE_SHA);
  assert.equal(report.allowlistPath, 'docs/architecture_research/pack_three_allowlist.json');
  assert.equal(typeof report.scannedFiles, 'number');
  assert.ok(report.scannedFiles > 0, 'Expected scannedFiles > 0');
  assert.equal(typeof report.allowlistTotal, 'number');
  assert.equal(typeof report.allowlistMathOnly, 'number');
  assert.equal(typeof report.allowlistNamespace, 'number');
  assert.equal(report.allowlistMathOnly + report.allowlistNamespace, report.allowlistTotal);
  assert.equal(report.matchedAllowlistCount, report.allowlistTotal);
  assert.equal(report.matchedMathOnlyCount, report.allowlistMathOnly);
  assert.equal(report.matchedNamespaceCount, report.allowlistNamespace);
  assert.equal(report.staleAllowlistCount, 0);
  assert.equal(report.violationCount, 0);
  assert.deepEqual(report.violations, []);
});

test('pack_three_allowlist.json has valid schema, sorted paths, and exact counts', () => {
  const allowlist = JSON.parse(fs.readFileSync(ALLOWLIST_PATH, 'utf8'));

  assert.equal(allowlist.baselineSha, EXPECTED_BASELINE_SHA);
  assert.equal(allowlist.totalCount, 0);
  assert.equal(allowlist.mathOnlyCount, 0);
  assert.equal(allowlist.namespaceCount, 0);
  assert.ok(Array.isArray(allowlist.files));
  assert.equal(allowlist.totalCount, allowlist.files.length);
  assert.equal(allowlist.mathOnlyCount + allowlist.namespaceCount, allowlist.totalCount);

  const seen = new Set();
  for (let i = 0; i < allowlist.files.length; i += 1) {
    const entry = allowlist.files[i];
    assert.ok(entry.path.startsWith('src/content/packs/'), `Unexpected path: ${entry.path}`);
    assert.ok(entry.path.endsWith('.js'), `Unexpected non-js path: ${entry.path}`);
    assert.ok(
      entry.category === 'math_only' || entry.category === 'namespace_or_geometry',
      `Unexpected category: ${entry.category}`
    );
    assert.equal(seen.has(entry.path), false, `Duplicate allowlist path: ${entry.path}`);
    seen.add(entry.path);
    if (i > 0) {
      assert.ok(
        allowlist.files[i - 1].path < entry.path,
        `Allowlist not strictly sorted at index ${i}: ${allowlist.files[i - 1].path} vs ${entry.path}`
      );
    }
  }
});

test('detectThreeImports and classifyThreeImports handle comments, subpaths, and categories', () => {
  const commentOnly = [
    "// import { Vector3 } from 'three';",
    "/* import * as THREE from 'three'; require('three'); */",
    "export const ok = true;",
  ].join('\n');
  assert.deepEqual(detectThreeImports(commentOnly), []);

  const mathHits = detectThreeImports("import { Vector3, Quaternion, Euler } from 'three';\n");
  assert.equal(mathHits.length, 1);
  assert.equal(classifyThreeImports(mathHits).category, 'math_only');

  const geomHits = detectThreeImports("import { BufferGeometry } from 'three';\n");
  assert.equal(geomHits.length, 1);
  assert.equal(classifyThreeImports(geomHits).category, 'namespace_or_geometry');

  const subpathHits = detectThreeImports("import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';\n");
  assert.equal(subpathHits.length, 1);
  assert.equal(classifyThreeImports(subpathHits).category, 'namespace_or_geometry');
});
