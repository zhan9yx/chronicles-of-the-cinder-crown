/**
 * @file tests/packs/c11/mh_mid_tier_forged_arsenal.test.js
 * Contract, source hygiene, 4-level import isolation, Track C authority boundary,
 * Route C v2 garmentMeta/hybridRenderHints, discoveryMeta/i18n, 32-monster lineage,
 * exposed material shade gradation (>= 10), 3D 6-BFS zero-floating-voxel, and
 * zero-leak ResourceScope lifecycle verification for Wave 8 Round C11 Subagent 7/10
 * (`pack_c11_mh_mid_tier_forged_arsenal`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  PACK_ID,
  NINE_POLITY_IDS,
  WEAPON_ENTRIES,
  GARMENT_ENTRIES,
  C11_THIRTY_TWO_MONSTER_SLUGS,
  verifyMidTierForgedArsenalContract,
} from '../../../src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/index.js';
import {
  ASSET_BUDGETS,
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SUBPACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal'
);

const SMOOTH_WORD_RE = /\b(sphere|cylinder|cone|torus|capsule|ring|circle)\b/i;

const FORBIDDEN_TRACK_C_COMBAT_AND_DROP_KEYS = [
  'dropRate',
  'dropProbability',
  'worldUniqueGuaranteed',
  'combatDamageBonus',
  'verifiedSignature',
  'provenanceStamp',
  'grantWeightOverride',
  'damageDice',
  'attackBonus',
  'defenseBonus',
  'acBonus',
];

test('pack_c11_mh_mid_tier_forged_arsenal passes AssetPackContract, 20 weapons + 12 Route C v2 garments, discoveryMeta, i18n, and Track C authority gates', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.packId, 'pack_c11_mh_mid_tier_forged_arsenal');
  assert.equal(PACK_ID, 'pack_c11_mh_mid_tier_forged_arsenal');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.domain, 'weapons_tools');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.baseClassesUsed, ['IsekaiRelicAndGuildArtifactBase']);
  assert.deepEqual(pack.polityIds, NINE_POLITY_IDS);

  assert.equal(pack.entries.length, 32);
  assert.equal(WEAPON_ENTRIES.length, 20);
  assert.equal(GARMENT_ENTRIES.length, 12);
  assert.equal(C11_THIRTY_TWO_MONSTER_SLUGS.length, 32);

  const contractCheck = validateAssetPackDescriptor(pack);
  assert.equal(contractCheck.ok, true, JSON.stringify(contractCheck.errors, null, 2));
  assert.equal(verifyMidTierForgedArsenalContract().ok, true);

  const coveredMonsters = new Set();
  const coveredGarmentSlots = new Set();
  const coveredWeaponArchetypes = new Set();

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c11_mhg_'), `Invalid entry ID prefix: ${entry.id}`);
    assert.equal(entry.domain, 'weapons_tools');
    assert.equal(entry.baseClass, 'IsekaiRelicAndGuildArtifactBase');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(Object.is(entry.bounds.min.y, 0), true, `${entry.id} bounds.min.y must be 0`);

    // Copy & De-AI naming gates
    assert.match(entry.name, /^[\u4e00-\u9fff]{2,6}$/, `${entry.id} name "${entry.name}" must be 2-6 pure Hanzi`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length (${entry.lore.length}) must stay within 25..60 chars`
    );
    assert.equal(entry.name.includes('\u00b7'), false);
    assert.equal(entry.lore.includes('\u00b7'), false);
    assert.equal(SMOOTH_WORD_RE.test(entry.id), false, `Smooth word in id ${entry.id}`);
    assert.equal(SMOOTH_WORD_RE.test(entry.nameEn), false, `Smooth word in nameEn ${entry.nameEn}`);

    // Top-level i18n keys
    const expectedNameKey = `pack.c11.weapons_tools.${entry.id}.name`;
    const expectedLoreKey = `pack.c11.weapons_tools.${entry.id}.lore`;
    assert.equal(entry.i18nKey, expectedNameKey);
    assert.equal(entry.i18nLoreKey, expectedLoreKey);

    // IconRecipe prefix
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c11_mhg_'));

    // Fine micro-voxel resolution & budget checks
    const b = entry.budget;
    const cap = ASSET_BUDGETS[entry.category];
    if (entry.category === 'weapon_tool') {
      assert.ok(
        b.voxelSizeMeters >= 0.014 && b.voxelSizeMeters <= 0.020,
        `${entry.id} weapon voxelSizeMeters (${b.voxelSizeMeters}) must be in [0.014, 0.020]`
      );
    } else {
      assert.ok(
        b.voxelSizeMeters >= 0.022 && b.voxelSizeMeters <= 0.030,
        `${entry.id} garment voxelSizeMeters (${b.voxelSizeMeters}) must be in [0.022, 0.030]`
      );
    }
    assert.equal(b.maxPrimitives, cap.maxPrimitives);
    assert.ok(b.declaredPrimitives > 0 && b.declaredPrimitives <= cap.maxPrimitives);
    assert.equal(b.maxVertices, cap.maxVertices);
    assert.ok(b.declaredVertices > 0 && b.declaredVertices <= cap.maxVertices);
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, ['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);

    // Monster lineage tracking
    for (const slug of entry.monsterForgeMeta.materialMonsterSlugs) {
      coveredMonsters.add(slug);
    }

    // discoveryMeta validation & Track C authority boundary
    const dm = entry.discoveryMeta;
    const dmCheck = validateAssetDiscoveryMeta(dm);
    assert.equal(dmCheck.ok, true, `${entry.id} discoveryMeta failed: ${JSON.stringify(dmCheck.errors)}`);
    assert.equal(dm.schemaVersion, 1);
    assert.ok([2, 3].includes(dm.rarityTier), `${entry.id} rarityTier must be 2 or 3`);
    assert.equal(dm.provenanceEligible, true);
    assert.equal(dm.blueprintEligible, true);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, expectedNameKey);
    assert.equal(dm.i18nLoreKey, expectedLoreKey);

    for (const forbidden of FORBIDDEN_TRACK_C_COMBAT_AND_DROP_KEYS) {
      assert.equal(forbidden in entry, false, `${entry.id} must not expose ${forbidden}`);
      assert.equal(forbidden in dm, false, `${entry.id}.discoveryMeta must not expose ${forbidden}`);
      assert.equal(
        forbidden in entry.monsterForgeMeta,
        false,
        `${entry.id}.monsterForgeMeta must not expose ${forbidden}`
      );
    }

    if (entry.category === 'weapon_tool') {
      assert.equal(dm.rewardCategory, 'weapon');
      coveredWeaponArchetypes.add(entry.monsterForgeMeta.gearArchetype);
      assert.ok(entry.attachmentProfile && Array.isArray(entry.gripSockets));
      for (const gs of entry.gripSockets) {
        const q = gs.rotation;
        const norm = Math.hypot(q.x, q.y, q.z, q.w);
        assert.ok(Math.abs(norm - 1.0) < 1e-5, `${entry.id} quaternion norm must be 1`);
      }
    } else {
      assert.equal(entry.category, 'garment');
      assert.equal(dm.rewardCategory, 'signature_appearance');
      assert.equal(dm.hybridProfileId, 'route_c_v2_cloth');
      assert.ok(entry.garmentMeta && typeof entry.garmentMeta === 'object');
      assert.ok(entry.hybridRenderHints && typeof entry.hybridRenderHints === 'object');
      assert.equal(entry.hybridRenderHints.mode, 'route_c_v2');
      assert.equal(entry.garmentMeta.hybridRenderHints.mode, 'route_c_v2');
      coveredGarmentSlots.add(entry.garmentMeta.slot);
    }
  }

  // Verify all 32 C11 mid-tier monsters are represented across the forged arsenal
  assert.deepEqual([...coveredMonsters].sort(), [...C11_THIRTY_TWO_MONSTER_SLUGS].sort());
  // Verify garment slots cover cloak/mantle, hunter coat, waist/kilt, and horned warcrown
  for (const requiredSlot of ['cloak_backpiece', 'upper_outfit', 'lower_outfit', 'waist_ornament', 'headwear_hat']) {
    assert.equal(coveredGarmentSlots.has(requiredSlot), true, `Missing garment slot ${requiredSlot}`);
  }
  assert.ok(coveredWeaponArchetypes.size >= 9, 'Must cover >= 9 distinct weapon archetypes');
});

test('strict 4-level import isolation, zero smooth primitives/words, zero middle-dots, and zero copy/IP issues across subpack sources', () => {
  const jsFiles = fs
    .readdirSync(SUBPACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.ok(jsFiles.includes('index.js'));

  const allowedResolvedTargets = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
    ...jsFiles.map((f) => `src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/${f}`),
  ]);

  for (const fileName of jsFiles) {
    const absPath = path.join(SUBPACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `weapons_tools/mh_mid_tier_forged_arsenal/${fileName}`;
    const repoRelPath = `src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/${fileName}`;

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(auditErrors, [], `auditPackJsSource failed on ${repoRelPath}`);

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dots`);
    assert.equal(SMOOTH_WORD_RE.test(source), false, `${repoRelPath} must contain zero smooth geometry words`);

    const smoothCheck = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smoothCheck.ok, true, JSON.stringify(smoothCheck.errors));

    const copyIssues = scanSourceForCopyAndIp(source, repoRelPath);
    assert.deepEqual(copyIssues, [], `Copy/IP issues in ${repoRelPath}: ${JSON.stringify(copyIssues)}`);

    const imports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    for (const imp of [...imports.staticImports, ...imports.dynamicImports]) {
      assert.equal(imp.exists, true, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      assert.equal(
        allowedResolvedTargets.has(imp.resolved),
        true,
        `Disallowed import "${imp.specifier}" -> "${imp.resolved}" in ${repoRelPath}`
      );
    }
  }
});

test('WorldContentRegistry integration registers all 32 IsekaiRelicAndGuildArtifactBase instances cleanly', async () => {
  const registry = new WorldContentRegistry();
  const result = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(result.packId, 'pack_c11_mh_mid_tier_forged_arsenal');
  assert.equal(result.domain, 'weapons_tools');
  assert.equal(result.registeredCount, 32);
  assert.equal(result.byBaseClass.IsekaiRelicAndGuildArtifactBase, 32);

  for (const entry of pack.entries) {
    const inst = entry.createInstance();
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.equal(inst.id, entry.id);
    assert.equal(inst.discoveryMeta, entry.discoveryMeta);
  }

  const loadScope = new ResourceScope('c11_mhg_load_scope');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.packId, 'pack_c11_mh_mid_tier_forged_arsenal');
  assert.equal(loaded.instances.length, 32);
  assert.equal(loaded.disposed, false);
  loadScope.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 32 weapon & hunter armor visuals verify >= 10 exposed material shades, 3D 6-BFS 0 floating voxels, and zero-leak ResourceScope disposal', () => {
  const batchScope = new ResourceScope('c11_mhg_batch_scope');
  const batchHandles = [];

  for (const entry of pack.entries) {
    const singleScope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({ scope: singleScope, variantSeed: 515 });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);
    assert.equal(handle.disposed, false);

    const obj = handle.object3D;
    assert.equal(Array.isArray(obj.buffers) && obj.buffers.length === 2, true);
    assert.equal(Array.isArray(obj.children) && obj.children.length === 2, true);
    assert.equal(Object.is(obj.bounds.min.y, 0), true, `${entry.id} mesh bounds.min.y must be 0`);
    assert.deepEqual(obj.bounds, entry.bounds);

    // 3D 6-BFS zero floating voxel verification
    assert.equal(
      obj.floatingVoxelAudit.floatingVoxelCount,
      0,
      `${entry.id} has ${obj.floatingVoxelAudit.floatingVoxelCount} floating voxels`
    );
    assert.equal(obj.floatingVoxelAudit.ok, true, `${entry.id} 6-BFS grounded check failed`);
    assert.equal(handle.stats.floatingVoxelCount, 0);

    // Exposed outer-quad material shade gradation (>= 10 colors)
    assert.ok(
      obj.exposedColorCount >= 10,
      `${entry.id} exposedColorCount (${obj.exposedColorCount}) must be >= 10`
    );
    assert.equal(obj.distinctColorCount, obj.exposedColorCount);

    // Exact budget alignment & LOD1 simplification
    assert.equal(obj.lod0.primitiveCount, entry.budget.declaredPrimitives);
    assert.equal(obj.lod0.vertexCount, entry.budget.declaredVertices);
    assert.ok(obj.lod1.primitiveCount < obj.lod0.primitiveCount);
    assert.ok(obj.lod1.vertexCount < obj.lod0.vertexCount);
    assert.equal(Object.is(obj.lod1.bounds.min.y, 0), true);

    assert.equal(singleScope.getStats().activeHandles, 1);
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(obj.lod0.attributes, null);
    assert.equal(obj.lod1.attributes, null);
    assert.equal(singleScope.getStats().activeHandles, 0);
    singleScope.dispose();
    assert.equal(singleScope.getStats().errorsCount, 0);

    batchHandles.push(entry.buildVisual({ scope: batchScope, variantSeed: 616 }));
  }

  assert.equal(batchScope.getStats().activeHandles, 32);
  const report = batchScope.dispose();
  assert.equal(report.errors.length, 0);
  for (const h of batchHandles) {
    assert.equal(h.disposed, true);
    assert.equal(h.object3D.lod0.attributes, null);
  }
  assert.equal(batchScope.getStats().activeHandles, 0);
  assert.equal(batchScope.getStats().activeCallbacks, 0);
  assert.equal(batchScope.getStats().errorsCount, 0);
});
