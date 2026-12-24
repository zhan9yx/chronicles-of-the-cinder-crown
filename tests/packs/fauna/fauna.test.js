/**
 * @file tests/packs/fauna/fauna.test.js
 * Unit & contract verification suite for Track C Carbon Subagent C5-05 (`fauna`):
 * `pack_c2_fauna_natural_wildlife` (24 plain natural wildlife species: 18 C2 baseline
 * + 6 C5 high-frequency common ecological species across all 5 size tiers).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack } from '../../../src/content/packs/fauna/index.js';
import { pack as familyWildlife } from '../../../src/content/packs/fauna/creature_families_wildlife/index.js';
import {
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  NATURAL_FAUNA_SIZE_TIER_SPECS,
  NaturalFaunaSizeTierArchetypeBase,
  validatePlainNaturalFaunaName,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/fauna');

const ORIGINAL_C2_FAUNA_IDS = [
  // 1. tiny_critter (4)
  'c2_fauna_tree_sparrow',
  'c2_fauna_pond_green_frog',
  'c2_fauna_pine_red_squirrel',
  'c2_fauna_tidal_sand_crab',
  // 2. small_fauna (4)
  'c2_fauna_meadow_grey_hare',
  'c2_fauna_reed_mallard_duck',
  'c2_fauna_thicket_hedgehog',
  'c2_fauna_speckled_farm_hen',
  // 3. medium_herd_predator (4)
  'c2_fauna_highland_wool_sheep',
  'c2_fauna_forest_sika_deer',
  'c2_fauna_bramble_wild_boar',
  'c2_fauna_northern_grey_wolf',
  // 4. large_beast (3)
  'c2_fauna_mountain_brown_bear',
  'c2_fauna_plow_water_ox',
  'c2_fauna_tundra_antler_elk',
  // 5. colossal_megafauna (3)
  'c2_fauna_coastal_humpback_whale',
  'c2_fauna_frost_woolly_mammoth',
  'c2_fauna_pelagic_reef_turtle',
];

const NEW_C5_FAUNA_IDS = [
  'c5_fau_riverbank_otter',
  'c5_fau_cliff_mountain_goat',
  'c5_fau_pond_white_goose',
  'c5_fau_forest_spotted_deer',
  'c5_fau_wetland_grey_crane',
  'c5_fau_meadow_brown_hare',
];

const EXPECTED_FAUNA_IDS = [...ORIGINAL_C2_FAUNA_IDS, ...NEW_C5_FAUNA_IDS];

const FORBIDDEN_FANTASY_NAME_TOKENS = [
  '圣光',
  '深渊',
  '暗影',
  '霸主',
  '神兽',
  '灵王',
  '皇家',
  '魔皇',
  '灭世',
  '神帝',
];

const NINE_POLITY_IDS = [
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
];

function collectJsFilesRecursive(dirPath) {
  const out = [];
  for (const item of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const abs = path.join(dirPath, item.name);
    if (item.isDirectory()) {
      out.push(...collectJsFilesRecursive(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out.sort();
}

test('pack_c2_fauna_natural_wildlife passes validateAssetPackDescriptor and satisfies all 24 fauna contract & plain naming gates', () => {
  assert.equal(pack, defaultPack);
  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c2_fauna_natural_wildlife');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'fauna');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.polityIds, NINE_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, ['NaturalFaunaSizeTierArchetypeBase']);

  assert.equal(pack.entries.length, 24);
  assert.deepEqual(
    pack.entries.map((e) => e.id),
    EXPECTED_FAUNA_IDS
  );

  for (const entry of pack.entries) {
    assert.equal(entry.category, 'fauna');
    assert.equal(entry.domain, 'fauna');
    assert.equal(entry.baseClass, 'NaturalFaunaSizeTierArchetypeBase');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0, `bounds.min.y must be 0 on ${entry.id}`);

    // Strict plain natural naming gate
    const plainRes = validatePlainNaturalFaunaName(entry.name);
    assert.equal(plainRes.valid, true, `Plain naming failed on ${entry.id} (${entry.name}): ${plainRes.reason}`);
    assert.equal(entry.creatureMeta.plainNamingVerified, true);
    for (const badToken of FORBIDDEN_FANTASY_NAME_TOKENS) {
      assert.equal(
        entry.name.includes(badToken),
        false,
        `Forbidden fantasy modifier "${badToken}" found in fauna name "${entry.name}" (${entry.id})`
      );
    }
    assert.ok(entry.creatureMeta.voxelSizeMeters > 0 && entry.creatureMeta.voxelSizeMeters <= 0.5);

    // Budget gate
    const b = entry.budget;
    assert.equal(b.category, 'fauna');
    assert.equal(b.geometryMode, 'greedy_micro_voxel');
    assert.equal(b.maxPrimitives, 120);
    assert.ok(b.declaredPrimitives > 0 && b.declaredPrimitives <= 120);
    assert.equal(b.maxVertices, 6000);
    assert.ok(b.declaredVertices > 0 && b.declaredVertices <= 6000);
    assert.equal(b.maxDrawCalls, 3);
    assert.ok(b.declaredDrawCalls >= 1 && b.declaredDrawCalls <= 3);
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, ['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);

    // IconRecipe gate (c2_fauna_* -> icon_c2_fauna_*, c5_fau_* -> icon_c5_fau_*)
    const ir = entry.iconRecipe;
    assert.equal(ir.recipeId, `icon_${entry.id}`);
    if (entry.id.startsWith('c5_fau_')) {
      assert.ok(ir.recipeId.startsWith('icon_c5_fau_'));
    } else {
      assert.ok(ir.recipeId.startsWith('icon_c2_fauna_'));
    }
    assert.equal(ir.assetId, entry.id);
    assert.equal(ir.track, 'atlas');
    assert.equal(ir.projection, 'orthographic');
    assert.equal(ir.outputSizePx, 128);
  }
});

test('all JS source files under src/content/packs/fauna pass auditPackJsSource and strict import isolation with 0 violations', () => {
  const jsFiles = collectJsFilesRecursive(PACK_DIR);
  assert.ok(jsFiles.length >= 3);

  const allowedResolvedImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
    'src/content/packs/AssetIdAliases.js',
  ]);

  for (const absFile of jsFiles) {
    const source = fs.readFileSync(absFile, 'utf8');
    const relFromPacks = path.relative(path.join(REPO_ROOT, 'src/content/packs'), absFile).split(path.sep).join('/');
    const repoRelPath = path.relative(REPO_ROOT, absFile).split(path.sep).join('/');

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(auditErrors, [], `Source audit failed for ${repoRelPath}: ${JSON.stringify(auditErrors)}`);

    const hygiene = validateTextHygiene(source, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot characters`);

    const smoothCheck = validateNoSmoothPrimitives(source, repoRelPath);
    assert.equal(smoothCheck.ok, true, JSON.stringify(smoothCheck.errors));

    const parsedImports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    assert.equal(parsedImports.dynamicImports.length, 0);
    for (const imp of parsedImports.staticImports) {
      assert.ok(imp.resolved, `Unresolved import "${imp.specifier}" in ${repoRelPath}`);
      const isSameDomain = imp.resolved.startsWith('src/content/packs/fauna/');
      const isWhitelistedShared = allowedResolvedImports.has(imp.resolved);
      assert.equal(
        isSameDomain || isWhitelistedShared,
        true,
        `Disallowed import "${imp.resolved}" (${imp.specifier}) in ${repoRelPath}`
      );
    }
  }
});

test('registerIntoWorldContentRegistry registers all 24 wildlife species across all 5 ecological size tiers', async () => {
  const registry = new WorldContentRegistry();
  const regResult = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(regResult.packId, 'pack_c2_fauna_natural_wildlife');
  assert.equal(regResult.domain, 'fauna');
  assert.equal(regResult.registeredCount, 24);
  assert.deepEqual(regResult.entryIds, EXPECTED_FAUNA_IDS);
  assert.deepEqual(regResult.byBaseClass, { NaturalFaunaSizeTierArchetypeBase: 24 });
  assert.equal(registry.naturalFaunaArchetypes.size, 24);

  const countsByTier = {
    tiny_critter: 0,
    small_fauna: 0,
    medium_herd_predator: 0,
    large_beast: 0,
    colossal_megafauna: 0,
  };

  for (const id of EXPECTED_FAUNA_IDS) {
    const inst = registry.naturalFaunaArchetypes.get(id);
    assert.ok(inst instanceof NaturalFaunaSizeTierArchetypeBase);
    assert.equal(inst.validatePlainNamingContract().valid, true);

    const tierSpec = NATURAL_FAUNA_SIZE_TIER_SPECS[inst.sizeTier];
    assert.ok(tierSpec, `Unknown sizeTier ${inst.sizeTier}`);
    assert.ok(
      inst.bodySizeM >= tierSpec.minSizeM && inst.bodySizeM <= tierSpec.maxSizeM,
      `${id} bodySizeM (${inst.bodySizeM}m) outside ${inst.sizeTier} envelope [${tierSpec.minSizeM}, ${tierSpec.maxSizeM}]`
    );
    countsByTier[inst.sizeTier] += 1;
  }

  assert.deepEqual(countsByTier, {
    tiny_critter: 5,
    small_fauna: 6,
    medium_herd_predator: 7,
    large_beast: 3,
    colossal_megafauna: 3,
  });

  // Verify hyperbolic chuni title is rejected by validator
  assert.equal(validatePlainNaturalFaunaName('灭世混沌魔皇狼').valid, false);

  const loadScope = new ResourceScope('test_fauna_pack_load');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.instances.length, 24);
  loadScope.dispose();
  assert.equal(loadScope.disposed, true);
});

test('ecological behaviors: Boids scatter flee, fox/wolf predation stalk, sparrow tree perching, otter/crane amphibious habits, and humpback whale waterspout', () => {
  const registry = new WorldContentRegistry();
  registerIntoWorldContentRegistry(pack, registry);

  // 1. Boids scatter flee on meadow brown hare (c5) & meadow grey hare (c2)
  for (const hareId of ['c2_fauna_meadow_grey_hare', 'c5_fau_meadow_brown_hare']) {
    const hare = registry.naturalFaunaArchetypes.get(hareId);
    const calmSteer = hare.computeBoidsSteeringVector(
      { x: 10, z: 10 },
      { vx: 1.0, vz: 0.0 },
      [{ x: 11.2, z: 10.4, vx: 1.0, vz: 0.2 }],
      { x: 60, z: 60 }
    );
    assert.equal(calmSteer.isFleeing, false);

    const fleeSteer = hare.computeBoidsSteeringVector(
      { x: 10, z: 10 },
      { vx: 0.5, vz: 0.0 },
      [{ x: 10.6, z: 10.2, vx: 0.5, vz: 0.0 }],
      { x: 8.5, z: 10.0 }
    );
    assert.equal(fleeSteer.isFleeing, true);
    assert.ok(fleeSteer.vx > 0);
    assert.ok(fleeSteer.targetSpeedMps > calmSteer.targetSpeedMps);
  }

  // 2. Predator stalk on northern grey wolf & woodland red fox
  const wolf = registry.naturalFaunaArchetypes.get('c2_fauna_northern_grey_wolf');
  const fox = familyWildlife.entries.find((entry) => entry.id === 'c4_wildlife_red_fox').createInstance();
  for (const pred of [wolf, fox]) {
    assert.equal(pred.dietType, 'predator');
    const hunt = pred.evaluateEcologicalBehaviorAt({ hourOfDay: 19, distToThreatM: 45 });
    assert.equal(hunt.behaviorState, 'predator_stalk_and_hunt');
  }

  // 3. Tree sparrow arboreal avian perching & threat flush to tree perch
  const sparrow = registry.naturalFaunaArchetypes.get('c2_fauna_tree_sparrow');
  assert.equal(sparrow.habitatMedium, 'arboreal_avian');
  assert.equal(sparrow.rigCategory, 'avian');
  assert.equal(sparrow.ecologicalCycleSpec.canPerchInTrees, true);

  const sparrowFlush = sparrow.evaluateEcologicalBehaviorAt({
    nearTree: true,
    distToThreatM: 1.5,
    hourOfDay: 11,
  });
  assert.equal(sparrowFlush.behaviorState, 'flush_to_tree_perch');

  // 4. Coastal humpback whale surface waterspout + new C5 amphibious species
  const whale = registry.naturalFaunaArchetypes.get('c2_fauna_coastal_humpback_whale');
  const whaleSpout = whale.evaluateEcologicalBehaviorAt({
    inOcean: true,
    elapsedSec: 1.8,
    distToThreatM: 80,
  });
  assert.equal(whaleSpout.spoutingActive, true);
  assert.equal(whaleSpout.behaviorState, 'surface_breach_waterspout');

  const otter = registry.naturalFaunaArchetypes.get('c5_fau_riverbank_otter');
  assert.equal(otter.name, '水獭');
  assert.equal(otter.habitatMedium, 'amphibious');
  const crane = registry.naturalFaunaArchetypes.get('c5_fau_wetland_grey_crane');
  assert.equal(crane.name, '灰鹤');
  assert.equal(crane.rigCategory, 'avian');
  const goose = registry.naturalFaunaArchetypes.get('c5_fau_pond_white_goose');
  assert.equal(goose.name, '白鹅');
  assert.equal(goose.rigCategory, 'avian');
});

test('buildVisual(ctx) builds 6-BFS grounded multi-shade anatomical micro-voxel meshes (>= 4 color gradations) within budget for all 24 species and disposes cleanly', () => {
  const scope = new ResourceScope('test_fauna_visuals');

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ scope, variantSeed: 11, lod: 0 });
    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.isDisposed(), false);

    const root = handle.object3D;
    assert.equal(root.isObject3D, true);
    assert.equal(root.isGroup, true);
    assert.equal(root.children.length, 2, `${entry.id} must emit coat + detail greedy mesh layers`);

    assert.equal(handle.craftTier, 'v2_sculpted');
    const s0 = handle.stats;
    assert.equal(s0.hasBakedAO, true);
    assert.ok(s0.coatVoxelCount > 0, `${entry.id} must have coat voxels`);
    assert.ok(s0.detailVoxelCount > 0, `${entry.id} must have anatomical detail voxels`);
    assert.equal(s0.floatingVoxelCount, 0, `${entry.id} must have 0 floating voxels under 6-neighbor BFS grounding`);
    assert.ok(
      s0.distinctColorCount >= 4,
      `${entry.id} must have >= 4 distinct anatomical color gradations, got ${s0.distinctColorCount}`
    );
    assert.ok(
      s0.steppedPrimitives > 0 && s0.steppedPrimitives <= entry.budget.declaredPrimitives && s0.steppedPrimitives <= 120,
      `${entry.id} steppedPrimitives (${s0.steppedPrimitives}) exceeds declared budget (${entry.budget.declaredPrimitives})`
    );
    assert.ok(
      s0.vertexCount > 0 && s0.vertexCount <= entry.budget.declaredVertices && s0.vertexCount <= 6000,
      `${entry.id} vertexCount (${s0.vertexCount}) exceeds declared budget (${entry.budget.declaredVertices})`
    );
    assert.ok(s0.drawCalls >= 1 && s0.drawCalls <= entry.budget.declaredDrawCalls && s0.drawCalls <= 3);
    assert.equal(s0.bounds.min.y, 0, `${entry.id} feet/ventral origin must sit on ground y = 0`);

    // Verify LOD coarsening reduces vertex count while preserving y = 0 foot grounding
    const prevCoatGeo = root.children[0].geometry;
    const s1 = handle.setLod(1);
    assert.equal(prevCoatGeo.disposed, true);
    assert.ok(s1.vertexCount < s0.vertexCount, `LOD 1 must reduce vertices on ${entry.id}`);
    assert.equal(s1.bounds.min.y, 0);

    const activeGeos = root.children.map((m) => m.geometry);
    handle.dispose();
    handle.dispose();
    assert.equal(handle.isDisposed(), true);
    assert.equal(root.disposed, true);
    assert.equal(root.children.length, 0);
    for (const g of activeGeos) {
      assert.equal(g.disposed, true);
    }
    assert.equal(
      scope.getStats().activeHandles,
      0,
      `Disposing ${entry.id} must leave 0 active handles in ResourceScope`
    );
  }

  scope.dispose();
  assert.equal(scope.getStats().errorsCount, 0);
});
