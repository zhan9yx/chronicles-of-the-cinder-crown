import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  SEED_WORLD_BUNDLE,
  SEED_WORLD_GROUPS,
  bakeCatalogBundle,
  listSeedWorldBundleSpecs,
} from '../scripts/export/bake-catalog.mjs';
import {
  discoverBatchTargets,
  exportSingleAsset,
  resolveStyleVariantEntry,
} from '../scripts/export/export-assets.mjs';
import { inspectGlb } from '../scripts/export/lib/glb-writer.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const BAKER_CLI = path.join(REPO_ROOT, 'scripts', 'export', 'bake-catalog.mjs');

test('SEED_WORLD_BUNDLE resolves every configured group and capital_site_plan ID', async () => {
  const groupCounts = Object.fromEntries(
    Object.entries(SEED_WORLD_GROUPS).map(([group, ids]) => [group, ids.length])
  );
  assert.deepEqual(groupCounts, {
    megacity_landmarks: 20,
    megacity_kit: 20,
    v1_buildings: 37,
    dry_fluid_hydro_props: 15,
    option_b_creatures: 27,
    hero_avatars: 4,
    npc_wearables_and_weapons: 6,
    atomic_furnishings_and_portables: 18,
    capital_street_dressing: 96,
    wilds_and_city_flora: 32,
    maritime_vessels: 8,
    first_person_weapons_and_tools: 16,
    scenic_rocks_cliffs_and_ruins: 16,
  });

  const groupedIds = Object.values(SEED_WORLD_GROUPS).flat();
  const specs = listSeedWorldBundleSpecs();
  const bundleIds = specs.map((spec) => spec.entryId);
  assert.deepEqual(bundleIds, groupedIds);
  assert.deepEqual(SEED_WORLD_BUNDLE, specs);

  const unique = new Set(bundleIds);
  assert.equal(unique.size, groupedIds.length, 'SEED_WORLD_BUNDLE must contain strictly unique IDs');

  // Verify L01..L20 and MC01..MC20 prefix coverage
  for (let i = 1; i <= 20; i += 1) {
    const lPrefix = `l${String(i).padStart(2, '0')}_`;
    const mcPrefix = `mc${String(i).padStart(2, '0')}_`;
    assert.ok(
      SEED_WORLD_GROUPS.megacity_landmarks.some((id) => id.startsWith(lPrefix)),
      `Missing landmark prefix ${lPrefix}`
    );
    assert.ok(
      SEED_WORLD_GROUPS.megacity_kit.some((id) => id.startsWith(mcPrefix)),
      `Missing megacity kit prefix ${mcPrefix}`
    );
  }
  assert.ok(SEED_WORLD_GROUPS.dry_fluid_hydro_props.includes('pi_item_wooden_bucket'));

  // 100% reconciliation lock: every entry_id & wearable_id placed in capital_site_plan.json
  // must exist in SEED_WORLD_BUNDLE so Godot boots with 0 fallback meshes.
  const sitePlanPath = path.join(REPO_ROOT, 'godot', 'data', 'capital_site_plan.json');
  const plan = JSON.parse(fs.readFileSync(sitePlanPath, 'utf8'));
  const requiredFromPlan = new Set();
  for (const arrKey of ['landmarks', 'kit_placements', 'v1_buildings', 'fluid_and_furnishing_props', 'npc_stations']) {
    for (const item of plan[arrKey]) {
      if (item.entry_id) requiredFromPlan.add(item.entry_id);
      if (item.wearable_id) requiredFromPlan.add(item.wearable_id);
    }
  }
  const missing = [...requiredFromPlan].filter((id) => !unique.has(id));
  assert.deepEqual(missing, [], `capital_site_plan IDs missing from SEED_WORLD_BUNDLE: ${missing.join(', ')}`);

  const resolved = await discoverBatchTargets({ ids: bundleIds });
  assert.deepEqual(resolved.map((target) => target.entryId).sort(), [...bundleIds].sort());
});

test('exportSingleAsset resolves --variant v1 vs v2 cleanly for dual-variant buildings', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-export-variant-'));
  try {
    const v1Dir = path.join(tmpDir, 'v1');
    const v2Dir = path.join(tmpDir, 'v2');
    const id = 'c1_prem_canal_hearth_two_story_tavern';

    const resV1 = await exportSingleAsset({ entryId: id }, { outDir: v1Dir, variant: 'v1', skipCvox: true });
    const resV2 = await exportSingleAsset({ entryId: id }, { outDir: v2Dir, variant: 'v2', skipCvox: true });

    assert.equal(resV1.meta.styleVariant, 'v1');
    assert.equal(resV2.meta.styleVariant, 'v2');
    assert.equal(resV1.meta.voxelSizeMeters, 0.0625);
    assert.notEqual(
      resV1.meta.stats.solidVoxels,
      resV2.meta.stats.solidVoxels,
      'Version 1 sculpted geometry must differ from Variant B geometry'
    );
    assert.ok(resV1.meta.roomKit && Array.isArray(resV1.meta.roomKit.rooms) && resV1.meta.roomKit.rooms.length > 0);
    assert.ok(Array.isArray(resV1.meta.roomKit.floorHeights) && resV1.meta.roomKit.floorHeights.length >= 1);
    assert.ok(Array.isArray(resV1.meta.fluidContainers) && resV1.meta.fluidContainers.length >= 1);
    assert.ok(Array.isArray(resV1.meta.interactionSockets) && resV1.meta.interactionSockets.length >= 1);
    assert.ok(resV1.meta.stats.vertices > 0 && resV1.meta.stats.triangles > 0);

    // Non-dual helper behavior check
    const singleResolved = resolveStyleVariantEntry({ id: 'plain_prop' }, 'v1');
    assert.equal(singleResolved.styleVariant, 'single');
    assert.equal(singleResolved.isDualVariant, false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('bake-catalog.mjs CLI exports real catalog slice with exact catalog_manifest.json schema, Wave-4/5 sidecars, and instant warm cache', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-bake-slice-'));
  try {
    const sliceIds = [
      'l01_twin_arch_sea_gate',
      'mc07_terraced_waterwheel_millhouse',
      'c5_rur_waterwheel_grain_mill',
      'pi_item_wooden_bucket',
      'cfam_goblin_camp_scavenger',
      'hero_body_standard_100',
      'c4_ca_furn_double_horn_mithril_anvil_station',
    ];

    const coldStdout = execFileSync(
      process.execPath,
      [BAKER_CLI, '--ids', sliceIds.join(','), '--out', tmpDir, '--quiet'],
      { cwd: REPO_ROOT, encoding: 'utf8' }
    );
    const coldSummary = JSON.parse(coldStdout);
    assert.equal(coldSummary.ok, true);
    assert.equal(coldSummary.totalAssets, sliceIds.length);
    assert.equal(coldSummary.exportedCount, sliceIds.length);
    assert.equal(coldSummary.skippedCount, 0);
    assert.equal(coldSummary.failedCount, 0);

    const manifestPath = path.join(tmpDir, 'catalog_manifest.json');
    assert.equal(fs.existsSync(manifestPath), true);
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

    assert.equal(manifest.schemaVersion, 1);
    assert.equal(typeof manifest.generatedAt, 'string');
    assert.equal(manifest.totalAssets, sliceIds.length);
    assert.equal(Object.keys(manifest.entries).length, sliceIds.length);

    for (const id of sliceIds) {
      const entry = manifest.entries[id];
      assert.ok(entry, `Missing catalog_manifest entry for ${id}`);
      assert.equal(entry.id, id);
      assert.equal(typeof entry.name, 'string');
      assert.equal(typeof entry.packId, 'string');
      assert.equal(typeof entry.category, 'string');
      assert.ok(['v1', 'v2', 'single'].includes(entry.styleVariant));
      assert.equal(entry.glbPath, `res://assets/catalog/${id}.glb`);
      assert.equal(entry.metaPath, `res://assets/catalog/${id}.meta.json`);
      assert.ok(entry.cvoxPath === null || entry.cvoxPath === `res://assets/catalog/${id}.cvox`);
      assert.ok(Array.isArray(entry.bounds.min) && entry.bounds.min.length === 3);
      assert.ok(Array.isArray(entry.bounds.max) && entry.bounds.max.length === 3);
      assert.ok(Array.isArray(entry.bounds.size) && entry.bounds.size.length === 3);
      assert.ok(entry.voxelSizeMeters > 0);
      assert.equal(typeof entry.hasFluidContainers, 'boolean');
      assert.equal(typeof entry.hasHydroRotors, 'boolean');
      assert.equal(typeof entry.hasEyeSockets, 'boolean');
      assert.equal(typeof entry.hasRoomKit, 'boolean');
      assert.equal(typeof entry.hasKineticParts, 'boolean');
      assert.equal(typeof entry.hasAtomicSpec, 'boolean');

      // Validate exported GLB binary on disk
      const glbBuf = fs.readFileSync(path.join(tmpDir, `${id}.glb`));
      assert.ok(glbBuf.byteLength > 0);
      const glbCheck = inspectGlb(glbBuf);
      assert.equal(glbCheck.valid, true, `${id}.glb invalid: ${glbCheck.errors.join('; ')}`);
    }

    // 1. Megacity landmark L01: true-scale multi-part nodes + roomKit + kineticParts
    const l01Entry = manifest.entries.l01_twin_arch_sea_gate;
    assert.equal(l01Entry.hasRoomKit, true);
    assert.equal(l01Entry.hasKineticParts, true);
    const l01Glb = inspectGlb(fs.readFileSync(path.join(tmpDir, 'l01_twin_arch_sea_gate.glb')));
    const l01Nodes = l01Glb.gltf.nodes.map((n) => n.name);
    assert.ok(l01Nodes.includes('west_gate_lower'));
    assert.ok(l01Nodes.includes('east_gate_lower'));
    assert.ok(l01Nodes.includes('kp_seagate_portcullis_w'));
    assert.ok(l01Nodes.includes('kp_seagate_portcullis_e'));

    // 2. Megacity kit MC-07: hydroRotors + fluidContainers + roomKit + named wheel node
    const mc07Entry = manifest.entries.mc07_terraced_waterwheel_millhouse;
    assert.equal(mc07Entry.hasFluidContainers, true);
    assert.equal(mc07Entry.hasHydroRotors, true);
    assert.equal(mc07Entry.hasRoomKit, true);
    assert.equal(mc07Entry.hasKineticParts, true);
    const mc07Meta = JSON.parse(fs.readFileSync(path.join(tmpDir, 'mc07_terraced_waterwheel_millhouse.meta.json'), 'utf8'));
    assert.ok(mc07Meta.hydroRotors.length >= 1);
    const mc07Glb = inspectGlb(fs.readFileSync(path.join(tmpDir, 'mc07_terraced_waterwheel_millhouse.glb')));
    assert.ok(mc07Glb.gltf.nodes.some((n) => n.name === 'kp_mill_waterwheel'));

    // 3. Version 1 dual-variant watermill
    const millEntry = manifest.entries.c5_rur_waterwheel_grain_mill;
    assert.equal(millEntry.styleVariant, 'v1');
    assert.equal(millEntry.hasFluidContainers, true);
    assert.equal(millEntry.hasHydroRotors, true);
    assert.equal(millEntry.hasRoomKit, true);

    // 4. Dry wooden bucket: fluidContainers (initialMass: 0, closedShell: true) + atomicSpec + .cvox
    const bucketEntry = manifest.entries.pi_item_wooden_bucket;
    assert.equal(bucketEntry.hasFluidContainers, true);
    assert.equal(bucketEntry.hasAtomicSpec, true);
    assert.equal(bucketEntry.cvoxPath, 'res://assets/catalog/pi_item_wooden_bucket.cvox');
    const bucketMeta = JSON.parse(fs.readFileSync(path.join(tmpDir, 'pi_item_wooden_bucket.meta.json'), 'utf8'));
    assert.equal(bucketMeta.fluidContainers[0].initialMass, 0);
    assert.equal(bucketMeta.fluidContainers[0].closedShell, true);

    // 5. Option B creature: eyeSockets + eyeProfile + motionProfile + motionFit + rig
    const goblinEntry = manifest.entries.cfam_goblin_camp_scavenger;
    assert.equal(goblinEntry.hasEyeSockets, true);
    const goblinMeta = JSON.parse(fs.readFileSync(path.join(tmpDir, 'cfam_goblin_camp_scavenger.meta.json'), 'utf8'));
    assert.ok(goblinMeta.eyeSockets.length >= 2);
    assert.equal(goblinMeta.eyeSockets[0].bone, 'head');
    assert.ok(goblinMeta.eyeSockets[0].bounds && goblinMeta.eyeSockets[0].facing);
    assert.match(goblinMeta.eyeSockets[0].irisHex, /^#[0-9a-f]{6}$/i);
    assert.ok(typeof goblinMeta.eyeSockets[0].pupilShape === 'string');
    assert.ok(goblinMeta.eyeProfile && goblinMeta.motionProfile && goblinMeta.motionFit);
    assert.ok(goblinMeta.rig && goblinMeta.rig.boneCount >= 16 && Array.isArray(goblinMeta.rig.boneNames));

    // 6. Hero avatar: Option B eyes + rig + motionFit
    assert.equal(manifest.entries.hero_body_standard_100.hasEyeSockets, true);

    // 7. Atomic furnishing: atomicSpec + interactionSockets + kineticParts
    const anvilEntry = manifest.entries.c4_ca_furn_double_horn_mithril_anvil_station;
    assert.equal(anvilEntry.hasAtomicSpec, true);
    assert.equal(anvilEntry.hasKineticParts, true);
    const anvilMeta = JSON.parse(
      fs.readFileSync(path.join(tmpDir, 'c4_ca_furn_double_horn_mithril_anvil_station.meta.json'), 'utf8')
    );
    assert.ok(anvilMeta.interactionSockets.length >= 1);

    // Warm re-run must skip 100% via SHA/mtime cache
    const warmStdout = execFileSync(
      process.execPath,
      [BAKER_CLI, '--ids', sliceIds.join(','), '--out', tmpDir, '--quiet'],
      { cwd: REPO_ROOT, encoding: 'utf8' }
    );
    const warmSummary = JSON.parse(warmStdout);
    assert.equal(warmSummary.ok, true);
    assert.equal(warmSummary.exportedCount, 0);
    assert.equal(warmSummary.skippedCount, sliceIds.length);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('bakeCatalogBundle supports programmatic --merge incremental updates and passes character hygiene redline', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-bake-merge-'));
  try {
    const r1 = await bakeCatalogBundle({
      ids: ['pi_item_wooden_bucket'],
      outDir: tmpDir,
      quiet: true,
    });
    assert.equal(r1.totalAssets, 1);

    const r2 = await bakeCatalogBundle({
      ids: ['pi_item_lantern_small'],
      outDir: tmpDir,
      mergeManifest: true,
      quiet: true,
    });
    assert.equal(r2.totalAssets, 2);
    assert.ok(r2.manifest.entries.pi_item_wooden_bucket);
    assert.ok(r2.manifest.entries.pi_item_lantern_small);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  const emojiRe = /\p{Extended_Pictographic}/u;
  for (const rel of [
    'scripts/export/export-assets.mjs',
    'scripts/export/bake-catalog.mjs',
    'scripts/export/lib/glb-writer.mjs',
    'scripts/export/lib/part-capture.mjs',
    'tests/export-seed-world-bundle.test.js',
  ]) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(src.includes(' \u00b7 '), false, `${rel} must not contain spaced middle dot`);
    assert.equal(emojiRe.test(src), false, `${rel} must not contain Unicode emoji`);
  }
});
