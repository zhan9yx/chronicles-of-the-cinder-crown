import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_REGISTRY_PATH,
  MAX_REGISTRY_BYTES,
  REQUIRED_CATEGORIES,
  buildFullCatalogRegistry,
  extractPackEntries,
  serializeFullCatalogRegistry,
} from '../scripts/export/build-full-catalog-registry.mjs';
import {
  DEFAULT_BAKE_CACHE_FILENAME,
  DEFAULT_BAKE_CHUNK_SIZE,
  bakeCatalogBundle,
  discoverFullCatalogTargets,
} from '../scripts/export/bake-catalog.mjs';
import { inspectGlb } from '../scripts/export/lib/glb-writer.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const BAKER_CLI = path.join(REPO_ROOT, 'scripts', 'export', 'bake-catalog.mjs');

const EXPECTED_CATEGORY_COUNT = 16;
const EXPECTED_ENTRY_COUNT = 3067;
const EXPECTED_PACK_COUNT = 120;
const REQUIRED_ENTRY_FIELDS = [
  'id',
  'category',
  'packId',
  'culture',
  'biome',
  'tags',
  'slot',
  'roomKit',
  'sizeClass',
  'boundsM',
  'voxelSizeM',
  'hasFluidContainers',
  'hasClothParts',
  'worldBakeRoute',
  'glbRelPath',
  'metaRelPath',
];

test('full_catalog_registry.json indexes 3,067 canonical entries across 16 categories in < 2 MB', () => {
  assert.equal(fs.existsSync(DEFAULT_REGISTRY_PATH), true, 'godot/data/full_catalog_registry.json must exist');
  const raw = fs.readFileSync(DEFAULT_REGISTRY_PATH, 'utf8');
  const bytes = Buffer.byteLength(raw, 'utf8');
  assert.ok(bytes > 0 && bytes < MAX_REGISTRY_BYTES, `Registry size ${bytes} bytes must be strictly < 2 MB`);

  const reg = JSON.parse(raw);
  assert.equal(reg.schemaVersion, 1);
  assert.equal(reg.packCount, EXPECTED_PACK_COUNT);
  assert.equal(reg.totalEntries, EXPECTED_ENTRY_COUNT);
  assert.equal(reg.entries.length, EXPECTED_ENTRY_COUNT);
  assert.equal(reg.categoryCount, EXPECTED_CATEGORY_COUNT);
  assert.equal(reg.categories.length, EXPECTED_CATEGORY_COUNT);

  for (const cat of REQUIRED_CATEGORIES) {
    assert.ok(reg.categories.includes(cat), `Missing category ${cat}`);
    assert.ok(reg.categoryCounts[cat] > 0, `Category ${cat} must have > 0 entries`);
  }

  let prevId = '';
  const seen = new Set();
  const recomputedCounts = {};
  for (const entry of reg.entries) {
    for (const field of REQUIRED_ENTRY_FIELDS) {
      assert.ok(Object.prototype.hasOwnProperty.call(entry, field), `Entry ${entry.id} missing field ${field}`);
    }
    assert.equal(typeof entry.id, 'string');
    assert.ok(entry.id.length > 0);
    assert.equal(seen.has(entry.id), false, `Duplicate ID ${entry.id}`);
    seen.add(entry.id);
    if (prevId) {
      assert.ok(prevId < entry.id, `Entries must be strictly sorted: ${prevId} !< ${entry.id}`);
    }
    prevId = entry.id;

    assert.ok(REQUIRED_CATEGORIES.includes(entry.category), `Unexpected category ${entry.category} on ${entry.id}`);
    recomputedCounts[entry.category] = (recomputedCounts[entry.category] || 0) + 1;
    assert.equal(typeof entry.packId, 'string');
    assert.ok(entry.packId.length > 0);
    assert.equal(typeof entry.culture, 'string');
    assert.equal(typeof entry.biome, 'string');
    assert.ok(Array.isArray(entry.tags));
    assert.equal(typeof entry.slot, 'string');
    assert.equal(typeof entry.roomKit, 'string');
    assert.ok(['tiny', 'small', 'medium', 'large', 'huge', 'colossal'].includes(entry.sizeClass));
    assert.ok(Array.isArray(entry.boundsM) && entry.boundsM.length === 3);
    for (const dim of entry.boundsM) {
      assert.equal(typeof dim, 'number');
      assert.ok(Number.isFinite(dim) && dim >= 0);
    }
    assert.equal(typeof entry.voxelSizeM, 'number');
    assert.ok(entry.voxelSizeM > 0);
    assert.equal(typeof entry.hasFluidContainers, 'boolean');
    assert.equal(typeof entry.hasClothParts, 'boolean');
    const isMesh = entry.worldBakeRoute === 'world_glb';
    assert.equal(entry.glbRelPath, isMesh ? `res://assets/catalog/${entry.id}.glb` : '');
    assert.equal(entry.metaRelPath, isMesh ? `res://assets/catalog/${entry.id}.meta.json` : '');
  }

  assert.deepEqual(recomputedCounts, reg.categoryCounts);
  const recomputedSha = crypto
    .createHash('sha256')
    .update(JSON.stringify(reg.entries), 'utf8')
    .digest('hex');
  assert.equal(reg.contentSha256, recomputedSha, 'contentSha256 must match sorted entries payload');
});

test('buildFullCatalogRegistry is byte-for-byte deterministic and prioritizes mod.pack.entries before mod.entries', async () => {
  // Verify mod.pack?.entries precedence over mod.entries
  const sampleMod = {
    pack: { entries: [{ id: 'from_pack' }] },
    entries: [{ id: 'from_root' }],
  };
  assert.deepEqual(extractPackEntries(sampleMod), [{ id: 'from_pack' }]);
  assert.deepEqual(extractPackEntries({ entries: [{ id: 'only_root' }] }), [{ id: 'only_root' }]);

  const reg1 = await buildFullCatalogRegistry();
  const reg2 = await buildFullCatalogRegistry();
  const text1 = serializeFullCatalogRegistry(reg1);
  const text2 = serializeFullCatalogRegistry(reg2);
  const onDisk = fs.readFileSync(DEFAULT_REGISTRY_PATH, 'utf8');
  const committed = JSON.parse(onDisk);

  assert.equal(text1, text2, 'Double build must be byte-for-byte identical');
  assert.ok(text1 === onDisk,
    `Committed full_catalog_registry.json must match live build byte-for-byte. ` +
    `Committed: ${committed.packCount} packs, ${committed.totalEntries} entries. ` +
    `Live: ${reg1.packCount} packs, ${reg1.totalEntries} entries.`);
  assert.equal(reg1.contentSha256, reg2.contentSha256);
});

test('bake-catalog.mjs --bake-all --dry-run resolves the exact eligible live catalog and chunk counts', async () => {
  const live = await buildFullCatalogRegistry();
  const eligible = live.entries.filter(row => row.worldBakeRoute === 'world_glb');
  const targets = await discoverFullCatalogTargets();
  assert.deepEqual(
    targets.map(({ entryId, packId, category }) => ({ entryId, packId, category })),
    eligible.map(({ id, packId, category }) => ({ entryId: id, packId, category }))
  );

  const stdout = execFileSync(
    process.execPath,
    [BAKER_CLI, '--bake-all', '--dry-run'],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  const summary = JSON.parse(stdout);
  assert.equal(summary.ok, true);
  assert.equal(summary.dryRun, true);
  assert.equal(summary.totalAssets, eligible.length);
  assert.equal(summary.totalAssets + summary.typedCount + summary.blockedCount, live.totalEntries);
  assert.equal(summary.chunkSize, DEFAULT_BAKE_CHUNK_SIZE);
  assert.equal(summary.totalChunks, Math.ceil(eligible.length / DEFAULT_BAKE_CHUNK_SIZE));
  const meshCounts = Object.fromEntries(Array.from(Map.groupBy(eligible, row => row.category),
    ([category, rows]) => [category, rows.length]));
  assert.deepEqual(summary.categories, Object.keys(meshCounts).sort());
  assert.deepEqual(summary.categoryCounts, meshCounts);
  assert.deepEqual(summary.missingIds, []);
  assert.equal(summary.failedCount, 0);

  // Verify --categories csv dry-run filtering
  const catOut = execFileSync(
    process.execPath,
    [BAKER_CLI, '--categories', 'vessel,weather_curtain', '--dry-run'],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  const catSummary = JSON.parse(catOut);
  assert.equal(catSummary.ok, true);
  assert.deepEqual(catSummary.categories, ['vessel']);
  assert.deepEqual(catSummary.categoryCounts, {
    vessel: meshCounts.vessel,
  });
  assert.equal(catSummary.totalAssets + catSummary.typedCount + catSummary.blockedCount,
    live.categoryCounts.vessel + live.categoryCounts.weather_curtain);
});

test('bake-catalog.mjs chunked --bake-all + --categories + --resume updates catalog_manifest.json atomically and skips unchanged assets via .bake_cache.json', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-wave-b1-vessel-bake-'));
  try {
    // 1. Cold chunked bake (3 vessels with chunk-size 2 -> 2 bounded child chunks)
    const coldOut = execFileSync(
      process.execPath,
      [BAKER_CLI, '--bake-all', '--categories', 'vessel', '--limit', '3', '--chunk-size', '2', '--out', tmpDir, '--quiet'],
      { cwd: REPO_ROOT, encoding: 'utf8' }
    );
    const cold = JSON.parse(coldOut);
    assert.equal(cold.ok, true);
    assert.equal(cold.totalAssets, 3);
    assert.equal(cold.chunkSize, 2);
    assert.equal(cold.totalChunks, 2);
    assert.equal(cold.chunksExecuted, 2);
    assert.equal(cold.exportedCount, 3);
    assert.equal(cold.skippedCount, 0);
    assert.equal(cold.failedCount, 0);

    const manifestPath = path.join(tmpDir, 'catalog_manifest.json');
    const cachePath = path.join(tmpDir, DEFAULT_BAKE_CACHE_FILENAME);
    assert.equal(fs.existsSync(manifestPath), true);
    assert.equal(fs.existsSync(cachePath), true);

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    assert.equal(manifest.totalAssets, 3);
    const cacheData = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
    assert.equal(Object.keys(cacheData.entries).length, 3);

    for (const id of Object.keys(manifest.entries)) {
      const glbPath = path.join(tmpDir, `${id}.glb`);
      const metaPath = path.join(tmpDir, `${id}.meta.json`);
      assert.equal(fs.existsSync(glbPath), true);
      assert.equal(fs.existsSync(metaPath), true);
      assert.equal(inspectGlb(fs.readFileSync(glbPath)).valid, true);
      assert.ok(cacheData.entries[id].packContentHash && cacheData.entries[id].packContentHash.length === 64);
    }

    // 2. Warm --resume re-run skips all 3 via .bake_cache.json with 0 child spawns
    const warmStart = Date.now();
    const warmOut = execFileSync(
      process.execPath,
      [BAKER_CLI, '--bake-all', '--categories', 'vessel', '--limit', '3', '--chunk-size', '2', '--resume', '--out', tmpDir, '--quiet'],
      { cwd: REPO_ROOT, encoding: 'utf8' }
    );
    const warmElapsed = Date.now() - warmStart;
    const warm = JSON.parse(warmOut);
    assert.equal(warm.ok, true);
    assert.equal(warm.chunksExecuted, 0, 'Warm resume must skip child chunk spawns when all entries hit cache');
    assert.equal(warm.exportedCount, 0);
    assert.equal(warm.skippedCount, 3);
    assert.ok(warmElapsed < 2000, `Warm resume should complete rapidly (took ${warmElapsed}ms)`);

    // 3. Programmatic unknown category rejection
    await assert.rejects(
      () => bakeCatalogBundle({ categories: ['not_a_real_category'], dryRun: true, quiet: true }),
      /Unknown --categories/
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('package.json defines godot:build-registry and godot:bake-all scripts and all Wave B1 deliverables pass character hygiene', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.scripts['godot:build-registry'], 'node scripts/export/build-full-catalog-registry.mjs');
  assert.equal(pkg.scripts['godot:bake-all'], 'node scripts/export/bake-world-catalog.mjs --all');

  const emojiRe = /\p{Extended_Pictographic}/u;
  const filesToCheck = [
    'godot/data/full_catalog_registry.json',
    'scripts/export/build-full-catalog-registry.mjs',
    'scripts/export/bake-catalog.mjs',
    'godot/scripts/seed_asset_hydrator.gd',
    'godot/tests/headless_catalog_lru_hydrator.gd',
    'tests/full-catalog-registry.test.js',
  ];
  for (const rel of filesToCheck) {
    const abs = path.join(REPO_ROOT, rel);
    assert.equal(fs.existsSync(abs), true, `Deliverable missing: ${rel}`);
    const content = fs.readFileSync(abs, 'utf8');
    assert.equal(content.includes(' \u00b7 '), false, `${rel} must contain 0 spaced middle dots`);
    assert.equal(emojiRe.test(content), false, `${rel} must contain 0 Unicode emoji`);
  }
});
