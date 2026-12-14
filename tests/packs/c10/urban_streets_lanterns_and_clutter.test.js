/**
 * @file tests/packs/c10/urban_streets_lanterns_and_clutter.test.js
 * Unit, contract, furnishingMeta/interactionSockets, discoveryMeta, and 10-color
 * V2 micro-voxel verification suite for Wave 8 Round C10 Subagent 8
 * (`pack_c10_urban_streets_lanterns_and_clutter` — 36 urban street furnishings).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import defaultPack, {
  NINE_POLITY_IDS,
  PACK_BASE_CLASSES_USED,
  URBAN_FAMILY_IDS,
  entries,
  pack,
} from '../../../src/content/packs/furnishings/urban_streets_lanterns_and_clutter/index.js';
import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
  FURNISHING_SLOT_TYPES,
  validateAssetDiscoveryMeta,
  validateAssetEntryDescriptor,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  PlaceableInteriorFurnishingBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/furnishings/urban_streets_lanterns_and_clutter'
);

const FORBIDDEN_DISCOVERY_KEYS = [
  'dropRate',
  'dropProbability',
  'worldUniqueGuaranteed',
  'combatDamageBonus',
  'verifiedSignature',
  'provenanceStamp',
  'grantWeightOverride',
];

const FORBIDDEN_SMOOTH_WORDS_RE =
  /\b(sphere|cylinder|cone|torus|torusknot|capsule|ring|circle|tube|lathe|octahedron|icosahedron|dodecahedron|tetrahedron)\b/i;

function assertUnitQuaternion(quat, label) {
  assert.ok(quat && typeof quat === 'object', `${label}: missing quaternion`);
  const norm = Math.hypot(quat.x, quat.y, quat.z, quat.w);
  assert.ok(Math.abs(norm - 1.0) < 1e-4, `${label}: quaternion norm ${norm} !== 1`);
}

test('pack_c10_urban_streets_lanterns_and_clutter satisfies V1 contract and 12+12+12=36 composition', () => {
  assert.equal(defaultPack, pack);
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.packId, 'pack_c10_urban_streets_lanterns_and_clutter');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'furnishings');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, NINE_POLITY_IDS);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.baseClassesUsed, PACK_BASE_CLASSES_USED);
  assert.equal(pack.entries.length, 36);
  assert.equal(entries.length, 36);
  assert.equal(URBAN_FAMILY_IDS.length, 3);

  const packCheck = validateAssetPackDescriptor(pack);
  assert.equal(packCheck.ok, true, JSON.stringify(packCheck.errors));

  const countsByFamily = new Map();
  for (const entry of pack.entries) {
    assert.equal(entry.category, 'furnishing');
    assert.equal(entry.domain, 'furnishings');
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    countsByFamily.set(entry.familyId, (countsByFamily.get(entry.familyId) || 0) + 1);
  }

  for (const famId of URBAN_FAMILY_IDS) {
    assert.equal(countsByFamily.get(famId), 12, `Family ${famId} must contain 12 items`);
  }
});

test('all 36 items enforce c10_urb_ IDs, 2-6 CJK names, 25-60 char lore, furnishingMeta, interactionSockets, and discoveryMeta', () => {
  const seenIds = new Set();
  const seenRecipes = new Set();
  const seenSocketIds = new Set();
  const seenVariants = new Set();
  const seenSignatures = new Set();

  for (const entry of pack.entries) {
    const entryCheck = validateAssetEntryDescriptor(entry);
    assert.equal(entryCheck.ok, true, `${entry.id}: ${JSON.stringify(entryCheck.errors)}`);

    assert.equal(entry.id.startsWith('c10_urb_'), true);
    assert.equal(seenIds.has(entry.id), false);
    seenIds.add(entry.id);

    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId.startsWith('icon_c10_urb_'), true);
    assert.equal(seenRecipes.has(entry.iconRecipe.recipeId), false);
    seenRecipes.add(entry.iconRecipe.recipeId);

    assert.equal(entry.i18nKey, `pack.c10.furnishings.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c10.furnishings.${entry.id}.lore`);

    assert.match(entry.name, /^[\u4e00-\u9fff]{2,6}$/, `Invalid CJK name: ${entry.name}`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length ${entry.lore.length} outside [25, 60]: ${entry.lore}`
    );

    const fm = entry.furnishingMeta;
    assert.ok(fm);
    assert.ok(FURNISHING_SLOT_TYPES.includes(fm.functionalSlotType));
    assert.ok(Number.isInteger(fm.footprintW) && fm.footprintW >= 1);
    assert.ok(Number.isInteger(fm.footprintD) && fm.footprintD >= 1);
    assert.ok(fm.heightM >= 0.25);
    assert.equal(fm.iconRecipe, entry.iconRecipe);
    assert.equal(fm.interactionSockets, entry.interactionSockets);
    assert.ok(entry.interactionSockets.length >= 1);

    for (const sock of entry.interactionSockets) {
      assert.equal(seenSocketIds.has(sock.id), false);
      seenSocketIds.add(sock.id);
      assert.equal(sock.entityId, entry.id);
      assertUnitQuaternion(sock.approachLocal.rotation, `${sock.id}.approach`);
      assertUnitQuaternion(sock.contactLocal.rotation, `${sock.id}.contact`);
      assertUnitQuaternion(sock.exitLocal.rotation, `${sock.id}.exit`);
      assert.equal(sock.approachLocal.localMatrix.length, 16);
      assert.equal(sock.contactLocal.localMatrix.length, 16);
      assert.equal(sock.exitLocal.localMatrix.length, 16);
    }

    const dm = entry.discoveryMeta;
    assert.ok(dm, `${entry.id} missing discoveryMeta`);
    const dmCheck = validateAssetDiscoveryMeta(dm);
    assert.equal(dmCheck.ok, true, `${entry.id} discoveryMeta: ${JSON.stringify(dmCheck.errors)}`);
    assert.equal(dm.schemaVersion, 1);
    assert.ok([0, 1, 2].includes(dm.rarityTier), `${entry.id} rarityTier ${dm.rarityTier} not in 0..2`);
    assert.equal(dm.provenanceEligible, false);
    assert.equal(dm.rewardCategory, 'life_masterwork');
    assert.equal(dm.familyId, entry.familyId);
    assert.equal(seenVariants.has(dm.variantId), false);
    seenVariants.add(dm.variantId);
    assert.equal(seenSignatures.has(dm.appearanceSignature), false);
    seenSignatures.add(dm.appearanceSignature);
    assert.deepEqual(dm.biomeTags, ['urban_street', 'market_plaza', 'town_alley']);
    assert.deepEqual(dm.climateTags, ['temperate']);
    assert.deepEqual(dm.cultureTags, ['four_realms_civic_life']);
    assert.equal(dm.blueprintEligible, true);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, entry.i18nKey);
    assert.equal(dm.i18nLoreKey, entry.i18nLoreKey);

    for (const badKey of FORBIDDEN_DISCOVERY_KEYS) {
      assert.equal(badKey in dm, false, `${entry.id}.discoveryMeta must not declare ${badKey}`);
    }
  }
});

test('all JS files in urban_streets_lanterns_and_clutter pass hygiene, 4-level import isolation, zero smooth words, and copy/IP strict gate', () => {
  const files = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(PACK_DIR, f));
  assert.equal(files.length, 6);

  const allowedShared = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
  ]);

  for (const absFile of files) {
    const source = fs.readFileSync(absFile, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absFile)
      .split(path.sep)
      .join('/');
    const repoRelPath = path.relative(REPO_ROOT, absFile).split(path.sep).join('/');

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(auditErrors, [], `${repoRelPath}: ${JSON.stringify(auditErrors)}`);

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} contains middle-dot`);
    assert.equal(/\bmithril\b/i.test(source), false, `${repoRelPath} contains \u004dithril`);
    assert.equal(
      FORBIDDEN_SMOOTH_WORDS_RE.test(source),
      false,
      `${repoRelPath} contains forbidden smooth geometry word`
    );

    const smooth = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smooth.ok, true, JSON.stringify(smooth.errors));

    const copyFindings = scanSourceForCopyAndIp(source, repoRelPath);
    assert.deepEqual(copyFindings, [], `${repoRelPath} copy/IP: ${JSON.stringify(copyFindings)}`);

    const parsedImports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    assert.equal(parsedImports.dynamicImports.length, 0);
    for (const imp of parsedImports.staticImports) {
      assert.ok(imp.resolved, `Unresolved import ${imp.specifier} in ${repoRelPath}`);
      const isLocal = imp.resolved.startsWith(
        'src/content/packs/furnishings/urban_streets_lanterns_and_clutter/'
      );
      const isShared = allowedShared.has(imp.resolved);
      assert.equal(
        isLocal || isShared,
        true,
        `Forbidden import ${imp.resolved} (${imp.specifier}) in ${repoRelPath}`
      );
    }
  }
});

test('all 36 urban sculpts enforce V2 craft tier, Baked AO, voxelSizeMeters 0.014-0.05, >= 10 exposed colors, 0 floating voxels, and unique silhouettes', () => {
  const cap = ASSET_BUDGETS.furnishing;
  const fingerprints = new Set();

  for (const entry of pack.entries) {
    assert.ok(
      entry.budget.voxelSizeMeters >= 0.014 && entry.budget.voxelSizeMeters <= 0.05,
      `${entry.id} voxelSizeMeters ${entry.budget.voxelSizeMeters} outside [0.014, 0.05]`
    );
    assert.equal(entry.budget.usesSmoothPrimitives, false);

    const handle = entry.buildVisual({
      variantSeed: 0,
      polityId: 'kingdom_morningstar',
      prosperityState: 'flourishing',
    });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);
    assert.equal(handle.stats.prunedFloatingVoxelCount, 0, `${entry.id} had floating voxels`);
    assert.equal(handle.bounds.min.y, 0, `${entry.id} bounds.min.y !== 0`);
    assert.deepEqual(handle.bounds, entry.bounds, `${entry.id} static bounds mismatch`);
    assert.equal(
      Math.round(handle.bounds.max.y * 100) / 100,
      entry.furnishingMeta.heightM,
      `${entry.id} heightM mismatch`
    );

    assert.ok(
      handle.stats.exposedDistinctColorCount >= 10,
      `${entry.id} exposed only ${handle.stats.exposedDistinctColorCount} colors (expected >= 10)`
    );
    assert.ok(handle.stats.primitiveCount <= cap.maxPrimitives);
    assert.ok(handle.stats.vertexCount >= 1100, `${entry.id} vertexCount ${handle.stats.vertexCount} < 1100`);
    assert.ok(handle.stats.vertexCount <= cap.maxVertices, `${entry.id} vertexCount ${handle.stats.vertexCount} > ${cap.maxVertices}`);
    assert.ok(handle.stats.drawCalls <= cap.maxDrawCalls);
    assert.ok(handle.stats.lod1QuadCount > 0);

    const fp = [
      handle.stats.solidVoxelCount,
      handle.stats.quadCount,
      handle.bounds.max.x,
      handle.bounds.max.y,
      handle.bounds.max.z,
    ].join('|');
    assert.equal(fingerprints.has(fp), false, `${entry.id} duplicate silhouette ${fp}`);
    fingerprints.add(fp);

    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.geometryData.vertexCount, 0);
  }
});

test('WorldContentRegistry registration, PlaceableInteriorFurnishingBase mesh build, and ResourceScope zero-leak disposal pass 100%', async () => {
  const registry = new WorldContentRegistry();
  const summary = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(summary.packId, 'pack_c10_urban_streets_lanterns_and_clutter');
  assert.equal(summary.domain, 'furnishings');
  assert.equal(summary.registeredCount, 36);
  assert.deepEqual(summary.byBaseClass, { PlaceableInteriorFurnishingBase: 36 });
  assert.equal(registry.interiorFurnishings.size, 36);

  for (const entry of pack.entries) {
    const inst = registry.interiorFurnishings.get(entry.id);
    assert.ok(inst instanceof PlaceableInteriorFurnishingBase);
    assert.equal(inst.functionalSlotType, entry.furnishingMeta.functionalSlotType);
    assert.equal(inst.footprintW, entry.furnishingMeta.footprintW);
    assert.equal(inst.footprintD, entry.furnishingMeta.footprintD);
    assert.equal(inst.heightM, entry.furnishingMeta.heightM);
    const voxelData = inst.buildFurnishingMicroVoxelMesh(null, 3, 0.8);
    assert.equal(voxelData.floatingVoxelCount, 0);
    assert.ok(voxelData.exposedDistinctColorCount >= 10);
  }

  const scope = new ResourceScope('c10_urban_furnishings_scope');
  const loadedRecord = await pack.load(scope);
  assert.equal(loadedRecord.instances.length, 36);
  assert.equal(loadedRecord.disposed, false);

  const built = [];
  for (const entry of pack.entries) {
    built.push(entry.buildVisual({ scope, variantSeed: 0 }));
    built.push(entry.buildVisual({ scope, variantSeed: 2, prosperityState: 'weathered' }));
  }
  assert.equal(scope.getStats().activeHandles, 1 + built.length);

  scope.dispose();
  assert.equal(scope.getStats().activeHandles, 0);
  assert.equal(loadedRecord.disposed, true);
  for (const h of built) {
    assert.equal(h.disposed, true);
  }
});
