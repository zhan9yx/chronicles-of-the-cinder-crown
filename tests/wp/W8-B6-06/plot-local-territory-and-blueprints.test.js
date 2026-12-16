/**
 * @file tests/wp/W8-B6-06/plot-local-territory-and-blueprints.test.js
 * Wave 8 Track B (W8-B6-06) Regression Suite:
 * Plot-local Personal Territory, Tier 1-to-3 C7 Town Upgrades, 5-Level ACL +
 * 5s Cell-Lease Co-Op Visits, and Portable Blueprint Cross-World Re-Siting.
 *
 * Strict hygiene: 0 Unicode Emoji, 0 spaced middle-dots.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { TERRITORY_TOWN_KIT_ENTRIES } from '../../../src/content/packs/settlement_layouts/territory_town_building_kits/index.js';
import {
  validatePlotLocalDocument,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  createBlueprintId,
  createPassportId,
  createPeerId,
  createPlotId,
  createProfileId,
  createWorldId,
  validateDecoupledIdentityBundle,
} from '../../../src/core/IdentityIds.js';
import {
  CANONICAL_TERRITORY_UPGRADE_LINE_IDS,
  DEFAULT_CELL_LEASE_TTL_MS,
  EstateVisitCoordinator,
  PLOT_COORDINATE_SPACE,
  PLOT_GRID_SIZE_M,
  PlotLayoutService,
  PortableBlueprintService,
  TERRITORY_BUILDING_PACK_ID,
  TERRITORY_PERMISSION_LEVELS,
  TerritoryUpgradeService,
  computeRequiredFootprintCells,
  createPlotInstance,
  createPlotLayoutDocument,
  listTerritoryUpgradeLines,
  normalizeAngleRad,
  plotLocalToWorldTransform,
  validatePortableBlueprint,
  worldToPlotLocalTransform,
} from '../../../src/domain/territory/index.js';
import {
  LEASABLE_PREMISES_LIST,
  LeasablePremisesAndShopkeepingManager3D,
  FURNISHING_LIST,
  PremisesInteriorBuilder3D,
} from '../../../src/systems/LeasablePremisesAndShopkeeping3D.js';
import {
  TerritoryBranchDeedBridge,
} from '../../../src/extensions/commerce/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

test('1. Hygiene & Zero Static Circular Import Gate across W8-B6-06 files', () => {
  const ownedFiles = [
    'src/domain/territory/PlotLayoutService.js',
    'src/domain/territory/TerritoryUpgradeService.js',
    'src/domain/territory/EstateVisitCoordinator.js',
    'src/domain/territory/PortableBlueprintService.js',
    'src/domain/territory/index.js',
    'src/extensions/commerce/TerritoryBranchDeedBridge.js',
    'src/extensions/commerce/index.js',
    'src/systems/LeasablePremisesAndShopkeeping3D.js',
  ];

  const importGraph = new Map();
  for (const rel of ownedFiles) {
    const abs = path.join(REPO_ROOT, rel);
    const content = fs.readFileSync(abs, 'utf8');
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(
      hygiene.ok,
      true,
      `Text hygiene violation in ${rel}: ${JSON.stringify(hygiene.errors)}`
    );

    const deps = [];
    const re = /^\s*(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"](\.[^'"]+)['"]/gm;
    let m;
    while ((m = re.exec(content)) !== null) {
      const targetAbs = path.resolve(path.dirname(abs), m[1]);
      const targetRel = path.relative(REPO_ROOT, targetAbs).replace(/\\/g, '/');
      deps.push(targetRel);
    }
    importGraph.set(rel, deps);
  }

  // Detect any static import cycles among owned modules
  const visiting = new Set();
  const visited = new Set();
  function dfs(node, trail) {
    if (visiting.has(node)) {
      assert.fail(`Static circular import detected: ${[...trail, node].join(' -> ')}`);
    }
    if (visited.has(node) || !importGraph.has(node)) return;
    visiting.add(node);
    for (const dep of importGraph.get(node)) {
      dfs(dep, [...trail, node]);
    }
    visiting.delete(node);
    visited.add(node);
  }

  for (const rel of ownedFiles) {
    dfs(rel, []);
  }
});

test('2. Plot-local <-> World rigid transform precision, spatial bundle & Premises 0.5m bridge', () => {
  const layoutService = new PlotLayoutService();
  const upgradeService = new TerritoryUpgradeService({ plotLayoutService: layoutService });
  assert.equal(upgradeService.packId, TERRITORY_BUILDING_PACK_ID);

  const testAnchors = [
    { origin: { x: 0, y: 0, z: 0 }, yawRad: 0 },
    { origin: { x: 575.53, y: 6.0, z: 524.69 }, yawRad: Math.PI * 0.5 },
    { origin: { x: -657.98, y: 27.75, z: 45.56 }, yawRad: -Math.PI / 3 },
    { origin: { x: 1284.25, y: -12.5, z: -942.75 }, yawRad: 2.3714 },
  ];

  const sampleLocalTransforms = [
    { localPos: { x: 0, y: 0, z: 0 }, localYawRad: 0, floorId: 0, gridX: 0, gridZ: 0 },
    { localPos: { x: 6.5, y: 3.25, z: -4.0 }, localYawRad: Math.PI * 0.5, floorId: 1, gridX: 13, gridZ: -8 },
    { localPos: { x: -11.5, y: 0, z: 8.5 }, localYawRad: -1.12, floorId: 0, gridX: -23, gridZ: 17 },
  ];

  for (const anchor of testAnchors) {
    for (const localTf of sampleLocalTransforms) {
      const worldTf = plotLocalToWorldTransform(anchor, localTf);
      const roundTrip = worldToPlotLocalTransform(anchor, {
        worldPos: worldTf.worldPos,
        worldYawRad: worldTf.worldYawRad,
        floorId: worldTf.floorId,
      });

      assert.ok(Math.abs(roundTrip.localPos.x - localTf.localPos.x) < 1e-4);
      assert.ok(Math.abs(roundTrip.localPos.y - localTf.localPos.y) < 1e-4);
      assert.ok(Math.abs(roundTrip.localPos.z - localTf.localPos.z) < 1e-4);
      assert.ok(Math.abs(normalizeAngleRad(roundTrip.localYawRad - localTf.localYawRad)) < 1e-4);
      assert.equal(roundTrip.gridX, localTf.gridX);
      assert.equal(roundTrip.gridZ, localTf.gridZ);
      assert.equal(roundTrip.floorId, localTf.floorId);
    }
  }

  // Verify 90-deg (+PI/2) rotation maps local (0, 0, 4) -> world (origin.x + 4, origin.y, origin.z)
  const rot90 = plotLocalToWorldTransform(
    { origin: { x: 100, y: 10, z: 200 }, yawRad: Math.PI * 0.5 },
    { localPos: { x: 0, y: 0, z: 4 }, localYawRad: 0, floorId: 0, gridX: 0, gridZ: 8 }
  );
  assert.ok(Math.abs(rot90.worldPos.x - 104) < 1e-5);
  assert.ok(Math.abs(rot90.worldPos.y - 10) < 1e-5);
  assert.ok(Math.abs(rot90.worldPos.z - 200) < 1e-5);

  // Create a PlotInstance with a Tier-1 Lord Manor and derive world doorway/surfaces/colliders
  const plot = createPlotInstance({
    plotId: createPlotId({ deterministicSeed: 'plot_spatial_01' }),
    worldId: createWorldId({ deterministicSeed: 'world_spatial_01' }),
    ownerPassportId: createPassportId({ deterministicSeed: 'pass_owner_01' }),
    origin: { x: 300, y: 12, z: -150 },
    yawRad: Math.PI * 0.5,
    localBounds: { min: { x: -30, y: -4, z: -30 }, max: { x: 30, y: 24, z: 30 } },
  });

  const wallet = { goldGp: 5000, timberUnits: 500, stoneUnits: 500, ironUnits: 500 };
  const built = upgradeService.constructBuilding(plot, {
    upgradeLineId: 'lord_manor',
    placementId: 'manor_main',
    localPos: { x: 0, y: 0, z: 0 },
    localYawRad: 0,
    budget: wallet,
  });
  assert.equal(built.ok, true);
  assert.equal(validatePlotLocalDocument(plot.layout).ok, true);
  assert.equal(plot.layout.coordinateSpace, PLOT_COORDINATE_SPACE);
  assert.equal(plot.layout.gridSizeM, PLOT_GRID_SIZE_M);

  const bundle = layoutService.deriveWorldSpatialBundle(plot, { minRequiredDoorClearWidthM: 1.5 });
  assert.equal(bundle.allDoorsClear, true);
  assert.ok(bundle.portals.length >= 1);
  assert.ok(bundle.portals[0].effectiveClearWidthM >= 1.75);
  assert.ok(bundle.supportSurfaces.length >= 1);
  assert.ok(bundle.worldColliders.length >= 4);
  // At +90 degrees the declared doorway's local +Z faces world +X.
  const manor = TERRITORY_TOWN_KIT_ENTRIES.find((entry) => entry.id === 'c7_town_lord_manor_t1');
  const door = manor.buildingMeta.portals[0];
  const portal = bundle.portals.find((p) => p.id === `${plot.plotId}:manor_main:${door.id}`);
  assert.ok(portal);
  assert.deepEqual(portal.plotLocalCenter, door.center);
  assert.ok(Math.abs(portal.center.x - (plot.origin.x + door.center.z)) < 1e-5);
  assert.ok(Math.abs(portal.center.y - (plot.origin.y + door.center.y)) < 1e-5);
  assert.ok(Math.abs(portal.center.z - (plot.origin.z - door.center.x)) < 1e-5);
  assert.ok(Math.abs(portal.normal.x - door.normal.z) < 1e-5);
  assert.ok(Math.abs(portal.normal.z + door.normal.x) < 1e-5);

  const upgraded = upgradeService.upgradeBuilding(plot, { placementId: 'manor_main', budget: wallet });
  assert.equal(upgraded.ok, true);
  const manorT2 = TERRITORY_TOWN_KIT_ENTRIES.find((entry) => entry.id === upgraded.newAssetId);
  const rebuilt = layoutService.deriveWorldSpatialBundle(plot);
  assert.deepEqual(rebuilt.worldBuildings[0].plotLocalAabb, manorT2.bounds);
  assert.deepEqual(rebuilt.portals[0].plotLocalCenter, manorT2.buildingMeta.portals[0].center);
  assert.deepEqual(upgraded.placement.colliders, manorT2.colliders);

  // Bridge with LeasablePremisesAndShopkeeping3D interior 0.5m grid
  const samplePremises = LEASABLE_PREMISES_LIST[0];
  const sampleFurn = FURNISHING_LIST[0];
  const builder = new PremisesInteriorBuilder3D(samplePremises, {
    worldOrigin: { x: 50, y: 2, z: 80 },
    plotYawRad: Math.PI / 4,
  });
  const localPt = { x: 2.5, y: 0.5, z: 3.0 };
  const worldPt = builder.localToWorldCoords(localPt);
  const backPt = builder.worldToLocalCoords(worldPt);
  assert.ok(Math.abs(backPt.x - localPt.x) < 1e-4);
  assert.ok(Math.abs(backPt.z - localPt.z) < 1e-4);

  const placed = builder.placeFurnishing(sampleFurn.id, 1.0, 1.0, 90, {
    customPlacementId: 'shop_furn_1',
    slotVersion: 3,
    dyeChannels: { primary: 'oak_warm', secondary: 'brass_trim' },
    materialSchemeId: 'mat_hearth_oak',
    ignoreActorOccupancy: true,
  });
  assert.equal(placed.ok, true);

  const exportedDoc = builder.exportPlotLayoutDocument({
    plotId: plot.plotId,
    worldId: plot.worldId,
    signageAndMenu: { signboardTextKey: '晨星铁砧铺', menuRecipeIds: ['recipe_roast_1'] },
  });
  assert.equal(validatePlotLocalDocument(exportedDoc).ok, true);
  assert.equal(exportedDoc.furnishings.length, 1);
  assert.equal(exportedDoc.furnishings[0].objectVersion, 3);
  assert.equal(exportedDoc.furnishings[0].transform.gridX, 2); // 1.0m / 0.5m
  assert.equal(exportedDoc.furnishings[0].transform.gridZ, 2);

  const coopSnap = builder.exportCoopFurnishingSnapshot();
  const bridgedDoc = layoutService.fromPremisesCoopSnapshot(coopSnap, {
    plotId: plot.plotId,
    worldId: plot.worldId,
    roomDimensionsM: samplePremises.interiorDimensionsM,
  });
  assert.equal(validatePlotLocalDocument(bridgedDoc).ok, true);
  const roundTripSnap = layoutService.toPremisesCoopSnapshot(bridgedDoc, {
    premisesId: samplePremises.id,
  });
  assert.equal(roundTripSnap.placements.length, 1);
  assert.equal(roundTripSnap.placements[0].gridX, 1.0);
  assert.equal(roundTripSnap.placements[0].rotationDeg, 90);
});

test('3. C7 Tier 1-to-3 territory building progression, prerequisites, budgets & 0.5m non-overlap', () => {
  const layoutService = new PlotLayoutService();
  const upgradeService = new TerritoryUpgradeService({
    plotLayoutService: layoutService,
    enforceManorTierGate: true,
  });

  // 3.1 Verify all 9 canonical upgrade lines have valid 1->2->3 monotonic chains
  const audit = upgradeService.auditAllCanonicalUpgradeChains();
  assert.equal(
    audit.ok,
    true,
    `Monotonicity audit failed: ${JSON.stringify(audit.reports, null, 2)}`
  );
  assert.equal(CANONICAL_TERRITORY_UPGRADE_LINE_IDS.length, 9);
  for (const chain of Object.values(listTerritoryUpgradeLines())) {
    let previous;
    for (const kit of chain) {
      const visual = TERRITORY_TOWN_KIT_ENTRIES.find((entry) => entry.id === kit.visualKitId);
      const registered = upgradeService.getKit(kit.assetId);
      assert.deepEqual(registered.bounds, kit.bounds, kit.assetId);
      assert.deepEqual(registered.footprintM, kit.footprintM, kit.assetId);
      assert.deepEqual(kit.assetBounds, visual.bounds, kit.assetId);
      for (const axis of ['x', 'z']) {
        for (const required of [visual.bounds, previous].filter(Boolean)) {
          assert.ok(kit.bounds.min[axis] <= required.min[axis], `${kit.assetId} min ${axis}`);
          assert.ok(kit.bounds.max[axis] >= required.max[axis], `${kit.assetId} max ${axis}`);
        }
      }
      previous = kit.bounds;
    }
  }

  const plot = createPlotInstance({
    plotId: createPlotId({ deterministicSeed: 'plot_upgrade_01' }),
    worldId: createWorldId({ deterministicSeed: 'world_upgrade_01' }),
    ownerPassportId: createPassportId({ deterministicSeed: 'pass_lord_01' }),
    localBounds: { min: { x: -45, y: -5, z: -45 }, max: { x: 45, y: 25, z: 45 } },
  });

  const richBudget = {
    goldGp: 50000,
    timberUnits: 5000,
    stoneUnits: 5000,
    ironUnits: 5000,
  };

  // 3.2 Reject direct Tier-2 or Tier-3 placement on empty ground
  const skipConstruct = upgradeService.constructBuilding(plot, {
    assetId: 'c7_town_lord_manor_t2',
    localPos: { x: 0, y: 0, z: 0 },
    budget: richBudget,
  });
  assert.equal(skipConstruct.ok, false);
  assert.equal(skipConstruct.code, 'TIER_REQUIRES_PROGRESSIVE_UPGRADE');

  // 3.3 Reject construction when gold or materials are insufficient (zero side effects)
  const poorGold = { goldGp: 10, timberUnits: 200, stoneUnits: 200, ironUnits: 200 };
  const failGold = upgradeService.constructBuilding(plot, {
    upgradeLineId: 'lord_manor',
    localPos: { x: 0, y: 0, z: 0 },
    budget: poorGold,
  });
  assert.equal(failGold.ok, false);
  assert.equal(failGold.code, 'INSUFFICIENT_GOLD_BUDGET');
  assert.equal(poorGold.goldGp, 10);
  assert.equal(plot.layout.buildings.length, 0);

  const poorTimber = { goldGp: 500, timberUnits: 2, stoneUnits: 200, ironUnits: 200 };
  const failMat = upgradeService.constructBuilding(plot, {
    upgradeLineId: 'lord_manor',
    localPos: { x: 0, y: 0, z: 0 },
    budget: poorTimber,
  });
  assert.equal(failMat.ok, false);
  assert.equal(failMat.code, 'INSUFFICIENT_CONSTRUCTION_MATERIALS');
  assert.equal(plot.layout.buildings.length, 0);

  // 3.4 Construct all 9 canonical lines spaced cleanly across the 90m x 90m territory plot
  const siteCoords = [
    { line: 'lord_manor', x: -24, z: -24 },
    { line: 'granary_barn', x: 0, z: -24 },
    { line: 'lumber_mill', x: 24, z: -24 },
    { line: 'stone_quarry', x: -24, z: 0 },
    { line: 'town_tavern', x: 0, z: 0 },
    { line: 'adventurer_branch', x: 24, z: 0 },
    { line: 'defense_wall_tower', x: -24, z: 24 },
    { line: 'market_district', x: 0, z: 24 },
    { line: 'artisan_housing', x: 24, z: 24 },
  ];

  for (const site of siteCoords) {
    const res = upgradeService.constructBuilding(plot, {
      upgradeLineId: site.line,
      placementId: `b_${site.line}`,
      localPos: { x: site.x, y: 0, z: site.z },
      budget: richBudget,
    });
    assert.equal(res.ok, true, `Failed T1 construct for ${site.line}: ${JSON.stringify(res)}`);
    assert.equal(res.tier, 1);
  }

  // 3.5 Reject overlapping building placement on occupied 0.5m cells
  const overlapAttempt = upgradeService.constructBuilding(plot, {
    upgradeLineId: 'granary_barn',
    placementId: 'b_overlap',
    localPos: { x: 1.0, y: 0, z: 0.5 }, // collides with town_tavern at (0, 0)
    budget: richBudget,
  });
  assert.equal(overlapAttempt.ok, false);
  assert.equal(overlapAttempt.code, 'BUILDING_FOOTPRINT_OVERLAP');

  // 3.6 Reject skipping Tier 1 -> Tier 3 directly
  const skipT3 = upgradeService.upgradeBuilding(plot, {
    placementId: 'b_lord_manor',
    targetTier: 3,
    budget: richBudget,
  });
  assert.equal(skipT3.ok, false);
  assert.equal(skipT3.code, 'UPGRADE_PREREQUISITE_TIER_MISSING');

  // 3.7 Enforce Manor Tier Cap: cannot upgrade Tavern to T2 while Manor is still T1
  const blockedByManorCap = upgradeService.upgradeBuilding(plot, {
    placementId: 'b_town_tavern',
    budget: richBudget,
  });
  assert.equal(blockedByManorCap.ok, false);
  assert.equal(blockedByManorCap.code, 'MANOR_TIER_CAP_REQUIRED');

  // 3.8 Upgrade Lord Manor T1 -> T2 -> T3, then upgrade all other 8 buildings T1 -> T2 -> T3
  const statsT1 = upgradeService.computePlotTerritoryStats(plot);
  const manorT2 = upgradeService.upgradeBuilding(plot, {
    placementId: 'b_lord_manor',
    budget: richBudget,
  });
  assert.equal(manorT2.ok, true);
  assert.equal(manorT2.newTier, 2);

  for (const site of siteCoords) {
    if (site.line === 'lord_manor') continue;
    const up2 = upgradeService.upgradeBuilding(plot, {
      placementId: `b_${site.line}`,
      upgradeLineId: site.line,
      budget: richBudget,
    });
    assert.equal(up2.ok, true, `Failed T2 upgrade for ${site.line}: ${JSON.stringify(up2)}`);
    assert.equal(up2.newTier, 2);
  }
  const statsT2 = upgradeService.computePlotTerritoryStats(plot);

  const manorT3 = upgradeService.upgradeBuilding(plot, {
    placementId: 'b_lord_manor',
    budget: richBudget,
  });
  assert.equal(manorT3.ok, true);
  assert.equal(manorT3.newTier, 3);

  for (const site of siteCoords) {
    if (site.line === 'lord_manor') continue;
    const up3 = upgradeService.upgradeBuilding(plot, {
      placementId: `b_${site.line}`,
      upgradeLineId: site.line,
      budget: richBudget,
    });
    assert.equal(up3.ok, true, `Failed T3 upgrade for ${site.line}: ${JSON.stringify(up3)}`);
    assert.equal(up3.newTier, 3);
  }
  const statsT3 = upgradeService.computePlotTerritoryStats(plot);

  // Verify strict monotonic growth across T1 -> T2 -> T3 settlement totals
  assert.ok(statsT1.totalResidentBeds < statsT2.totalResidentBeds && statsT2.totalResidentBeds < statsT3.totalResidentBeds);
  assert.ok(statsT1.totalJobSlots < statsT2.totalJobSlots && statsT2.totalJobSlots < statsT3.totalJobSlots);
  assert.ok(statsT1.totalStorageCapacitySlots < statsT2.totalStorageCapacitySlots && statsT2.totalStorageCapacitySlots < statsT3.totalStorageCapacitySlots);
  assert.ok(statsT1.totalFunctionalSlots < statsT2.totalFunctionalSlots && statsT2.totalFunctionalSlots < statsT3.totalFunctionalSlots);
  assert.ok(statsT1.totalDefenseRating < statsT2.totalDefenseRating && statsT2.totalDefenseRating < statsT3.totalDefenseRating);
  assert.equal(statsT3.settlementTier, 3);
  assert.equal(validatePlotLocalDocument(plot.layout).ok, true);

  // The T3 granary's facade recedes. Another T1 would clear its mesh at
  // the next grid line but still encroach on the original granary's plot.
  const granary = plot.layout.buildings.find((b) => b.placementId === 'b_granary_barn');
  const [starter, , final] = upgradeService.getUpgradeChain('granary_barn');
  const edge = Math.ceil(final.assetBounds.max.z / PLOT_GRID_SIZE_M);
  const offset = edge - Math.floor(starter.assetBounds.min.z / PLOT_GRID_SIZE_M);
  const { x, z } = granary.transform.localPos;
  const beforeAttempt = { ...richBudget };
  const encroachment = upgradeService.constructBuilding(plot, {
    upgradeLineId: 'granary_barn',
    placementId: 'encroaching_granary',
    localPos: { x, y: 0, z: z + offset * PLOT_GRID_SIZE_M },
    budget: richBudget,
  });
  assert.equal(encroachment.code, 'BUILDING_FOOTPRINT_OVERLAP');
  assert.equal(encroachment.collidingPlacementId, granary.placementId);
  assert.deepEqual(richBudget, beforeAttempt);
  assert.equal(
    computeRequiredFootprintCells([granary]).depth,
    Math.ceil((final.bounds.max.z - final.bounds.min.z) / PLOT_GRID_SIZE_M)
  );

  // Beyond max tier is cleanly rejected
  const overMax = upgradeService.upgradeBuilding(plot, {
    placementId: 'b_lord_manor',
    budget: richBudget,
  });
  assert.equal(overMax.ok, false);
  assert.equal(overMax.code, 'ALREADY_AT_MAX_TIER');
});

test('4. Five-level ACL, 5s cell leases, same-cell conflict partial resync & disjoint-cell parallel edits', () => {
  let simulatedNowMs = 1_700_000_000_000;
  const coordinator = new EstateVisitCoordinator({
    clockMs: () => simulatedNowMs,
    defaultLeaseTtlMs: DEFAULT_CELL_LEASE_TTL_MS,
  });

  const ownerPass = createPassportId({ deterministicSeed: 'acl_owner' });
  const visitorPass = createPassportId({ deterministicSeed: 'acl_visitor' });
  const interactPass = createPassportId({ deterministicSeed: 'acl_interactor' });
  const harvestPass = createPassportId({ deterministicSeed: 'acl_harvester' });
  const builderAPass = createPassportId({ deterministicSeed: 'acl_builder_a' });
  const builderBPass = createPassportId({ deterministicSeed: 'acl_builder_b' });
  const managerPass = createPassportId({ deterministicSeed: 'acl_manager' });

  const peerA = createPeerId({ deterministicSeed: 'peer_builder_a' });
  const peerB = createPeerId({ deterministicSeed: 'peer_builder_b' });

  const plot = createPlotInstance({
    plotId: createPlotId({ deterministicSeed: 'plot_coop_01' }),
    worldId: createWorldId({ deterministicSeed: 'world_coop_01' }),
    ownerPassportId: ownerPass,
    defaultVisitorLevel: 'visit',
    allowOfflineReadonlyVisit: true,
    localBounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 20, y: 8, z: 20 } },
  });
  coordinator.registerPlot(plot);

  // 4.1 Five-level ACL exact enforcement
  assert.deepEqual(TERRITORY_PERMISSION_LEVELS, ['visit', 'interact', 'harvest', 'build', 'manage']);
  assert.equal(coordinator.grantPermissionTier(plot.plotId, ownerPass, interactPass, 'Interact').ok, true);
  assert.equal(coordinator.grantPermissionTier(plot.plotId, ownerPass, harvestPass, 'Harvest').ok, true);
  assert.equal(coordinator.grantPermissionTier(plot.plotId, ownerPass, builderAPass, 'Build').ok, true);
  assert.equal(coordinator.grantPermissionTier(plot.plotId, ownerPass, builderBPass, 'Build').ok, true);
  assert.equal(coordinator.grantPermissionTier(plot.plotId, ownerPass, managerPass, 'Manage').ok, true);

  // Visitor: Visit=true, Interact=false
  assert.equal(coordinator.authorizeAction(plot.plotId, visitorPass, 'enter_plot').allowed, true);
  assert.equal(coordinator.authorizeAction(plot.plotId, visitorPass, 'use_public_facility').allowed, false);
  // Interact: Interact=true, Harvest=false
  assert.equal(coordinator.authorizeAction(plot.plotId, interactPass, 'use_public_facility').allowed, true);
  assert.equal(coordinator.authorizeAction(plot.plotId, interactPass, 'harvest_authorized_field').allowed, false);
  // Harvest: Harvest=true, Build=false
  assert.equal(coordinator.authorizeAction(plot.plotId, harvestPass, 'harvest_authorized_field').allowed, true);
  assert.equal(coordinator.authorizeAction(plot.plotId, harvestPass, 'place').allowed, false);
  // Build: Build=true, Manage=false
  assert.equal(coordinator.authorizeAction(plot.plotId, builderAPass, 'place').allowed, true);
  assert.equal(coordinator.authorizeAction(plot.plotId, builderAPass, 'manage_shop').allowed, false);
  // Manage: all 5 levels allowed
  assert.equal(coordinator.authorizeAction(plot.plotId, managerPass, 'manage_shop').allowed, true);
  assert.equal(coordinator.authorizeAction(plot.plotId, managerPass, 'access_storage').allowed, true);

  // 4.2 Reject any attempt to upload full-plot replacement
  const fullOverwrite = coordinator.applyEditCommand(
    {
      plotId: plot.plotId,
      commandId: 'cmd_evil_overwrite',
      basePlotRevision: 0,
      targetCells: [],
      expectedObjectVersion: 0,
      operation: 'place',
      layout: plot.layout,
    },
    { actorPassportId: builderAPass, actorPeerId: peerA }
  );
  assert.equal(fullOverwrite.ok, false);
  assert.equal(fullOverwrite.code, 'FULL_PLOT_OVERWRITE_FORBIDDEN');

  // 4.3 Parallel editing on DISJOINT grid regions from the SAME basePlotRevision = 0
  const baseRev0 = plot.layout.plotRevision;
  const leaseA = coordinator.acquireCellLease({
    plotId: plot.plotId,
    holderPassportId: builderAPass,
    holderPeerId: peerA,
    cells: [{ gridX: 4, gridZ: 4, floorId: 0 }],
  });
  const leaseB = coordinator.acquireCellLease({
    plotId: plot.plotId,
    holderPassportId: builderBPass,
    holderPeerId: peerB,
    cells: [{ gridX: 28, gridZ: 28, floorId: 0 }],
  });
  assert.equal(leaseA.ok, true);
  assert.equal(leaseB.ok, true);
  assert.equal(leaseA.lease.expiresAtMs - leaseA.lease.acquiredAtMs, 5000);

  // Builder A places stool at (2.25m, 2.25m) -> cell (4, 4)
  const editA = coordinator.applyEditCommand(
    {
      plotId: plot.plotId,
      commandId: 'cmd_place_a_1',
      basePlotRevision: baseRev0,
      targetCells: [{ gridX: 4, gridZ: 4, floorId: 0 }],
      expectedObjectVersion: 0,
      operation: 'place',
      placement: {
        placementId: 'stool_west',
        assetId: 'custom_wooden_stool',
        kind: 'furnishing',
        objectVersion: 1,
        transform: {
          localPos: { x: 2.25, y: 0, z: 2.25 },
          localYawRad: 0,
          floorId: 0,
          gridX: 4,
          gridZ: 4,
        },
      },
    },
    { actorPassportId: builderAPass, actorPeerId: peerA }
  );
  assert.equal(editA.ok, true);
  assert.equal(editA.plotRevision, 1);

  // Builder B concurrently submits edit with the SAME basePlotRevision = 0 on disjoint cell (28, 28) -> SUCCEEDS!
  const editB = coordinator.applyEditCommand(
    {
      plotId: plot.plotId,
      commandId: 'cmd_place_b_1',
      basePlotRevision: baseRev0,
      targetCells: [{ gridX: 28, gridZ: 28, floorId: 0 }],
      expectedObjectVersion: 0,
      operation: 'place',
      placement: {
        placementId: 'lantern_east',
        assetId: 'custom_brass_lantern',
        kind: 'furnishing',
        objectVersion: 1,
        transform: {
          localPos: { x: 14.25, y: 0, z: 14.25 },
          localYawRad: 0,
          floorId: 0,
          gridX: 28,
          gridZ: 28,
        },
      },
    },
    { actorPassportId: builderBPass, actorPeerId: peerB }
  );
  assert.equal(editB.ok, true);
  assert.equal(editB.plotRevision, 2);
  assert.equal(plot.layout.furnishings.length, 2);

  // 4.4 Same-cell conflict #1: active 5s lease blocks Builder B on cell (4, 4), and renewal extends TTL
  simulatedNowMs += 3000;
  const renewedA = coordinator.renewCellLease({
    plotId: plot.plotId,
    leaseId: leaseA.lease.leaseId,
    holderPassportId: builderAPass,
    holderPeerId: peerA,
  });
  assert.equal(renewedA.ok, true);

  const leaseBlocked = coordinator.applyEditCommand(
    {
      plotId: plot.plotId,
      commandId: 'cmd_b_collide_active_lease',
      basePlotRevision: 2,
      targetCells: [{ gridX: 4, gridZ: 4, floorId: 0 }],
      expectedObjectVersion: 1,
      operation: 'recolor',
      placement: {
        placementId: 'stool_west',
        assetId: 'custom_wooden_stool',
        kind: 'furnishing',
        dyeChannels: { primary: 'crimson' },
      },
    },
    { actorPassportId: builderBPass, actorPeerId: peerB }
  );
  assert.equal(leaseBlocked.ok, false);
  assert.equal(leaseBlocked.code, 'CELL_LEASE_CONFLICT');
  assert.equal(leaseBlocked.resyncDelta.resyncScope, 'affected_cells_only');
  assert.equal(leaseBlocked.resyncDelta.authoritativeFurnishingsInCells.length, 1);
  assert.equal(leaseBlocked.resyncDelta.authoritativeFurnishingsInCells[0].placementId, 'stool_west');

  // 4.5 Advance past 5s lease expiry (5001ms), Builder A upgrades `stool_west` to objectVersion=2,
  // while Builder B submits a stale edit (`basePlotRevision: 2, expectedObjectVersion: 1`) -> rejected with partial resync!
  simulatedNowMs += 5001;
  const editA2 = coordinator.applyEditCommand(
    {
      plotId: plot.plotId,
      commandId: 'cmd_a_recolor_stool',
      basePlotRevision: 2,
      targetCells: [{ gridX: 4, gridZ: 4, floorId: 0 }],
      expectedObjectVersion: 1,
      operation: 'recolor',
      placement: {
        placementId: 'stool_west',
        assetId: 'custom_wooden_stool',
        kind: 'furnishing',
        dyeChannels: { primary: 'cobalt_blue' },
      },
    },
    { actorPassportId: builderAPass, actorPeerId: peerA }
  );
  assert.equal(editA2.ok, true);
  assert.equal(editA2.placement.objectVersion, 2);

  const staleB = coordinator.applyEditCommand(
    {
      plotId: plot.plotId,
      commandId: 'cmd_b_stale_version',
      basePlotRevision: 2,
      targetCells: [{ gridX: 4, gridZ: 4, floorId: 0 }],
      expectedObjectVersion: 1,
      operation: 'rotate',
      placement: {
        placementId: 'stool_west',
        assetId: 'custom_wooden_stool',
        kind: 'furnishing',
        transform: { localYawRad: Math.PI * 0.5 },
      },
    },
    { actorPassportId: builderBPass, actorPeerId: peerB }
  );
  assert.equal(staleB.ok, false);
  assert.equal(staleB.code, 'OPTIMISTIC_VERSION_CONFLICT');
  assert.equal(staleB.resyncDelta.resyncScope, 'affected_cells_only');
  // Scoped resync ONLY returns `stool_west` at (4, 4), NOT `lantern_east` at (28, 28)!
  assert.deepEqual(
    staleB.resyncDelta.authoritativeFurnishingsInCells.map((f) => f.placementId),
    ['stool_west']
  );

  // Builder B recovers using the partial resync delta (basePlotRevision=3, expectedObjectVersion=2) -> succeeds!
  const recoveredB = coordinator.applyEditCommand(
    {
      plotId: plot.plotId,
      commandId: 'cmd_b_recovered_rotate',
      basePlotRevision: staleB.resyncDelta.currentPlotRevision,
      targetCells: [{ gridX: 4, gridZ: 4, floorId: 0 }],
      expectedObjectVersion: staleB.resyncDelta.authoritativeFurnishingsInCells[0].objectVersion,
      operation: 'rotate',
      placement: {
        placementId: 'stool_west',
        assetId: 'custom_wooden_stool',
        kind: 'furnishing',
        transform: { localYawRad: Math.PI * 0.5 },
      },
    },
    { actorPassportId: builderBPass, actorPeerId: peerB }
  );
  assert.equal(recoveredB.ok, true);
  assert.equal(recoveredB.placement.objectVersion, 3);

  // 4.6 Offline friend visit exports read-only snapshot and blocks mutating edits
  coordinator.publishOfflineSnapshot(plot.plotId, { nowUtc: '2026-12-14T00:00:00.000Z' });
  const offlineVisit = coordinator.startVisitSession({
    plotId: plot.plotId,
    visitorPassportId: builderAPass,
    visitorPeerId: peerA,
    hostOnline: false,
    nowUtc: '2026-12-14T01:00:00.000Z',
  });
  assert.equal(offlineVisit.ok, true);
  assert.equal(offlineVisit.session.mode, 'offline_readonly_snapshot');
  assert.deepEqual(offlineVisit.session.effectivePermissions, ['visit']);
  assert.equal(offlineVisit.offlineSnapshot.readonly, true);

  const blockedOfflineEdit = coordinator.applyEditCommand(
    {
      plotId: plot.plotId,
      commandId: 'cmd_offline_forbidden',
      basePlotRevision: 4,
      targetCells: [{ gridX: 10, gridZ: 10, floorId: 0 }],
      expectedObjectVersion: 0,
      operation: 'place',
      placement: {
        placementId: 'offline_chair',
        assetId: 'custom_wooden_stool',
        kind: 'furnishing',
        objectVersion: 1,
        transform: { localPos: { x: 5.25, y: 0, z: 5.25 }, localYawRad: 0, floorId: 0, gridX: 10, gridZ: 10 },
      },
    },
    {
      actorPassportId: builderAPass,
      actorPeerId: peerA,
      visitSessionId: offlineVisit.session.visitSessionId,
    }
  );
  assert.equal(blockedOfflineEdit.ok, false);
  assert.equal(blockedOfflineEdit.code, 'OFFLINE_SNAPSHOT_READONLY');
});

test('5. PortableBlueprint 100% live-asset stripping, passport storage & cross-world rotated re-siting', () => {
  const layoutService = new PlotLayoutService();
  const upgradeService = new TerritoryUpgradeService({ plotLayoutService: layoutService });
  const blueprintService = new PortableBlueprintService({
    plotLayoutService: layoutService,
    territoryUpgradeService: upgradeService,
  });

  const authorPass = createPassportId({ deterministicSeed: 'bp_author_pass' });
  const profileId = createProfileId({ deterministicSeed: 'bp_author_prof' });
  const homeWorldId = createWorldId({ deterministicSeed: 'world_home_alpha' });
  const targetWorldId = createWorldId({ deterministicSeed: 'world_friend_beta' });
  const homePlotId = createPlotId({ deterministicSeed: 'plot_home_alpha' });

  const homePlot = createPlotInstance({
    plotId: homePlotId,
    worldId: homeWorldId,
    ownerPassportId: authorPass,
    origin: { x: -320, y: 15, z: 410 },
    yawRad: 0,
    localBounds: { min: { x: -30, y: -4, z: -30 }, max: { x: 30, y: 24, z: 30 } },
    signageAndMenu: {
      signboardTextKey: '晨星暖炉铁砧坊',
      menuRecipeIds: ['dish_roast_boar', 'dish_barley_ale'],
      themeId: 'tavern_hearth_oak',
    },
    // Populate live world-bound assets that MUST NEVER leak into PortableBlueprint!
    storageContainerIds: ['chest_vault_01', 'granary_bin_02'],
    residentNpcIds: ['npc_steward_bram', 'npc_cook_mira'],
    cropStates: [{ bedId: 'crop_1', cropId: 'golden_wheat', stage: 'mature', yieldCount: 24 }],
    livestockStates: [{ penId: 'pen_1', speciesId: 'wool_sheep', headCount: 6 }],
  });

  const homeBudget = { goldGp: 10000, timberUnits: 1000, stoneUnits: 1000, ironUnits: 1000 };
  upgradeService.constructBuilding(homePlot, {
    upgradeLineId: 'lord_manor',
    placementId: 'home_manor',
    localPos: { x: -10, y: 0, z: 0 },
    dyeChannels: { primary: 'slate_blue', secondary: 'warm_gold' },
    materialSchemeId: 'mat_morningstar_ashlar',
    budget: homeBudget,
  });
  // Upgrade manor to Tier 2 so cumulative T1+T2 cost recalculation is exercised!
  upgradeService.upgradeBuilding(homePlot, {
    placementId: 'home_manor',
    budget: homeBudget,
  });

  const furnSample = FURNISHING_LIST[0];
  homePlot.layout.furnishings.push({
    placementId: 'home_counter_1',
    assetId: furnSample.id,
    kind: 'furnishing',
    objectVersion: 2,
    dyeChannels: { primary: 'amber_varnish' },
    materialSchemeId: 'mat_polished_oak',
    transform: {
      localPos: { x: 6.5, y: 0, z: 3.0 },
      localYawRad: Math.PI * 0.5,
      floorId: 0,
      gridX: 13,
      gridZ: 6,
    },
  });

  // Also simulate dirty live properties injected onto source object & furnishing
  const dirtySource = {
    ...homePlot,
    inventory: [{ itemId: 'veinsilver_ingot', quantity: 99 }],
    goldGp: 88888,
    hiredStaff: ['staff_clerk_01'],
    landDeed: { deedId: 'deed_home_alpha_01', worldId: homeWorldId },
    layout: {
      ...homePlot.layout,
      furnishings: [
        {
          ...homePlot.layout.furnishings[0],
          stockedMerchandise: [{ itemId: 'healing_draught', quantity: 12 }],
        },
      ],
    },
  };

  const packed = blueprintService.packBlueprint(dirtySource, {
    authorPassportId: authorPass,
    name: '暖炉石砌庄园蓝图',
    deterministicSeed: 'bp_hearth_manor_v1',
    createdAtUtc: '2026-12-14T02:00:00.000Z',
  });
  assert.equal(packed.ok, true);

  const bp = packed.blueprint;
  assert.equal(bp.excludesLiveAssets, true);
  assert.equal(bp.coordinateSpace, 'plot_local');
  assert.equal(bp.gridSizeM, 0.5);
  assert.equal(validatePlotLocalDocument(bp).ok, true);
  assert.equal(validatePortableBlueprint(bp).ok, true);

  // Verify 100% of live assets & land deeds were stripped
  for (const forbidden of [
    'inventory',
    'gold',
    'goldGp',
    'crops',
    'cropStates',
    'livestock',
    'livestockStates',
    'residentNpcIds',
    'storageContainerIds',
    'hiredStaff',
    'landDeed',
    'origin',
    'worldId',
  ]) {
    assert.equal(forbidden in bp, false, `Live field "${forbidden}" leaked into PortableBlueprint!`);
  }
  assert.equal('stockedMerchandise' in bp.furnishings[0], false);

  // Verify design data WAS preserved intact
  assert.equal(bp.buildings.length, 1);
  assert.equal(bp.buildings[0].assetId, 'c7_town_lord_manor_t2');
  assert.deepEqual(bp.buildings[0].dyeChannels, { primary: 'slate_blue', secondary: 'warm_gold' });
  assert.equal(bp.furnishings.length, 1);
  assert.deepEqual(bp.signageAndMenu, {
    signboardTextKey: '晨星暖炉铁砧坊',
    menuRecipeIds: ['dish_roast_boar', 'dish_barley_ale'],
    themeId: 'tavern_hearth_oak',
  });
  assert.ok(bp.materialPaletteIds.includes('mat_morningstar_ashlar'));

  // Verify tampered blueprints with injected live assets or nested stock are strictly rejected
  const tamperedRoot = { ...bp, goldGp: 500 };
  assert.equal(validatePlotLocalDocument(tamperedRoot).ok, false);
  const tamperedNested = {
    ...bp,
    furnishings: [{ ...bp.furnishings[0], stockedMerchandise: [{ itemId: 'dupe', quantity: 99 }] }],
  };
  assert.equal(validatePortableBlueprint(tamperedNested).ok, false);

  // Store blueprint in CharacterPassport.possessions.packedBlueprints
  const mockPassport = {
    version: 1,
    passportId: authorPass,
    profileId,
    revision: 1,
    progression: { blueprintIds: [] },
    possessions: { packedBlueprints: [] },
  };
  const stored = blueprintService.storeBlueprintOnPassport(mockPassport, bp);
  assert.equal(stored.ok, true);
  assert.equal(mockPassport.possessions.packedBlueprints.length, 1);
  assert.ok(mockPassport.progression.blueprintIds.includes(bp.blueprintId));

  // Quote & re-site blueprint in foreign `targetWorldId` rotated by -90 degrees (-PI/2)
  const quoteRes = blueprintService.quoteResiteCost(bp, {
    landDeedCostGp: 300,
    regionalPriceMultiplier: 1.2,
  });
  assert.equal(quoteRes.ok, true);
  // Cumulative T1 (180 GP) + T2 (460 GP) = 640 GP * 1.2 = 768 GP building cost + 360 GP land + furnishing cost
  assert.equal(quoteRes.quote.landDeedCostGp, 360);
  assert.equal(quoteRes.quote.buildingConstructionGoldGp, 768);
  assert.ok(quoteRes.quote.totalGoldGp > 1128);
  assert.equal(quoteRes.quote.timberUnits, 40 + 65); // T1 + T2 cumulative timber

  // Reject underfunded wallet in target world
  const brokeWallet = { goldGp: 200, timberUnits: 500, stoneUnits: 500, ironUnits: 500 };
  const underfunded = blueprintService.resiteBlueprintInWorld(bp, {
    worldId: targetWorldId,
    ownerPassportId: authorPass,
    origin: { x: 820, y: 18, z: -410 },
    yawRad: -Math.PI * 0.5,
    landDeedCostGp: 300,
    regionalPriceMultiplier: 1.2,
    wallet: brokeWallet,
  });
  assert.equal(underfunded.ok, false);
  assert.equal(underfunded.code, 'INSUFFICIENT_RESITE_BUDGET');
  assert.equal(brokeWallet.goldGp, 200);

  // Succeed with funded wallet at rotated foreign site
  const targetWallet = { goldGp: 5000, timberUnits: 500, stoneUnits: 500, ironUnits: 500 };
  const resited = blueprintService.resiteBlueprintInWorld(bp, {
    worldId: targetWorldId,
    ownerPassportId: authorPass,
    origin: { x: 820, y: 18, z: -410 },
    yawRad: -Math.PI * 0.5,
    landDeedCostGp: 300,
    regionalPriceMultiplier: 1.2,
    wallet: targetWallet,
  });
  assert.equal(resited.ok, true);
  assert.equal(targetWallet.goldGp, 5000 - quoteRes.quote.totalGoldGp);
  assert.equal(targetWallet.timberUnits, 500 - quoteRes.quote.timberUnits);

  const newPlot = resited.plotInstance;
  assert.notEqual(newPlot.plotId, homePlot.plotId);
  assert.equal(newPlot.worldId, targetWorldId);
  assert.equal(
    validateDecoupledIdentityBundle({
      profileId,
      passportId: authorPass,
      worldId: targetWorldId,
      plotId: newPlot.plotId,
      blueprintId: bp.blueprintId,
    }).ok,
    true
  );

  // Verify zero live assets copied into the foreign world plot
  assert.deepEqual(newPlot.storageContainerIds, []);
  assert.deepEqual(newPlot.residentNpcIds, []);
  assert.deepEqual(newPlot.cropStates, []);
  assert.deepEqual(newPlot.livestockStates, []);
  // Home world plot retains its original live residents, storage, crops, and livestock untouched!
  assert.equal(homePlot.residentNpcIds.length, 2);
  assert.equal(homePlot.cropStates.length, 1);
  assert.equal(homePlot.livestockStates.length, 1);

  // Verify rotated world transform of `home_manor` (local x=-10, z=0 rotated -90 deg around (820, 18, -410) -> world x=820, z=-420)
  const resitedManorWorld = resited.worldSpatialBundle.worldBuildings[0].worldTransform;
  assert.ok(Math.abs(resitedManorWorld.worldPos.x - 820) < 1e-4);
  assert.ok(Math.abs(resitedManorWorld.worldPos.y - 18) < 1e-4);
  assert.ok(Math.abs(resitedManorWorld.worldPos.z - -420) < 1e-4);

  // 5.2 Branch shop blueprint export & foreign premises commissioning via TerritoryBranchDeedBridge
  const managerHome = new LeasablePremisesAndShopkeepingManager3D();
  const premId = LEASABLE_PREMISES_LIST[0].id;
  managerHome.leaseContracts.set(premId, {
    premisesId: premId,
    active: true,
    customSignboardTitleZh: '长湾锻铁分号',
    archetypeMode: 'smith_workshop',
    strongboxPendingGoldGp: 4200,
    remainingPaidDays: 14,
    ledgerHistory: [],
  });
  const { builder: homeShopBuilder } = managerHome._ensureInteriorAndStaffDirector(premId);
  const placedRack = homeShopBuilder.placeFurnishing(furnSample.id, 1.5, 1.5, 180, {
    customPlacementId: 'branch_rack_01',
    dyeChannels: { primary: 'ebony_stain' },
    ignoreActorOccupancy: true,
  });
  assert.equal(placedRack.ok, true);

  const bridgeHome = new TerritoryBranchDeedBridge({
    premisesManager: managerHome,
    blueprintService,
  });
  const exportedBranchBp = bridgeHome.exportBranchBlueprintFromPremises(premId, {
    authorPassportId: authorPass,
    worldId: homeWorldId,
    name: '长湾锻铁分店蓝图',
    deterministicSeed: 'bp_branch_shop_01',
  });
  assert.equal(exportedBranchBp.ok, true);
  assert.equal(exportedBranchBp.blueprint.excludesLiveAssets, true);

  // Commission onto a freshly leased branch premises in a second manager (foreign world)
  const managerForeign = new LeasablePremisesAndShopkeepingManager3D();
  managerForeign.leaseContracts.set(premId, {
    premisesId: premId,
    active: true,
    customSignboardTitleZh: '默认空铺',
    archetypeMode: 'auto',
    strongboxPendingGoldGp: 0,
    remainingPaidDays: 7,
    ledgerHistory: [],
  });
  const bridgeForeign = new TerritoryBranchDeedBridge({
    premisesManager: managerForeign,
    blueprintService,
  });
  const branchWallet = { goldGp: 1000 };
  const commissioned = bridgeForeign.commissionBranchShopFromBlueprint({
    premisesId: premId,
    blueprint: exportedBranchBp.blueprint,
    actorPassportId: authorPass,
    wallet: branchWallet,
  });
  assert.equal(commissioned.ok, true);
  assert.equal(commissioned.restoredFurnishingCount, 1);
  assert.ok(branchWallet.goldGp < 1000);
  // Signboard & theme transferred, while home strongbox gold (4200 GP) NEVER copied!
  assert.equal(managerForeign.leaseContracts.get(premId).customSignboardTitleZh, '长湾锻铁分号');
  assert.equal(managerForeign.leaseContracts.get(premId).strongboxPendingGoldGp, 0);

  managerHome.dispose();
  managerForeign.dispose();
});
