/**
 * @file tests/packs/settlement_layouts/settlement_layouts.test.js
 * Verification suite for Track C1-09 `pack_c1_settlement_layouts_landmarks`:
 *   1. Contract validation (`validateAssetPackDescriptor` & `validateAssetEntryDescriptor`)
 *   2. Static source hygiene & import isolation (`auditPackJsSource` across all pack files = 0 violations)
 *   3. Polymorphic registration (`registerIntoWorldContentRegistry` -> 9 polities + 5 planners + 6 landmarks = 20)
 *   4. 5 Planners x 9 Polities x 4 Prosperity States = 180 urban/defensive layouts with 0 overlaps, 0 gate obstructions, 0 road intrusions
 *   5. Lazy greedy micro-voxel `buildVisual(ctx)` geometry budget & `ResourceScope` / `dispose()` zero-leak checks
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_BUDGETS,
  validateAssetEntryDescriptor,
  validateAssetPackDescriptor,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  PolityNationArchetype,
  SettlementLayoutPlannerBase,
  ArchitecturalBuildingBase,
  PROSPERITY_STATE_ORDER,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import defaultPack, {
  pack,
  NINE_CANONICAL_POLITY_IDS,
} from '../../../src/content/packs/settlement_layouts/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/settlement_layouts');

const EXPECTED_20_IDS = [
  'c1_settle_polity_morningstar',
  'c1_settle_polity_copperanvil',
  'c1_settle_polity_emerald_bough',
  'c1_settle_polity_ironthorn',
  'c1_settle_polity_steppe_khanate',
  'c1_settle_polity_greyharbor_south',
  'c1_settle_polity_astral_order',
  'c1_settle_polity_mistfen_coven',
  'c1_settle_polity_clockwork_society',
  'c1_settle_planner_pastoral_hamlet',
  'c1_settle_planner_crossroad_market_town',
  'c1_settle_planner_concentric_royal_capital',
  'c1_settle_planner_coastal_harbor_port',
  'c1_settle_planner_mountain_bastion_citadel',
  'c1_settle_landmark_three_arch_stone_bridge',
  'c1_settle_landmark_deepwater_timber_jetty',
  'c1_settle_landmark_octagonal_coastal_lighthouse',
  'c1_settle_landmark_twin_tower_barbican_gatehouse',
  'c1_settle_landmark_roadside_wayfarer_pavilion',
  'c1_settle_landmark_stepped_plaza_fountain_obelisk',
];

test('pack_c1_settlement_layouts_landmarks exports canonical pack metadata and passes validateAssetPackDescriptor', () => {
  assert.strictEqual(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c1_settlement_layouts_landmarks');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'settlement_layouts');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.polityIds, NINE_CANONICAL_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, [
    'PolityNationArchetype',
    'SettlementLayoutPlannerBase',
    'ArchitecturalBuildingBase',
  ]);
  assert.equal(pack.entries.length, 20);

  const packVal = validateAssetPackDescriptor(pack);
  assert.equal(packVal.ok, true, JSON.stringify(packVal.errors, null, 2));
  assert.equal(packVal.errors.length, 0);

  const actualIds = pack.entries.map((e) => e.id);
  assert.deepEqual(actualIds, EXPECTED_20_IDS);

  const recipeIds = new Set();
  for (const entry of pack.entries) {
    const entryVal = validateAssetEntryDescriptor(entry, entry.id);
    assert.equal(entryVal.ok, true, JSON.stringify(entryVal.errors, null, 2));
    assert.ok(entry.id.startsWith('c1_settle_'), `Entry id must start with c1_settle_: ${entry.id}`);
    assert.ok(
      entry.iconRecipe.recipeId.startsWith('icon_c1_settle_'),
      `iconRecipe.recipeId must start with icon_c1_settle_: ${entry.iconRecipe.recipeId}`
    );
    assert.equal(recipeIds.has(entry.iconRecipe.recipeId), false, `Duplicate recipeId: ${entry.iconRecipe.recipeId}`);
    recipeIds.add(entry.iconRecipe.recipeId);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }
});

test('auditPackJsSource scans every JS file in src/content/packs/settlement_layouts with 0 violations', () => {
  const files = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.ok(files.includes('index.js'));
  assert.ok(files.length >= 4);

  for (const fileName of files) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `settlement_layouts/${fileName}`;
    const repoRelPath = `src/content/packs/settlement_layouts/${fileName}`;

    const hygiene = validateTextHygiene(source, relFromPacks);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `Middle dot forbidden in ${relFromPacks}`);

    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(errors, [], `Violations in ${relFromPacks}: ${JSON.stringify(errors, null, 2)}`);
  }
});

test('registerIntoWorldContentRegistry registers 9 polities + 5 planners + 6 landmarks = 20 polymorphic entities', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c1_settlement_layouts_landmarks');
  assert.equal(report.domain, 'settlement_layouts');
  assert.equal(report.registeredCount, 20);
  assert.deepEqual(report.byBaseClass, {
    PolityNationArchetype: 9,
    SettlementLayoutPlannerBase: 5,
    ArchitecturalBuildingBase: 6,
  });

  assert.equal(registry.polities.size, 9);
  assert.equal(registry.settlementPlanners.size, 5);
  assert.equal(registry.buildingArchetypes.size, 6);

  // Verify polymorphic methods on all 9 registered PolityNationArchetype instances
  for (const polity of registry.polities.values()) {
    assert.ok(polity instanceof PolityNationArchetype);
    const revFlourish = polity.computeTaxAndTariffRevenue(3, 'flourishing', 120);
    const revProsper = polity.computeTaxAndTariffRevenue(3, 'prosperous', 120);
    const revRuined = polity.computeTaxAndTariffRevenue(3, 'ruined', 120);
    assert.ok(revProsper.totalSeasonalRevenueGold > revFlourish.totalSeasonalRevenueGold);
    assert.equal(revRuined.totalSeasonalRevenueGold, 0);
    assert.ok(revRuined.rebuildCostToNextRankGold > 0);

    const garrison = polity.computeLegionGarrison('border_citadel', 5, 'prosperous');
    assert.ok(garrison.totalTroops >= 40);
    assert.equal(
      garrison.frontlineCount + garrison.rangedCount + garrison.eliteCount,
      garrison.totalTroops
    );
  }

  // Also test pack.load(scope) contract
  const scope = new ResourceScope('test_pack_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, 'pack_c1_settlement_layouts_landmarks');
  assert.equal(loaded.instances.length, 20);
  scope.dispose();
});

test('5 SettlementLayoutPlannerBase instances x 9 Polities x 4 Prosperity States (180 layouts) achieve 100% valid topology', () => {
  const polityEntries = pack.entries.filter((e) => e.baseClass === 'PolityNationArchetype');
  const plannerEntries = pack.entries.filter((e) => e.baseClass === 'SettlementLayoutPlannerBase');
  assert.equal(polityEntries.length, 9);
  assert.equal(plannerEntries.length, 5);

  const polities = polityEntries.map((e) => e.createInstance());
  const planners = plannerEntries.map((e) => e.createInstance());

  const expectedTypesAndTiers = {
    c1_settle_planner_pastoral_hamlet: { type: 'village', tier: 1, minLots: 8 },
    c1_settle_planner_crossroad_market_town: { type: 'market_town', tier: 3, minLots: 14 },
    c1_settle_planner_concentric_royal_capital: { type: 'grand_city', tier: 5, minLots: 20 },
    c1_settle_planner_coastal_harbor_port: { type: 'market_town', tier: 4, minLots: 14 },
    c1_settle_planner_mountain_bastion_citadel: { type: 'border_citadel', tier: 5, minLots: 14 },
  };

  let layoutsChecked = 0;
  for (const planner of planners) {
    assert.ok(planner instanceof SettlementLayoutPlannerBase);
    const exp = expectedTypesAndTiers[planner.id];
    assert.equal(planner.settlementType, exp.type);
    assert.equal(planner.tier, exp.tier);

    for (const polity of polities) {
      for (const state of PROSPERITY_STATE_ORDER) {
        const plan = planner.generateLayout(polity, state, `seed_${planner.id}_${polity.id}_${state}`);
        layoutsChecked += 1;

        assert.equal(
          plan.validation.valid,
          true,
          `Invalid layout for ${planner.id} + ${polity.id} (${state}): ${JSON.stringify(plan.validation)}`
        );
        assert.equal(plan.validation.buildingOverlapCount, 0);
        assert.equal(plan.validation.gateObstructionCount, 0);
        assert.equal(plan.validation.roadIntrusionCount, 0);
        assert.equal(plan.validation.gateConnectivityValid, true);
        assert.ok(plan.coreZone !== null, `Missing coreZone on ${planner.id}`);
        assert.ok(plan.gateCorridors.length >= 2, `Expected >= 2 gates on ${planner.id}`);
        assert.ok(plan.roadCorridors.length >= 2, `Expected >= 2 road corridors on ${planner.id}`);
        assert.ok(
          plan.lots.length >= exp.minLots,
          `Expected >= ${exp.minLots} lots on ${planner.id}, got ${plan.lots.length}`
        );
        assert.ok(plan.defenses.length >= 6, `Expected >= 6 defense segments on ${planner.id}`);
        assert.ok(plan.decorProps.length >= 1, `Expected >= 1 decor prop on ${planner.id}`);
      }
    }
  }

  assert.equal(layoutsChecked, 180);
});

test('category spatial rules: 9 polities sit at y=0, 6 landmarks have bounds.min.y <= -2.5, doorClearWidthM >= 1.6, floors & sockets', () => {
  const polities = pack.entries.filter((e) => e.baseClass === 'PolityNationArchetype');
  const planners = pack.entries.filter((e) => e.baseClass === 'SettlementLayoutPlannerBase');
  const landmarks = pack.entries.filter((e) => e.baseClass === 'ArchitecturalBuildingBase');

  for (const p of polities) {
    assert.equal(p.category, 'prop');
    assert.equal(p.bounds.min.y, 0);
    assert.equal(p.pivot.y, 0);
  }

  for (const pl of planners) {
    assert.equal(pl.category, 'complex');
    assert.equal(pl.craftTier, 'v3_mastercraft');
    assert.ok(pl.budgetVariant, `${pl.id} must retain v2_sculpted budgetVariant`);
    assert.equal(pl.budgetVariant.allowSubmergedBelowZero, true);
    assert.ok(pl.budgetVariant.bounds.min.y < 0);
    assert.ok(pl.buildingMeta.doorClearWidthM >= 1.6);
    assert.ok(pl.buildingMeta.floors.length >= 1);
  }

  for (const lm of landmarks) {
    const inst = lm.createInstance();
    assert.ok(inst instanceof ArchitecturalBuildingBase);
    assert.equal(lm.category, 'building');
    assert.equal(lm.craftTier, 'v3_mastercraft');
    assert.equal(lm.allowSubmergedBelowZero, true);
    assert.ok(lm.bounds.min.y < 0, `Landmark ${lm.id} v3 bounds.min.y (${lm.bounds.min.y}) must be < 0m`);
    assert.ok(lm.budgetVariant, `${lm.id} must retain v2_sculpted budgetVariant`);
    assert.equal(lm.budgetVariant.allowSubmergedBelowZero, true);
    assert.ok(
      lm.budgetVariant.bounds.min.y <= -2.5,
      `Landmark ${lm.id} budgetVariant bounds.min.y (${lm.budgetVariant.bounds.min.y}) must be <= -2.5m`
    );
    assert.ok(
      lm.buildingMeta.doorClearWidthM >= 1.6,
      `Landmark ${lm.id} doorClearWidthM (${lm.buildingMeta.doorClearWidthM}) must be >= 1.6m`
    );
    assert.ok(Array.isArray(lm.buildingMeta.floors) && lm.buildingMeta.floors.length >= 1);
    assert.equal(lm.buildingMeta.zeroFloatingVoxelsVerified, true);
    assert.ok(Array.isArray(lm.interactionSockets) && lm.interactionSockets.length >= 1);
  }
});

test('all 20 entries build greedy micro-voxel meshes within budgets across prosperity states and dispose with zero leaks', () => {
  // Exercise every preserved v2_sculpted budgetVariant renderer, matching repo convention for Phase 2 upgraded packs.
  for (const asset of pack.entries) {
    assert.equal(asset.craftTier, 'v3_mastercraft', `${asset.id} top-level entry must report v3_mastercraft craftTier`);
    assert.ok(asset.budgetVariant, `${asset.id} must expose v2_sculpted budgetVariant`);
    const entry = asset.budgetVariant ?? asset;
    const catCap = ASSET_BUDGETS[entry.category];
    const scope = new ResourceScope(`scope_${entry.id}`);

    const handle = entry.buildVisual({
      scope,
      polityId: 'commonwealth_copperanvil',
      prosperityState: 'prosperous',
      variantSeed: 7,
    });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted', `${entry.id} must report v2_sculpted craftTier`);
    assert.equal(handle.stats?.hasBakedAO, true, `${entry.id} must enable VoxelCraftKernel 26-neighbor Baked AO`);
    assert.ok(entry.budget.voxelSizeMeters <= 0.125, `${entry.id} voxelSizeMeters must be <= 0.125m`);
    const group = handle.object3D;
    assert.ok(group && group.isObject3D === true);
    assert.equal(group.userData.craftTier, 'v2_sculpted');
    assert.equal(group.userData.hasBakedAO, true);
    assert.ok(group.children.length >= 1, `Expected >= 1 greedy voxel mesh child for ${entry.id}`);
    assert.ok(group.userData.solidVoxelCount > 0);
    assert.ok(group.userData.quadCount > 0);
    assert.ok(group.userData.vertexCount >= 2400, `${entry.id} vertexCount ${group.userData.vertexCount} below building craft floor 2400`);

    // Budget verification against declared and frozen category limits
    assert.ok(
      group.userData.vertexCount <= entry.budget.declaredVertices &&
        group.userData.vertexCount <= catCap.maxVertices,
      `${entry.id} vertexCount ${group.userData.vertexCount} exceeds budget ${entry.budget.declaredVertices}`
    );
    assert.ok(
      group.userData.drawCalls <= entry.budget.declaredDrawCalls &&
        group.userData.drawCalls <= catCap.maxDrawCalls,
      `${entry.id} drawCalls ${group.userData.drawCalls} exceeds budget ${entry.budget.declaredDrawCalls}`
    );

    // Verify bounding box y-alignment on generated geometry
    let actualMinY = Infinity;
    let actualMaxY = -Infinity;
    for (const child of group.children) {
      assert.equal(child.isMesh, true);
      child.geometry.computeBoundingBox();
      actualMinY = Math.min(actualMinY, child.geometry.boundingBox.min.y);
      actualMaxY = Math.max(actualMaxY, child.geometry.boundingBox.max.y);
    }

    if (entry.baseClass === 'PolityNationArchetype') {
      assert.ok(Math.abs(actualMinY) <= 1e-5, `${entry.id} actualMinY should be 0, got ${actualMinY}`);
    } else if (entry.baseClass === 'ArchitecturalBuildingBase') {
      assert.ok(
        actualMinY <= -2.5 + 1e-5,
        `${entry.id} submerged foundation actualMinY should be <= -2.5, got ${actualMinY}`
      );
    }
    assert.ok(actualMaxY > 1.5, `${entry.id} actualMaxY too low: ${actualMaxY}`);

    // Verify ResourceScope tracked handles and deterministic zero-leak disposal
    assert.ok(scope.getStats().activeHandles >= 2);
    handle.dispose();
    // Idempotent second dispose() call
    handle.dispose();
    assert.equal(group.userData.disposed, true);
    assert.equal(group.children.length, 0);
    assert.equal(scope.getStats().activeHandles, 0);
    assert.equal(scope.getStats().totalEstimatedGpuBytes, 0);
    assert.equal(scope.getStats().errorsCount, 0);
    scope.dispose();

    // Also test standalone buildVisual() without ResourceScope under 'ruined' decay state
    const ruinedHandle = entry.buildVisual({
      polityId: 'marches_ironthorn',
      prosperityState: 'ruined',
      variantSeed: 13,
    });
    assert.ok(ruinedHandle.object3D.userData.vertexCount > 0);
    ruinedHandle.dispose();
    assert.equal(ruinedHandle.object3D.children.length, 0);
  }
});
