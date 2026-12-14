/**
 * @file tests/packs/premises/premises.test.js
 * Unit, architectural relief, V2 VoxelCraftKernel, and contract verification suite for
 * `pack_c1_premises_leasable_blueprints` (18 artisan V2 micro-voxel leasable commercial shops,
 * 6 specialty shops, riverside taverns, blast smithies, residential courtyard cottages,
 * harbor warehouses, coaching inns, subterranean river posts, and suburban vineyard manors).
 *
 * Run with:
 *   node --test tests/packs/premises/premises.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  validateAssetPackDescriptor,
  validateTextHygiene,
  validateNoSmoothPrimitives,
} from '../../../src/contracts/validators.js';
import {
  LEASABLE_PREMISES_CATEGORY_LIST,
  LEASABLE_PREMISES_MIN_WEEKLY_RENT_GP,
  LEASABLE_PREMISES_MAX_WEEKLY_RENT_GP,
  LeasablePremisesArchetypeBase,
  PlaceableInteriorFurnishingBase,
  HiredNpcStaffContractBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import {
  PackRegistry,
  PackLoader,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/index.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

import defaultPack, {
  pack,
  NINE_CANONICAL_POLITY_IDS,
  PREMISES_BLUEPRINT_SPECS,
  SHARED_PREMISES_MATERIAL_KEYS,
} from '../../../src/content/packs/premises/index.js';
import {
  isCompactHarborFishWarehouse,
  stampPremisesVoxelGrid,
} from '../../../src/content/packs/premises/premisesGreedyVoxelBuilder.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PREMISES_PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/premises');

const EXPECTED_BLUEPRINTS = Object.freeze([
  // 1-12: Preserved & deep-refactored C1 blueprints
  {
    id: 'c1_prem_bridgehead_stone_general_shop',
    prefix: 'c1_prem_',
    category: 'street_general_shop',
    weeklyRentGp: 46,
    stories: 1,
    topology: 'L_wing',
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_canal_hearth_two_story_tavern',
    prefix: 'c1_prem_',
    category: 'riverside_tavern',
    weeklyRentGp: 88,
    stories: 2,
    topology: 'jettied_upper',
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_copperanvil_blast_smithy_workshop',
    prefix: 'c1_prem_',
    category: 'smithy_workshop',
    weeklyRentGp: 76,
    stories: 1,
    topology: 'L_wing',
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_mistfen_skylight_apothecary_lab',
    prefix: 'c1_prem_',
    category: 'apothecary_lab',
    weeklyRentGp: 68,
    stories: 1,
    topology: 'L_wing',
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_sunmeadow_walled_courtyard_cottage',
    prefix: 'c1_prem_',
    category: 'courtyard_cottage',
    weeklyRentGp: 28,
    stories: 1,
    topology: 'courtyard_cloister',
    isCommercialAllowed: false,
  },
  {
    id: 'c1_prem_greyharbor_teak_fish_warehouse',
    prefix: 'c1_prem_',
    category: 'harbor_fish_warehouse',
    weeklyRentGp: 64,
    stories: 1,
    topology: 'T_junction',
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_royal_road_coaching_inn_yard',
    prefix: 'c1_prem_',
    category: 'roadside_coaching_inn',
    weeklyRentGp: 112,
    stories: 2,
    topology: 'L_wing',
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_karst_wharf_subterranean_post',
    prefix: 'c1_prem_',
    category: 'subterranean_river_post',
    weeklyRentGp: 54,
    stories: 1,
    topology: 'L_wing',
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_emeraldbough_silk_florist_pavilion',
    prefix: 'c1_prem_',
    category: 'street_general_shop',
    weeklyRentGp: 82,
    stories: 1,
    topology: 'T_junction',
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_ironthorn_fur_armory_trading_hall',
    prefix: 'c1_prem_',
    category: 'smithy_workshop',
    weeklyRentGp: 72,
    stories: 1,
    topology: 'T_junction',
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_astral_vellum_scriptorium_shop',
    prefix: 'c1_prem_',
    category: 'apothecary_lab',
    weeklyRentGp: 58,
    stories: 1,
    topology: 'L_wing',
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_vineyard_cellar_suburban_manor',
    prefix: 'c1_prem_',
    category: 'riverside_tavern',
    weeklyRentGp: 148,
    stories: 2,
    topology: 'T_junction',
    isCommercialAllowed: true,
  },
  // 13-18: New Round C5 high-recognizability specialty shop blueprints (28~120 GP/week)
  {
    id: 'c5_prem_antiquarian_vellum_bookshop',
    prefix: 'c5_prem_',
    category: 'street_general_shop',
    weeklyRentGp: 62,
    stories: 2,
    topology: 'jettied_upper',
    isCommercialAllowed: true,
  },
  {
    id: 'c5_prem_emerald_retort_alchemy_apothecarion',
    prefix: 'c5_prem_',
    category: 'apothecary_lab',
    weeklyRentGp: 78,
    stories: 1,
    topology: 'L_wing',
    isCommercialAllowed: true,
  },
  {
    id: 'c5_prem_golden_crust_brick_oven_bakery',
    prefix: 'c5_prem_',
    category: 'street_general_shop',
    weeklyRentGp: 52,
    stories: 1,
    topology: 'L_wing',
    isCommercialAllowed: true,
  },
  {
    id: 'c5_prem_indigo_loom_silk_dyeworks',
    prefix: 'c5_prem_',
    category: 'street_general_shop',
    weeklyRentGp: 94,
    stories: 2,
    topology: 'T_junction',
    isCommercialAllowed: true,
  },
  {
    id: 'c5_prem_brass_pendulum_clockmaker_shop',
    prefix: 'c5_prem_',
    category: 'smithy_workshop',
    weeklyRentGp: 108,
    stories: 2,
    topology: 'jettied_upper',
    isCommercialAllowed: true,
  },
  {
    id: 'c5_prem_sunlit_bay_florist_conservatory',
    prefix: 'c5_prem_',
    category: 'street_general_shop',
    weeklyRentGp: 44,
    stories: 1,
    topology: 'L_wing',
    isCommercialAllowed: true,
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

test('1. Contract validation: validateAssetPackDescriptor(pack) passes 100% with all 18 blueprints and 9 polities', () => {
  assert.equal(pack, defaultPack, 'Named export `pack` and `default` export must be identical');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c1_premises_leasable_blueprints');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'premises');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.baseClassesUsed, ['LeasablePremisesArchetypeBase']);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.polityIds, NINE_CANONICAL_POLITY_IDS);
  assert.equal(pack.entries.length, 18);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  for (let i = 0; i < EXPECTED_BLUEPRINTS.length; i += 1) {
    const expected = EXPECTED_BLUEPRINTS[i];
    const entry = pack.entries[i];
    assert.equal(entry.id, expected.id);
    assert.ok(entry.id.startsWith(expected.prefix), `Entry id "${entry.id}" must start with ${expected.prefix}`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith(`icon_${expected.prefix}`));
    assert.equal(entry.iconRecipe.geometryId, `geo_${entry.id}`);
    assert.equal(entry.iconRecipe.track, 'atlas');
    assert.equal(entry.iconRecipe.projection, 'orthographic');
    assert.equal(entry.iconRecipe.bakeResolutionPx, 256);
    assert.equal(entry.iconRecipe.outputSizePx, 128);
    assert.deepEqual(entry.iconRecipe.tintChannels, ['primary', 'secondary', 'fixed']);
  }
});

test('2. Source hygiene & hard import isolation: auditPackJsSource scans 0 violations across src/content/packs/premises/**', () => {
  const jsFiles = collectDirJsFiles(PREMISES_PACK_DIR);
  assert.ok(jsFiles.length >= 3, 'Expected modular JS files under src/content/packs/premises/');

  const allowedResolvedTargets = new Set([
    path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js'),
    path.join(REPO_ROOT, 'src/contracts/validators.js'),
    path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js'),
  ]);

  for (const absFile of jsFiles) {
    const source = fs.readFileSync(absFile, 'utf8');
    const relFromPacks = path.relative(path.join(REPO_ROOT, 'src/content/packs'), absFile).split(path.sep).join('/');
    const repoRelPath = path.relative(REPO_ROOT, absFile).split(path.sep).join('/');

    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      errors,
      [],
      `auditPackJsSource reported violations in ${repoRelPath}: ${JSON.stringify(errors)}`
    );

    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot characters`);

    const importRegex = /\bfrom\s+['"]([^'"]+)['"]/g;
    let match;
    while ((match = importRegex.exec(source)) !== null) {
      const spec = match[1];
      const resolvedAbs = path.resolve(path.dirname(absFile), spec);
      const isSameDir =
        spec.startsWith('./') &&
        path.dirname(resolvedAbs) === path.dirname(absFile) &&
        spec.endsWith('.js');
      assert.ok(
        allowedResolvedTargets.has(resolvedAbs) || isSameDir,
        `Forbidden import "${spec}" in ${repoRelPath}`
      );
    }
  }
});

test('3. Spatial, foundation skirt (<= -2.0m), doorway clearance (>= 1.6m unobstructed), interaction sockets, and V2 budget gates', () => {
  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const expected = EXPECTED_BLUEPRINTS[i];
    const isCompactFish = isCompactHarborFishWarehouse(entry);

    assert.equal(entry.category, 'building');
    assert.equal(entry.domain, 'premises');
    assert.equal(entry.baseClass, 'LeasablePremisesArchetypeBase');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.allowSubmergedBelowZero, true);
    if (isCompactFish) {
      assert.ok(entry.bounds.min.y <= -2.0);
      const longestDim = Math.max(
        entry.bounds.max.x - entry.bounds.min.x,
        entry.bounds.max.y - entry.bounds.min.y,
        entry.bounds.max.z - entry.bounds.min.z
      );
      assert.ok(longestDim <= 0.85, `${entry.id} longest dim ${longestDim} must fit <= 0.85m fish craft bucket`);
    } else {
      assert.equal(entry.bounds.min.y, -2.2);
      assert.ok(entry.bounds.max.y >= 4.0);
    }

    const bm = entry.buildingMeta;
    assert.ok(bm);
    assert.equal(bm.stories, expected.stories);
    assert.equal(bm.massingTopology, expected.topology);
    assert.ok(
      bm.doorClearWidthM >= 1.6,
      `${entry.id} doorClearWidthM (${bm.doorClearWidthM}) must be >= 1.6m`
    );
    assert.ok(bm.doorClearHeightM >= 2.25);
    assert.equal(bm.zeroFloatingVoxelsVerified, true);
    assert.ok(bm.floors.length >= expected.stories);
    assert.ok(bm.portals.length >= 2);
    assert.ok(bm.rooms.length >= 2);

    const mainPortal = bm.portals[0];
    assert.ok(mainPortal.width >= 1.6, `${entry.id} main portal width must be >= 1.6m`);
    // Sweep across full >= 1.6m clear doorway corridor to ensure zero collider blockage
    for (const offsetX of [-0.75, 0, 0.75]) {
      for (const offsetZ of [-0.35, -0.1, 0.35, 0.8]) {
        const testDoorPoint = {
          x: mainPortal.center.x + offsetX,
          y: 1.1,
          z: mainPortal.center.z + offsetZ,
        };
        for (const col of entry.colliders) {
          assert.equal(
            pointInsideAabb(testDoorPoint, col.bounds),
            false,
            `Entrance passage point (${testDoorPoint.x}, ${testDoorPoint.z}) in ${entry.id} collided with ${col.id}`
          );
        }
      }
    }

    assert.ok(Array.isArray(entry.interactionSockets) && entry.interactionSockets.length >= 3);
    const socketRoles = new Set(entry.interactionSockets.map((s) => s.socketRole));
    assert.equal(socketRoles.has('premises_lease_plaque'), true);
    assert.equal(socketRoles.has('premises_primary_workstation'), true);
    assert.equal(socketRoles.has('premises_main_entrance'), true);

    const b = entry.budget;
    assert.equal(b.category, 'building');
    assert.equal(b.geometryMode, 'greedy_micro_voxel');
    assert.equal(b.maxPrimitives, 320);
    assert.ok(b.declaredPrimitives >= 200 && b.declaredPrimitives <= 320);
    assert.equal(b.maxVertices, 24000);
    assert.ok(b.declaredVertices > 0 && b.declaredVertices <= 24000);
    assert.equal(b.maxDrawCalls, 6);
    assert.ok(b.declaredDrawCalls >= 4 && b.declaredDrawCalls <= 6);
    assert.deepEqual(b.sharedMaterialKeys, [...SHARED_PREMISES_MATERIAL_KEYS]);
    assert.equal(b.instanced, false);
    if (isCompactFish) {
      assert.ok(b.voxelSizeMeters > 0 && b.voxelSizeMeters <= 0.018);
    } else {
      assert.equal(b.voxelSizeMeters, 0.125);
    }
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, ['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
  }
});

test('4. WorldContentRegistry registration (18 entries) & full 8-category coverage', () => {
  const worldRegistry = new WorldContentRegistry();
  const regResult = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(regResult.packId, 'pack_c1_premises_leasable_blueprints');
  assert.equal(regResult.domain, 'premises');
  assert.equal(regResult.registeredCount, 18);
  assert.equal(regResult.entryIds.length, 18);
  assert.equal(regResult.byBaseClass.LeasablePremisesArchetypeBase, 18);
  assert.equal(worldRegistry.leasablePremisesArchetypes.size, 18);

  const observedCategories = new Set();
  for (const expected of EXPECTED_BLUEPRINTS) {
    const inst = worldRegistry.leasablePremisesArchetypes.get(expected.id);
    assert.ok(inst instanceof LeasablePremisesArchetypeBase);
    assert.equal(inst.premisesCategory, expected.category);
    assert.equal(inst.isCommercialAllowed, expected.isCommercialAllowed);
    observedCategories.add(inst.premisesCategory);
  }

  for (const cat of LEASABLE_PREMISES_CATEGORY_LIST) {
    assert.equal(
      observedCategories.has(cat),
      true,
      `Missing required LEASABLE_PREMISES_CATEGORIES coverage for "${cat}"`
    );
  }
});

test('5. Lease terms (18~160 GP/week overall, 28~120 GP/week for C5 shops, zero raw affinity leak), signboard plaque state, and footfall', () => {
  const sampleFurnishings = [
    new PlaceableInteriorFurnishingBase({
      id: 'test_furn_counter',
      name: '橡木掌柜算盘台',
      functionalSlotType: 'counter',
      footprintW: 3,
      footprintD: 1,
      comfortScoreDelta: 4,
      displaySlotCapacity: 4,
    }),
    new PlaceableInteriorFurnishingBase({
      id: 'test_furn_anvil',
      name: '精钢锻造铁砧台',
      functionalSlotType: 'workbench_anvil',
      footprintW: 2,
      footprintD: 2,
      comfortScoreDelta: 3,
    }),
    new PlaceableInteriorFurnishingBase({
      id: 'test_furn_shelf',
      name: '多格陈列博古架',
      functionalSlotType: 'display_shelf',
      footprintW: 2,
      footprintD: 1,
      displaySlotCapacity: 8,
    }),
    new PlaceableInteriorFurnishingBase({
      id: 'test_furn_table',
      name: '方木食客餐桌',
      functionalSlotType: 'dining_table',
      footprintW: 2,
      footprintD: 2,
      customerSeatCapacity: 6,
    }),
    new PlaceableInteriorFurnishingBase({
      id: 'test_furn_lamp',
      name: '黄铜壁挂暖灯',
      functionalSlotType: 'lighting',
      footprintW: 1,
      footprintD: 1,
      lightRadiusM: 6,
    }),
    new PlaceableInteriorFurnishingBase({
      id: 'test_furn_pet_bed',
      name: '软垫看店宠窝',
      functionalSlotType: 'pet_bed',
      footprintW: 1,
      footprintD: 1,
      comfortScoreDelta: 3,
    }),
  ];

  const sampleStaff = [
    new HiredNpcStaffContractBase({
      id: 'test_staff_clerk',
      name: '账房老莫里斯',
      staffRole: 'shopkeeper',
      baseDailyWageGp: 8,
    }),
    new HiredNpcStaffContractBase({
      id: 'test_staff_artisan',
      name: '匠师格伦',
      staffRole: 'artisan',
      baseDailyWageGp: 11,
    }),
  ];

  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const expected = EXPECTED_BLUEPRINTS[i];
    const inst = entry.createInstance();

    const rent = inst.leaseEconomySpec.weeklyRentGp;
    assert.equal(rent, expected.weeklyRentGp);
    assert.ok(
      rent >= LEASABLE_PREMISES_MIN_WEEKLY_RENT_GP && rent <= LEASABLE_PREMISES_MAX_WEEKLY_RENT_GP,
      `${entry.id} rent ${rent} out of [18, 160]`
    );
    if (expected.prefix === 'c5_prem_') {
      assert.ok(
        rent >= 28 && rent <= 120,
        `New C5 specialty shop ${entry.id} rent ${rent} must be in [28, 120] GP/week`
      );
    }
    assert.ok(inst.leaseEconomySpec.securityDepositGp >= rent);

    const lowTerms = inst.evaluateLeaseTerms({ weeks: 2, landlordHiddenAffinity: 15 });
    const midTerms = inst.evaluateLeaseTerms({ weeks: 2, landlordHiddenAffinity: 65 });
    const highTerms = inst.evaluateLeaseTerms({ weeks: 2, landlordHiddenAffinity: 88 });

    for (const terms of [lowTerms, midTerms, highTerms]) {
      assert.equal(terms.exposesRawAffinityNumber, false);
      assert.equal('landlordHiddenAffinity' in terms, false);
      assert.equal('affinityScore' in terms, false);
      assert.equal('rawAffinity' in terms, false);
      assert.ok(terms.effectiveWeeklyRentGp >= LEASABLE_PREMISES_MIN_WEEKLY_RENT_GP);
      assert.equal(
        terms.upfrontTotalGp,
        terms.effectiveWeeklyRentGp * terms.weeks + terms.effectiveDepositGp
      );
    }
    assert.ok(highTerms.effectiveWeeklyRentGp <= lowTerms.effectiveWeeklyRentGp);
    assert.equal(highTerms.depositWaived, true);
    assert.equal(highTerms.effectiveDepositGp, 0);
    assert.ok(midTerms.effectiveDepositGp < lowTerms.effectiveDepositGp);

    const placement = { x: 120, y: 4, z: -60, rotationY: Math.PI * 0.5 };
    const vacantSign = inst.resolveSignboardWorldState(placement, { isLeased: false });
    assert.equal(vacantSign.isLeased, false);
    assert.equal(vacantSign.displayPlaqueZh, inst.signboardAnchorSpec.vacantPlaqueTextZh);
    assert.equal(validateTextHygiene(vacantSign.displayPlaqueZh).ok, true);

    const defaultLeasedSign = inst.resolveSignboardWorldState(placement, { isLeased: true });
    assert.equal(defaultLeasedSign.isLeased, true);
    assert.equal(defaultLeasedSign.displayPlaqueZh, inst.signboardAnchorSpec.defaultShopPlaqueZh);

    const customLeasedSign = inst.resolveSignboardWorldState(placement, {
      isLeased: true,
      customShopNameZh: '烬冠金穗商号',
    });
    assert.equal(customLeasedSign.isLeased, true);
    assert.equal(customLeasedSign.displayPlaqueZh, '烬冠金穗商号');

    const ops = inst.computeOperatingCapacityAndFootfall(sampleFurnishings, sampleStaff, {
      playerOnDuty: true,
      weatherFootfallMultiplier: 1.05,
    });
    assert.equal(ops.premisesId, entry.id);
    if (expected.isCommercialAllowed) {
      assert.equal(ops.canOperateCommercial, true);
      assert.ok(ops.mannedStations >= 1);
      assert.ok(ops.dailyCustomerFootfall >= 10, `Expected healthy footfall for ${entry.id}, got ${ops.dailyCustomerFootfall}`);
      assert.ok(ops.estimatedGrossDailyGp > 0);
    } else {
      assert.equal(ops.canOperateCommercial, false);
      assert.equal(ops.dailyCustomerFootfall, 0);
      assert.equal(ops.estimatedGrossDailyGp, 0);
    }
  }
});

test('6. Ten-layer MagicaVoxel facade relief depth, zero >1.5mx1.5m blank wall patches, >=12 Baked-AO vertex colors, and signboard/roof toggles', () => {
  const validTopologies = new Set([
    'jettied_upper',
    'L_wing',
    'T_junction',
    'courtyard_cloister',
  ]);

  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const spec = PREMISES_BLUEPRINT_SPECS[i];
    const isCompactFish = isCompactHarborFishWarehouse(spec);
    assert.ok(
      validTopologies.has(spec.massingTopology),
      `${entry.id} must use a non-boxy multi-wing topology, got ${spec.massingTopology}`
    );

    // A. Direct 3D voxel surface scan across all 4 exterior walls for > 1.5m x 1.5m flat blank patches
    const { grid, layout } = stampPremisesVoxelGrid(spec, { prosperityState: 'flourishing' });
    const { halfVoxX, halfVoxZ, totalWallVox } = layout;
    const win = isCompactFish ? 6 : 13; // 13 * 0.125m = 1.625m (> 1.5m)

    function assertZeroBlankPatches(uMin, uMax, vMin, vMax, sampleFn, wallLabel) {
      for (let u0 = uMin; u0 + win - 1 <= uMax; u0 += 1) {
        for (let v0 = vMin; v0 + win - 1 <= vMax; v0 += 1) {
          const first = sampleFn(u0, v0);
          if (!first) continue;
          let allIdentical = true;
          for (let du = 0; du < win && allIdentical; du += 1) {
            for (let dv = 0; dv < win && allIdentical; dv += 1) {
              if (sampleFn(u0 + du, v0 + dv) !== first) {
                allIdentical = false;
              }
            }
          }
          assert.equal(
            allIdentical,
            false,
            `${entry.id} ${wallLabel} facade contains a blank flat wall patch > 1.5m x 1.5m at (${u0}, ${v0})`
          );
        }
      }
    }

    assertZeroBlankPatches(-halfVoxX, halfVoxX - 1, 0, totalWallVox - 1, (ix, vy) => {
      for (let iz = grid.maxZ; iz >= halfVoxZ - 3; iz -= 1) {
        if (grid.getPart(ix, vy, iz) !== 0) return `${iz}:${grid.getColor(ix, vy, iz)}`;
      }
      return null;
    }, 'FRONT');

    assertZeroBlankPatches(-halfVoxX, halfVoxX - 1, 0, totalWallVox - 1, (ix, vy) => {
      for (let iz = grid.minZ; iz <= -halfVoxZ + 2; iz += 1) {
        if (grid.getPart(ix, vy, iz) !== 0) return `${iz}:${grid.getColor(ix, vy, iz)}`;
      }
      return null;
    }, 'BACK');

    assertZeroBlankPatches(-halfVoxZ, halfVoxZ - 1, 0, totalWallVox - 1, (iz, vy) => {
      for (let ix = grid.minX; ix <= -halfVoxX + 2; ix += 1) {
        if (grid.getPart(ix, vy, iz) !== 0) return `${ix}:${grid.getColor(ix, vy, iz)}`;
      }
      return null;
    }, 'LEFT');

    assertZeroBlankPatches(-halfVoxZ, halfVoxZ - 1, 0, totalWallVox - 1, (iz, vy) => {
      for (let ix = grid.maxX; ix >= halfVoxX - 3; ix -= 1) {
        if (grid.getPart(ix, vy, iz) !== 0) return `${ix}:${grid.getColor(ix, vy, iz)}`;
      }
      return null;
    }, 'RIGHT');

    // B. Build V2 visual and verify actual rendered BufferGeometry relief planes, >= 12 distinct vertex colors & toggles
    const handle = entry.buildVisual({ prosperityState: 'flourishing' });
    assert.equal(handle.craftTier, 'v2_sculpted');
    const ud = handle.object3D.userData;
    assert.equal(ud.craftTier, 'v2_sculpted');
    assert.equal(ud.hasBakedAO, true);

    const fa = ud.facadeAudit;
    assert.ok(fa, `${entry.id} must expose userData.facadeAudit`);
    assert.equal(fa.entranceBlockedVoxels, 0, `${entry.id} entrance corridor must have 0 blocking voxels`);
    assert.ok(fa.entranceClearWidthMeters >= 1.6);
    assert.ok(
      fa.frontFacadeDepthPlanesZ.length >= 5,
      `${entry.id} front facade must have >= 5 distinct Z relief depth planes, got ${fa.frontFacadeDepthPlanesZ.length}`
    );
    assert.ok(
      fa.sideFacadeDepthPlanesX.length >= 6,
      `${entry.id} side facades must have >= 6 distinct X relief depth planes, got ${fa.sideFacadeDepthPlanesX.length}`
    );

    const observedVertexRgbKeys = new Set();
    const frontFacingQuadZPlanes = new Set();
    const sideFacingQuadXPlanes = new Set();
    const wallFloorY = isCompactFish ? entry.bounds.min.y + 0.05 : 0;

    for (const mesh of handle.object3D.children) {
      const posArr = mesh.geometry.attributes.position.array;
      const normArr = mesh.geometry.attributes.normal.array;
      const colArr = mesh.geometry.attributes.color.array;
      for (let v = 0; v < posArr.length; v += 3) {
        const vx = Math.round(posArr[v] * 10000) / 10000;
        const vy = posArr[v + 1];
        const vz = Math.round(posArr[v + 2] * 10000) / 10000;
        const nx = normArr[v];
        const nz = normArr[v + 2];
        const rgbKey = `${Math.round(colArr[v] * 255)},${Math.round(colArr[v + 1] * 255)},${Math.round(colArr[v + 2] * 255)}`;
        observedVertexRgbKeys.add(rgbKey);

        if (vy >= wallFloorY && nz > 0.9) {
          frontFacingQuadZPlanes.add(vz);
        }
        if (vy >= wallFloorY && Math.abs(nx) > 0.9) {
          sideFacingQuadXPlanes.add(vx);
        }
      }
    }

    assert.ok(
      observedVertexRgbKeys.size >= 12,
      `${entry.id} must exhibit >= 12 distinct Baked-AO vertex color layers, got ${observedVertexRgbKeys.size}`
    );
    assert.ok(
      frontFacingQuadZPlanes.size >= 5,
      `${entry.id} rendered +Z quads must span >= 5 relief depth planes, got ${frontFacingQuadZPlanes.size}`
    );
    assert.ok(
      sideFacingQuadXPlanes.size >= 6,
      `${entry.id} rendered +/-X quads must span >= 6 relief depth planes, got ${sideFacingQuadXPlanes.size}`
    );

    // C. Verify independent wrought-iron signboard toggle & roof cutaway toggle
    const signboardMesh = ud.signboardMesh;
    assert.ok(signboardMesh && signboardMesh.userData.isSignboard === true);
    assert.ok(signboardMesh.geometry.attributes.position.count > 0);
    assert.equal(signboardMesh.visible, true);
    assert.equal(ud.toggleSignboard(false), false);
    assert.equal(signboardMesh.visible, false);
    assert.equal(ud.signboardVisible, false);
    assert.equal(ud.toggleSignboard(), true);
    assert.equal(signboardMesh.visible, true);
    ud.setSignboardVisible(false);
    assert.equal(signboardMesh.visible, false);
    ud.setSignboardVisible(true);
    assert.equal(signboardMesh.visible, true);

    const roofMesh = ud.roofMesh;
    assert.ok(roofMesh && roofMesh.userData.detachableRoof === true);
    assert.equal(roofMesh.visible, true);
    ud.setRoofCutaway(true);
    assert.equal(roofMesh.visible, false);
    ud.toggleRoofCutaway();
    assert.equal(roofMesh.visible, true);

    handle.dispose();
  }
});

test('7. buildVisual(ctx), 6-neighborhood BFS zero-floating-voxel verification across 72 builds, PackLoader, and leak-free dispose()', async () => {
  const rootScope = new ResourceScope('test_premises_visual_scope', { sessionId: 'sess_r3_04' });

  for (const entry of pack.entries) {
    const isCompactFish = isCompactHarborFishWarehouse(entry);
    for (const prosperityState of ['ruined', 'weathered', 'flourishing', 'prosperous']) {
      const childScope = rootScope.createChildScope(`scope_${entry.id}_${prosperityState}`);
      const handle = entry.buildVisual({
        scope: childScope,
        prosperityState,
        variantSeed: 42,
      });

      assert.equal(handle.assetId, entry.id);
      assert.equal(handle.craftTier, 'v2_sculpted');
      assert.ok(handle.object3D && handle.object3D.isObject3D === true);
      assert.equal(handle.object3D.children.length, 5);

      const audit = handle.object3D.userData.voxelAudit;
      assert.ok(audit);
      assert.equal(audit.floatingVoxelCount, 0, `${entry.id} (${prosperityState}) must have 0 floating voxels`);
      assert.equal(audit.zeroFloatingVoxelsVerified, true);
      assert.ok(audit.totalVoxels > (isCompactFish ? 1200 : 8000));
      assert.ok(
        audit.mergedPrimitiveCount <= entry.budget.declaredPrimitives &&
          audit.mergedPrimitiveCount <= entry.budget.maxPrimitives,
        `${entry.id} primitives ${audit.mergedPrimitiveCount} exceeded declared ${entry.budget.declaredPrimitives} / max 320`
      );
      assert.ok(
        audit.vertexCount <= entry.budget.declaredVertices &&
          audit.vertexCount <= entry.budget.maxVertices,
        `${entry.id} vertices ${audit.vertexCount} exceeded declared ${entry.budget.declaredVertices}`
      );
      assert.ok(
        audit.drawCallCount <= entry.budget.declaredDrawCalls &&
          audit.drawCallCount <= entry.budget.maxDrawCalls
      );

      if (prosperityState === 'flourishing') {
        let minY = Infinity;
        let maxY = -Infinity;
        for (const mesh of handle.object3D.children) {
          const posArr = mesh.geometry.attributes.position.array;
          for (let p = 0; p < posArr.length; p += 3) {
            const vx = posArr[p];
            const vy = posArr[p + 1];
            const vz = posArr[p + 2];
            if (vy < minY) minY = vy;
            if (vy > maxY) maxY = vy;
            assert.ok(
              vx >= entry.bounds.min.x - 1e-3 && vx <= entry.bounds.max.x + 1e-3,
              `${entry.id} vertex X ${vx} out of bounds [${entry.bounds.min.x}, ${entry.bounds.max.x}]`
            );
            assert.ok(
              vy >= entry.bounds.min.y - 1e-3 && vy <= entry.bounds.max.y + 1e-3,
              `${entry.id} vertex Y ${vy} out of bounds [${entry.bounds.min.y}, ${entry.bounds.max.y}]`
            );
            assert.ok(
              vz >= entry.bounds.min.z - 1e-3 && vz <= entry.bounds.max.z + 1e-3,
              `${entry.id} vertex Z ${vz} out of bounds [${entry.bounds.min.z}, ${entry.bounds.max.z}]`
            );
          }
        }
        assert.ok(
          Math.abs(minY - entry.bounds.min.y) < 1e-3,
          `${entry.id} foundation skirt must reach y = ${entry.bounds.min.y}m, got ${minY}`
        );
        if (!isCompactFish) {
          assert.ok(maxY > 4.0);
        }
      }

      const statsBefore = childScope.getStats();
      assert.ok(statsBefore.activeHandles > 0);
      assert.ok(statsBefore.totalEstimatedGpuBytes > 0);

      handle.dispose();
      handle.dispose();
      assert.equal(handle.disposed, true);
      assert.equal(handle.object3D.children.length, 0);

      const statsAfter = childScope.getStats();
      assert.equal(statsAfter.activeHandles, 0, `Resource leak in ${entry.id}: ${JSON.stringify(statsAfter)}`);
      assert.equal(statsAfter.totalEstimatedGpuBytes, 0);
      childScope.dispose();
    }
  }

  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: 'pack_c1_premises_leasable_blueprints',
          domain: 'premises',
          modulePath: './premises/index.js',
          enabled: true,
          loader: async () => import('../../../src/content/packs/premises/index.js'),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, resourceScope: rootScope });
  const loadedRecord = await loader.loadPack('pack_c1_premises_leasable_blueprints');
  assert.equal(loadedRecord.entries.length, 18);
  assert.equal(loadedRecord.loaded.instances.length, 18);

  loader.unloadPack('pack_c1_premises_leasable_blueprints');
  assert.equal(loader.isLoaded('pack_c1_premises_leasable_blueprints'), false);

  rootScope.dispose();
  assert.equal(rootScope.disposed, true);
});
