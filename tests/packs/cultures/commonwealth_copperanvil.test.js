/**
 * @file tests/packs/cultures/commonwealth_copperanvil.test.js
 * Contract, source hygiene, 4-level import isolation, 6-BFS zero-floating-voxel,
 * polymorphic base-class functionality, and micro-voxel budget verification for
 * Track C Carbon Subagent C3-02 (`pack_c3_culture_commonwealth_copperanvil`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  COPPERANVIL_BASE_CLASSES_USED,
  COPPERANVIL_POLITY_IDS,
} from '../../../src/content/packs/cultures/commonwealth_copperanvil/index.js';
import { COPPERANVIL_ASSET_SPECS } from '../../../src/content/packs/cultures/commonwealth_copperanvil/copperanvilCatalog.js';
import { verifyZeroFloatingVoxels6Bfs } from '../../../src/content/packs/cultures/commonwealth_copperanvil/copperanvilMesher.js';
import {
  ASSET_BUDGETS,
  BODY_REGIONS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  QuestChainGraphBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/cultures/commonwealth_copperanvil');

const EXPECTED_12_IDS = [
  'c3_ca_bld_stepped_gable_assay_guildhall',
  'c3_ca_bld_geothermal_malt_brewhouse',
  'c3_ca_furn_riveted_strongbox_vault_counter',
  'c3_ca_furn_geothermal_slag_brazier_lamp',
  'c3_ca_garment_runesmith_leather_apron_coat',
  'c3_ca_garment_miner_lantern_brass_helm',
  'c3_ca_wep_mithril_inlaid_greataxe',
  'c3_ca_inst_forged_bronze_carillon_horn',
  'c3_ca_dish_charcoal_rockboar_rib_skillet',
  'c3_ca_dish_oak_barrel_single_malt_stein',
  'c3_ca_relic_ancestral_anvil_charter_tablet',
  'c3_ca_quest_deepvein_pressure_valve_crisis',
];

function assertUnitQuaternion(q, label) {
  const normSq = q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w;
  assert.ok(Math.abs(normSq - 1) < 1e-6, `${label} must be a unit quaternion, got norm^2=${normSq}`);
}

test('validateAssetPackDescriptor passes 100% for all 12 Copperanvil cultural entries', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c3_culture_commonwealth_copperanvil');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, COPPERANVIL_POLITY_IDS);
  assert.deepEqual(pack.polityIds, ['commonwealth_copperanvil']);
  assert.deepEqual(pack.baseClassesUsed, COPPERANVIL_BASE_CLASSES_USED);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  assert.equal(pack.entries.length, 12);
  assert.deepEqual(
    pack.entries.map((e) => e.id),
    EXPECTED_12_IDS
  );

  const usedSet = new Set(pack.entries.map((e) => e.baseClass));
  assert.equal(usedSet.size, pack.baseClassesUsed.length);

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c3_ca_'));
    assert.equal(entry.domain, 'cultures');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });

    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c3_ca_'));
    assert.equal(entry.iconRecipe.assetId, entry.id);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);

    if (entry.category === 'building') {
      assert.equal(entry.allowSubmergedBelowZero, true);
      assert.equal(entry.bounds.min.y, -2.6);
      assert.ok(entry.buildingMeta.doorClearWidthM >= 1.4);
      assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
    } else {
      assert.equal(Object.is(entry.bounds.min.y, 0), true, `${entry.id} bounds.min.y must be 0`);
    }
  }
});

test('auditPackJsSource and 4-level relative import isolation pass with 0 violations', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.ok(jsFiles.includes('index.js'));

  const allowedTargets = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
    ...jsFiles.map((f) => `src/content/packs/cultures/commonwealth_copperanvil/${f}`),
  ]);

  for (const fileName of jsFiles) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `cultures/commonwealth_copperanvil/${fileName}`;
    const repoRelPath = `src/content/packs/cultures/commonwealth_copperanvil/${fileName}`;

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(auditErrors, [], `auditPackJsSource failed on ${repoRelPath}`);

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot chars`);

    const smooth = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smooth.ok, true, JSON.stringify(smooth.errors));

    const imports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    for (const imp of [...imports.staticImports, ...imports.dynamicImports]) {
      assert.equal(imp.exists, true, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      assert.equal(
        allowedTargets.has(imp.resolved),
        true,
        `Forbidden import "${imp.specifier}" -> "${imp.resolved}" in ${repoRelPath}`
      );
    }
  }
});

test('6-BFS zero-floating-voxel audit, domain metadata, and registerIntoWorldContentRegistry pass across all 6 cultural groups', async () => {
  // 1. 6-connected BFS 0-floating-voxel check across all 12 sculpts
  for (const spec of COPPERANVIL_ASSET_SPECS) {
    const bfs = verifyZeroFloatingVoxels6Bfs(spec.boxes);
    assert.equal(bfs.ok, true, `${spec.id} failed 6-BFS connectivity`);
    assert.equal(bfs.floatingVoxelCount, 0, `${spec.id} has floating voxels`);
  }

  // 2. Register into WorldContentRegistry
  const registry = new WorldContentRegistry();
  const summary = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(summary.packId, 'pack_c3_culture_commonwealth_copperanvil');
  assert.equal(summary.domain, 'cultures');
  assert.equal(summary.registeredCount, 12);
  assert.equal(registry.architecturalMassingArchetypes.size, 2);
  assert.equal(registry.interiorFurnishings.size, 2);
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 5);
  assert.equal(registry.monsterCulinaryEntries.size, 2);
  assert.equal(registry.questChains.size, 1);

  // Buildings: T_junction & L_wing composite massing
  const guildhall = registry.architecturalMassingArchetypes.get(
    'c3_ca_bld_stepped_gable_assay_guildhall'
  );
  const brewhouse = registry.architecturalMassingArchetypes.get(
    'c3_ca_bld_geothermal_malt_brewhouse'
  );
  assert.ok(guildhall instanceof ArchitecturalMassingAndDecayBase);
  assert.ok(brewhouse instanceof ArchitecturalMassingAndDecayBase);
  assert.equal(guildhall.massingTopology, 'T_junction');
  assert.equal(brewhouse.massingTopology, 'L_wing');
  assert.equal(guildhall.computeMassingSubVolumes(7).isMatchboxSingleBox, false);
  assert.ok(brewhouse.computeMassingSubVolumes(7).subVolumeCount >= 2);

  // Furnishings: 3x1 counter & 1x1 brazier lamp
  const counter = registry.interiorFurnishings.get('c3_ca_furn_riveted_strongbox_vault_counter');
  const lamp = registry.interiorFurnishings.get('c3_ca_furn_geothermal_slag_brazier_lamp');
  assert.ok(counter instanceof PlaceableInteriorFurnishingBase);
  assert.ok(lamp instanceof PlaceableInteriorFurnishingBase);
  assert.equal(counter.footprintW, 3);
  assert.equal(counter.footprintD, 1);
  assert.equal(lamp.footprintW, 1);
  assert.equal(lamp.footprintD, 1);
  assert.equal(
    counter.canPlaceInPremisesGrid({ gridW: 10, gridD: 10, ceilingH: 3.4 }, 2, 2, 0, new Set())
      .allowed,
    true
  );

  // Garments: canonical BODY_REGIONS & dual dye channels
  for (const gId of [
    'c3_ca_garment_runesmith_leather_apron_coat',
    'c3_ca_garment_miner_lantern_brass_helm',
  ]) {
    const gEntry = pack.entries.find((e) => e.id === gId);
    assert.equal(gEntry.garmentMeta.shellLayer, 3);
    assert.ok(gEntry.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
    assert.deepEqual(gEntry.garmentMeta.dyeChannels, {
      primary: true,
      secondary: true,
      hardwareFixed: true,
    });
  }

  // Weapons & Instruments: unit quaternion attachmentProfile + stow sockets
  const axeEntry = pack.entries.find((e) => e.id === 'c3_ca_wep_mithril_inlaid_greataxe');
  const hornEntry = pack.entries.find((e) => e.id === 'c3_ca_inst_forged_bronze_carillon_horn');
  assert.equal(axeEntry.attachmentProfile.primarySocket, 'grip.R');
  assert.equal(axeEntry.attachmentProfile.secondarySocket, 'grip.L');
  assert.equal(axeEntry.attachmentProfile.stowSocket, 'back.high');
  assert.equal(hornEntry.attachmentProfile.stowSocket, 'back.low');
  for (const item of [axeEntry, hornEntry]) {
    assertUnitQuaternion(item.attachmentProfile.primaryGrip.rotation, `${item.id}.primaryGrip`);
    assertUnitQuaternion(item.attachmentProfile.secondaryGrip.rotation, `${item.id}.secondaryGrip`);
    assertUnitQuaternion(item.attachmentProfile.stowGrip.rotation, `${item.id}.stowGrip`);
  }

  // Hearth dishes: 1 draw call + dwarf chef tasting reaction
  for (const dId of [
    'c3_ca_dish_charcoal_rockboar_rib_skillet',
    'c3_ca_dish_oak_barrel_single_malt_stein',
  ]) {
    const dEntry = pack.entries.find((e) => e.id === dId);
    assert.equal(dEntry.budget.declaredDrawCalls, 1);
    const dishInst = registry.monsterCulinaryEntries.get(dId);
    assert.ok(dishInst instanceof MonsterCulinaryIngredientAndDishBase);
    const outcome = dishInst.evaluatePrepAndCookingOutcome(18, { chefSkillBonus: 3 });
    assert.equal(outcome.safeToEat, true);
    assert.equal(outcome.dishQuality, 'senshi_masterpiece_feast');
    const taste = dishInst.getCompanionTastingReaction('comp_dwarf_chef', outcome.dishQuality);
    assert.ok(taste.moraleDelta >= 10);
  }

  // S-rank Relic & 3-Stage Quest Chain
  const charter = registry.isekaiRelicsAndArtifacts.get(
    'c3_ca_relic_ancestral_anvil_charter_tablet'
  );
  assert.ok(charter instanceof IsekaiRelicAndGuildArtifactBase);
  assert.equal(charter.requiredGuildPlateRank, 'S');
  assert.equal(charter.canEquipWithGuildPlate('A', true).allowed, false);
  assert.equal(charter.canEquipWithGuildPlate('S', true).allowed, true);
  assert.equal(charter.attemptTrueEyeAppraisal({ arcanaRoll: 22 }).appraised, true);

  const quest = registry.questChains.get('c3_ca_quest_deepvein_pressure_valve_crisis');
  assert.ok(quest instanceof QuestChainGraphBase);
  assert.equal(quest.stages.length, 3);
  assert.equal(quest.getStage('stage_3_vent_or_reroute_decision').branches.length, 2);

  const scope = new ResourceScope('copperanvil_load_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 12);
  scope.dispose();
});

test('all 12 entries buildVisual fit strictly within category budgets and dispose buffers cleanly', () => {
  for (const entry of pack.entries) {
    const cap = ASSET_BUDGETS[entry.category];
    const scope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({
      scope,
      variantSeed: 33,
      polityId: 'commonwealth_copperanvil',
      prosperityState: 'flourishing',
    });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.disposed, false);
    assert.deepEqual(handle.bounds, entry.bounds);

    const obj = handle.object3D;
    assert.equal(obj.drawCalls, entry.budget.declaredDrawCalls);
    assert.ok(obj.drawCalls <= cap.maxDrawCalls);
    assert.equal(obj.primitiveCount, entry.budget.declaredPrimitives);
    assert.ok(obj.primitiveCount <= cap.maxPrimitives);
    assert.equal(obj.vertexCount, entry.budget.declaredVertices);
    assert.ok(obj.vertexCount <= cap.maxVertices);

    assert.ok(obj.lod0.attributes.position instanceof Float32Array);
    assert.ok(obj.lod0.indices instanceof Uint32Array);
    assert.ok(
      obj.lod1.vertexCount < obj.lod0.vertexCount,
      `${entry.id} lod1.vertexCount (${obj.lod1.vertexCount}) must be < lod0 (${obj.lod0.vertexCount})`
    );
    assert.equal(obj.lod1.bounds.min.y, entry.bounds.min.y);

    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(obj.lod0.attributes, null);
    assert.equal(obj.lod0.indices, null);
    assert.equal(obj.lod1.attributes, null);
    assert.equal(obj.lod1.indices, null);

    handle.dispose();
    scope.dispose();
    assert.equal(scope.disposed, true);
  }
});

test('Round C5 10-layer MagicaVoxel dwarven facade relief: Copperanvil buildings achieve 2400..16000 greedy vertices, >=1.6m unobstructed doors, >=12 tones, multi-depth relief planes, and 0 floating voxels', () => {
  const pointInsideAabb = (pt, b) =>
    pt.x > b.min.x + 1e-4 &&
    pt.x < b.max.x - 1e-4 &&
    pt.y > b.min.y + 1e-4 &&
    pt.y < b.max.y - 1e-4 &&
    pt.z > b.min.z + 1e-4 &&
    pt.z < b.max.z - 1e-4;

  for (const bId of [
    'c3_ca_bld_stepped_gable_assay_guildhall',
    'c3_ca_bld_geothermal_malt_brewhouse',
  ]) {
    const entry = pack.entries.find((e) => e.id === bId);
    assert.ok(entry.buildingMeta.doorClearWidthM >= 1.6);
    const portal = entry.buildingMeta.portals[0];
    assert.ok(portal.width >= 1.6);

    const doorPt = { x: portal.center.x, y: 1.0, z: portal.center.z };
    for (const col of entry.colliders) {
      assert.equal(pointInsideAabb(doorPt, col.bounds), false, `${bId} doorway obstructed by ${col.id}`);
    }

    const handle = entry.buildVisual({ prosperityState: 'flourishing', variantSeed: 33 });
    const obj = handle.object3D;
    assert.equal(obj.floatingVoxelAudit.ok, true);
    assert.equal(obj.floatingVoxelAudit.floatingVoxelCount, 0);
    assert.ok(
      obj.vertexCount >= 2400 && obj.vertexCount <= 16000,
      `${bId} vertexCount ${obj.vertexCount} must be within 2400..16000`
    );

    const pos = obj.lod0.attributes.position;
    const nrm = obj.lod0.attributes.normal;
    const col = obj.lod0.attributes.color;
    const xPlanes = new Set();
    const zPlanes = new Set();
    const tones = new Set();
    for (let i = 0; i < pos.length; i += 3) {
      if (Math.abs(nrm[i]) > 0.9) xPlanes.add(Math.round(pos[i] * 100) / 100);
      if (Math.abs(nrm[i + 2]) > 0.9) zPlanes.add(Math.round(pos[i + 2] * 100) / 100);
      tones.add(`${Math.round(col[i] * 255)},${Math.round(col[i + 1] * 255)},${Math.round(col[i + 2] * 255)}`);
    }
    assert.ok(xPlanes.size >= 14, `${bId} expected >= 14 X relief planes, got ${xPlanes.size}`);
    assert.ok(zPlanes.size >= 14, `${bId} expected >= 14 Z relief planes, got ${zPlanes.size}`);
    assert.ok(tones.size >= 12, `${bId} expected >= 12 cultural tones, got ${tones.size}`);
    handle.dispose();
  }
});
