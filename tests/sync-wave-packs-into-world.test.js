/**
 * @file tests/sync-wave-packs-into-world.test.js
 * Unit and idempotency tests for scripts/export/sync-wave-packs-into-world.mjs
 * and docs/subsystems/world_catalog_and_pack_registry.md.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  validateAssetPackDescriptor,
  validateTextHygiene,
} from '../src/contracts/validators.js';
import { validateManifest } from '../src/content/packs/PackRegistry.js';
import {
  DEFAULT_MANIFEST_REL,
  DEFAULT_REPO_ROOT,
  discoverPacksOnDisk,
  buildManifestSyncPlan,
  buildBiomeExpansionCatalog,
  applySyncPlan,
} from '../scripts/export/sync-wave-packs-into-world.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const SCRIPT_PATH = path.join(REPO_ROOT, 'scripts/export/sync-wave-packs-into-world.mjs');
const DOC_PATH = path.join(REPO_ROOT, 'docs/subsystems/world_catalog_and_pack_registry.md');
const TEST_PATH = __filename;

test('discoverPacksOnDisk finds >= 25 valid git-tracked Wave 2-9 packs passing contract validation', async () => {
  const discovery = await discoverPacksOnDisk({
    repoRoot: DEFAULT_REPO_ROOT,
    onlyGitTracked: true,
  });

  assert.ok(
    discovery.packs.length >= 25,
    `Expected >= 25 valid unregistered tracked packs, found ${discovery.packs.length}`
  );
  assert.equal(discovery.importErrors.length, 0, `Unexpected import errors: ${JSON.stringify(discovery.importErrors)}`);
  assert.equal(discovery.duplicatePackIds.length, 0, `Unexpected duplicate packIds: ${JSON.stringify(discovery.duplicatePackIds)}`);
  assert.equal(discovery.duplicateAssetIds.length, 0, `Unexpected duplicate assetIds: ${JSON.stringify(discovery.duplicateAssetIds)}`);

  for (const pack of discovery.packs) {
    const res = validateAssetPackDescriptor(pack.descriptor);
    assert.equal(
      res.ok,
      true,
      `Pack ${pack.packId} (${pack.relPath}) failed validateAssetPackDescriptor: ${JSON.stringify(res.errors)}`
    );
  }
});

test('buildManifestSyncPlan preserves existing manifest entries verbatim and appends unique valid packs', async () => {
  const manifestPath = path.join(REPO_ROOT, DEFAULT_MANIFEST_REL);
  const originalRaw = fs.readFileSync(manifestPath, 'utf8');
  const originalManifest = JSON.parse(originalRaw);

  const discovery = await discoverPacksOnDisk({ repoRoot: REPO_ROOT, onlyGitTracked: true });
  const plan = await buildManifestSyncPlan({ repoRoot: REPO_ROOT, manifestPath, discovery });

  assert.equal(plan.validation.ok, true);
  assert.equal(plan.existingPackCount, originalManifest.packs.length);
  assert.equal(
    plan.nextManifest.packs.length,
    originalManifest.packs.length + plan.addedPacks.length
  );

  // Existing entries must be preserved bit-for-bit in exact original order.
  for (let i = 0; i < originalManifest.packs.length; i += 1) {
    assert.equal(
      JSON.stringify(plan.nextManifest.packs[i]),
      JSON.stringify(originalManifest.packs[i]),
      `Existing manifest entry at index ${i} (${originalManifest.packs[i].packId}) was mutated`
    );
  }

  // Added packs must be sorted deterministically by ASCII packId.
  const addedIds = plan.addedPacks.map((p) => p.packId);
  const sortedAddedIds = [...addedIds].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  assert.deepEqual(addedIds, sortedAddedIds);

  // Zero duplicate packIds and valid PackRegistry schema.
  const allPackIds = plan.nextManifest.packs.map((p) => p.packId);
  assert.equal(new Set(allPackIds).size, allPackIds.length);
  assert.equal(validateManifest(plan.nextManifest).ok, true);

  // Confirm live repo manifest.json was not mutated.
  assert.equal(fs.readFileSync(manifestPath, 'utf8'), originalRaw);
});

test('buildBiomeExpansionCatalog emits deterministic non-empty sub_biome, polity, domain, and asset indices', async () => {
  const discovery = await discoverPacksOnDisk({ repoRoot: REPO_ROOT, onlyGitTracked: true });
  const catalogA = await buildBiomeExpansionCatalog({ repoRoot: REPO_ROOT, discovery });
  const catalogB = await buildBiomeExpansionCatalog({ repoRoot: REPO_ROOT, discovery });

  assert.equal(JSON.stringify(catalogA), JSON.stringify(catalogB));
  assert.equal(catalogA.schemaVersion, 1);
  assert.equal(catalogA.canonicalSubBiomes.length, 12);
  assert.ok(catalogA.summary.packCount >= 25);
  assert.ok(catalogA.summary.assetCount >= 100);
  assert.ok(Object.keys(catalogA.by_sub_biome).length > 0);
  assert.ok(Object.keys(catalogA.by_polity).length > 0);
  assert.ok(Object.keys(catalogA.by_domain).length > 0);

  for (const mapName of ['by_sub_biome', 'by_polity', 'by_domain']) {
    const mapObj = catalogA[mapName];
    const keys = Object.keys(mapObj);
    const sortedKeys = [...keys].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    assert.deepEqual(keys, sortedKeys, `${mapName} keys must be ASCII sorted`);
    for (const key of keys) {
      const vals = mapObj[key];
      assert.ok(Array.isArray(vals) && vals.length > 0, `${mapName}.${key} must be non-empty`);
      assert.equal(new Set(vals).size, vals.length, `${mapName}.${key} must contain unique IDs`);
      const sortedVals = [...vals].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      assert.deepEqual(vals, sortedVals, `${mapName}.${key} values must be ASCII sorted`);
    }
  }

  // Zero duplicate asset IDs across all registered packs in catalog.
  const allIndexedIds = Object.values(catalogA.packs).flatMap((p) => p.assetIds);
  assert.equal(new Set(allIndexedIds).size, allIndexedIds.length);
  assert.equal(allIndexedIds.length, Object.keys(catalogA.assets).length);
});

test('CLI --write into a temp directory is idempotent and --check passes on second run', () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test_sync_wave_packs_'));
  try {
    const tempManifest = path.join(tempDir, 'manifest.json');
    const tempCatalog = path.join(tempDir, 'wave_expansion_biome_catalog_v1.json');
    fs.copyFileSync(path.join(REPO_ROOT, DEFAULT_MANIFEST_REL), tempManifest);

    // First write creates catalog and appends tracked valid packs.
    execFileSync(
      process.execPath,
      [
        SCRIPT_PATH,
        '--write',
        '--only-git-tracked',
        '--manifest',
        tempManifest,
        '--out',
        tempCatalog,
      ],
      { cwd: REPO_ROOT, encoding: 'utf8' }
    );

    const manifestAfterFirst = fs.readFileSync(tempManifest, 'utf8');
    const catalogAfterFirst = fs.readFileSync(tempCatalog, 'utf8');
    assert.equal(validateManifest(JSON.parse(manifestAfterFirst)).ok, true);

    // --check must exit 0 immediately after --write.
    execFileSync(
      process.execPath,
      [
        SCRIPT_PATH,
        '--check',
        '--only-git-tracked',
        '--manifest',
        tempManifest,
        '--out',
        tempCatalog,
      ],
      { cwd: REPO_ROOT, encoding: 'utf8' }
    );

    // Second --write must produce 0 diff.
    const secondWriteOut = execFileSync(
      process.execPath,
      [
        SCRIPT_PATH,
        '--write',
        '--only-git-tracked',
        '--json',
        '--manifest',
        tempManifest,
        '--out',
        tempCatalog,
      ],
      { cwd: REPO_ROOT, encoding: 'utf8' }
    );
    const parsedOut = JSON.parse(secondWriteOut);
    assert.equal(parsedOut.applyResult.manifestChanged, false);
    assert.equal(parsedOut.applyResult.catalogChanged, false);
    assert.equal(parsedOut.applyResult.manifestWritten, false);
    assert.equal(parsedOut.applyResult.catalogWritten, false);
    assert.equal(fs.readFileSync(tempManifest, 'utf8'), manifestAfterFirst);
    assert.equal(fs.readFileSync(tempCatalog, 'utf8'), catalogAfterFirst);

    // applySyncPlan dryRun mode leaves files untouched.
    const dryRes = applySyncPlan(
      { nextManifest: JSON.parse(manifestAfterFirst), manifestPath: tempManifest },
      { catalog: JSON.parse(catalogAfterFirst), catalogPath: tempCatalog, dryRun: true }
    );
    assert.equal(dryRes.manifestWritten, false);
    assert.equal(dryRes.catalogWritten, false);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test('all 3 Wave 10F-1 files satisfy zero spaced middle-dot and zero Unicode emoji hygiene', () => {
  for (const filePath of [SCRIPT_PATH, DOC_PATH, TEST_PATH]) {
    const content = fs.readFileSync(filePath, 'utf8');
    const hygiene = validateTextHygiene(content, path.basename(filePath));
    assert.equal(
      hygiene.ok,
      true,
      `Hygiene violation in ${path.basename(filePath)}: ${JSON.stringify(hygiene.errors)}`
    );
  }
});
