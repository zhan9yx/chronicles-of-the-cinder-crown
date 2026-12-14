/**
 * @file tests/packs/monsters/monsters.test.js
 * Contract, source hygiene, registry integration, Isekai ecological counterplay,
 * culinary dissection, articulated skeletal animation, and micro-voxel budget tests
 * for Track C Carbon Subagent C2-02 (`pack_c2_monsters_isekai_ecology`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack, NINE_POLITY_IDS } from '../../../src/content/packs/monsters/index.js';
import {
  ASSET_BUDGETS,
  validateAssetPackDescriptor,
  validateBodyProfile,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  ArticulatedCreatureSculptBase,
  IsekaiMonsterEcologyArchetypeBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const MONSTERS_PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/monsters');

const EXPECTED_ECOLOGY_MONSTERS = [
  { id: 'c2_mon_colonial_living_plate_armor', triggerTag: 'hot_water', stratum: 2, rig: 'biped' },
  { id: 'c2_mon_shrieking_abyss_mandrake', triggerTag: 'earplugs', stratum: 1, rig: 'biped' },
  { id: 'c2_mon_petrifying_crest_cockatrice', triggerTag: 'mirror_shield', stratum: 2, rig: 'avian' },
  { id: 'c2_mon_treasure_chest_hermit_mimic', triggerTag: 'boiling_water', stratum: 3, rig: 'arachnid' },
  { id: 'c2_mon_stalactite_amber_gel_slime', triggerTag: 'freeze', stratum: 2, rig: 'floating' },
  { id: 'c2_mon_sporelight_walking_myconid_guard', triggerTag: 'wind', stratum: 4, rig: 'biped' },
  { id: 'c2_mon_golden_belfry_gargoyle_sentry', triggerTag: 'pickaxe', stratum: 3, rig: 'biped' },
  { id: 'c2_mon_aquifer_frostjaw_sea_serpent', triggerTag: 'lightning', stratum: 5, rig: 'aquatic' },
  { id: 'c2_mon_magma_crucible_salamander', triggerTag: 'frost', stratum: 6, rig: 'quadruped' },
  { id: 'c2_mon_crimson_miasma_carrion_roc', triggerTag: 'flashbang', stratum: 0, rig: 'avian' },
];

const EXPECTED_BOSSES = [
  { id: 'c2_mon_boss_sunken_belfry_bronze_colossus', rig: 'colossus', sizeTier: 'huge', ac: 20 },
  { id: 'c2_mon_boss_cinder_crown_chimera_lord', rig: 'quadruped', sizeTier: 'huge', ac: 19 },
  { id: 'c2_mon_boss_frostspine_ironclad_behemoth', rig: 'colossus', sizeTier: 'colossal', ac: 21 },
  { id: 'c2_mon_boss_karst_abyss_hydra_matriarch', rig: 'aquatic', sizeTier: 'huge', ac: 18 },
];

const EXPECTED_ALL_14_IDS = [
  ...EXPECTED_ECOLOGY_MONSTERS.map((m) => m.id),
  ...EXPECTED_BOSSES.map((b) => b.id),
];

const ALLOWED_MAGIC_STONE_TIERS = new Set(['F', 'E', 'D', 'C', 'B', 'A', 'S', 'SS']);

test('validateAssetPackDescriptor passes 100% for all 14 monster and boss entries', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c2_monsters_isekai_ecology');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'monsters');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, NINE_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, [
    'IsekaiMonsterEcologyArchetypeBase',
    'ArticulatedCreatureSculptBase',
  ]);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  assert.equal(pack.entries.length, 14);
  assert.deepEqual(
    pack.entries.map((e) => e.id),
    EXPECTED_ALL_14_IDS
  );

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c2_mon_'));
    assert.equal(entry.category, 'creature');
    assert.equal(entry.domain, 'monsters');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(Object.is(entry.bounds.min.y, 0), true, `${entry.id} bounds.min.y must be 0`);

    // Combat AC cap <= 22 <= 26
    assert.ok(
      entry.combatStats.ac >= 10 && entry.combatStats.ac <= 22,
      `${entry.id} combatStats.ac (${entry.combatStats.ac}) must be <= 22`
    );

    // Budget checks against ASSET_BUDGETS.creature
    const b = entry.budget;
    assert.equal(b.category, 'creature');
    assert.equal(b.maxPrimitives, ASSET_BUDGETS.creature.maxPrimitives);
    assert.ok(b.declaredPrimitives >= 10 && b.declaredPrimitives <= 160);
    assert.equal(b.maxVertices, ASSET_BUDGETS.creature.maxVertices);
    assert.ok(b.declaredVertices > 0 && b.declaredVertices <= 8000);
    assert.equal(b.maxDrawCalls, ASSET_BUDGETS.creature.maxDrawCalls);
    assert.ok(b.declaredDrawCalls >= 1 && b.declaredDrawCalls <= 4);
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, ['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);

    // IconRecipe check
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c2_mon_'));
    assert.equal(entry.iconRecipe.assetId, entry.id);
    assert.equal(entry.iconRecipe.track, 'atlas');
    assert.equal(entry.iconRecipe.projection, 'orthographic');

    // CreatureAssetMeta check
    const cm = entry.creatureMeta;
    assert.ok(cm && typeof cm === 'object');
    assert.equal(cm.voxelSizeMeters, b.voxelSizeMeters);
    assert.equal(cm.plainNamingVerified, true);
    assert.ok(cm.animateStates.includes('idle') && cm.animateStates.includes('attack'));
    const bpCheck = validateBodyProfile(cm.bodyProfile, `${entry.id}.creatureMeta.bodyProfile`);
    assert.equal(bpCheck.ok, true, JSON.stringify(bpCheck.errors));
  }
});

test('auditPackJsSource and hard import isolation pass with 0 violations across src/content/packs/monsters/**', () => {
  const jsFiles = fs
    .readdirSync(MONSTERS_PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.ok(jsFiles.includes('index.js'));

  const allowedTargets = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
    ...jsFiles.map((f) => `src/content/packs/monsters/${f}`),
  ]);

  for (const fileName of jsFiles) {
    const absPath = path.join(MONSTERS_PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `monsters/${fileName}`;
    const repoRelPath = `src/content/packs/monsters/${fileName}`;

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(auditErrors, [], `auditPackJsSource violations in ${repoRelPath}`);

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

test('registerIntoWorldContentRegistry, evaluateEcologicalWeaknessTrigger, and getHarvestableCulinaryParts succeed', async () => {
  const registry = new WorldContentRegistry();
  const regSummary = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(regSummary.packId, 'pack_c2_monsters_isekai_ecology');
  assert.equal(regSummary.domain, 'monsters');
  assert.equal(regSummary.registeredCount, 14);
  assert.equal(regSummary.byBaseClass.IsekaiMonsterEcologyArchetypeBase, 10);
  assert.equal(regSummary.byBaseClass.ArticulatedCreatureSculptBase, 4);
  assert.equal(registry.isekaiMonsterEcologies.size, 10);
  assert.equal(registry.creatureSculpts.size, 4);

  const coveredStrata = new Set();

  for (const spec of EXPECTED_ECOLOGY_MONSTERS) {
    const mon = registry.isekaiMonsterEcologies.get(spec.id);
    assert.ok(mon instanceof IsekaiMonsterEcologyArchetypeBase);
    assert.equal(mon.rigCategory, spec.rig);
    assert.equal(mon.primaryStratumIndex, spec.stratum);
    coveredStrata.add(mon.primaryStratumIndex);
    assert.ok(mon.trophicTier >= 1 && mon.trophicTier <= 5);
    assert.equal(ALLOWED_MAGIC_STONE_TIERS.has(mon.magicStoneTier), true);
    assert.ok(mon.combatStats.ac <= 22);

    // Ecological counterplay check
    const missRes = mon.evaluateEcologicalWeaknessTrigger({ tags: ['unrelated_poke'], skillRoll: 18 });
    assert.equal(missRes.triggered, false);

    const hitRes = mon.evaluateEcologicalWeaknessTrigger({
      tags: [spec.triggerTag],
      skillRoll: 18,
    });
    assert.equal(hitRes.triggered, true, `${spec.id} weakness failed for ${spec.triggerTag}`);
    assert.equal(hitRes.allChecksPassed, true);
    assert.ok(hitRes.effectiveDamageMultiplier >= 1.5);
    assert.ok(hitRes.bonusDissectionMod >= 4);
    assert.ok(hitRes.disabledAbilities.length >= 1);

    // Culinary dissection & magic stone core harvest check
    const harvest = mon.getHarvestableCulinaryParts(16, {
      usedEcologicalWeakness: true,
      ecologicalDissectionBonus: hitRes.bonusDissectionMod,
    });
    assert.equal(harvest.monsterId, spec.id);
    assert.ok(harvest.harvestedParts.length >= 2, `${spec.id} should yield all culinary parts on prime roll`);
    assert.ok(harvest.totalPartsCount >= 2);
    assert.equal(harvest.magicStoneDrop.dropped, true);
    assert.equal(harvest.magicStoneDrop.intact, true);
    assert.equal(harvest.magicStoneDrop.tier, mon.magicStoneTier);
  }

  // Verify full stratum coverage (surface 0 + strata 1..6)
  for (const s of [0, 1, 2, 3, 4, 5, 6]) {
    assert.equal(coveredStrata.has(s), true, `Missing ecology monster coverage for stratum ${s}`);
  }

  // Boss instances check
  for (const bSpec of EXPECTED_BOSSES) {
    const boss = registry.creatureSculpts.get(bSpec.id);
    assert.ok(boss instanceof ArticulatedCreatureSculptBase);
    assert.equal(boss.rigCategory, bSpec.rig);
    assert.equal(boss.sizeTier, bSpec.sizeTier);
    assert.equal(boss.combatStats.ac, bSpec.ac);
    assert.ok(boss.combatStats.ac <= 22);
  }

  const scope = new ResourceScope('monsters_pack_load_test');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 14);
  scope.dispose();
});

test('animateThreeRig and buildVisual/dispose satisfy articulated micro-voxel budgets across all 14 entries', () => {
  for (const entry of pack.entries) {
    const inst = entry.createInstance();
    const rig = inst.buildThreeRig(null, 42);
    assert.ok(rig && rig.children.length >= 4, `${entry.id} must build at least 4 articulated joints`);
    assert.ok(rig.joints.torso && rig.joints.head, `${entry.id} must define torso and head joints`);

    // Exercise procedural animation states
    for (const state of ['idle', 'walk', 'attack', 'stagger', 'defeat']) {
      inst.animateThreeRig(rig, state, 0.45, 0.016);
      assert.equal(rig.animState, state);
    }
    // Verify defeat posture tilts torso and idle restores upright torso
    assert.ok(rig.joints.torso.rotation.x > 1.0);
    inst.animateThreeRig(rig, 'idle', 0.25, 0.016);
    assert.equal(rig.joints.torso.rotation.x, 0);

    // Lazy visual handle & budget checks
    const scope = new ResourceScope(`visual_${entry.id}`);
    const handle = entry.buildVisual({
      scope,
      variantSeed: 77,
      polityId: 'kingdom_morningstar',
      prosperityState: 'flourishing',
    });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.disposed, false);
    assert.equal(Object.is(handle.bounds.min.y, 0), true, `${entry.id} visual bounds.min.y must be 0`);
    assert.deepEqual(handle.bounds, entry.bounds);

    const obj = handle.object3D;
    assert.ok(obj.drawCalls >= 1 && obj.drawCalls <= ASSET_BUDGETS.creature.maxDrawCalls);
    assert.equal(obj.primitiveCount, entry.budget.declaredPrimitives);
    assert.ok(obj.primitiveCount <= ASSET_BUDGETS.creature.maxPrimitives);
    assert.ok(obj.vertexCount > 0 && obj.vertexCount <= entry.budget.declaredVertices);
    assert.ok(obj.vertexCount <= ASSET_BUDGETS.creature.maxVertices);
    assert.ok(obj.articulatedJointVertexCount <= ASSET_BUDGETS.creature.maxVertices);

    // Per-joint buffer validity
    for (const jointNode of obj.children) {
      assert.ok(jointNode.mesh.attributes.position instanceof Float32Array);
      assert.ok(jointNode.mesh.attributes.normal instanceof Float32Array);
      assert.ok(jointNode.mesh.attributes.color instanceof Float32Array);
      assert.ok(jointNode.mesh.indices instanceof Uint32Array || jointNode.mesh.indices instanceof Uint16Array);
      assert.ok(jointNode.mesh.vertexCount > 0);
    }

    // LOD1 simplification check
    assert.ok(obj.lod1.primitiveCount < obj.lod0.primitiveCount);
    assert.ok(obj.lod1.vertexCount < obj.lod0.vertexCount);
    assert.equal(Object.is(obj.lod1.bounds.min.y, 0), true);

    // Animate via visual handle
    handle.animate('attack', 0.35, 0.016);
    assert.equal(obj.animState, 'attack');

    // Dispose and verify typed arrays are released
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(obj.lod0.attributes, null);
    assert.equal(obj.lod0.indices, null);
    assert.equal(obj.lod1.attributes, null);
    for (const jointNode of obj.children) {
      assert.equal(jointNode.mesh.attributes, null);
      assert.equal(jointNode.mesh.indices, null);
    }

    handle.dispose();
    scope.dispose();
    assert.equal(scope.disposed, true);
  }
});
