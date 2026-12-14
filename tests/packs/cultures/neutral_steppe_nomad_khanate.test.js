/**
 * @file tests/packs/cultures/neutral_steppe_nomad_khanate.test.js
 * Verification suite for Track C C3-05 (`pack_c3_culture_steppe_nomad_khanate`, domain: `cultures`, V2 Sculpted).
 *
 * Run with:
 *   node --test tests/packs/cultures/neutral_steppe_nomad_khanate.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  PACK_POLITY_IDS,
  BASE_CLASSES_USED,
  STEPPE_KHANATE_ENTRIES,
} from '../../../src/content/packs/cultures/neutral_steppe_nomad_khanate/index.js';
import {
  ASSET_BUDGETS,
  BODY_REGIONS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  NaturalFaunaSizeTierArchetypeBase,
  PlaceableInteriorFurnishingBase,
  PROSPERITY_STATE_ORDER,
  WorldContentRegistry,
  validatePlainNaturalFaunaName,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/cultures/neutral_steppe_nomad_khanate'
);

const EXPECTED_ASSETS = [
  {
    id: 'c3_sk_bld_golden_horn_council_pavilion',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
  },
  {
    id: 'c3_sk_bld_falconer_relay_horse_station',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
  },
  {
    id: 'c3_sk_furn_madder_carpet_low_feast_table',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
  },
  {
    id: 'c3_sk_furn_carved_eagle_falcon_perch_chest',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
  },
  {
    id: 'c3_sk_garment_sable_trim_brocade_deel',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
  },
  {
    id: 'c3_sk_garment_upturned_steppe_riding_boots',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
  },
  {
    id: 'c3_sk_wep_turkic_inlaid_cavalry_sabre',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
  },
  {
    id: 'c3_sk_inst_steppe_two_string_tobshuur',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
  },
  {
    id: 'c3_sk_dish_brass_tray_whole_roast_lamb',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
  },
  {
    id: 'c3_sk_dish_silver_bowl_aged_mare_kumis',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
  },
  {
    id: 'c3_sk_relic_skywolf_golden_paiza_tally',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
  },
  {
    id: 'c3_sk_fauna_steppe_wild_mustang',
    category: 'fauna',
    baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  },
];

function collectJsFilesInDir(dir) {
  const out = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, item.name);
    if (item.isDirectory()) {
      out.push(...collectJsFilesInDir(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out.sort();
}

function assertUnitQuaternion(quat, label) {
  assert.ok(quat && typeof quat === 'object', `Missing quaternion on ${label}`);
  const norm = Math.hypot(quat.x, quat.y, quat.z, quat.w);
  assert.ok(Math.abs(norm - 1.0) < 1e-4, `Non-unit quaternion norm=${norm} on ${label}`);
}

function floatArraysDiffer(a, b) {
  if (a.length !== b.length) return true;
  for (let i = 0; i < a.length; i += 1) {
    if (Math.abs(a[i] - b[i]) > 1e-5) return true;
  }
  return false;
}

test('pack_c3_culture_steppe_nomad_khanate passes validateAssetPackDescriptor and cultures domain rules', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c3_culture_steppe_nomad_khanate');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, ['neutral_steppe_nomad_khanate']);
  assert.deepEqual(pack.polityIds, PACK_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, BASE_CLASSES_USED);
  assert.equal(pack.entries.length, 12);
  assert.equal(pack.entries, STEPPE_KHANATE_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  const usedClasses = new Set();
  for (let i = 0; i < EXPECTED_ASSETS.length; i += 1) {
    const exp = EXPECTED_ASSETS[i];
    const entry = pack.entries[i];
    assert.equal(entry.id, exp.id);
    assert.equal(entry.category, exp.category);
    assert.equal(entry.baseClass, exp.baseClass);
    assert.equal(entry.domain, 'cultures');
    assert.ok(entry.id.startsWith('c3_sk_'));
    assert.equal(entry.iconRecipe.recipeId, `icon_${exp.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c3_sk_'));
    assert.equal(entry.iconRecipe.geometryId, `geo_${exp.id}`);
    usedClasses.add(entry.baseClass);

    const cap = ASSET_BUDGETS[entry.category];
    assert.ok(entry.budget.maxPrimitives <= cap.maxPrimitives);
    assert.ok(entry.budget.declaredPrimitives <= entry.budget.maxPrimitives);
    assert.ok(entry.budget.maxVertices <= cap.maxVertices);
    assert.ok(entry.budget.declaredVertices <= entry.budget.maxVertices);
    assert.ok(entry.budget.maxDrawCalls <= cap.maxDrawCalls);
    assert.ok(entry.budget.declaredDrawCalls <= entry.budget.maxDrawCalls);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }
  assert.deepEqual(Array.from(usedClasses).sort(), [...pack.baseClassesUsed].sort());
});

test('auditPackJsSource scans all JS files in cultures/neutral_steppe_nomad_khanate with 0 violations', () => {
  const jsFiles = collectJsFilesInDir(PACK_DIR);
  assert.ok(jsFiles.length >= 3);

  for (const absPath of jsFiles) {
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absPath)
      .split(path.sep)
      .join('/');
    const repoRelPath = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');

    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.equal(errors.length, 0, `Violations in ${repoRelPath}: ${JSON.stringify(errors, null, 2)}`);
    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);
  }
});

test('registerIntoWorldContentRegistry registers all 12 steppe cultural entries across 5 base classes', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c3_culture_steppe_nomad_khanate');
  assert.equal(report.domain, 'cultures');
  assert.equal(report.registeredCount, 12);
  assert.deepEqual(report.byBaseClass, {
    ArchitecturalMassingAndDecayBase: 2,
    PlaceableInteriorFurnishingBase: 2,
    IsekaiRelicAndGuildArtifactBase: 5,
    MonsterCulinaryIngredientAndDishBase: 2,
    NaturalFaunaSizeTierArchetypeBase: 1,
  });

  const counts = registry.getSummaryCounts();
  assert.equal(counts.architecturalMassingArchetypes, 2);
  assert.equal(counts.interiorFurnishings, 2);
  assert.equal(counts.isekaiRelicsAndArtifacts, 5);
  assert.equal(counts.monsterCulinaryEntries, 2);
  assert.equal(counts.naturalFaunaArchetypes, 1);

  for (const b of registry.architecturalMassingArchetypes.values()) {
    assert.ok(b instanceof ArchitecturalMassingAndDecayBase);
    assert.equal(b.computeMassingSubVolumes(7).isMatchboxSingleBox, false);
  }
  for (const f of registry.interiorFurnishings.values()) {
    assert.ok(f instanceof PlaceableInteriorFurnishingBase);
  }
  for (const r of registry.isekaiRelicsAndArtifacts.values()) {
    assert.ok(r instanceof IsekaiRelicAndGuildArtifactBase);
  }
  for (const d of registry.monsterCulinaryEntries.values()) {
    assert.ok(d instanceof MonsterCulinaryIngredientAndDishBase);
    assert.equal(d.evaluatePrepAndCookingOutcome(16).safeToEat, true);
  }
  const mustang = registry.naturalFaunaArchetypes.get('c3_sk_fauna_steppe_wild_mustang');
  assert.ok(mustang instanceof NaturalFaunaSizeTierArchetypeBase);
  assert.equal(mustang.name, '草原野骏马');
  assert.equal(mustang.sizeTier, 'large_beast');
  assert.equal(validatePlainNaturalFaunaName(mustang.name).valid, true);

  const scope = new ResourceScope('test_steppe_culture_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 12);
  scope.dispose();
});

test('category-specific contracts: -2.2m buildings, 4-seat table, dual-dye garments, unit-quat weapons, 1-DC dishes, A-rank paiza, and plain mustang', () => {
  const byId = new Map(pack.entries.map((e) => [e.id, e]));

  // 1. Buildings (-2.2m plinth, doorClearWidthM >= 1.6, 0 floating voxels across 4 states)
  for (const bId of [
    'c3_sk_bld_golden_horn_council_pavilion',
    'c3_sk_bld_falconer_relay_horse_station',
  ]) {
    const entry = byId.get(bId);
    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.equal(entry.bounds.min.y, -2.2);
    assert.ok(entry.buildingMeta.doorClearWidthM >= 1.6);
    assert.ok(entry.budget.voxelSizeMeters <= 0.125);
    assert.equal(entry.buildingMeta.floors.length, 2);
    assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);

    for (const state of PROSPERITY_STATE_ORDER) {
      const h = entry.buildVisual({ prosperityState: state, variantSeed: 33 });
      assert.equal(h.craftTier, 'v2_sculpted');
      assert.equal(h.object3D.voxelStats.hasBakedAO, true);
      assert.equal(h.object3D.voxelStats.floatingVoxelsAfterPrune, 0);
      assert.equal(h.object3D.voxelStats.boundsMinY, -2.2);
      assert.ok(h.object3D.voxelStats.vertexCount <= entry.budget.maxVertices);
      h.dispose();
    }
  }

  // 2. Furnishings (3x2 feast table with 4 seat sockets; 2x1 falcon perch chest)
  const table = byId.get('c3_sk_furn_madder_carpet_low_feast_table');
  assert.equal(table.bounds.min.y, 0);
  assert.equal(table.furnishingMeta.functionalSlotType, 'dining_table');
  assert.equal(table.furnishingMeta.footprintW, 3);
  assert.equal(table.furnishingMeta.footprintD, 2);
  assert.equal(table.furnishingMeta.interactionSockets.length, 4);
  assert.equal(table.furnishingMeta.contributionSpec.customerSeatCapacity, 4);

  const chest = byId.get('c3_sk_furn_carved_eagle_falcon_perch_chest');
  assert.equal(chest.bounds.min.y, 0);
  assert.equal(chest.furnishingMeta.functionalSlotType, 'storage_chest');
  assert.equal(chest.furnishingMeta.footprintW, 2);
  assert.equal(chest.furnishingMeta.footprintD, 1);
  assert.ok(chest.furnishingMeta.interactionSockets.length >= 2);

  // 3. Garments (shellOffsetMeters 0.026 & 0.022, BODY_REGIONS, dynamic dual-channel dye + invariant hardware)
  const deel = byId.get('c3_sk_garment_sable_trim_brocade_deel');
  const boots = byId.get('c3_sk_garment_upturned_steppe_riding_boots');
  assert.equal(deel.garmentMeta.slot, 'upper_outfit');
  assert.equal(deel.garmentMeta.shellLayer, 2);
  assert.equal(deel.garmentMeta.shellOffsetMeters, 0.026);
  assert.equal(boots.garmentMeta.slot, 'footwear_shoes');
  assert.equal(boots.garmentMeta.shellLayer, 2);
  assert.equal(boots.garmentMeta.shellOffsetMeters, 0.022);

  for (const gEntry of [deel, boots]) {
    assert.equal(gEntry.bounds.min.y, 0);
    assert.ok(gEntry.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
    const h0 = gEntry.buildVisual({});
    const h1 = gEntry.buildVisual({ primaryDyeHex: 0x1d4ed8, secondaryDyeHex: '#eab308' });
    const fab0 = h0.object3D.mesh.subMeshes.find((m) => m.channelRole === 'dyeable_fabric');
    const fab1 = h1.object3D.mesh.subMeshes.find((m) => m.channelRole === 'dyeable_fabric');
    const hw0 = h0.object3D.mesh.subMeshes.find((m) => m.channelRole === 'hardware_fixed');
    const hw1 = h1.object3D.mesh.subMeshes.find((m) => m.channelRole === 'hardware_fixed');
    assert.equal(floatArraysDiffer(fab0.colors, fab1.colors), true);
    assert.deepEqual(Array.from(hw0.colors), Array.from(hw1.colors));
    h0.dispose();
    h1.dispose();
  }

  // 4. Weapons & Instruments (unit-quaternion attachmentProfile)
  const sabre = byId.get('c3_sk_wep_turkic_inlaid_cavalry_sabre');
  assert.equal(sabre.bounds.min.y, 0);
  assert.equal(sabre.attachmentProfile.primarySocket, 'grip.R');
  assert.equal(sabre.attachmentProfile.stowSocket, 'belt.L');
  assertUnitQuaternion(sabre.attachmentProfile.primaryGrip.rotation, 'sabre.primaryGrip');
  assertUnitQuaternion(sabre.attachmentProfile.stowGrip.rotation, 'sabre.stowGrip');

  const tobshuur = byId.get('c3_sk_inst_steppe_two_string_tobshuur');
  assert.equal(tobshuur.bounds.min.y, 0);
  assert.equal(tobshuur.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(tobshuur.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(tobshuur.attachmentProfile.stowSocket, 'back.high');
  assertUnitQuaternion(tobshuur.attachmentProfile.primaryGrip.rotation, 'tobshuur.primaryGrip');
  assertUnitQuaternion(tobshuur.attachmentProfile.secondaryGrip.rotation, 'tobshuur.secondaryGrip');
  assertUnitQuaternion(tobshuur.attachmentProfile.stowGrip.rotation, 'tobshuur.stowGrip');

  // 5. Dishes (declaredDrawCalls === 1 and actual drawCalls === 1)
  for (const dId of [
    'c3_sk_dish_brass_tray_whole_roast_lamb',
    'c3_sk_dish_silver_bowl_aged_mare_kumis',
  ]) {
    const dish = byId.get(dId);
    assert.equal(dish.bounds.min.y, 0);
    assert.equal(dish.budget.declaredDrawCalls, 1);
    const hd = dish.buildVisual({});
    assert.equal(hd.object3D.voxelStats.drawCalls, 1);
    assert.ok(hd.object3D.voxelStats.vertexCount <= 2200);
    hd.dispose();
  }

  // 6. Relic (Rank A Paiza) & Fauna (Plain Mustang)
  const paiza = byId.get('c3_sk_relic_skywolf_golden_paiza_tally');
  assert.equal(paiza.bounds.min.y, 0);
  const paizaInst = paiza.createInstance();
  assert.equal(paizaInst.requiredGuildPlateRank, 'A');
  assert.equal(paizaInst.canEquipWithGuildPlate('B', true).allowed, false);
  assert.equal(paizaInst.canEquipWithGuildPlate('A', true).allowed, true);

  const mustang = byId.get('c3_sk_fauna_steppe_wild_mustang');
  assert.equal(mustang.bounds.min.y, 0);
  assert.equal(mustang.name, '草原野骏马');
  assert.equal(mustang.creatureMeta.plainNamingVerified, true);
  assert.equal(mustang.creatureMeta.sizeTier, 'large_beast');
});

test('all 12 steppe assets buildVisual respect V2 Baked-AO runtime vertex/drawCall budgets and release ResourceScope cleanly', () => {
  for (const entry of pack.entries) {
    const scope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({ scope });
    const stats = handle.object3D.voxelStats;

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.object3D.userData.craftTier, 'v2_sculpted');
    assert.equal(handle.object3D.userData.hasBakedAO, true);
    assert.equal(handle.object3D.isGroup, true);
    assert.equal(stats.boundsMinY, entry.bounds.min.y);
    assert.ok(stats.vertexCount > 0 && stats.vertexCount <= entry.budget.maxVertices);
    assert.ok(stats.drawCalls >= 1 && stats.drawCalls <= entry.budget.maxDrawCalls);
    assert.ok(scope.getStats().activeHandles > 0);

    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.children.length, 0);
    assert.equal(scope.getStats().activeHandles, 0);
    handle.dispose();
    scope.dispose();
  }
});

test('Round C5 10-layer MagicaVoxel facade relief: steppe buildings achieve 2400..16000 greedy vertices, >=1.6m doors, >=10 relief planes, >=12 tones, and 0 floating voxels', () => {
  for (const bId of [
    'c3_sk_bld_golden_horn_council_pavilion',
    'c3_sk_bld_falconer_relay_horse_station',
  ]) {
    const entry = pack.entries.find((e) => e.id === bId);
    assert.ok(entry.buildingMeta.doorClearWidthM >= 1.6);
    for (const portal of entry.buildingMeta.portals) {
      assert.ok(portal.width >= 1.6, `${portal.id} width must be >= 1.6m`);
    }

    for (const state of PROSPERITY_STATE_ORDER) {
      const handle = entry.buildVisual({ prosperityState: state, variantSeed: 33 });
      const stats = handle.object3D.voxelStats;
      assert.equal(stats.floatingVoxelsAfterPrune, 0);
      assert.equal(stats.boundsMinY, -2.2);
      assert.ok(
        stats.vertexCount >= 2400 && stats.vertexCount <= 16000,
        `${bId} (${state}) vertexCount ${stats.vertexCount} must be within 2400..16000`
      );
      assert.ok(stats.vertexCount <= entry.budget.declaredVertices);

      const xPlanes = new Set();
      const zPlanes = new Set();
      const distinctColors = new Set();
      for (const child of handle.object3D.children) {
        const bb = child.geometry.boundingBox;
        assert.ok(bb.min.x >= entry.bounds.min.x - 1e-4 && bb.max.x <= entry.bounds.max.x + 1e-4);
        assert.ok(bb.min.y >= entry.bounds.min.y - 1e-4 && bb.max.y <= entry.bounds.max.y + 1e-4);
        assert.ok(bb.min.z >= entry.bounds.min.z - 1e-4 && bb.max.z <= entry.bounds.max.z + 1e-4);

        const pos = child.geometry.attributes.position.array;
        const nrm = child.geometry.attributes.normal.array;
        const col = child.geometry.attributes.color.array;
        for (let i = 0; i < pos.length; i += 3) {
          if (Math.abs(nrm[i]) > 0.9) xPlanes.add(Math.round(pos[i] * 100) / 100);
          if (Math.abs(nrm[i + 2]) > 0.9) zPlanes.add(Math.round(pos[i + 2] * 100) / 100);
          distinctColors.add(
            `${Math.round(col[i] * 255)},${Math.round(col[i + 1] * 255)},${Math.round(col[i + 2] * 255)}`
          );
        }
      }
      assert.ok(xPlanes.size >= 12, `${bId} expected >= 12 X facade relief planes, got ${xPlanes.size}`);
      assert.ok(zPlanes.size >= 12, `${bId} expected >= 12 Z facade relief planes, got ${zPlanes.size}`);
      assert.ok(distinctColors.size >= 12, `${bId} expected >= 12 cultural tones, got ${distinctColors.size}`);
      handle.dispose();
    }
  }
});
