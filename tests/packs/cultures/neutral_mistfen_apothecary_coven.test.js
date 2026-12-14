/**
 * @file tests/packs/cultures/neutral_mistfen_apothecary_coven.test.js
 * Unit and contract verification suite for Track C C3-08:
 * `pack_c3_culture_mistfen_apothecary_coven` (Mistfen Hundred-Herb Apothecary Coven
 * 12-asset cross-category cultural expansion pack).
 *
 * Run with:
 *   node --test tests/packs/cultures/neutral_mistfen_apothecary_coven.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BODY_REGIONS,
  FASHION_SLOTS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  ArchitecturalMassingAndDecayBase,
  BiomeAndLandformBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import {
  PackLoader,
  PackRegistry,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/index.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

import defaultPack, {
  pack,
  MISTFEN_BASE_CLASSES_USED,
  MISTFEN_POLITY_ID,
} from '../../../src/content/packs/cultures/neutral_mistfen_apothecary_coven/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const MISTFEN_PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/cultures/neutral_mistfen_apothecary_coven'
);

const EXPECTED_ENTRIES = Object.freeze([
  {
    id: 'c3_mf_bld_stilted_bamboo_apothecary_hall',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
  },
  {
    id: 'c3_mf_bld_indigo_dyeworks_drying_pavilion',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
  },
  {
    id: 'c3_mf_furn_thirty_six_dye_vat_workbench',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
  },
  {
    id: 'c3_mf_furn_bamboo_mugwort_censer_screen',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
  },
  {
    id: 'c3_mf_garment_indigo_batik_herbalist_robe',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
  },
  {
    id: 'c3_mf_garment_reed_woven_rain_cape',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
  },
  {
    id: 'c3_mf_wep_bitter_bamboo_herb_sickle_staff',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
  },
  {
    id: 'c3_mf_inst_gourd_bamboo_hulusi_flute',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
  },
  {
    id: 'c3_mf_dish_ginseng_cordyceps_turtle_broth',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
  },
  {
    id: 'c3_mf_dish_bamboo_tube_glutinous_lotus_rice',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
  },
  {
    id: 'c3_mf_flora_ghost_orchid_indigo_cluster',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
  },
  {
    id: 'c3_mf_relic_hundred_venom_bezoar_gourd',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
  },
]);

function collectDirJsFiles(dirPath) {
  const out = [];
  for (const item of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const abs = path.join(dirPath, item.name);
    if (item.isDirectory()) {
      out.push(...collectDirJsFiles(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  out.sort();
  return out;
}

function pointInsideAabb(pt, bounds) {
  return (
    pt.x > bounds.min.x + 1e-4 &&
    pt.x < bounds.max.x - 1e-4 &&
    pt.y > bounds.min.y + 1e-4 &&
    pt.y < bounds.max.y - 1e-4 &&
    pt.z > bounds.min.z + 1e-4 &&
    pt.z < bounds.max.z - 1e-4
  );
}

function assertUnitQuaternion(q, label) {
  const norm = Math.hypot(q.x, q.y, q.z, q.w);
  assert.ok(
    Math.abs(norm - 1.0) < 1e-5,
    `Expected unit quaternion for ${label}, got norm=${norm} (${JSON.stringify(q)})`
  );
}

test('1. Contract validation: validateAssetPackDescriptor(pack) passes 100% with domain "cultures" and 12 Mistfen entries', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c3_culture_mistfen_apothecary_coven');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.deepEqual(pack.polityIds, [MISTFEN_POLITY_ID]);
  assert.deepEqual(pack.baseClassesUsed, MISTFEN_BASE_CLASSES_USED);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 12);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  const usedBases = new Set();
  for (let i = 0; i < EXPECTED_ENTRIES.length; i += 1) {
    const exp = EXPECTED_ENTRIES[i];
    const entry = pack.entries[i];
    assert.equal(entry.id, exp.id);
    assert.ok(entry.id.startsWith('c3_mf_'));
    assert.equal(entry.domain, 'cultures');
    assert.equal(entry.category, exp.category);
    assert.equal(entry.baseClass, exp.baseClass);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c3_mf_'));
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
    usedBases.add(entry.baseClass);
  }
  assert.equal(usedBases.size, pack.baseClassesUsed.length);
});

test('2. Source hygiene & 4-level relative import isolation: auditPackJsSource scans 0 violations', () => {
  const jsFiles = collectDirJsFiles(MISTFEN_PACK_DIR);
  assert.ok(jsFiles.length >= 3);

  const allowedResolvedTargets = new Set([
    path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js'),
    path.join(REPO_ROOT, 'src/contracts/validators.js'),
    path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js'),
  ]);

  for (const absFile of jsFiles) {
    const source = fs.readFileSync(absFile, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absFile)
      .split(path.sep)
      .join('/');
    const repoRelPath = path.relative(REPO_ROOT, absFile).split(path.sep).join('/');

    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      errors,
      [],
      `auditPackJsSource violations in ${repoRelPath}: ${JSON.stringify(errors)}`
    );

    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot chars`);

    const importRegex = /\bfrom\s+['"]([^'"]+)['"]/g;
    let match;
    while ((match = importRegex.exec(source)) !== null) {
      const spec = match[1];
      const resolvedAbs = path.resolve(path.dirname(absFile), spec);
      const isSameDir =
        spec.startsWith('./') &&
        path.dirname(resolvedAbs) === MISTFEN_PACK_DIR &&
        spec.endsWith('.js');
      assert.ok(
        allowedResolvedTargets.has(resolvedAbs) || isSameDir,
        `Forbidden import "${spec}" in ${repoRelPath}`
      );
    }
  }
});

test('3. Category-specific gates: buildings (-2.4m skirt, >= 1.3m door), furnishings, garments, weapons/instruments, dishes, flora, and Rank-A relic', () => {
  const byId = new Map(pack.entries.map((e) => [e.id, e]));

  // 1) Buildings
  for (const [id, topo] of [
    ['c3_mf_bld_stilted_bamboo_apothecary_hall', 'jettied_upper'],
    ['c3_mf_bld_indigo_dyeworks_drying_pavilion', 'lean_to_shed'],
  ]) {
    const e = byId.get(id);
    assert.equal(e.allowSubmergedBelowZero, true);
    assert.equal(e.bounds.min.y, -2.4);
    assert.ok(e.buildingMeta.doorClearWidthM >= 1.3);
    assert.equal(e.buildingMeta.polityId, MISTFEN_POLITY_ID);
    assert.equal(e.buildingMeta.zeroFloatingVoxelsVerified, true);

    const portal = e.buildingMeta.portals[0];
    const passagePt = { x: portal.center.x, y: 1.0, z: portal.center.z - 0.125 };
    for (const col of e.colliders) {
      assert.equal(pointInsideAabb(passagePt, col.bounds), false);
    }

    const inst = e.createInstance();
    assert.ok(inst instanceof ArchitecturalMassingAndDecayBase);
    assert.equal(inst.massingTopology, topo);
    const massing = inst.computeMassingSubVolumes(7);
    assert.equal(massing.isMatchboxSingleBox, false);
    assert.ok(massing.subVolumeCount >= 2);
  }

  // 2) Furnishings
  const dyeVat = byId.get('c3_mf_furn_thirty_six_dye_vat_workbench');
  assert.equal(dyeVat.bounds.min.y, 0);
  assert.equal(dyeVat.furnishingMeta.functionalSlotType, 'workbench_anvil');
  assert.equal(dyeVat.furnishingMeta.footprintW, 2);
  assert.equal(dyeVat.furnishingMeta.footprintD, 2);
  assert.ok(dyeVat.furnishingMeta.interactionSockets.length >= 1);

  const censerScreen = byId.get('c3_mf_furn_bamboo_mugwort_censer_screen');
  assert.equal(censerScreen.bounds.min.y, 0);
  assert.equal(censerScreen.furnishingMeta.functionalSlotType, 'lighting');
  assert.equal(censerScreen.furnishingMeta.footprintW, 2);
  assert.equal(censerScreen.furnishingMeta.footprintD, 1);
  assert.ok(censerScreen.furnishingMeta.contributionSpec.lightRadiusM >= 5.0);
  const screenInst = censerScreen.createInstance();
  assert.ok(screenInst instanceof PlaceableInteriorFurnishingBase);
  assert.equal(screenInst.getRotatedFootprintBox(1, 2, 90).spanW, 1);
  assert.equal(screenInst.getRotatedFootprintBox(1, 2, 90).spanD, 2);

  // 3) Garments
  const robe = byId.get('c3_mf_garment_indigo_batik_herbalist_robe');
  assert.equal(robe.bounds.min.y, 0);
  assert.equal(robe.garmentMeta.slot, 'upper_outfit');
  assert.equal(robe.garmentMeta.shellLayer, 2);
  assert.equal(robe.garmentMeta.shellOffsetMeters, 0.024);
  assert.ok(FASHION_SLOTS.includes(robe.garmentMeta.slot));
  assert.ok(robe.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
  assert.deepEqual(robe.garmentMeta.dyeChannels, {
    primary: true,
    secondary: true,
    hardwareFixed: true,
  });

  const rainCape = byId.get('c3_mf_garment_reed_woven_rain_cape');
  assert.equal(rainCape.bounds.min.y, 0);
  assert.equal(rainCape.garmentMeta.slot, 'cloak_backpiece');
  assert.equal(rainCape.garmentMeta.shellLayer, 4);
  assert.equal(rainCape.garmentMeta.shellOffsetMeters, 0.06);
  assert.ok(rainCape.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));

  // 4) Weapons/Tools & Instruments with unit-quaternion attachmentProfile
  const sickleStaff = byId.get('c3_mf_wep_bitter_bamboo_herb_sickle_staff');
  assert.equal(sickleStaff.bounds.min.y, 0);
  assert.equal(sickleStaff.attachmentProfile.primarySocket, 'grip.R');
  assert.equal(sickleStaff.attachmentProfile.secondarySocket, 'grip.L');
  assert.equal(sickleStaff.attachmentProfile.stowSocket, 'back.high');
  assertUnitQuaternion(sickleStaff.attachmentProfile.primaryGrip.rotation, 'sickle.primaryGrip');
  assertUnitQuaternion(sickleStaff.attachmentProfile.secondaryGrip.rotation, 'sickle.secondaryGrip');
  assertUnitQuaternion(sickleStaff.attachmentProfile.stowGrip.rotation, 'sickle.stowGrip');

  const hulusi = byId.get('c3_mf_inst_gourd_bamboo_hulusi_flute');
  assert.equal(hulusi.bounds.min.y, 0);
  assert.equal(hulusi.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(hulusi.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(hulusi.attachmentProfile.stowSocket, 'belt.L');
  assertUnitQuaternion(hulusi.attachmentProfile.primaryGrip.rotation, 'hulusi.primaryGrip');
  assertUnitQuaternion(hulusi.attachmentProfile.secondaryGrip.rotation, 'hulusi.secondaryGrip');
  assertUnitQuaternion(hulusi.attachmentProfile.stowGrip.rotation, 'hulusi.stowGrip');

  // 5) Medicinal Dishes (declaredDrawCalls === 1)
  for (const dishId of [
    'c3_mf_dish_ginseng_cordyceps_turtle_broth',
    'c3_mf_dish_bamboo_tube_glutinous_lotus_rice',
  ]) {
    const dishEntry = byId.get(dishId);
    assert.equal(dishEntry.bounds.min.y, 0);
    assert.equal(dishEntry.budget.declaredDrawCalls, 1);
    const dishInst = dishEntry.createInstance();
    assert.ok(dishInst instanceof MonsterCulinaryIngredientAndDishBase);
    assert.equal(dishInst.entryKind, 'dish');
    const cookOutcome = dishInst.evaluatePrepAndCookingOutcome(18, { chefSkillBonus: 2 });
    assert.equal(cookOutcome.safeToEat, true);
    assert.equal(cookOutcome.dishQuality, 'senshi_masterpiece_feast');
  }

  // 6) Instanced Flora & Rank-A Antidote Gourd Relic
  const flora = byId.get('c3_mf_flora_ghost_orchid_indigo_cluster');
  assert.equal(flora.bounds.min.y, 0);
  assert.equal(flora.budget.instanced, true);
  assert.equal(flora.budget.geometryMode, 'instanced_micro_voxel');
  assert.ok(flora.budget.declaredPrimitives <= 48);
  assert.ok(flora.budget.declaredVertices <= 2400);
  assert.equal(flora.budget.declaredDrawCalls, 1);
  const floraInst = flora.createInstance();
  assert.ok(floraInst instanceof BiomeAndLandformBase);
  assert.equal(
    floraInst.sampleElevationDelta(12, -8),
    floraInst.sampleElevationDelta(12, -8)
  );

  const gourdRelic = byId.get('c3_mf_relic_hundred_venom_bezoar_gourd');
  assert.equal(gourdRelic.bounds.min.y, 0);
  const gourdInst = gourdRelic.createInstance();
  assert.ok(gourdInst instanceof IsekaiRelicAndGuildArtifactBase);
  assert.equal(gourdInst.requiredGuildPlateRank, 'A');
  assert.ok(gourdInst.revealedTrueState.trueStats.maxEffectiveAc <= 26);
  assert.ok(gourdInst.revealedTrueState.trueStats.saveDc <= 21);
  assert.ok(
    gourdInst.revealedTrueState.trueStats.sellPriceGp <=
      0.75 * gourdInst.revealedTrueState.trueStats.buyPriceGp
  );
  assert.equal(gourdInst.canEquipWithGuildPlate('B', true).allowed, false);
  assert.equal(gourdInst.canEquipWithGuildPlate('A', true).allowed, true);
});

test('4. WorldContentRegistry multi-base-class registration dispatches all 12 entries cleanly', () => {
  const worldRegistry = new WorldContentRegistry();
  const regResult = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(regResult.packId, 'pack_c3_culture_mistfen_apothecary_coven');
  assert.equal(regResult.domain, 'cultures');
  assert.equal(regResult.registeredCount, 12);

  const counts = worldRegistry.getSummaryCounts();
  assert.equal(counts.architecturalMassingArchetypes, 2);
  assert.equal(counts.interiorFurnishings, 2);
  assert.equal(counts.isekaiRelicsAndArtifacts, 5);
  assert.equal(counts.monsterCulinaryEntries, 2);
  assert.equal(counts.biomes, 1);
});

test('5. buildVisual(ctx), 6-neighborhood BFS zero-floating-voxel verification, cutaway roof, and zero-leak dispose()', async () => {
  const rootScope = new ResourceScope('test_mistfen_culture_scope', { sessionId: 'sess_c3_08' });

  for (const entry of pack.entries) {
    const childScope = rootScope.createChildScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({
      scope: childScope,
      prosperityState: 'flourishing',
      isAppraised: true,
    });

    assert.equal(handle.assetId, entry.id);
    assert.ok(handle.object3D && handle.object3D.isObject3D === true);

    const audit = handle.object3D.userData.voxelAudit;
    assert.equal(audit.floatingVoxelCount, 0, `${entry.id} has floating voxels`);
    assert.equal(audit.zeroFloatingVoxelsVerified, true);
    assert.ok(
      audit.mergedPrimitiveCount <= entry.budget.declaredPrimitives &&
        audit.mergedPrimitiveCount <= entry.budget.maxPrimitives,
      `${entry.id} prims ${audit.mergedPrimitiveCount} > declared ${entry.budget.declaredPrimitives}`
    );
    assert.ok(
      audit.vertexCount <= entry.budget.declaredVertices &&
        audit.vertexCount <= entry.budget.maxVertices
    );
    assert.ok(
      audit.drawCallCount <= entry.budget.declaredDrawCalls &&
        audit.drawCallCount <= entry.budget.maxDrawCalls
    );

    let minY = Infinity;
    for (const mesh of handle.object3D.children) {
      const pos = mesh.geometry.attributes.position.array;
      for (let p = 0; p < pos.length; p += 3) {
        const vx = pos[p];
        const vy = pos[p + 1];
        const vz = pos[p + 2];
        if (vy < minY) minY = vy;
        assert.ok(vx >= entry.bounds.min.x - 1e-3 && vx <= entry.bounds.max.x + 1e-3);
        assert.ok(vy >= entry.bounds.min.y - 1e-3 && vy <= entry.bounds.max.y + 1e-3);
        assert.ok(vz >= entry.bounds.min.z - 1e-3 && vz <= entry.bounds.max.z + 1e-3);
      }
    }

    const expectedMinY = entry.category === 'building' ? -2.4 : 0;
    assert.ok(
      Math.abs(minY - expectedMinY) < 1e-3,
      `${entry.id} expected minY=${expectedMinY}, got ${minY}`
    );

    if (entry.category === 'building') {
      assert.ok(handle.object3D.userData.roofMesh);
      handle.object3D.userData.setRoofCutaway(true);
      assert.equal(handle.object3D.userData.roofMesh.visible, false);
      handle.object3D.userData.setRoofCutaway(false);
      assert.equal(handle.object3D.userData.roofMesh.visible, true);
    }

    assert.ok(childScope.getStats().activeHandles > 0);
    handle.dispose();
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.children.length, 0);
    assert.equal(childScope.getStats().activeHandles, 0);
    assert.equal(childScope.getStats().totalEstimatedGpuBytes, 0);
    childScope.dispose();
  }

  // Verify celadon gourd unidentified calcified state also passes zero-floating-voxel & disposal
  const gourdEntry = pack.entries.find((e) => e.id === 'c3_mf_relic_hundred_venom_bezoar_gourd');
  const unidScope = rootScope.createChildScope('gourd_unidentified');
  const unidHandle = gourdEntry.buildVisual({ scope: unidScope, isAppraised: false });
  assert.equal(unidHandle.object3D.userData.isAppraised, false);
  assert.equal(unidHandle.object3D.userData.voxelAudit.floatingVoxelCount, 0);
  unidHandle.dispose();
  assert.equal(unidScope.getStats().activeHandles, 0);
  unidScope.dispose();

  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: 'pack_c3_culture_mistfen_apothecary_coven',
          domain: 'cultures',
          modulePath: './cultures/neutral_mistfen_apothecary_coven/index.js',
          enabled: true,
          loader: async () =>
            import('../../../src/content/packs/cultures/neutral_mistfen_apothecary_coven/index.js'),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, resourceScope: rootScope });
  const loadedRecord = await loader.loadPack('pack_c3_culture_mistfen_apothecary_coven');
  assert.equal(loadedRecord.entries.length, 12);
  assert.equal(loadedRecord.loaded.instances.length, 12);

  loader.unloadPack('pack_c3_culture_mistfen_apothecary_coven');
  rootScope.dispose();
  assert.equal(rootScope.disposed, true);
});

test('6. Round C5 10-Layer MagicaVoxel Mistfen Facade Relief: >=1.6m unobstructed doors, 2400..16000 greedy vertices, >=14 relief planes, >=12 cultural tones, and 0 floating voxels across all prosperity states', () => {
  for (const bId of [
    'c3_mf_bld_stilted_bamboo_apothecary_hall',
    'c3_mf_bld_indigo_dyeworks_drying_pavilion',
  ]) {
    const entry = pack.entries.find((e) => e.id === bId);
    assert.ok(entry.buildingMeta.doorClearWidthM >= 1.6, `${bId} doorClearWidthM must be >= 1.6m`);
    const portal = entry.buildingMeta.portals[0];
    assert.ok(portal.width >= 1.6);

    const doorPassagePt = { x: portal.center.x, y: 1.0, z: portal.center.z - 0.125 };
    for (const col of entry.colliders) {
      assert.equal(pointInsideAabb(doorPassagePt, col.bounds), false, `${bId} doorway obstructed by ${col.id}`);
    }

    for (const state of ['ruined', 'weathered', 'flourishing', 'prosperous']) {
      const handle = entry.buildVisual({ prosperityState: state, isAppraised: true });
      const audit = handle.object3D.userData.voxelAudit;
      assert.equal(audit.floatingVoxelCount, 0);
      assert.equal(audit.zeroFloatingVoxelsVerified, true);
      assert.ok(audit.mergedPrimitiveCount <= 320);
      assert.ok(
        audit.vertexCount >= 2400 && audit.vertexCount <= 16000,
        `${bId} (${state}) vertexCount ${audit.vertexCount} must be within 2400..16000`
      );

      const xPlanes = new Set();
      const zPlanes = new Set();
      const tones = new Set();
      for (const mesh of handle.object3D.children) {
        const pos = mesh.geometry.attributes.position.array;
        const nrm = mesh.geometry.attributes.normal.array;
        const col = mesh.geometry.attributes.color.array;
        for (let i = 0; i < pos.length; i += 3) {
          if (Math.abs(nrm[i]) > 0.9) xPlanes.add(Math.round(pos[i] * 100) / 100);
          if (Math.abs(nrm[i + 2]) > 0.9) zPlanes.add(Math.round(pos[i + 2] * 100) / 100);
          tones.add(`${Math.round(col[i] * 255)},${Math.round(col[i + 1] * 255)},${Math.round(col[i + 2] * 255)}`);
        }
      }
      assert.ok(xPlanes.size >= 14, `${bId} expected >= 14 X relief planes, got ${xPlanes.size}`);
      assert.ok(zPlanes.size >= 14, `${bId} expected >= 14 Z relief planes, got ${zPlanes.size}`);
      assert.ok(tones.size >= 12, `${bId} expected >= 12 cultural tones, got ${tones.size}`);
      handle.dispose();
    }
  }
});

test('7. Resculpt Wave R2-10d V2 craft gate: all 12 Mistfen Apothecary entries verify v2_sculpted, Baked AO, fine voxelSizeMeters, and category vertex bands', () => {
  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ prosperityState: 'prosperous', isAppraised: true });
    const audit = handle.object3D.userData.voxelAudit;
    const vs = entry.budget.voxelSizeMeters;
    const v = audit.vertexCount;

    assert.equal(handle.craftTier, 'v2_sculpted', `${entry.id} must be v2_sculpted`);
    assert.equal(handle.object3D.userData.hasBakedAO, true, `${entry.id} must bake 26-neighbor AO`);

    if (entry.category === 'building') {
      assert.ok(vs >= 0.09 && vs <= 0.12, `${entry.id} building vs ${vs} out of 0.09..0.12m`);
      assert.ok(v >= 4500 && v <= 13500, `${entry.id} building vertices ${v} out of 4500..13500`);
      assert.ok(entry.buildingMeta.doorClearWidthM >= 1.6, `${entry.id} doorClearWidthM < 1.6m`);
      assert.ok(handle.bounds.min.y <= -2.25, `${entry.id} foundation skirt must reach <= -2.25m`);
    } else if (entry.category === 'furnishing') {
      assert.ok(vs >= 0.025 && vs <= 0.042, `${entry.id} furnishing vs ${vs} out of 0.025..0.042m`);
      assert.ok(v >= 900 && v <= 4200, `${entry.id} furnishing vertices ${v} out of 900..4200`);
    } else if (entry.category === 'garment') {
      assert.ok(vs >= 0.02 && vs <= 0.03, `${entry.id} garment vs ${vs} out of 0.020..0.030m`);
      assert.ok(v >= 650 && v <= 2400, `${entry.id} garment vertices ${v} out of 650..2400`);
    } else if (entry.category === 'dish_tableware') {
      assert.ok(vs >= 0.014 && vs <= 0.018, `${entry.id} dish vs ${vs} out of 0.014..0.018m`);
      assert.ok(v >= 420 && v <= 2200, `${entry.id} dish vertices ${v} out of 420..2200`);
      assert.equal(audit.drawCallCount, 1, `${entry.id} dish must use 1 DrawCall`);
    } else if (entry.category === 'flora') {
      assert.ok(vs <= 0.035, `${entry.id} flora vs ${vs} > 0.035m`);
      assert.ok(v >= 420 && v <= 2400, `${entry.id} flora vertices ${v} out of 420..2400`);
      assert.equal(audit.drawCallCount, 1, `${entry.id} instanced flora must use 1 DrawCall`);
    } else if (entry.category === 'relic' || entry.category === 'weapon_tool') {
      assert.ok(vs >= 0.014 && vs <= 0.022, `${entry.id} prop vs ${vs} out of 0.014..0.022m`);
      assert.ok(v >= 800 && v <= 2600, `${entry.id} prop vertices ${v} out of 800..2600`);
    }
    handle.dispose();
  }
});
