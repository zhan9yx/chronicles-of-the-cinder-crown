/**
 * @file tests/packs/c6/wow_mounts_caravans_companions.test.js
 * Contract, source hygiene, 4-level relative import isolation, 2..6 char plain naming,
 * 25..60 char grounded lore, 100% original IP cleanliness, WorldContentRegistry
 * polymorphic dispatch, V2 VoxelCraftKernel baked-AO (`v2_sculpted`) micro-voxel
 * 6-BFS zero-floating-voxel geometry, saddle/caravan interactionSockets, and
 * zero-leak ResourceScope.dispose() tests for Round C6 Agent 8 / Resculpt Wave R1-07
 * (`pack_c6_wow_mounts_caravans_companions`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  NINE_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  pack,
} from '../../../src/content/packs/pets/wow_mounts_caravans_companions/index.js';
import {
  ASSET_BUDGETS,
  validateAssetEntryDescriptor,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  ArticulatedCreatureSculptBase,
  NaturalFaunaSizeTierArchetypeBase,
  SeafaringVesselArchetypeBase,
  TameablePetArchetypeBase,
  WorldContentRegistry,
  validatePlainNaturalFaunaName,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/pets/wow_mounts_caravans_companions'
);

const EXPECTED_FAUNA_NAMES = [
  '灰鬃鞍马',
  '陆行羽兽',
  '巨角牡鹿',
  '双峰驮驼',
  '高原牦牛',
  '砂地走蜥',
];

const EXPECTED_PET_NAMES = [
  '灰羽林鸮',
  '赤毛小狐',
  '北境霜狼',
  '短腿猎犬',
  '虎斑家猫',
  '雪原白貂',
];

const EXPECTED_CREATURE_NAMES = [
  '重甲战马',
  '熔岩鞍蜥',
  '铁角战羊',
  '雷羽角鹰',
  '夜影黑豹',
  '青胶魔宠',
  '琥珀软泥宠',
  '晶壳小蟹',
];

const EXPECTED_VESSEL_NAMES = [
  '行商四轮车',
  '铁篷补给车',
  '浮空魔导艇',
  '雪原货运橇',
];

const FORBIDDEN_EXTERNAL_IP_TERMS = [
  '\u9646行鸟',
  'chocobo',
  '莫古力',
  'moogle',
  'rimuru',
  '利姆鲁',
  '艾泽拉斯',
  'azeroth',
  '暴风城',
  'stormwind',
  '奥格瑞玛',
  'orgrimmar',
  'aincrad',
  'bg3',
  'sword coast',
  'faerun',
  'dungeon meshi',
  'warcraft',
  'pokemon',
  'palworld',
];

function listJsFilesRecursive(dir) {
  const out = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, item.name);
    if (item.isDirectory()) {
      out.push(...listJsFilesRecursive(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out.sort();
}

test('validateAssetPackDescriptor passes 100% with 0 errors across all 24 V2 mount/caravan/companion entries', () => {
  assert.equal(pack, defaultPack, 'Named export pack and default export must match');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c6_wow_mounts_caravans_companions');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'pets');
  assert.equal(pack.craftTier, 'v2_sculpted');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.polityIds, NINE_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, PACK_BASE_CLASSES_USED);
  assert.deepEqual(pack.baseClassesUsed, [
    'NaturalFaunaSizeTierArchetypeBase',
    'TameablePetArchetypeBase',
    'ArticulatedCreatureSculptBase',
    'SeafaringVesselArchetypeBase',
  ]);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);
  assert.equal(pack.entries.length, 24);

  const faunaEntries = pack.entries.filter((e) => e.category === 'fauna');
  const petEntries = pack.entries.filter((e) => e.category === 'pet');
  const creatureEntries = pack.entries.filter((e) => e.category === 'creature');
  const vesselEntries = pack.entries.filter((e) => e.category === 'vessel');

  assert.equal(faunaEntries.length, 6);
  assert.equal(petEntries.length, 6);
  assert.equal(creatureEntries.length, 8);
  assert.equal(vesselEntries.length, 4);

  assert.deepEqual(faunaEntries.map((e) => e.name), EXPECTED_FAUNA_NAMES);
  assert.deepEqual(petEntries.map((e) => e.name), EXPECTED_PET_NAMES);
  assert.deepEqual(creatureEntries.map((e) => e.name), EXPECTED_CREATURE_NAMES);
  assert.deepEqual(vesselEntries.map((e) => e.name), EXPECTED_VESSEL_NAMES);

  for (const entry of pack.entries) {
    const entryRes = validateAssetEntryDescriptor(entry);
    assert.equal(entryRes.ok, true, JSON.stringify(entryRes.errors));

    assert.equal(entry.domain, 'pets', `${entry.id} must declare domain === 'pets'`);
    assert.ok(entry.id.startsWith('c6_mnt_'), `${entry.id} must start with c6_mnt_`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(
      entry.iconRecipe.recipeId.startsWith('icon_c6_mnt_'),
      `${entry.iconRecipe.recipeId} must start with icon_c6_mnt_`
    );

    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(Object.is(entry.bounds.min.y, 0), true, `${entry.id} bounds.min.y must be 0`);

    assert.ok(
      Array.isArray(entry.interactionSockets) && entry.interactionSockets.length >= 1,
      `${entry.id} must declare at least 1 interactionSocket`
    );

    const cap = ASSET_BUDGETS[entry.category];
    assert.equal(entry.budget.geometryMode, 'greedy_micro_voxel');
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.ok(
      entry.budget.voxelSizeMeters > 0 && entry.budget.voxelSizeMeters <= 0.065,
      `${entry.id} voxelSizeMeters (${entry.budget.voxelSizeMeters}) must be <= 0.065m`
    );
    if (entry.creatureMeta) {
      assert.equal(entry.creatureMeta.voxelSizeMeters, entry.budget.voxelSizeMeters);
    }
    assert.equal(entry.budget.maxPrimitives, cap.maxPrimitives);
    assert.ok(entry.budget.declaredPrimitives > 0 && entry.budget.declaredPrimitives <= cap.maxPrimitives);
    assert.equal(entry.budget.maxVertices, cap.maxVertices);
    assert.ok(
      entry.budget.declaredVertices >= 1800 && entry.budget.declaredVertices <= 4600,
      `${entry.id} declaredVertices (${entry.budget.declaredVertices}) must fall in [1800, 4600]`
    );
    assert.ok(entry.budget.declaredVertices <= cap.maxVertices);
    assert.equal(entry.budget.maxDrawCalls, cap.maxDrawCalls);
    assert.ok(entry.budget.declaredDrawCalls >= 1 && entry.budget.declaredDrawCalls <= 2);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }
});

test('2-6 char plain naming, 25-60 char grounded lore, and 100% original IP cleanliness pass across all 24 entries', () => {
  const plainHanPattern = /^[\u4e00-\u9fff]{2,6}$/;

  for (const entry of pack.entries) {
    assert.equal(
      plainHanPattern.test(entry.name),
      true,
      `Entry ${entry.id} name "${entry.name}" (${entry.name.length}) must be 2..6 pure Chinese chars`
    );

    const plainCheck = validatePlainNaturalFaunaName(entry.name);
    assert.equal(
      plainCheck.valid,
      true,
      `Entry ${entry.id} name "${entry.name}" failed validatePlainNaturalFaunaName: ${plainCheck.reason}`
    );

    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `Entry ${entry.id} lore length (${entry.lore.length}) must be in [25, 60]: "${entry.lore}"`
    );

    const combinedText = [
      entry.id,
      entry.name,
      entry.nameEn,
      entry.lore,
      ...entry.tags,
    ]
      .join(' | ')
      .toLowerCase();

    for (const forbidden of FORBIDDEN_EXTERNAL_IP_TERMS) {
      assert.equal(
        combinedText.includes(forbidden.toLowerCase()),
        false,
        `Entry ${entry.id} contains forbidden external IP term "${forbidden}"`
      );
    }
  }
});

test('auditPackJsSource, text hygiene, no-smooth-primitives, IP scan, and 4-level import isolation pass on all pack JS files', () => {
  const jsFiles = listJsFilesRecursive(PACK_DIR);
  assert.ok(jsFiles.length >= 4, 'Expected index.js + modular catalog/sculptors/mesher files');

  const allowedResolvedImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
    ...jsFiles.map((abs) => path.relative(REPO_ROOT, abs).split(path.sep).join('/')),
  ]);

  for (const absPath of jsFiles) {
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absPath)
      .split(path.sep)
      .join('/');
    const repoRelPath = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');

    const violations = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      violations,
      [],
      `auditPackJsSource failed on ${repoRelPath}: ${JSON.stringify(violations)}`
    );

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot chars`);

    const smooth = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smooth.ok, true, JSON.stringify(smooth.errors));

    const lowerSrc = source.toLowerCase();
    for (const forbidden of FORBIDDEN_EXTERNAL_IP_TERMS) {
      assert.equal(
        lowerSrc.includes(forbidden.toLowerCase()),
        false,
        `Source file ${repoRelPath} contains forbidden external IP token "${forbidden}"`
      );
    }

    const parsed = parseModuleImports(source, repoRelPath, REPO_ROOT);
    for (const imp of [...parsed.staticImports, ...parsed.dynamicImports]) {
      assert.equal(imp.exists, true, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      assert.equal(
        allowedResolvedImports.has(imp.resolved),
        true,
        `Disallowed import "${imp.specifier}" -> "${imp.resolved}" in ${repoRelPath}`
      );
    }
  }
});

test('registerIntoWorldContentRegistry registers all 24 polymorphic instances and verifies diegetic behavior contracts', () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c6_wow_mounts_caravans_companions');
  assert.equal(report.domain, 'pets');
  assert.equal(report.registeredCount, 24);
  assert.deepEqual(report.byBaseClass, {
    NaturalFaunaSizeTierArchetypeBase: 6,
    TameablePetArchetypeBase: 6,
    ArticulatedCreatureSculptBase: 8,
    SeafaringVesselArchetypeBase: 4,
  });

  for (const entry of pack.entries) {
    const inst = entry.createInstance();
    if (entry.category === 'fauna') {
      assert.ok(inst instanceof NaturalFaunaSizeTierArchetypeBase);
      assert.equal(inst.validatePlainNamingContract().valid, true);
      const steer = inst.computeBoidsSteeringVector({ x: 0, z: 0 }, { vx: 1, vz: 0 }, []);
      assert.ok(Number.isFinite(steer.targetSpeedMps) && steer.targetSpeedMps > 0);
    } else if (entry.category === 'pet') {
      assert.ok(inst instanceof TameablePetArchetypeBase);
      const demeanor = inst.resolveVisibleDemeanor(60);
      assert.equal(demeanor.exposesRawAffinityNumber, false);
      const feed = inst.evaluateFeedingInteraction(inst.favoriteBaits[0].itemId, 30);
      assert.equal(feed.isFavoriteBait, true);
      assert.equal(feed.exposesRawAffinityNumber, false);
    } else if (entry.category === 'creature') {
      assert.ok(inst instanceof ArticulatedCreatureSculptBase);
      assert.ok(inst.combatStats.maxHp >= 20 && inst.combatStats.ac >= 12);
    } else if (entry.category === 'vessel') {
      assert.ok(inst instanceof SeafaringVesselArchetypeBase);
      assert.ok(inst.logisticsSpec.cargoCapacityKg >= 600);
      const anchors = inst.getDeckStationAnchors({ x: 10, y: 0, z: -5, rotationY: 0 });
      assert.ok(anchors.length >= 3);
    }
  }
});

test('all 24 entries buildVisual generate V2 baked-AO grounded 6-BFS 0-floating-voxel meshes and dispose with activeHandles === 0', async () => {
  const scope = new ResourceScope('c6_mounts_caravans_companions_scope');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, 'pack_c6_wow_mounts_caravans_companions');
  assert.equal(loaded.instances.length, 24);
  assert.equal(loaded.disposed, false);

  const handles = [];
  for (const entry of pack.entries) {
    const handle = entry.buildVisual({
      scope,
      variantSeed: 19,
      polityId: 'kingdom_morningstar',
      prosperityState: 'stable',
    });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.disposed, false);
    assert.equal(handle.stats.hasBakedAO, true);

    const obj = handle.object3D;
    assert.equal(obj.craftTier, 'v2_sculpted');
    assert.equal(obj.isMicroVoxelConstruct, true);
    assert.equal(obj.disposed, false);
    assert.equal(Object.is(obj.bounds.min.y, 0), true, `${entry.id} mesh bounds.min.y must be 0`);
    assert.deepEqual(obj.bounds, entry.bounds, `${entry.id} visual bounds must match descriptor bounds`);

    assert.equal(
      obj.prunedFloatingVoxelCount,
      0,
      `${entry.id} must stamp 0 floating voxels in 3D 6-BFS`
    );
    assert.ok(
      obj.distinctColorCount >= 7,
      `${entry.id} must feature >= 7 distinct micro-voxel color shades (got ${obj.distinctColorCount})`
    );
    assert.ok(
      handle.stats.vertexCount >= 1800 && handle.stats.vertexCount <= 4600,
      `${entry.id} vertexCount (${handle.stats.vertexCount}) must be in [1800, 4600]`
    );
    assert.equal(handle.stats.vertexCount, entry.budget.declaredVertices);
    assert.ok(handle.stats.drawCalls >= 1 && handle.stats.drawCalls <= 2);
    assert.equal(obj.buffers.length, handle.stats.drawCalls);

    let totalVerts = 0;
    for (const buf of obj.buffers) {
      assert.ok(buf.positions instanceof Float32Array);
      assert.ok(buf.normals instanceof Float32Array);
      assert.ok(buf.colors instanceof Float32Array);
      assert.ok(buf.indices instanceof Uint16Array || buf.indices instanceof Uint32Array);
      assert.equal(buf.vertexCount, buf.triangleCount * 2);
      assert.equal(buf.indices.length, buf.triangleCount * 3);
      totalVerts += buf.vertexCount;

      // Verify outward counter-clockwise right-handed triangle winding on every triangle
      for (let t = 0; t < buf.indices.length; t += 3) {
        const i0 = buf.indices[t] * 3;
        const i1 = buf.indices[t + 1] * 3;
        const i2 = buf.indices[t + 2] * 3;
        const e1x = buf.positions[i1] - buf.positions[i0];
        const e1y = buf.positions[i1 + 1] - buf.positions[i0 + 1];
        const e1z = buf.positions[i1 + 2] - buf.positions[i0 + 2];
        const e2x = buf.positions[i2] - buf.positions[i0];
        const e2y = buf.positions[i2 + 1] - buf.positions[i0 + 1];
        const e2z = buf.positions[i2 + 2] - buf.positions[i0 + 2];
        const cx = e1y * e2z - e1z * e2y;
        const cy = e1z * e2x - e1x * e2z;
        const cz = e1x * e2y - e1y * e2x;
        const dot = cx * buf.normals[i0] + cy * buf.normals[i0 + 1] + cz * buf.normals[i0 + 2];
        assert.ok(Math.abs(dot) > 1e-10, `${entry.id} triangle ${t / 3} must be non-degenerate and aligned with face normal`);
      }
    }
    assert.equal(totalVerts, handle.stats.vertexCount);

    // Verify LOD1 reduction
    assert.equal(obj.lodLevels.length, 2);
    const [lod0, lod1] = obj.lodLevels;
    assert.ok(
      lod0.quadCount > lod1.quadCount && lod1.quadCount > 0,
      `${entry.id} LOD1 (${lod1.quadCount}) must simplify LOD0 (${lod0.quadCount})`
    );

    handles.push(handle);
  }

  // 1 loaded pack record + 24 visual handles = 25 tracked handles
  assert.equal(scope.getStats().activeHandles, 25);

  // Manually dispose first 12 visual handles (including idempotent double-dispose)
  for (let i = 0; i < 12; i += 1) {
    handles[i].dispose();
    handles[i].dispose();
    assert.equal(handles[i].disposed, true);
    assert.equal(handles[i].object3D.buffers.length, 0);
    assert.equal(handles[i].object3D.children.length, 0);
  }
  assert.equal(scope.getStats().activeHandles, 13);

  // Disposing scope releases remaining 12 handles + loaded pack record -> activeHandles === 0
  const disposeReport = scope.dispose();
  assert.equal(disposeReport.errors.length, 0);
  assert.equal(loaded.disposed, true);

  for (let i = 12; i < 24; i += 1) {
    assert.equal(handles[i].disposed, true);
    assert.equal(handles[i].object3D.buffers.length, 0);
    assert.equal(handles[i].object3D.children.length, 0);
  }

  const finalStats = scope.getStats();
  assert.equal(finalStats.disposed, true);
  assert.equal(finalStats.activeHandles, 0);
  assert.equal(finalStats.activeCallbacks, 0);
  assert.equal(finalStats.activeChildScopes, 0);
  assert.equal(finalStats.errorsCount, 0);
});
