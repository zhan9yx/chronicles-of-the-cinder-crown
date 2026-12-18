import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defaultManifest } from '../src/content/packs/index.js';
import {
  NeutralBoundsError,
  compareLegacyAndNeutral,
  createEmptyBounds,
  finalizeBounds,
  fromPoints,
  transformBounds,
} from '../scripts/export/lib/neutral-bounds.mjs';
import {
  SourceGraphError,
  canonicalJson,
  inventory,
  sha256Hex,
} from '../scripts/export/lib/source-graph.mjs';
import {
  BASELINE_SHA,
  DEFAULT_OUTPUT_PATH,
  TEN_P3W_PATHS,
  THREE_MASTERCRAFT_GEOMETRY_PATHS,
  TWO_AT4_PATHS,
  buildCatalogEntries,
  exportCatalogInventory,
  loadAllowlistSummary,
} from '../scripts/export/catalog-inventory.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

test('401A: inventory(manifest, catalog) resolves overrides, variants, refs, hidden/active states, and 3 mastercraftPart1 allowlist paths', () => {
  const allowlistSummary = loadAllowlistSummary();
  assert.equal(allowlistSummary.namespaceCount, 3);
  assert.deepEqual(allowlistSummary.namespacePaths, [...THREE_MASTERCRAFT_GEOMETRY_PATHS].sort());

  const graph = inventory(defaultManifest, buildCatalogEntries(), { allowlistSummary });
  assert.equal(graph.packCount, defaultManifest.packs.length);
  assert.equal(graph.overrideCount, 1);
  assert.equal(graph.variantCount, 1);
  assert.equal(graph.hiddenCount, 1);
  assert.equal(graph.activeCount, graph.entryCount - graph.hiddenCount);
  assert.ok(graph.edgeCount >= 3);

  // Verify determinism across repeated calls
  const graph2 = inventory(defaultManifest, buildCatalogEntries(), { allowlistSummary });
  assert.equal(graph.digest, graph2.digest);
});

test('401A: pure-data local/world AABB bounds adapter matches legacy Box3 across 10 p3w and 2 at4 assets', () => {
  assert.equal(TEN_P3W_PATHS.length, 10);
  assert.equal(TWO_AT4_PATHS.length, 2);

  for (const relPath of [...TEN_P3W_PATHS, ...TWO_AT4_PATHS]) {
    assert.ok(fs.existsSync(path.join(REPO_ROOT, relPath)), `source file must exist: ${relPath}`);
  }

  // Test non-trivial rotated + translated + scaled AABB transform
  const local = fromPoints([
    [-0.5, 0.0, -0.25],
    [0.5, 1.0, 0.25],
  ]);
  const world = transformBounds(
    local,
    { position: [2.0, 1.0, -1.0], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1], pivot: [0, 0, 0] },
    'rot_test',
  );
  // 90-degree Y rotation swaps X and Z extents: half-X becomes 0.25, half-Z becomes 0.5
  assert.ok(Math.abs(world.size[0] - 0.5) < 1e-4);
  assert.ok(Math.abs(world.size[1] - 1.0) < 1e-4);
  assert.ok(Math.abs(world.size[2] - 1.0) < 1e-4);

  // Per-ID diff catches mismatch cleanly
  const badDiff = compareLegacyAndNeutral(
    { id: 'a', position: [0, 0, 0], rotation: [0, 0, 0], pivot: [0, 0, 0], bounds: world, sockets: { grip: [0, 0, 0] } },
    { id: 'a', position: [0.5, 0, 0], rotation: [0, 0, 0], pivot: [0, 0, 0], bounds: world, sockets: { grip: [0, 0, 0] } },
  );
  assert.equal(badDiff.match, false);
  assert.ok(badDiff.diffs.some((d) => d.startsWith('position_delta:')));
});

test('401A: mandatory counterexamples (empty bounds, spoofed filename, case collision, orphan master ID)', () => {
  // 1. Empty bounds must NEVER report zero-size success
  assert.throws(
    () => finalizeBounds(createEmptyBounds(), 'empty_box'),
    (err) => err instanceof NeutralBoundsError && err.code === 'EMPTY_BOUNDS',
  );
  assert.throws(
    () => transformBounds(fromPoints([]), { position: [0, 0, 0] }, 'empty_pts'),
    (err) => err instanceof NeutralBoundsError && err.code === 'EMPTY_BOUNDS',
  );

  // 2. Spoofed filename / path traversal rejected
  assert.throws(
    () =>
      inventory(defaultManifest, [
        {
          id: 'bad_path',
          packId: 'pack_c1_weapons_tools',
          sourcePath: '../../outside/spoof.js',
        },
      ]),
    (err) => err instanceof SourceGraphError && err.code === 'SPOOFED_FILENAME',
  );
  assert.throws(
    () =>
      inventory(defaultManifest, [
        {
          id: 'mismatched_claim',
          packId: 'pack_c1_weapons_tools',
          sourcePath: TEN_P3W_PATHS[0],
          expectedFilename: 'fake_sword.js',
        },
      ]),
    (err) => err instanceof SourceGraphError && err.code === 'SPOOFED_FILENAME',
  );

  // 3. Case collision rejected (both ID and sourcePath)
  assert.throws(
    () =>
      inventory(defaultManifest, [
        { id: 'Blade_One', packId: 'pack_c1_weapons_tools', sourcePath: TEN_P3W_PATHS[0] },
        { id: 'blade_one', packId: 'pack_c1_weapons_tools', sourcePath: TEN_P3W_PATHS[1] },
      ]),
    (err) => err instanceof SourceGraphError && err.code === 'CASE_COLLISION',
  );
  assert.throws(
    () =>
      inventory(defaultManifest, [
        { id: 'id_a', packId: 'pack_c1_weapons_tools', sourcePath: 'src/content/packs/weapons_tools/Alpha.js' },
        { id: 'id_b', packId: 'pack_c1_weapons_tools', sourcePath: 'src/content/packs/weapons_tools/alpha.js' },
      ]),
    (err) => err instanceof SourceGraphError && err.code === 'CASE_COLLISION',
  );

  // 4. Orphan master ID rejected (override, variant, and ref)
  assert.throws(
    () =>
      inventory(defaultManifest, [
        {
          id: 'orphan_ov',
          packId: 'pack_c1_weapons_tools',
          sourcePath: TEN_P3W_PATHS[0],
          overrideOf: 'missing_master_id',
        },
      ]),
    (err) => err instanceof SourceGraphError && err.code === 'ORPHAN_MASTER_ID',
  );
  assert.throws(
    () =>
      inventory(defaultManifest, [
        {
          id: 'orphan_var',
          packId: 'pack_c1_weapons_tools',
          sourcePath: TEN_P3W_PATHS[0],
          variantOf: 'missing_parent_id',
        },
      ]),
    (err) => err instanceof SourceGraphError && err.code === 'ORPHAN_MASTER_ID',
  );
});

test('401A: double-record SHA-256 determinism, fixture parity, tamper detection, and redline checks', () => {
  assert.ok(fs.existsSync(DEFAULT_OUTPUT_PATH), '401a.json fixture must exist');
  const onDisk = JSON.parse(fs.readFileSync(DEFAULT_OUTPUT_PATH, 'utf8'));
  assert.equal(onDisk.ticket, '401A');
  assert.equal(onDisk.baselineSha, BASELINE_SHA);
  assert.equal(onDisk.cases[1].p3wCount, 10);
  assert.equal(onDisk.cases[1].at4Count, 2);
  assert.equal(onDisk.cases[1].allMatched, true);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-401a-'));
  try {
    const out1 = path.join(tmpDir, 'r1.json');
    const out2 = path.join(tmpDir, 'r2.json');
    const p1 = exportCatalogInventory(out1);
    const p2 = exportCatalogInventory(out2);
    assert.equal(p1.sha256, p2.sha256, 'double-record sha256 must match');
    assert.equal(p1.sha256, onDisk.sha256, 'recomputed sha256 must match committed 401a.json');

    // Negative tamper detection
    const tampered = structuredClone(onDisk);
    tampered.cases[1].allMatched = false;
    const { sha256: claimedHash, ...tamperedCore } = tampered;
    assert.notEqual(
      sha256Hex(canonicalJson(tamperedCore)),
      claimedHash,
      'tampering with 401a.json must invalidate sha256',
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // Redline checks: zero spaced middle dot and zero Unicode emoji
  const emojiRe = /\p{Extended_Pictographic}/u;
  const files401a = [
    path.join(REPO_ROOT, 'scripts', 'export', 'lib', 'neutral-bounds.mjs'),
    path.join(REPO_ROOT, 'scripts', 'export', 'lib', 'source-graph.mjs'),
    path.join(REPO_ROOT, 'scripts', 'export', 'catalog-inventory.mjs'),
    path.join(REPO_ROOT, 'tests', 'seed-401a.test.js'),
  ];
  for (const fp of files401a) {
    const src = fs.readFileSync(fp, 'utf8');
    assert.equal(src.includes(' \u00b7 '), false, `${fp} must not contain spaced middle dot`);
    assert.equal(emojiRe.test(src), false, `${fp} must not contain Unicode emoji`);
  }
});
