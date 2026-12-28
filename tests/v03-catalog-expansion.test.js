import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  SEED_WORLD_BUNDLE,
  SEED_WORLD_GROUPS,
  SEED_WORLD_HOTBAR_SLOTS,
  SEED_WORLD_OPTIONAL_GROUPS,
  bakeCatalogBundle,
  listSeedWorldBundleSpecs,
  listSeedWorldOptionalSpecs,
  resolveStandaloneHeroExemplarTarget,
} from '../scripts/export/bake-catalog.mjs';
import { inspectGlb } from '../scripts/export/lib/glb-writer.mjs';
import { registerThreeShim } from '../scripts/export/lib/three-shim-loader.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const BAKER_CLI = path.join(REPO_ROOT, 'scripts', 'export', 'bake-catalog.mjs');

const TREE_NAME_RE =
  /oak|maple|cherry|ginkgo|larch|spruce|birch|willow|beech|poplar|elm|apple|palm|pine|cypress|fir|tree/i;
const SCENIC_ROCK_RUIN_RE =
  /boulder|escarpment|basalt|shale|arch|pillar|altar|wall|falls|cairn|wayshrine|sluice|aqueduct|bridge|ruin|crag/i;

/**
 * Loads the live asset catalog using `loadAssetCatalog()` when real `three` is installed,
 * or via its exact underlying `PackSources.js` loader with `registerThreeShim()` in
 * isolated worktrees that omit `node_modules`.
 */
async function loadLiveCatalogEntryMap() {
  const hasThreePkg = fs.existsSync(path.join(REPO_ROOT, 'node_modules', 'three', 'package.json'));
  let descriptors;
  if (hasThreePkg) {
    const { loadAssetCatalog } = await import('../scripts/engineering/lib/asset-catalog.mjs');
    const catalog = await loadAssetCatalog();
    descriptors = catalog.descriptors;
  } else {
    registerThreeShim();
    const { packSources, readDescriptor } = await import('../src/core/asset_runtime/PackSources.js');
    descriptors = [];
    for (const record of packSources()) {
      descriptors.push(await readDescriptor(record));
    }
  }

  const byId = new Map();
  for (const pack of descriptors) {
    for (const entry of pack.entries || []) {
      if (entry && typeof entry.id === 'string') {
        byId.set(entry.id, {
          ...entry,
          packId: pack.packId,
          packDomain: pack.domain,
        });
      }
    }
  }
  return { descriptors, byId };
}

test('SEED_WORLD_GROUPS includes all 4 v0.3 expansion groups with zero duplicates and required quotas', () => {
  const requiredNewGroups = [
    'wilds_and_city_flora',
    'maritime_vessels',
    'first_person_weapons_and_tools',
    'scenic_rocks_cliffs_and_ruins',
  ];
  for (const groupName of requiredNewGroups) {
    assert.ok(
      Array.isArray(SEED_WORLD_GROUPS[groupName]) && SEED_WORLD_GROUPS[groupName].length > 0,
      `Missing or empty SEED_WORLD_GROUPS.${groupName}`
    );
  }

  // Range quotas for each of the 4 expansion groups
  assert.ok(
    SEED_WORLD_GROUPS.wilds_and_city_flora.length >= 24 &&
      SEED_WORLD_GROUPS.wilds_and_city_flora.length <= 32,
    `wilds_and_city_flora must have 24..32 entries (got ${SEED_WORLD_GROUPS.wilds_and_city_flora.length})`
  );
  assert.ok(
    SEED_WORLD_GROUPS.maritime_vessels.length >= 4 &&
      SEED_WORLD_GROUPS.maritime_vessels.length <= 8,
    `maritime_vessels must have 4..8 entries (got ${SEED_WORLD_GROUPS.maritime_vessels.length})`
  );
  assert.ok(
    SEED_WORLD_GROUPS.first_person_weapons_and_tools.length >= 12 &&
      SEED_WORLD_GROUPS.first_person_weapons_and_tools.length <= 16,
    `first_person_weapons_and_tools must have 12..16 entries (got ${SEED_WORLD_GROUPS.first_person_weapons_and_tools.length})`
  );
  assert.ok(
    SEED_WORLD_GROUPS.scenic_rocks_cliffs_and_ruins.length >= 12 &&
      SEED_WORLD_GROUPS.scenic_rocks_cliffs_and_ruins.length <= 16,
    `scenic_rocks_cliffs_and_ruins must have 12..16 entries (got ${SEED_WORLD_GROUPS.scenic_rocks_cliffs_and_ruins.length})`
  );

  // Strict uniqueness across required + optional specs
  const specs = listSeedWorldBundleSpecs();
  assert.equal(specs.length, SEED_WORLD_BUNDLE.length);
  const uniqueIds = new Set(specs.map((s) => s.entryId));
  assert.equal(uniqueIds.size, specs.length, 'SEED_WORLD_BUNDLE must contain zero duplicate IDs');

  const optionalSpecs = listSeedWorldOptionalSpecs();
  assert.ok(
    SEED_WORLD_OPTIONAL_GROUPS.first_person_arms.includes('fp_first_person_arms_hands'),
    'SEED_WORLD_OPTIONAL_GROUPS must include fp_first_person_arms_hands'
  );
  for (const opt of optionalSpecs) {
    assert.equal(uniqueIds.has(opt.entryId), false, `Optional ID ${opt.entryId} must not duplicate required IDs`);
  }

  // All 8 first-person hotbar slots must be present in SEED_WORLD_BUNDLE
  for (let slot = 1; slot <= 8; slot += 1) {
    const assetId = SEED_WORLD_HOTBAR_SLOTS[slot];
    assert.ok(typeof assetId === 'string' && assetId.length > 0, `Hotbar slot ${slot} must define an asset ID`);
    assert.ok(uniqueIds.has(assetId), `Hotbar slot ${slot} asset "${assetId}" missing from SEED_WORLD_BUNDLE`);
  }

  // Category floor checks: >= 20 trees, >= 4 vessels, >= 10 rocks/ruins
  const treeCount = SEED_WORLD_GROUPS.wilds_and_city_flora.filter((id) => TREE_NAME_RE.test(id)).length;
  assert.ok(treeCount >= 20, `Expected >= 20 real sculpted trees in wilds_and_city_flora (got ${treeCount})`);
  assert.ok(
    SEED_WORLD_GROUPS.maritime_vessels.length >= 4,
    `Expected >= 4 vessels in maritime_vessels (got ${SEED_WORLD_GROUPS.maritime_vessels.length})`
  );
  const rockRuinCount = SEED_WORLD_GROUPS.scenic_rocks_cliffs_and_ruins.filter((id) =>
    SCENIC_ROCK_RUIN_RE.test(id)
  ).length;
  assert.ok(
    rockRuinCount >= 10,
    `Expected >= 10 scenic rocks/cliffs/arches/ruins/sluices (got ${rockRuinCount})`
  );
});

test('Every ID in SEED_WORLD_BUNDLE resolves cleanly in live asset catalog with valid buildVisual()', async () => {
  const { descriptors, byId } = await loadLiveCatalogEntryMap();
  assert.ok(descriptors.length >= 100, `Expected live catalog packs to load (got ${descriptors.length})`);
  assert.ok(byId.size >= 2500, `Expected >= 2500 live catalog entries (got ${byId.size})`);

  const missing = [];
  const noBuildVisual = [];
  for (const spec of SEED_WORLD_BUNDLE) {
    const entry = byId.get(spec.entryId);
    if (!entry) {
      missing.push(spec.entryId);
      continue;
    }
    if (typeof entry.buildVisual !== 'function') {
      noBuildVisual.push(spec.entryId);
    }
  }
  assert.deepEqual(missing, [], `Unresolved SEED_WORLD_BUNDLE IDs: ${missing.join(', ')}`);
  assert.deepEqual(noBuildVisual, [], `Entries missing buildVisual(): ${noBuildVisual.join(', ')}`);

  // Verify real catalog categories for the 4 new groups
  const floraEntries = SEED_WORLD_GROUPS.wilds_and_city_flora.map((id) => byId.get(id));
  const realFloraCategoryCount = floraEntries.filter((e) => e.category === 'flora').length;
  assert.ok(
    realFloraCategoryCount >= 24,
    `Expected >= 24 category="flora" entries in wilds_and_city_flora (got ${realFloraCategoryCount})`
  );
  for (const e of floraEntries) {
    assert.ok(
      e.category === 'flora' || e.category === 'biome_wonder',
      `Unexpected category "${e.category}" for flora entry "${e.id}"`
    );
  }

  for (const id of SEED_WORLD_GROUPS.maritime_vessels) {
    const e = byId.get(id);
    assert.equal(e.category, 'vessel', `Maritime vessel "${id}" must have category="vessel"`);
  }

  // Verify hotbar slot semantic categories
  assert.equal(byId.get(SEED_WORLD_HOTBAR_SLOTS[1]).category, 'weapon_tool');
  assert.equal(byId.get(SEED_WORLD_HOTBAR_SLOTS[3]).category, 'weapon_tool');
  assert.equal(byId.get(SEED_WORLD_HOTBAR_SLOTS[4]).category, 'weapon_tool');
  assert.equal(byId.get(SEED_WORLD_HOTBAR_SLOTS[5]).category, 'weapon_tool');
  assert.equal(byId.get(SEED_WORLD_HOTBAR_SLOTS[6]).category, 'dish_tableware');
  assert.ok(
    ['relic', 'prop', 'narrative'].includes(byId.get(SEED_WORLD_HOTBAR_SLOTS[8]).category),
    `Slot 8 map asset "${SEED_WORLD_HOTBAR_SLOTS[8]}" must be relic/prop/narrative`
  );
});

test('bake-catalog.mjs --bundle seed_world --dry-run succeeds with 0 missing and 0 failed', () => {
  const stdout = execFileSync(
    process.execPath,
    [BAKER_CLI, '--bundle', 'seed_world', '--dry-run'],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  const summary = JSON.parse(stdout);
  assert.equal(summary.ok, true);
  assert.equal(summary.dryRun, true);
  assert.deepEqual(summary.missingIds, []);
  assert.equal(summary.failedCount, 0);
  assert.ok(summary.totalAssets + summary.typedCount + summary.blockedCount >= SEED_WORLD_BUNDLE.length);
  const registry = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'godot/data/full_catalog_registry.json')));
  const meshIds = new Set(registry.entries.filter(row => row.worldBakeRoute === 'world_glb').map(row => row.id));
  for (const group of ['wilds_and_city_flora', 'maritime_vessels', 'first_person_weapons_and_tools',
    'scenic_rocks_cliffs_and_ruins']) {
    assert.equal(summary.groupCounts[group], SEED_WORLD_GROUPS[group].filter(id => meshIds.has(id)).length);
  }
});

test('bakeCatalogBundle gracefully skips missing fp_first_person_arms_hands and auto-bakes it once landed as a standalone hero_avatar_exemplars module', async () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-v03-fp-hands-'));
  try {
    const emptyHeroDir = path.join(tmpRoot, 'empty_hero_dir');
    const mockHeroDir = path.join(tmpRoot, 'mock_hero_dir');
    const outDir = path.join(tmpRoot, 'out');
    fs.mkdirSync(emptyHeroDir, { recursive: true });
    fs.mkdirSync(mockHeroDir, { recursive: true });

    // 1. Before fp_first_person_arms_hands lands: non-fatal dry-run skip
    assert.equal(resolveStandaloneHeroExemplarTarget('fp_first_person_arms_hands', emptyHeroDir), null);
    const beforeDry = await bakeCatalogBundle({
      bundle: 'seed_world',
      dryRun: true,
      heroExemplarsDir: emptyHeroDir,
      quiet: true,
    });
    assert.equal(beforeDry.ok, true);
    assert.deepEqual(beforeDry.missingIds, []);
    assert.equal(beforeDry.failedCount, 0);
    // Note: if fp_first_person_arms_hands is not yet in manifest.json, it is skipped non-fatally.
    const alreadyInManifest = beforeDry.optionalResolvedIds.includes('fp_first_person_arms_hands');
    if (!alreadyInManifest) {
      assert.ok(beforeDry.optionalSkippedIds.includes('fp_first_person_arms_hands'));
    }

    // 2. Once fp_first_person_arms_hands.js lands in hero_avatar_exemplars/: auto-detected and baked!
    const realHeadUrl = pathToFileURL(
      path.join(REPO_ROOT, 'src', 'content', 'packs', 'fauna', 'hero_avatar_exemplars', 'hero_body_petite_088.js')
    ).href;
    const standalonePath = path.join(mockHeroDir, 'fp_first_person_arms_hands.js');
    fs.writeFileSync(
      standalonePath,
      [
        `import { ASSET_ENTRY as HEAD } from ${JSON.stringify(realHeadUrl)};`,
        `export const ASSET_ID = 'fp_first_person_arms_hands';`,
        `export const PACK_ID = 'pack_hero_avatar_exemplars';`,
        `export const ASSET_ENTRY = Object.freeze({`,
        `  ...HEAD,`,
        `  id: 'fp_first_person_arms_hands',`,
        `  name: '第一人称精雕双臂与双手',`,
        `  category: 'prop',`,
        `  buildVisual: (ctx = {}) => HEAD.buildVisual(ctx),`,
        `});`,
        `export function build(ctx = {}) { return ASSET_ENTRY.buildVisual(ctx); }`,
        `export default ASSET_ENTRY;`,
        ``,
      ].join('\n'),
      'utf8'
    );

    const resolvedStandalone = resolveStandaloneHeroExemplarTarget('fp_first_person_arms_hands', mockHeroDir);
    assert.ok(resolvedStandalone);
    assert.equal(resolvedStandalone.entryId, 'fp_first_person_arms_hands');
    assert.equal(resolvedStandalone.standaloneModulePath, standalonePath);

    const afterDry = await bakeCatalogBundle({
      bundle: 'seed_world',
      dryRun: true,
      heroExemplarsDir: mockHeroDir,
      quiet: true,
    });
    assert.equal(afterDry.ok, true);
    assert.deepEqual(afterDry.missingIds, []);
    assert.equal(afterDry.failedCount, 0);
    assert.ok(afterDry.optionalResolvedIds.includes('fp_first_person_arms_hands'));
    assert.equal(afterDry.optionalSkippedIds.includes('fp_first_person_arms_hands'), false);
    assert.equal(afterDry.groupCounts.first_person_arms, 1);

    const baked = await bakeCatalogBundle({
      ids: ['fp_first_person_arms_hands'],
      heroExemplarsDir: mockHeroDir,
      outDir,
      quiet: true,
    });
    assert.equal(baked.ok, true);
    assert.equal(baked.totalAssets, 1);
    assert.equal(baked.exportedCount, 1);
    assert.equal(baked.failedCount, 0);
    const glbBuf = fs.readFileSync(path.join(outDir, 'fp_first_person_arms_hands.glb'));
    assert.ok(glbBuf.byteLength > 0);
    assert.equal(inspectGlb(glbBuf).valid, true);

    // Warm cache skip works for standalone modules too
    const warm = await bakeCatalogBundle({
      ids: ['fp_first_person_arms_hands'],
      heroExemplarsDir: mockHeroDir,
      outDir,
      quiet: true,
    });
    assert.equal(warm.ok, true);
    assert.equal(warm.exportedCount, 0);
    assert.equal(warm.skippedCount, 1);
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test('Real bake smoke test exports valid GLB + meta.json across all 4 expansion groups and passes character hygiene', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-v03-bake-smoke-'));
  try {
    const sampleIds = [
      'c10_bir_tiered_canopy_ancient_oak',
      'c10_alp_cliff_welcome_pine',
      'c4_gh_vessel_gilded_merchant_brigantine',
      'c2_sea_vessel_river_twin_oar_skiff',
      'c9_wpn_tidalshell_nautilus_staff',
      'c6_mhg_wep_magmacore_staff',
      'c2_wep_tool_mithril_tip_mining_pickaxe',
      'c6_feast_wheat_ear_round_boule',
      'c11_col_parchment_map_scrollcase',
      'c7_dw_clockwork_sluice_floodgate',
    ];

    const summary = await bakeCatalogBundle({
      ids: sampleIds,
      outDir: tmpDir,
      quiet: true,
    });
    assert.equal(summary.ok, true);
    assert.equal(summary.totalAssets, sampleIds.length);
    assert.equal(summary.exportedCount, sampleIds.length);
    assert.equal(summary.failedCount, 0);

    for (const id of sampleIds) {
      const glbPath = path.join(tmpDir, `${id}.glb`);
      const metaPath = path.join(tmpDir, `${id}.meta.json`);
      assert.equal(fs.existsSync(glbPath), true, `Missing ${id}.glb`);
      assert.equal(fs.existsSync(metaPath), true, `Missing ${id}.meta.json`);
      const glbBuf = fs.readFileSync(glbPath);
      assert.ok(glbBuf.byteLength > 0, `Empty ${id}.glb`);
      const chk = inspectGlb(glbBuf);
      assert.equal(chk.valid, true, `Invalid GLB for ${id}: ${chk.errors.join('; ')}`);
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      assert.ok(meta.stats.vertices > 0 && meta.stats.triangles > 0, `Empty geometry for ${id}`);
      assert.ok(meta.stats.lod0VertexCount <= 120000, `LOD0 vertex budget exceeded for ${id}`);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // Character hygiene redline: 0 spaced middle dots, 0 Unicode emoji
  const emojiRe = /\p{Extended_Pictographic}/u;
  for (const rel of ['scripts/export/bake-catalog.mjs', 'tests/v03-catalog-expansion.test.js']) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(src.includes(' \u00b7 '), false, `${rel} must not contain spaced middle dot`);
    assert.equal(emojiRe.test(src), false, `${rel} must not contain Unicode emoji`);
  }
});
