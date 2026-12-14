/**
 * @file tests/packs/furnishings/furnishings.test.js
 * Unit and contract verification suite for Track C C1-07 / C5-08 / R3-01 (`furnishings`):
 * `pack_c1_furnishings_interior_fixtures` (34 V2 0.030m placeable interior micro-voxel furnishings:
 * 16 deep-sculpted C1 core fixtures + 18 Round C5 interior/wall-leaning/tabletop clusters).
 *
 * Run with:
 *   node --test tests/packs/furnishings/furnishings.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import packDefault, {
  pack,
  NINE_POLITY_IDS,
  FURNISHING_ENTRIES,
} from '../../../src/content/packs/furnishings/index.js';
import {
  ASSET_BUDGETS,
  FURNISHING_SLOT_TYPES,
  validateAssetPackDescriptor,
} from '../../../src/contracts/validators.js';
import {
  PlaceableInteriorFurnishingBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import {
  PackLoader,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/PackLoader.js';
import { PackRegistry } from '../../../src/content/packs/PackRegistry.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACKS_DIR = path.join(REPO_ROOT, 'src/content/packs');
const FURNISHINGS_DIR = path.join(PACKS_DIR, 'furnishings');

const EXPECTED_C1_ENTRIES = [
  { id: 'c1_furn_oak_abacus_shop_counter', slot: 'counter', w: 3, d: 1 },
  { id: 'c1_furn_ironwood_riveted_bar_counter', slot: 'counter', w: 3, d: 2 },
  { id: 'c1_furn_tiered_curio_display_shelf', slot: 'display_shelf', w: 2, d: 1 },
  { id: 'c1_furn_apothecary_herb_drawer_cabinet', slot: 'display_shelf', w: 2, d: 1 },
  { id: 'c1_furn_dwarven_bellows_forge_anvil', slot: 'workbench_anvil', w: 2, d: 2 },
  { id: 'c1_furn_clockwork_alchemical_workbench', slot: 'workbench_anvil', w: 2, d: 1 },
  { id: 'c1_furn_masonry_copperpot_cooking_hearth', slot: 'cooking_hearth', w: 2, d: 2 },
  { id: 'c1_furn_roasting_spit_tavern_hearth', slot: 'cooking_hearth', w: 3, d: 2 },
  { id: 'c1_furn_morningstar_canopy_four_poster_bed', slot: 'bed_rest', w: 2, d: 3 },
  { id: 'c1_furn_pine_traveler_bunk_bed', slot: 'bed_rest', w: 1, d: 3 },
  { id: 'c1_furn_mithril_clasped_camphor_chest', slot: 'storage_chest', w: 2, d: 1 },
  { id: 'c1_furn_octagonal_oak_ale_cask_rack', slot: 'storage_chest', w: 2, d: 1 },
  { id: 'c1_furn_trestle_feast_dining_table', slot: 'dining_table', w: 3, d: 2 },
  { id: 'c1_furn_brass_six_arm_candelabra', slot: 'lighting', w: 1, d: 1 },
  { id: 'c1_furn_embroidered_companion_pet_bed', slot: 'pet_bed', w: 1, d: 1 },
  { id: 'c1_furn_carved_guild_standing_signboard', slot: 'decor', w: 1, d: 1 },
];

const EXPECTED_C5_ENTRIES = [
  { id: 'c5_furn_scholar_bookcase_scattered_scrolls', slot: 'display_shelf', w: 3, d: 1 },
  { id: 'c5_furn_tavern_double_cask_tankard_rack', slot: 'storage_chest', w: 2, d: 1 },
  { id: 'c5_furn_masonry_fireplace_irons_log_basket', slot: 'cooking_hearth', w: 2, d: 1 },
  { id: 'c5_furn_heraldic_tapestry_polearm_rack', slot: 'decor', w: 2, d: 1 },
  { id: 'c5_furn_alchemist_alembic_rainbow_vials_bench', slot: 'workbench_anvil', w: 2, d: 1 },
  { id: 'c5_furn_tailor_dressform_silk_bolts_table', slot: 'workbench_anvil', w: 2, d: 2 },
  { id: 'c5_furn_corner_terracotta_fern_candelabrum', slot: 'lighting', w: 1, d: 1 },
  { id: 'c5_furn_wrought_iron_wagonwheel_chandelier_stand', slot: 'lighting', w: 2, d: 2 },
  { id: 'c5_furn_apothecary_rafter_herb_drying_frame', slot: 'display_shelf', w: 2, d: 1 },
  { id: 'c5_furn_navigator_octagonal_globe_chart_chest', slot: 'display_shelf', w: 2, d: 1 },
  { id: 'c5_furn_kitchen_hanging_copper_pans_hutch', slot: 'counter', w: 3, d: 1 },
  { id: 'c5_furn_inn_copper_washbasin_mirror_vanity', slot: 'storage_chest', w: 2, d: 1 },
  { id: 'c5_furn_guild_abacus_ledger_teller_counter', slot: 'counter', w: 3, d: 1 },
  { id: 'c5_furn_smithy_leather_bellows_coal_forge', slot: 'cooking_hearth', w: 2, d: 2 },
  { id: 'c5_furn_carved_four_poster_draped_bed', slot: 'bed_rest', w: 2, d: 3 },
  { id: 'c5_furn_bakery_tiered_pastry_cooling_rack', slot: 'display_shelf', w: 2, d: 1 },
  { id: 'c5_furn_entryway_cloak_lantern_boot_bench', slot: 'storage_chest', w: 2, d: 1 },
  { id: 'c5_furn_larder_waxed_cheese_cured_ham_rack', slot: 'storage_chest', w: 2, d: 1 },
];

const EXPECTED_ENTRIES = [...EXPECTED_C1_ENTRIES, ...EXPECTED_C5_ENTRIES];

test('pack_c1_furnishings_interior_fixtures exports canonical 34-entry LazyAssetPack and passes validateAssetPackDescriptor', () => {
  assert.equal(pack, packDefault, 'Named export `pack` and default export must be identical');
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c1_furnishings_interior_fixtures');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'furnishings');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.baseClassesUsed, ['PlaceableInteriorFurnishingBase']);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.polityIds, NINE_POLITY_IDS);
  assert.equal(pack.entries.length, 34);
  assert.equal(FURNISHING_ENTRIES.length, 34);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);
});

test('auditPackJsSource scans all JS files under src/content/packs/furnishings/** with 0 violations', () => {
  const files = fs
    .readdirSync(FURNISHINGS_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.ok(files.includes('index.js'), 'Must include main entry index.js');
  assert.ok(files.includes('furnishingClusterRecipesC5.js'), 'Must include C5 cluster recipe module');
  assert.ok(files.length >= 4, 'Expected 4 modular furnishings pack source files');

  for (const filename of files) {
    const absPath = path.join(FURNISHINGS_DIR, filename);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `furnishings/${filename}`;
    const repoRelPath = `src/content/packs/furnishings/${filename}`;

    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });

    assert.deepEqual(
      errors,
      [],
      `Expected 0 static hygiene/isolation violations in ${repoRelPath}, got: ${JSON.stringify(errors, null, 2)}`
    );
    assert.equal(
      source.includes('\u00b7'),
      false,
      `Source file ${repoRelPath} must contain zero middle-dot characters`
    );
  }
});

test('all 34 entries preserve original 16 c1_furn_* IDs, add 18 c5_furn_* clusters, cover all 10 FURNISHING_SLOT_TYPES, and satisfy V2 0.024-0.036m spatial/budget invariants', () => {
  const actualSummary = pack.entries.map((e) => ({
    id: e.id,
    slot: e.furnishingMeta.functionalSlotType,
    w: e.furnishingMeta.footprintW,
    d: e.furnishingMeta.footprintD,
  }));
  assert.deepEqual(actualSummary.slice(0, 16), EXPECTED_C1_ENTRIES);
  assert.deepEqual(actualSummary.slice(16), EXPECTED_C5_ENTRIES);
  assert.deepEqual(actualSummary, EXPECTED_ENTRIES);

  const coveredSlots = new Set(pack.entries.map((e) => e.furnishingMeta.functionalSlotType));
  for (const requiredSlot of FURNISHING_SLOT_TYPES) {
    assert.ok(coveredSlots.has(requiredSlot), `Missing slot coverage for "${requiredSlot}"`);
  }
  assert.equal(coveredSlots.size, 10);

  const seenIds = new Set();
  const seenRecipeIds = new Set();

  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const expectedPrefix = i < 16 ? 'c1_furn_' : 'c5_furn_';
    const expectedIconPrefix = i < 16 ? 'icon_c1_furn_' : 'icon_c5_furn_';

    assert.ok(entry.id.startsWith(expectedPrefix), `Entry id "${entry.id}" must start with ${expectedPrefix}`);
    assert.ok(
      entry.iconRecipe.recipeId.startsWith(expectedIconPrefix),
      `iconRecipe.recipeId "${entry.iconRecipe.recipeId}" must start with ${expectedIconPrefix}`
    );
    assert.equal(entry.iconRecipe.assetId, entry.id);
    assert.equal(entry.furnishingMeta.iconRecipe, entry.iconRecipe);

    assert.equal(seenIds.has(entry.id), false);
    seenIds.add(entry.id);
    assert.equal(seenRecipeIds.has(entry.iconRecipe.recipeId), false);
    seenRecipeIds.add(entry.iconRecipe.recipeId);

    assert.equal(entry.category, 'furnishing');
    assert.equal(entry.domain, 'furnishings');
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);
    assert.equal(entry.bounds.max.y, entry.furnishingMeta.heightM);
    assert.ok(entry.colliders.length >= 1);
    assert.deepEqual(entry.furnishingMeta.colliders, entry.colliders);

    // Budget checks (R3-01 V2 fine 0.024-0.036m resolution & 1,200-4,500v target band)
    const b = entry.budget;
    assert.equal(b.maxPrimitives, ASSET_BUDGETS.furnishing.maxPrimitives);
    assert.equal(b.maxPrimitives, 96);
    assert.ok(
      b.declaredPrimitives >= 18 && b.declaredPrimitives <= 96,
      `${entry.id}: declaredPrimitives (${b.declaredPrimitives}) must be in [18, 96]`
    );
    assert.equal(b.maxVertices, 4800);
    assert.ok(
      b.declaredVertices >= 1200 && b.declaredVertices <= 4500,
      `${entry.id}: declaredVertices (${b.declaredVertices}) must be in [1200, 4500]`
    );
    assert.equal(b.maxDrawCalls, 2);
    assert.ok(b.declaredDrawCalls >= 1 && b.declaredDrawCalls <= 2);
    assert.deepEqual(b.sharedMaterialKeys, [
      'voxel_furnishing_wood_shared',
      'voxel_furnishing_metal_shared',
    ]);
    assert.equal(b.instanced, false);
    assert.ok(
      b.voxelSizeMeters >= 0.024 && b.voxelSizeMeters <= 0.036,
      `${entry.id}: voxelSizeMeters (${b.voxelSizeMeters}) must be in [0.024, 0.036]`
    );
    assert.equal(b.voxelSizeMeters, 0.03);
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }
});

test('all 34 entries provide complete non-empty interactionSockets and dining_table provides 4 seat sockets', () => {
  const seenSocketIds = new Set();

  for (const entry of pack.entries) {
    assert.ok(Array.isArray(entry.interactionSockets) && entry.interactionSockets.length >= 1);
    assert.deepEqual(entry.furnishingMeta.interactionSockets, entry.interactionSockets);

    for (const sock of entry.interactionSockets) {
      assert.ok(typeof sock.id === 'string' && sock.id.length > 0);
      assert.equal(seenSocketIds.has(sock.id), false, `Duplicate socket id "${sock.id}"`);
      seenSocketIds.add(sock.id);

      assert.equal(sock.entityId, entry.id);
      assert.equal(sock.floorId, 0);
      assert.ok(typeof sock.actionId === 'string' && sock.actionId.length > 0);
      assert.ok(typeof sock.actorAnchor === 'string' && sock.actorAnchor.length > 0);
      assert.ok(sock.approachLocal && typeof sock.approachLocal === 'object');
      assert.ok(sock.contactLocal && typeof sock.contactLocal === 'object');
      assert.ok(sock.exitLocal && typeof sock.exitLocal === 'object');
      assert.ok(Array.isArray(sock.approachLocal.localMatrix) && sock.approachLocal.localMatrix.length === 16);
      assert.ok(Array.isArray(sock.contactLocal.localMatrix) && sock.contactLocal.localMatrix.length === 16);
      assert.ok(Array.isArray(sock.exitLocal.localMatrix) && sock.exitLocal.localMatrix.length === 16);
      assert.ok(Number.isFinite(sock.approachRadius) && sock.approachRadius > 0);
      assert.ok(Number.isFinite(sock.facingTolerance) && sock.facingTolerance > 0);
      assert.ok(Number.isFinite(sock.alignDuration) && sock.alignDuration > 0);
      assert.equal(sock.occupancy, 'free');
      assert.equal(sock.occupantId, null);
      assert.equal(sock.revision, 1);
    }
  }

  const feastTable = pack.entries.find((e) => e.id === 'c1_furn_trestle_feast_dining_table');
  assert.ok(feastTable);
  assert.equal(feastTable.interactionSockets.length, 4, 'Feast dining table must expose 4 seating InteractionSockets');
  assert.equal(feastTable.furnishingMeta.contributionSpec.customerSeatCapacity, 4);
  for (const seatSock of feastTable.interactionSockets) {
    assert.equal(seatSock.actionId, 'sit_at_dining_table');
    assert.equal(seatSock.actorAnchor, 'pelvis');
  }
});

test('registerIntoWorldContentRegistry and PackLoader register all 34 PlaceableInteriorFurnishingBase instances', async () => {
  const worldRegistry = new WorldContentRegistry();
  const regSummary = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(regSummary.packId, 'pack_c1_furnishings_interior_fixtures');
  assert.equal(regSummary.domain, 'furnishings');
  assert.equal(regSummary.registeredCount, 34);
  assert.equal(regSummary.byBaseClass.PlaceableInteriorFurnishingBase, 34);
  assert.equal(worldRegistry.interiorFurnishings.size, 34);

  for (const entry of pack.entries) {
    const inst = worldRegistry.interiorFurnishings.get(entry.id);
    assert.ok(inst instanceof PlaceableInteriorFurnishingBase);
    assert.equal(inst.functionalSlotType, entry.furnishingMeta.functionalSlotType);
    assert.equal(inst.footprintW, entry.furnishingMeta.footprintW);
    assert.equal(inst.footprintD, entry.furnishingMeta.footprintD);
    assert.equal(inst.heightM, entry.furnishingMeta.heightM);
    assert.equal(typeof inst.buildVoxelMeshFn, 'function');

    const builtVoxelData = inst.buildFurnishingMicroVoxelMesh(null, 7, 0.75);
    assert.equal(builtVoxelData.furnishingId, entry.id);
    assert.equal(builtVoxelData.isMicroVoxelConstruct, true);
    assert.equal(builtVoxelData.craftTier, 'v2_sculpted');
    assert.equal(builtVoxelData.hasBakedAO, true);
    assert.equal(builtVoxelData.primitiveCount, entry.budget.declaredPrimitives);
    assert.equal(builtVoxelData.floatingVoxelCount, 0, `${entry.id}: expected 0 floating voxels`);
    assert.ok(builtVoxelData.distinctColorCount >= 6, `${entry.id}: expected >= 6 distinct voxel colors`);
    assert.equal(builtVoxelData.vertexCount, entry.budget.declaredVertices);
  }

  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: 'pack_c1_furnishings_interior_fixtures',
          domain: 'furnishings',
          modulePath: './furnishings/index.js',
          loader: () => import('../../../src/content/packs/furnishings/index.js'),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, sessionId: 'test_furnishings_r3_01' });
  const loadedRecord = await loader.loadPack('pack_c1_furnishings_interior_fixtures');
  assert.equal(loadedRecord.loaded.instances.length, 34);

  const secondWorldRegistry = new WorldContentRegistry();
  const loaderReg = loadedRecord.registerInto(secondWorldRegistry);
  assert.equal(loaderReg.registeredCount, 34);
  assert.equal(secondWorldRegistry.interiorFurnishings.size, 34);

  loader.dispose();
  assert.equal(loader.disposed, true);
});

test('PlaceableInteriorFurnishingBase 90-degree orthogonal rotation and canPlaceInPremisesGrid across all 34 furnishings', () => {
  const counter = pack.entries.find((e) => e.id === 'c1_furn_oak_abacus_shop_counter').createInstance(); // 3x1
  const bar = pack.entries.find((e) => e.id === 'c1_furn_ironwood_riveted_bar_counter').createInstance(); // 3x2
  const hearth = pack.entries.find((e) => e.id === 'c1_furn_roasting_spit_tavern_hearth').createInstance(); // 3x2, heightM = 2.52
  const signboard = pack.entries.find((e) => e.id === 'c1_furn_carved_guild_standing_signboard').createInstance(); // 1x1
  const bookcase = pack.entries.find((e) => e.id === 'c5_furn_scholar_bookcase_scattered_scrolls').createInstance(); // 3x1
  const cornerFern = pack.entries.find((e) => e.id === 'c5_furn_corner_terracotta_fern_candelabrum').createInstance(); // 1x1, requiresFrontAccessClearance = false

  const roomyGrid = { gridW: 12, gridD: 12, ceilingH: 3.4, entranceCell: { x: 11, z: 11 } };
  for (const entry of pack.entries) {
    const inst = entry.createInstance();
    for (const deg of [0, 90, 180, 270]) {
      const box = inst.getRotatedFootprintBox(3, 3, deg);
      const expectedW = deg % 180 === 0 ? entry.furnishingMeta.footprintW : entry.furnishingMeta.footprintD;
      const expectedD = deg % 180 === 0 ? entry.furnishingMeta.footprintD : entry.furnishingMeta.footprintW;
      assert.equal(box.spanW, expectedW, `${entry.id} deg=${deg} spanW`);
      assert.equal(box.spanD, expectedD, `${entry.id} deg=${deg} spanD`);
      assert.equal(box.occupiedCells.length, expectedW * expectedD);

      const check = inst.canPlaceInPremisesGrid(roomyGrid, 3, 3, deg, new Set());
      assert.equal(check.allowed, true, `${entry.id} deg=${deg} should place cleanly in roomy grid`);
    }
  }

  const box0 = bookcase.getRotatedFootprintBox(2, 4, 0);
  assert.equal(box0.spanW, 3);
  assert.equal(box0.spanD, 1);
  assert.deepEqual(box0.frontAccessCell, { x: 3, z: 5 });

  const box90 = bookcase.getRotatedFootprintBox(2, 4, 90);
  assert.equal(box90.quarterTurns, 1);
  assert.equal(box90.spanW, 1);
  assert.equal(box90.spanD, 3);
  assert.deepEqual(box90.frontAccessCell, { x: 3, z: 5 });

  const box180 = counter.getRotatedFootprintBox(2, 4, 180);
  assert.equal(box180.quarterTurns, 2);
  assert.deepEqual(box180.frontAccessCell, { x: 3, z: 3 });

  const box270 = counter.getRotatedFootprintBox(2, 4, 270);
  assert.equal(box270.quarterTurns, 3);
  assert.deepEqual(box270.frontAccessCell, { x: 1, z: 5 });

  const shopGrid = {
    gridW: 10,
    gridD: 8,
    ceilingH: 3.2,
    entranceCell: { x: 4, z: 7 },
  };

  const validPlace = counter.canPlaceInPremisesGrid(shopGrid, 2, 2, 0, new Set());
  assert.equal(validPlace.allowed, true);
  assert.equal(validPlace.reason, 'valid_placement');

  const doorwayBlocked = counter.canPlaceInPremisesGrid(shopGrid, 3, 7, 0, new Set());
  assert.equal(doorwayBlocked.allowed, false);
  assert.equal(doorwayBlocked.reason, 'blocks_premises_doorway');

  const occupied = new Set(validPlace.box.occupiedCells.map((c) => c.key));
  const overlapCheck = bar.canPlaceInPremisesGrid(shopGrid, 3, 2, 90, occupied);
  assert.equal(overlapCheck.allowed, false);
  assert.equal(overlapCheck.reason, 'overlaps_existing_furnishing');
  assert.equal(overlapCheck.conflictCell, '3,2');

  const frontWallBlocked = bookcase.canPlaceInPremisesGrid(shopGrid, 0, 7, 0, new Set());
  assert.equal(frontWallBlocked.allowed, false);
  assert.equal(frontWallBlocked.reason, 'front_interaction_side_blocked_by_wall');

  const decorFlushWall = signboard.canPlaceInPremisesGrid(shopGrid, 0, 7, 0, new Set());
  assert.equal(decorFlushWall.allowed, true);

  const cornerFlushWall = cornerFern.canPlaceInPremisesGrid(shopGrid, 9, 7, 0, new Set());
  assert.equal(cornerFlushWall.allowed, true);

  const lowCellarGrid = { gridW: 10, gridD: 8, ceilingH: 2.2 };
  const ceilingOverflow = hearth.canPlaceInPremisesGrid(lowCellarGrid, 2, 2, 0, new Set());
  assert.equal(ceilingOverflow.allowed, false);
  assert.equal(ceilingOverflow.reason, 'exceeds_ceiling_height');
});

test('buildVisual(ctx) verifies V2 Baked AO, >= 6 distinct colors, 6-BFS 0 floating voxels, anatomical parts, and 0 leaks on dispose() across all 34 entries', () => {
  const scope = new ResourceScope('test_furnishing_visuals_r3_01');
  const sharedMaterials = {
    voxel_furnishing_wood_shared: { key: 'voxel_furnishing_wood_shared', shared: true },
    voxel_furnishing_metal_shared: { key: 'voxel_furnishing_metal_shared', shared: true },
  };

  const handlesById = new Map();

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({
      scope,
      variantSeed: 0,
      polityId: 'kingdom_morningstar',
      prosperityState: 'flourishing',
      sharedMaterials,
    });

    handlesById.set(entry.id, handle);

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.disposed, false);
    assert.ok(handle.object3D && handle.object3D.isObject3D === true);
    assert.equal(handle.object3D.craftTier, 'v2_sculpted');
    assert.equal(handle.object3D.bounds.min.y, 0, `${entry.id}: visual mesh bounds.min.y must sit at y = 0`);
    assert.equal(handle.object3D.bounds.max.y, entry.furnishingMeta.heightM, `${entry.id}: visual mesh bounds.max.y must equal heightM`);

    const stats = handle.object3D.stats;
    assert.equal(stats.craftTier, 'v2_sculpted');
    assert.equal(stats.hasBakedAO, true);
    assert.equal(stats.usesSmoothPrimitives, false);
    assert.equal(stats.floatingVoxelCount, 0, `${entry.id}: expected 0 floating voxels under 6-BFS, got ${stats.floatingVoxelCount}`);
    assert.ok(
      stats.distinctColorCount >= 6,
      `${entry.id}: expected >= 6 distinct voxel colors, got ${stats.distinctColorCount}`
    );
    assert.equal(stats.primitiveCount, entry.budget.declaredPrimitives);
    assert.ok(stats.primitiveCount >= 18 && stats.primitiveCount <= 96);
    assert.equal(stats.vertexCount, entry.budget.declaredVertices);
    assert.ok(stats.vertexCount >= 1200 && stats.vertexCount <= 4500);
    assert.ok(stats.drawCalls >= 1 && stats.drawCalls <= 2);
    assert.equal(handle.object3D.children.length, stats.drawCalls);

    for (const childMesh of handle.object3D.children) {
      assert.equal(childMesh.material, sharedMaterials[childMesh.materialKey]);
      assert.ok(childMesh.geometry.attributes.position.array.length > 0);
      assert.equal(
        childMesh.geometry.attributes.position.array.length,
        childMesh.geometry.vertexCount * 3
      );
      assert.equal(
        childMesh.geometry.index.array.length,
        childMesh.geometry.quadCount * 6
      );
    }
  }

  // Verify bespoke V2 anatomical detail tags (including #8 Oak Abacus Shop Counter spotlight sculptures)
  const oakCounterTags = handlesById.get('c1_furn_oak_abacus_shop_counter').object3D.partTags;
  assert.ok(oakCounterTags.includes('riveted_corner_hinge'));
  assert.ok(oakCounterTags.includes('drawer_handle'));
  assert.ok(oakCounterTags.includes('abacus_beads'));
  assert.ok(oakCounterTags.includes('scale_suspended_pans'));
  assert.ok(oakCounterTags.includes('ledger_pages'));
  assert.ok(oakCounterTags.includes('wax_seal_pad'));

  assert.ok(handlesById.get('c1_furn_dwarven_bellows_forge_anvil').object3D.partTags.includes('anvil_horn_tip'));
  assert.ok(handlesById.get('c1_furn_masonry_copperpot_cooking_hearth').object3D.partTags.includes('octagonal_copper_pot'));
  assert.ok(handlesById.get('c1_furn_octagonal_oak_ale_cask_rack').object3D.partTags.includes('octagonal_cask'));
  assert.ok(handlesById.get('c1_furn_brass_six_arm_candelabra').object3D.partTags.includes('stepped_chandelier_arm'));

  assert.ok(handlesById.get('c5_furn_scholar_bookcase_scattered_scrolls').object3D.partTags.includes('sliding_ladder_stile'));
  assert.ok(handlesById.get('c5_furn_tavern_double_cask_tankard_rack').object3D.partTags.includes('hanging_pewter_tankard'));
  assert.ok(handlesById.get('c5_furn_masonry_fireplace_irons_log_basket').object3D.partTags.includes('forged_fire_tongs'));
  assert.ok(handlesById.get('c5_furn_heraldic_tapestry_polearm_rack').object3D.partTags.includes('halberd_axe_blade'));
  assert.ok(handlesById.get('c5_furn_alchemist_alembic_rainbow_vials_bench').object3D.partTags.includes('potion_vial_amethyst'));
  assert.ok(handlesById.get('c5_furn_tailor_dressform_silk_bolts_table').object3D.partTags.includes('dressform_bust_torso'));
  assert.ok(handlesById.get('c5_furn_wrought_iron_wagonwheel_chandelier_stand').object3D.partTags.includes('stepped_chandelier_rim'));
  assert.ok(handlesById.get('c5_furn_navigator_octagonal_globe_chart_chest').object3D.partTags.includes('octagonal_globe_core'));
  assert.ok(handlesById.get('c5_furn_kitchen_hanging_copper_pans_hutch').object3D.partTags.includes('hanging_copper_skillet'));
  assert.ok(handlesById.get('c5_furn_carved_four_poster_draped_bed').object3D.partTags.includes('foot_blanket_chest'));
  assert.ok(handlesById.get('c5_furn_entryway_cloak_lantern_boot_bench').object3D.partTags.includes('storm_lantern_flame'));
  assert.ok(handlesById.get('c5_furn_larder_waxed_cheese_cured_ham_rack').object3D.partTags.includes('octagonal_red_wax_cheese'));

  assert.equal(scope.getStats().activeHandles, 68, '34 entries x 2 material geometries = 68 tracked GPU handles');

  // Dispose a single handle explicitly first
  const firstHandle = handlesById.get('c1_furn_oak_abacus_shop_counter');
  firstHandle.dispose();
  assert.equal(firstHandle.disposed, true);
  assert.equal(firstHandle.object3D.children[0].geometry.attributes.position.array.length, 0);
  assert.equal(scope.getStats().activeHandles, 66);

  // Disposing the ResourceScope deterministically releases all remaining handles
  scope.dispose();
  assert.equal(scope.disposed, true);
  assert.equal(scope.getStats().activeHandles, 0);
  assert.equal(scope.getStats().totalEstimatedGpuBytes, 0);

  for (const handle of handlesById.values()) {
    assert.equal(handle.disposed, true);
    for (const childMesh of handle.object3D.children) {
      assert.equal(childMesh.geometry.disposed, true);
      assert.equal(childMesh.geometry.attributes.position.array.length, 0);
      assert.equal(childMesh.geometry.index.array.length, 0);
    }
  }
});
