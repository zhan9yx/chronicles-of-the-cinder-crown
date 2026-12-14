/**
 * @file tests/packs/c9/signature_provenance_weapons.test.js
 * Unit, contract, discoveryMeta authority-boundary, rig-socket, and 10-color
 * micro-voxel silhouette verification suite for Wave 8 Round C9 Subagent 5
 * (`pack_c9_signature_provenance_weapons` — 9 families x 4 = 36 T2-T4 weapons).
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
  WEAPON_FAMILY_IDS,
  entries,
  pack,
} from '../../../src/content/packs/weapons_tools/signature_provenance_weapons/index.js';
import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
  validateAssetDiscoveryMeta,
  validateAssetEntryDescriptor,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/weapons_tools/signature_provenance_weapons'
);

const FORBIDDEN_COMBAT_OR_DROP_KEYS = [
  'dropRate',
  'dropProbability',
  'worldUniqueGuaranteed',
  'combatDamageBonus',
  'verifiedSignature',
  'provenanceStamp',
  'grantWeightOverride',
  'damageDice',
  'versatileDamageDice',
  'attackBonus',
];

const FORBIDDEN_SMOOTH_WORDS_RE =
  /\b(sphere|cylinder|cone|torus|torusknot|capsule|ring|circle|tube|lathe|octahedron|icosahedron|dodecahedron|tetrahedron)\b/i;

function assertUnitQuaternion(quat, label) {
  assert.ok(quat && typeof quat === 'object', `${label}: missing quaternion`);
  const norm = Math.hypot(quat.x, quat.y, quat.z, quat.w);
  assert.ok(Math.abs(norm - 1.0) < 1e-5, `${label}: quaternion norm ${norm} !== 1`);
}

test('pack_c9_signature_provenance_weapons satisfies V1 contract and balanced 9 families x 4 = 36 composition', () => {
  assert.equal(defaultPack, pack);
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.packId, 'pack_c9_signature_provenance_weapons');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'weapons_tools');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, NINE_POLITY_IDS);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.baseClassesUsed, PACK_BASE_CLASSES_USED);
  assert.equal(pack.entries.length, 36);
  assert.equal(entries.length, 36);
  assert.equal(WEAPON_FAMILY_IDS.length, 9);

  const packCheck = validateAssetPackDescriptor(pack);
  assert.equal(packCheck.ok, true, JSON.stringify(packCheck.errors));

  const countsByFamily = new Map();
  const coveredPolities = new Set();
  for (const entry of pack.entries) {
    assert.equal(entry.category, 'weapon_tool');
    assert.equal(entry.domain, 'weapons_tools');
    assert.equal(entry.baseClass, 'IsekaiRelicAndGuildArtifactBase');
    countsByFamily.set(entry.familyId, (countsByFamily.get(entry.familyId) || 0) + 1);
    coveredPolities.add(entry.polityId);
  }

  for (const famId of WEAPON_FAMILY_IDS) {
    assert.equal(countsByFamily.get(famId), 4, `Family ${famId} must contain exactly 4 weapons`);
  }
  assert.deepEqual([...coveredPolities].sort(), [...NINE_POLITY_IDS].sort());
});

test('all 36 weapons enforce c9_wpn_ IDs, i18nKey, 2-6 CJK names, 25-60 char lore, discoveryMeta, and Track C authority boundary', () => {
  const seenIds = new Set();
  const seenRecipes = new Set();
  const seenVariants = new Set();
  const seenSignatures = new Set();
  const rarityDistribution = new Map();

  for (const entry of pack.entries) {
    const entryCheck = validateAssetEntryDescriptor(entry);
    assert.equal(entryCheck.ok, true, `${entry.id}: ${JSON.stringify(entryCheck.errors)}`);

    assert.equal(entry.id.startsWith('c9_wpn_'), true);
    assert.equal(seenIds.has(entry.id), false);
    seenIds.add(entry.id);

    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId.startsWith('icon_c9_wpn_'), true);
    assert.equal(seenRecipes.has(entry.iconRecipe.recipeId), false);
    seenRecipes.add(entry.iconRecipe.recipeId);

    assert.equal(entry.i18nKey, `pack.c9.weapons_tools.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c9.weapons_tools.${entry.id}.lore`);

    assert.match(entry.name, /^[\u4e00-\u9fff]{2,6}$/, `Invalid CJK name: ${entry.name}`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length ${entry.lore.length} out of [25, 60]: ${entry.lore}`
    );
    assert.equal(/\bmithril\b/i.test(entry.nameEn), false);

    // Mandatory C9 discoveryMeta verification
    const dm = entry.discoveryMeta;
    assert.ok(dm, `${entry.id} missing discoveryMeta`);
    const dmCheck = validateAssetDiscoveryMeta(dm);
    assert.equal(dmCheck.ok, true, `${entry.id} discoveryMeta: ${JSON.stringify(dmCheck.errors)}`);
    assert.equal(dm.schemaVersion, 1);
    assert.ok([2, 3, 4].includes(dm.rarityTier), `${entry.id} rarityTier ${dm.rarityTier} not in 2..4`);
    rarityDistribution.set(dm.rarityTier, (rarityDistribution.get(dm.rarityTier) || 0) + 1);
    assert.equal(dm.provenanceEligible, true);
    assert.equal(dm.rewardCategory, 'weapon');
    assert.equal(dm.familyId, entry.familyId);
    assert.equal(seenVariants.has(dm.variantId), false, `Duplicate variantId ${dm.variantId}`);
    seenVariants.add(dm.variantId);
    assert.equal(
      seenSignatures.has(dm.appearanceSignature),
      false,
      `Duplicate appearanceSignature ${dm.appearanceSignature}`
    );
    seenSignatures.add(dm.appearanceSignature);
    assert.ok(dm.biomeTags.length >= 1);
    assert.ok(dm.cultureTags.includes(entry.polityId));
    assert.ok(dm.sourceEventTags.length >= 1);
    assert.equal(dm.interactionPurpose, 'equip_or_exhibit_provenance_weapon');
    assert.equal(dm.blueprintEligible, true);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, entry.i18nKey);
    assert.equal(dm.i18nLoreKey, entry.i18nLoreKey);

    // Enforce Track C vs Track A/B authority boundary: zero combat damage or drop rate fields
    const inst = entry.createInstance();
    for (const badKey of FORBIDDEN_COMBAT_OR_DROP_KEYS) {
      assert.equal(badKey in entry, false, `${entry.id} must not declare ${badKey}`);
      assert.equal(badKey in dm, false, `${entry.id}.discoveryMeta must not declare ${badKey}`);
      assert.equal(
        badKey in entry.visualCraftMeta,
        false,
        `${entry.id}.visualCraftMeta must not declare ${badKey}`
      );
      assert.equal(
        badKey in inst.revealedTrueState.trueStats,
        false,
        `${entry.id} trueStats must not declare ${badKey}`
      );
    }

    // Rig sockets & unit quaternions
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);
    assertUnitQuaternion(entry.attachmentProfile.primaryGrip.rotation, `${entry.id}.primaryGrip`);
    assertUnitQuaternion(entry.attachmentProfile.stowGrip.rotation, `${entry.id}.stowGrip`);
    if (entry.attachmentProfile.secondaryGrip) {
      assertUnitQuaternion(
        entry.attachmentProfile.secondaryGrip.rotation,
        `${entry.id}.secondaryGrip`
      );
    }
    for (const sock of entry.interactionSockets) {
      assertUnitQuaternion(sock.approachLocal.rotation, `${sock.id}.approach`);
      assertUnitQuaternion(sock.contactLocal.rotation, `${sock.id}.contact`);
      assertUnitQuaternion(sock.exitLocal.rotation, `${sock.id}.exit`);
    }
  }

  // Verify T2, T3, and T4 rarity tiers are all represented
  assert.ok((rarityDistribution.get(2) || 0) >= 6);
  assert.ok((rarityDistribution.get(3) || 0) >= 12);
  assert.ok((rarityDistribution.get(4) || 0) >= 8);
});

test('all JS files in signature_provenance_weapons pass hygiene, 4-level import isolation, zero smooth words, and copy/IP strict gate', () => {
  const files = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(PACK_DIR, f));
  assert.equal(files.length, 6);

  const allowedShared = new Set([
    'src/core/VoxelCraftKernel.js',
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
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
        'src/content/packs/weapons_tools/signature_provenance_weapons/'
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

test('all 36 weapon sculpts have V2 craftTier, baked AO, voxelSizeMeters 0.012-0.020, 800-2500 vertices, >= 10 exposed colors, 0 floating voxels, and unique silhouettes', () => {
  const cap = ASSET_BUDGETS.weapon_tool;
  const silhouetteFingerprints = new Set();

  for (const entry of pack.entries) {
    assert.ok(
      entry.budget.voxelSizeMeters >= 0.012 && entry.budget.voxelSizeMeters <= 0.020,
      `${entry.id} voxelSizeMeters ${entry.budget.voxelSizeMeters} outside [0.012, 0.020]`
    );
    assert.equal(entry.budget.usesSmoothPrimitives, false);

    const handle = entry.buildVisual({
      variantSeed: 0,
      polityId: entry.polityId,
      prosperityState: 'flourishing',
    });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);
    assert.ok(
      handle.stats.vertexCount >= 800 && handle.stats.vertexCount <= 2500,
      `${entry.id} vertexCount ${handle.stats.vertexCount} outside [800, 2500]`
    );
    assert.equal(handle.stats.prunedFloatingVoxelCount, 0, `${entry.id} had floating voxels`);
    assert.equal(handle.bounds.min.y, 0, `${entry.id} bounds.min.y !== 0`);
    assert.deepEqual(handle.bounds, entry.bounds, `${entry.id} static bounds mismatch`);

    assert.ok(
      handle.stats.exposedDistinctColorCount >= 10,
      `${entry.id} exposed only ${handle.stats.exposedDistinctColorCount} colors (expected >= 10)`
    );
    assert.ok(handle.stats.primitiveCount <= cap.maxPrimitives);
    assert.ok(handle.stats.vertexCount <= cap.maxVertices);
    assert.ok(handle.stats.drawCalls <= cap.maxDrawCalls);
    assert.ok(handle.stats.lod1QuadCount > 0);

    const fingerprint = [
      handle.stats.solidVoxelCount,
      handle.stats.quadCount,
      handle.bounds.max.x,
      handle.bounds.max.y,
      handle.bounds.max.z,
    ].join('|');
    assert.equal(
      silhouetteFingerprints.has(fingerprint),
      false,
      `${entry.id} shares identical silhouette fingerprint ${fingerprint}`
    );
    silhouetteFingerprints.add(fingerprint);

    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.geometryData.vertexCount, 0);
  }
});

test('WorldContentRegistry registration and ResourceScope zero-leak lifecycle pass 100%', async () => {
  const registry = new WorldContentRegistry();
  const summary = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(summary.packId, 'pack_c9_signature_provenance_weapons');
  assert.equal(summary.domain, 'weapons_tools');
  assert.equal(summary.registeredCount, 36);
  assert.deepEqual(summary.byBaseClass, { IsekaiRelicAndGuildArtifactBase: 36 });
  assert.equal(registry.isekaiRelicsAndArtifacts.size, 36);

  for (const entry of pack.entries) {
    const inst = registry.isekaiRelicsAndArtifacts.get(entry.id);
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
    const maskedView = inst.inspectArtifactView(false);
    assert.equal(maskedView.isAppraised, false);
    const appraiseOut = inst.attemptTrueEyeAppraisal({ hasTrueSight: true });
    assert.equal(appraiseOut.appraised, true);
    assert.equal(appraiseOut.view.displayNameZh, entry.name);
  }

  const scope = new ResourceScope('c9_provenance_weapons_scope');
  const loadedRecord = await pack.load(scope);
  assert.equal(loadedRecord.instances.length, 36);
  assert.equal(loadedRecord.disposed, false);

  const built = [];
  for (const entry of pack.entries) {
    built.push(entry.buildVisual({ scope, variantSeed: 0 }));
    built.push(entry.buildVisual({ scope, variantSeed: 1, prosperityState: 'weathered' }));
  }
  assert.equal(scope.getStats().activeHandles, 1 + built.length);

  scope.dispose();
  assert.equal(scope.getStats().activeHandles, 0);
  assert.equal(loadedRecord.disposed, true);
  for (const h of built) {
    assert.equal(h.disposed, true);
  }
});
