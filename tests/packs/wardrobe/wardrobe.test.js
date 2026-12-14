/**
 * @file tests/packs/wardrobe/wardrobe.test.js
 * Verification suite for Track C C2-05 (`pack_c2_wardrobe_fashion_dyes`).
 *
 * Run with:
 *   node --test tests/packs/wardrobe/wardrobe.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  WARDROBE_POLITY_IDS,
  WARDROBE_GARMENT_ENTRIES,
  SHELL_OFFSET_BY_LAYER,
} from '../../../src/content/packs/wardrobe/index.js';
import {
  ASSET_BUDGETS,
  BODY_REGIONS,
  FASHION_SLOTS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/wardrobe');

const CANONICAL_BONES = new Set([
  'root',
  'pelvis',
  'spine',
  'chest',
  'neck',
  'head',
  'shoulder.L',
  'shoulder.R',
  'upperArm.L',
  'upperArm.R',
  'forearm.L',
  'forearm.R',
  'hand.L',
  'hand.R',
  'thigh.L',
  'thigh.R',
  'shin.L',
  'shin.R',
  'foot.L',
  'foot.R',
]);

const EXPECTED_GARMENTS = [
  // 1. headwear_hat
  { id: 'c2_ward_hat_morningstar_plumed_beret', slot: 'headwear_hat', shellLayer: 2 },
  { id: 'c2_ward_hat_astral_starlight_circlet', slot: 'headwear_hat', shellLayer: 2 },
  { id: 'c2_ward_hat_greyharbor_admiral_tricorn', slot: 'headwear_hat', shellLayer: 2 },
  // 2. face_accessory
  { id: 'c2_ward_face_clockwork_brass_monocle', slot: 'face_accessory', shellLayer: 3 },
  { id: 'c2_ward_face_emerald_moonveil_halfmask', slot: 'face_accessory', shellLayer: 1 },
  { id: 'c2_ward_face_ironthorn_windproof_goggles', slot: 'face_accessory', shellLayer: 3 },
  // 3. upper_outfit
  { id: 'c2_ward_upper_morningstar_brocade_doublet', slot: 'upper_outfit', shellLayer: 2 },
  { id: 'c2_ward_upper_emeraldbough_leafvein_tunic', slot: 'upper_outfit', shellLayer: 2 },
  { id: 'c2_ward_upper_copperanvil_riveted_forgecoat', slot: 'upper_outfit', shellLayer: 3 },
  // 4. lower_outfit
  { id: 'c2_ward_lower_morningstar_pleated_breeches', slot: 'lower_outfit', shellLayer: 2 },
  { id: 'c2_ward_lower_astral_layered_astrologer_skirt', slot: 'lower_outfit', shellLayer: 2 },
  { id: 'c2_ward_lower_steppe_embroidered_riding_trousers', slot: 'lower_outfit', shellLayer: 2 },
  // 5. footwear_shoes
  { id: 'c2_ward_shoe_morningstar_buckled_cavalier_boots', slot: 'footwear_shoes', shellLayer: 2 },
  { id: 'c2_ward_shoe_emeraldbough_vine_soft_boots', slot: 'footwear_shoes', shellLayer: 1 },
  { id: 'c2_ward_shoe_ironthorn_fur_cuffed_snowboots', slot: 'footwear_shoes', shellLayer: 3 },
  // 6. cloak_backpiece
  { id: 'c2_ward_cloak_morningstar_heraldic_halfcape', slot: 'cloak_backpiece', shellLayer: 4 },
  { id: 'c2_ward_cloak_astral_nebula_mantle', slot: 'cloak_backpiece', shellLayer: 4 },
  { id: 'c2_ward_cloak_greyharbor_storm_oilskin_cape', slot: 'cloak_backpiece', shellLayer: 4 },
  // 7. waist_ornament
  { id: 'c2_ward_waist_morningstar_signet_rapier_sash', slot: 'waist_ornament', shellLayer: 3 },
  { id: 'c2_ward_waist_mistfen_apothecary_vial_girdle', slot: 'waist_ornament', shellLayer: 3 },
  { id: 'c2_ward_waist_steppe_jade_falcon_belt', slot: 'waist_ornament', shellLayer: 3 },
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

function floatArraysDiffer(arrA, arrB) {
  if (arrA.length !== arrB.length) return true;
  for (let i = 0; i < arrA.length; i += 1) {
    if (Math.abs(arrA[i] - arrB[i]) > 1e-5) return true;
  }
  return false;
}

test('pack_c2_wardrobe_fashion_dyes passes validateAssetPackDescriptor and 21-garment uniqueness gates', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c2_wardrobe_fashion_dyes');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'wardrobe');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(WARDROBE_POLITY_IDS.length, 9);
  assert.deepEqual(pack.polityIds, WARDROBE_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, ['IsekaiRelicAndGuildArtifactBase']);
  assert.equal(pack.entries.length, 21);
  assert.equal(pack.entries, WARDROBE_GARMENT_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  const seenIds = new Set();
  const seenRecipeIds = new Set();
  const seenGeometryIds = new Set();

  for (let i = 0; i < EXPECTED_GARMENTS.length; i += 1) {
    const exp = EXPECTED_GARMENTS[i];
    const entry = pack.entries[i];
    assert.equal(entry.id, exp.id);
    assert.equal(entry.category, 'garment');
    assert.equal(entry.domain, 'wardrobe');
    assert.equal(entry.baseClass, 'IsekaiRelicAndGuildArtifactBase');
    assert.equal(entry.garmentMeta.slot, exp.slot);
    assert.equal(entry.garmentMeta.shellLayer, exp.shellLayer);

    assert.ok(entry.id.startsWith('c2_ward_'));
    assert.equal(entry.iconRecipe.recipeId, `icon_${exp.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c2_ward_'));
    assert.equal(entry.iconRecipe.geometryId, `geo_${exp.id}`);
    assert.equal(entry.garmentMeta.iconRecipe.recipeId, entry.iconRecipe.recipeId);
    assert.equal(entry.garmentMeta.iconRecipe.geometryId, entry.iconRecipe.geometryId);

    assert.equal(seenIds.has(entry.id), false);
    assert.equal(seenRecipeIds.has(entry.iconRecipe.recipeId), false);
    assert.equal(seenGeometryIds.has(entry.iconRecipe.geometryId), false);
    seenIds.add(entry.id);
    seenRecipeIds.add(entry.iconRecipe.recipeId);
    seenGeometryIds.add(entry.iconRecipe.geometryId);
  }
});

test('auditPackJsSource scans all JS files in src/content/packs/wardrobe with 0 violations', () => {
  const jsFiles = collectJsFilesInDir(PACK_DIR);
  assert.ok(jsFiles.length >= 3, 'Expected modular JS files under wardrobe/');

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

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));

    const noSmooth = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(noSmooth.ok, true, JSON.stringify(noSmooth.errors));
  }
});

test('registerIntoWorldContentRegistry registers all 21 garments as IsekaiRelicAndGuildArtifactBase', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c2_wardrobe_fashion_dyes');
  assert.equal(report.domain, 'wardrobe');
  assert.equal(report.registeredCount, 21);
  assert.equal(report.entryIds.length, 21);
  assert.deepEqual(report.byBaseClass, {
    IsekaiRelicAndGuildArtifactBase: 21,
  });

  const counts = registry.getSummaryCounts();
  assert.equal(counts.isekaiRelicsAndArtifacts, 21);

  for (const inst of registry.isekaiRelicsAndArtifacts.values()) {
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
    const unappraised = inst.inspectArtifactView(false);
    assert.equal(unappraised.isAppraised, false);
    const appraisal = inst.attemptTrueEyeAppraisal({ roll: 18 });
    assert.equal(appraisal.appraised, true);
    const equipCheck = inst.canEquipWithGuildPlate('A', true);
    assert.equal(equipCheck.allowed, true);
  }

  const scope = new ResourceScope('test_wardrobe_pack_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, 'pack_c2_wardrobe_fashion_dyes');
  assert.equal(loaded.instances.length, 21);
  scope.dispose();
});

test('exact 7 FASHION_SLOTS x 3 distribution, monotonic shellLayer clearance, canonical BODY_REGIONS, and garment budgets', () => {
  const countsBySlot = {};
  const offsetsSeenByLayer = new Map();
  const cap = ASSET_BUDGETS.garment;

  assert.ok(SHELL_OFFSET_BY_LAYER[1] > 0);
  assert.ok(SHELL_OFFSET_BY_LAYER[1] < SHELL_OFFSET_BY_LAYER[2]);
  assert.ok(SHELL_OFFSET_BY_LAYER[2] < SHELL_OFFSET_BY_LAYER[3]);
  assert.ok(SHELL_OFFSET_BY_LAYER[3] < SHELL_OFFSET_BY_LAYER[4]);
  assert.ok(SHELL_OFFSET_BY_LAYER[4] <= 0.12);

  for (const entry of pack.entries) {
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);
    assert.ok(entry.bounds.max.y > 0.1);

    const gm = entry.garmentMeta;
    assert.ok(FASHION_SLOTS.includes(gm.slot));
    countsBySlot[gm.slot] = (countsBySlot[gm.slot] ?? 0) + 1;

    assert.ok([1, 2, 3, 4].includes(gm.shellLayer));
    assert.equal(gm.shellOffsetMeters, SHELL_OFFSET_BY_LAYER[gm.shellLayer]);
    assert.ok(gm.shellOffsetMeters > 0 && gm.shellOffsetMeters <= 0.12);
    offsetsSeenByLayer.set(gm.shellLayer, gm.shellOffsetMeters);

    assert.ok(Array.isArray(gm.bodyMask) && gm.bodyMask.length >= 1);
    for (const reg of gm.bodyMask) {
      assert.ok(BODY_REGIONS.includes(reg), `Invalid BodyRegionId ${reg} on ${entry.id}`);
      assert.ok(gm.clearanceByRegion[reg] >= gm.shellOffsetMeters);
    }
    for (const reg of gm.preserveMask || []) {
      assert.ok(BODY_REGIONS.includes(reg), `Invalid preserveMask region ${reg} on ${entry.id}`);
    }

    assert.ok(Array.isArray(gm.requiredBones) && gm.requiredBones.length >= 1);
    for (const bone of gm.requiredBones) {
      assert.ok(CANONICAL_BONES.has(bone), `Invalid CanonicalBoneId ${bone} on ${entry.id}`);
    }

    assert.deepEqual(gm.dyeChannels, {
      primary: true,
      secondary: true,
      hardwareFixed: true,
    });
    assert.ok(gm.defaultPrimaryDyeId.length > 0);
    assert.ok(gm.defaultSecondaryDyeId.length > 0);
    assert.ok(gm.collectionId.length > 0);
    assert.ok(Array.isArray(gm.acquisitionChannels) && gm.acquisitionChannels.length >= 1);

    // Budget verification against frozen garment caps (84 primitives, 4200 vertices, 2 draw calls)
    assert.equal(entry.budget.maxPrimitives, cap.maxPrimitives);
    assert.ok(entry.budget.declaredPrimitives > 0 && entry.budget.declaredPrimitives <= 84);
    assert.equal(entry.budget.maxVertices, cap.maxVertices);
    assert.ok(entry.budget.declaredVertices > 0 && entry.budget.declaredVertices <= 4200);
    assert.equal(entry.budget.maxDrawCalls, cap.maxDrawCalls);
    assert.ok(entry.budget.declaredDrawCalls > 0 && entry.budget.declaredDrawCalls <= 2);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }

  // Every one of the 7 FASHION_SLOTS has exactly 3 garments (7 * 3 = 21)
  assert.equal(Object.keys(countsBySlot).length, 7);
  for (const slot of FASHION_SLOTS) {
    assert.equal(countsBySlot[slot], 3, `Expected 3 garments in slot ${slot}`);
  }
  // All 4 shell layers (1, 2, 3, 4) are exercised across the 21 garments
  assert.deepEqual(Array.from(offsetsSeenByLayer.keys()).sort(), [1, 2, 3, 4]);
});

test('buildVisual supports dynamic primaryDyeHex and secondaryDyeHex recoloring, keeps hardware metal colors invariant, respects vertex/drawCall caps, and disposes cleanly', () => {
  for (const entry of pack.entries) {
    const scopeDefault = new ResourceScope(`scope_${entry.id}_default`);
    const hDefault = entry.buildVisual({ scope: scopeDefault });

    const stats = hDefault.object3D.voxelStats;
    const dyeDefault = hDefault.object3D.dyeState;

    assert.equal(hDefault.assetId, entry.id);
    assert.equal(hDefault.object3D.isGroup, true);
    assert.equal(stats.boundsMinY, 0, `${entry.id} mesh must sit on ground plane y = 0`);
    assert.ok(
      stats.vertexCount > 0 && stats.vertexCount <= entry.budget.maxVertices,
      `${entry.id} vertexCount=${stats.vertexCount} exceeds 4200`
    );
    assert.equal(
      stats.drawCalls,
      2,
      `${entry.id} drawCalls=${stats.drawCalls} must be 2 (fabric + fixed hardware)`
    );
    assert.ok(dyeDefault.primaryVoxelCount > 0, `${entry.id} missing primary dye voxels`);
    assert.ok(dyeDefault.secondaryVoxelCount > 0, `${entry.id} missing secondary dye voxels`);
    assert.ok(dyeDefault.fixedHardwareVoxelCount > 0, `${entry.id} missing fixed hardware voxels`);

    const defFabricMesh = hDefault.object3D.mesh.subMeshes.find(
      (m) => m.channelRole === 'dyeable_fabric'
    );
    const defHardwareMesh = hDefault.object3D.mesh.subMeshes.find(
      (m) => m.channelRole === 'hardware_fixed'
    );
    assert.ok(defFabricMesh && defHardwareMesh);
    const defFabricColors = Float32Array.from(defFabricMesh.colors);
    const defHardwareColors = Float32Array.from(defHardwareMesh.colors);

    // 1. Dynamic primaryDyeHex override (numeric hex)
    const hPrimary = entry.buildVisual({
      primaryDyeHex: 0xe63946,
    });
    const priFabricMesh = hPrimary.object3D.mesh.subMeshes.find(
      (m) => m.channelRole === 'dyeable_fabric'
    );
    const priHardwareMesh = hPrimary.object3D.mesh.subMeshes.find(
      (m) => m.channelRole === 'hardware_fixed'
    );
    assert.equal(
      floatArraysDiffer(defFabricColors, priFabricMesh.colors),
      true,
      `${entry.id} fabric colors must update when primaryDyeHex changes`
    );
    assert.deepEqual(
      Array.from(priHardwareMesh.colors),
      Array.from(defHardwareColors),
      `${entry.id} hardware metal colors must remain invariant under primaryDyeHex`
    );

    // 2. Dynamic secondaryDyeHex override (CSS hex string)
    const hSecondary = entry.buildVisual({
      primaryDyeHex: 0xe63946,
      secondaryDyeHex: '#14b8a6',
    });
    const secFabricMesh = hSecondary.object3D.mesh.subMeshes.find(
      (m) => m.channelRole === 'dyeable_fabric'
    );
    const secHardwareMesh = hSecondary.object3D.mesh.subMeshes.find(
      (m) => m.channelRole === 'hardware_fixed'
    );
    assert.equal(
      floatArraysDiffer(priFabricMesh.colors, secFabricMesh.colors),
      true,
      `${entry.id} fabric colors must update when secondaryDyeHex changes`
    );
    assert.deepEqual(
      Array.from(secHardwareMesh.colors),
      Array.from(defHardwareColors),
      `${entry.id} hardware metal colors must remain invariant under secondaryDyeHex`
    );

    // 3. Deterministic disposal & ResourceScope zeroing
    assert.ok(scopeDefault.getStats().activeHandles > 0);
    hDefault.dispose();
    assert.equal(hDefault.disposed, true);
    assert.equal(hDefault.object3D.children.length, 0);
    assert.equal(scopeDefault.getStats().activeHandles, 0);
    hDefault.dispose(); // Idempotent second call
    scopeDefault.dispose();

    hPrimary.dispose();
    hSecondary.dispose();
  }
});
