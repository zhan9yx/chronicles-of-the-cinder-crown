/**
 * @file tests/packs/premises/premises.test.js
 * Unit and contract verification suite for Track C C1-08 (`premises`):
 * `pack_c1_premises_leasable_blueprints` (12 leasable commercial, workshop, residential,
 * harbor, coaching inn, subterranean, and suburban manor blueprints).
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
  SHARED_PREMISES_MATERIAL_KEYS,
} from '../../../src/content/packs/premises/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PREMISES_PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/premises');

const EXPECTED_BLUEPRINTS = Object.freeze([
  {
    id: 'c1_prem_bridgehead_stone_general_shop',
    category: 'street_general_shop',
    weeklyRentGp: 46,
    stories: 1,
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_canal_hearth_two_story_tavern',
    category: 'riverside_tavern',
    weeklyRentGp: 88,
    stories: 2,
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_copperanvil_blast_smithy_workshop',
    category: 'smithy_workshop',
    weeklyRentGp: 76,
    stories: 1,
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_mistfen_skylight_apothecary_lab',
    category: 'apothecary_lab',
    weeklyRentGp: 68,
    stories: 1,
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_sunmeadow_walled_courtyard_cottage',
    category: 'courtyard_cottage',
    weeklyRentGp: 28,
    stories: 1,
    isCommercialAllowed: false,
  },
  {
    id: 'c1_prem_greyharbor_teak_fish_warehouse',
    category: 'harbor_fish_warehouse',
    weeklyRentGp: 64,
    stories: 1,
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_royal_road_coaching_inn_yard',
    category: 'roadside_coaching_inn',
    weeklyRentGp: 112,
    stories: 2,
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_karst_wharf_subterranean_post',
    category: 'subterranean_river_post',
    weeklyRentGp: 54,
    stories: 1,
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_emeraldbough_silk_florist_pavilion',
    category: 'street_general_shop',
    weeklyRentGp: 82,
    stories: 1,
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_ironthorn_fur_armory_trading_hall',
    category: 'smithy_workshop',
    weeklyRentGp: 72,
    stories: 1,
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_astral_vellum_scriptorium_shop',
    category: 'apothecary_lab',
    weeklyRentGp: 58,
    stories: 1,
    isCommercialAllowed: true,
  },
  {
    id: 'c1_prem_vineyard_cellar_suburban_manor',
    category: 'riverside_tavern',
    weeklyRentGp: 148,
    stories: 2,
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

test('1. Contract validation: validateAssetPackDescriptor(pack) passes 100% with all 12 blueprints and 9 polities', () => {
  assert.equal(pack, defaultPack, 'Named export `pack` and `default` export must be identical');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c1_premises_leasable_blueprints');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'premises');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.baseClassesUsed, ['LeasablePremisesArchetypeBase']);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.polityIds, NINE_CANONICAL_POLITY_IDS);
  assert.equal(pack.entries.length, 12);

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
    assert.ok(entry.id.startsWith('c1_prem_'), `Entry id "${entry.id}" must start with c1_prem_`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c1_prem_'));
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
        path.dirname(resolvedAbs) === PREMISES_PACK_DIR &&
        spec.endsWith('.js');
      assert.ok(
        allowedResolvedTargets.has(resolvedAbs) || isSameDir,
        `Forbidden import "${spec}" in ${repoRelPath}`
      );
    }
  }
});

test('3. Spatial, foundation skirt (-2.2m), doorway clearance (>= 1.25m), interaction sockets, and budget gates', () => {
  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const expected = EXPECTED_BLUEPRINTS[i];

    assert.equal(entry.category, 'building');
    assert.equal(entry.domain, 'premises');
    assert.equal(entry.baseClass, 'LeasablePremisesArchetypeBase');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.equal(entry.bounds.min.y, -2.2);
    assert.ok(entry.bounds.max.y >= 4.0);

    const bm = entry.buildingMeta;
    assert.ok(bm);
    assert.equal(bm.stories, expected.stories);
    assert.ok(
      bm.doorClearWidthM >= 1.25,
      `${entry.id} doorClearWidthM (${bm.doorClearWidthM}) must be >= 1.25m`
    );
    assert.ok(bm.doorClearHeightM >= 2.25);
    assert.equal(bm.zeroFloatingVoxelsVerified, true);
    assert.ok(bm.floors.length >= expected.stories);
    assert.ok(bm.portals.length >= 2);
    assert.ok(bm.rooms.length >= 2);

    const mainPortal = bm.portals[0];
    const testDoorPoint = {
      x: mainPortal.center.x,
      y: 1.0,
      z: mainPortal.center.z - 0.125,
    };
    for (const col of entry.colliders) {
      assert.equal(
        pointInsideAabb(testDoorPoint, col.bounds),
        false,
        `Entrance passage point in ${entry.id} collided with ${col.id}`
      );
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
    assert.ok(b.declaredPrimitives >= 110 && b.declaredPrimitives <= 280);
    assert.equal(b.maxVertices, 24000);
    assert.ok(b.declaredVertices > 0 && b.declaredVertices <= 24000);
    assert.equal(b.maxDrawCalls, 6);
    assert.ok(b.declaredDrawCalls >= 2 && b.declaredDrawCalls <= 4);
    assert.deepEqual(b.sharedMaterialKeys, [...SHARED_PREMISES_MATERIAL_KEYS]);
    assert.equal(b.instanced, false);
    assert.equal(b.voxelSizeMeters, 0.25);
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, ['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
  }
});

test('4. WorldContentRegistry registration & full 8-category coverage', () => {
  const worldRegistry = new WorldContentRegistry();
  const regResult = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(regResult.packId, 'pack_c1_premises_leasable_blueprints');
  assert.equal(regResult.domain, 'premises');
  assert.equal(regResult.registeredCount, 12);
  assert.equal(regResult.entryIds.length, 12);
  assert.equal(regResult.byBaseClass.LeasablePremisesArchetypeBase, 12);
  assert.equal(worldRegistry.leasablePremisesArchetypes.size, 12);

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

test('5. Lease terms (18~160 GP/week, zero raw affinity leak), signboard toggle, and footfall simulation', () => {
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

test('6. buildVisual(ctx), 6-neighborhood BFS zero-floating-voxel verification, cutaway roof, and leak-free dispose()', async () => {
  const rootScope = new ResourceScope('test_premises_visual_scope', { sessionId: 'sess_c1_08' });

  for (const entry of pack.entries) {
    for (const prosperityState of ['ruined', 'weathered', 'flourishing', 'prosperous']) {
      const childScope = rootScope.createChildScope(`scope_${entry.id}_${prosperityState}`);
      const handle = entry.buildVisual({
        scope: childScope,
        prosperityState,
        variantSeed: 42,
      });

      assert.equal(handle.assetId, entry.id);
      assert.ok(handle.object3D && handle.object3D.isObject3D === true);
      assert.equal(handle.object3D.children.length, 4);

      const audit = handle.object3D.userData.voxelAudit;
      assert.ok(audit);
      assert.equal(audit.floatingVoxelCount, 0, `${entry.id} (${prosperityState}) must have 0 floating voxels`);
      assert.equal(audit.zeroFloatingVoxelsVerified, true);
      assert.ok(audit.totalVoxels > 4000);
      assert.ok(
        audit.mergedPrimitiveCount <= entry.budget.declaredPrimitives &&
          audit.mergedPrimitiveCount <= entry.budget.maxPrimitives,
        `${entry.id} primitives ${audit.mergedPrimitiveCount} exceeded declared ${entry.budget.declaredPrimitives}`
      );
      assert.ok(
        audit.vertexCount <= entry.budget.declaredVertices &&
          audit.vertexCount <= entry.budget.maxVertices,
        `${entry.id} vertices ${audit.vertexCount} exceeded declared ${entry.budget.declaredVertices}`
      );
      assert.ok(audit.drawCallCount <= entry.budget.declaredDrawCalls);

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
            assert.ok(vx >= entry.bounds.min.x - 1e-3 && vx <= entry.bounds.max.x + 1e-3);
            assert.ok(vy >= entry.bounds.min.y - 1e-3 && vy <= entry.bounds.max.y + 1e-3);
            assert.ok(vz >= entry.bounds.min.z - 1e-3 && vz <= entry.bounds.max.z + 1e-3);
          }
        }
        assert.ok(Math.abs(minY - -2.2) < 1e-3, `${entry.id} foundation skirt must reach y = -2.2m, got ${minY}`);
        assert.ok(maxY > 3.5);
      }

      const roofMesh = handle.object3D.userData.roofMesh;
      assert.ok(roofMesh && roofMesh.userData.detachableRoof === true);
      assert.equal(roofMesh.visible, true);
      handle.object3D.userData.setRoofCutaway(true);
      assert.equal(roofMesh.visible, false);
      handle.object3D.userData.setRoofCutaway(false);
      assert.equal(roofMesh.visible, true);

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
  assert.equal(loadedRecord.entries.length, 12);
  assert.equal(loadedRecord.loaded.instances.length, 12);

  loader.unloadPack('pack_c1_premises_leasable_blueprints');
  assert.equal(loader.isLoaded('pack_c1_premises_leasable_blueprints'), false);

  rootScope.dispose();
  assert.equal(rootScope.disposed, true);
});
