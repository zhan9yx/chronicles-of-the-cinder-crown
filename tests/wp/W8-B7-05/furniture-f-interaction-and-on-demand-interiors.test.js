import { packSources } from '../../../src/core/asset_runtime/PackSources.js';
/**
 * @file tests/wp/W8-B7-05/furniture-f-interaction-and-on-demand-interiors.test.js
 * Automated verification suite for Wave 8 Track B Round B7 (`W8-B7-05`):
 *   1. Universal `[F]` Furniture Interaction indexing >= 107 (all 245) `furnishingMeta` assets
 *      across the 100 asset packs, binding world-space `InteractionSocket`s, and driving the
 *      3D stepped wrought-brass ground interaction halo + prompt payload.
 *   2. Seats & Benches `[F]` loop (`contactLocal` -> `'seated'`, `'occupied'` anti-hijack lock,
 *      second `[F]` & movement release -> `'free'` at `exitLocal`).
 *   3. Beds `[F]` loop (`'resting'`, HP/fatigue recovery + time-advance hook) & Storage Chests
 *      `[F]` loop (persistent container inventory, lid open/close, idempotent zero-duplication transfer).
 *   4. Artisan Workstations, Hearths & Counters `[F]` loop across all 5 crafting domains
 *      (`smithing`, `tailoring`, `alchemy`, `baking_cooking`, `exchange_counter`).
 *   5. On-demand `rooms[]` & shop/residential interiors (`0` outdoor mesh load, 2D OBB non-overlap,
 *      `>= 1.4m` doorway clearance, and 100% `ResourceScope` zero-leak teardown on `leaveBuildingInterior`).
 *   6. Copy, IP & text hygiene gate (`0` errors, `0` warnings, `0` Unicode emoji, `0` spaced middle-dots).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import {
  extractPositionFromMat4,
  multiplyMat4,
} from '../../../src/physics/InteractionSocket.js';
import {
  CRAFTING_STATION_DOMAINS,
  DOORWAY_MIN_CLEARANCE_M,
  InteriorFurnishingAndFurnitureInteraction,
  createInteriorFurnishingSystem,
} from '../../../src/systems/InteriorFurnishingAndFurnitureInteraction.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function countInteriorGroupsInScene(scene) {
  let count = 0;
  for (const child of scene.children) {
    if (typeof child.name === 'string' && child.name.startsWith('interior_soft_furnishing_')) {
      count += 1;
    }
  }
  return count;
}

function dist3D(a, b) {
  return Math.hypot((a.x || 0) - (b.x || 0), (a.y || 0) - (b.y || 0), (a.z || 0) - (b.z || 0));
}

/* ============================================================================
 * 1. 100-Pack `furnishingMeta` Indexing (>= 107), World Sockets & Brass Halo
 * ========================================================================== */

test('T(W8-B7-05).1 Indexes >= 107 (245) furnishingMeta assets across enabled packs, binds InteractionSockets & 3D Brass Halo', async () => {
  const scene = new THREE.Scene();
  const sys = createInteriorFurnishingSystem({ scene });

  try {
    const scanReport = await sys.indexAllFurnishingPacks();
    assert.equal(scanReport.ok, true);
    const sources=packSources();
    assert.ok(sources.some(r=>r.packId==='pack_c12_quest_bespoke_props'));
    assert.equal(scanReport.scannedPackCount, sources.length);
    assert.ok(
      scanReport.totalIndexedFurnishings >= 107,
      `Expected >= 107 furnishingMeta assets, indexed ${scanReport.totalIndexedFurnishings}`
    );
    assert.equal(sys.getIndexedFurnishingCount(), scanReport.totalIndexedFurnishings);

    // Confirm core packs required by W8-B7-05 all contributed real furnishingMeta assets
    for (const requiredPackId of [
      'pack_c1_furnishings_interior_fixtures',
      'pack_c8_interior_shops_and_guild_rooms',
      'pack_c9_hub_social_exhibits_and_life',
      'pack_c10_urban_streets_lanterns_and_clutter',
      'pack_c11_artisan_workshops_and_machines',
    ]) {
      const fromPack = sys.listIndexedFurnishings({ packId: requiredPackId });
      assert.ok(fromPack.length > 0, `Expected furnishingMeta entries from ${requiredPackId}`);
    }

    // Bind ALL 245 (>= 107) distinct real furnishingMeta assets into world-space InteractionSockets
    const allFurnishings = sys.listIndexedFurnishings();
    assert.ok(allFurnishings.length >= 107);

    for (let i = 0; i < allFurnishings.length; i += 1) {
      const item = allFurnishings[i];
      const gx = (i % 11) * 8;
      const gz = Math.floor(i / 11) * 8;
      const placed = sys.placeFurnitureInstance({
        instanceId: `grid_furn_${i}`,
        assetId: item.assetId,
        position: { x: gx, y: 0, z: gz },
        yaw: 0,
      });
      assert.ok(placed.object3D instanceof THREE.Group);
      assert.ok(placed.socketIds.length >= 1);
      for (const sid of placed.socketIds) {
        const sock = sys.socketRegistry.getSocket(sid);
        assert.ok(sock, `Socket ${sid} must be registered in InteractionSocketRegistry`);
        assert.equal(sock.occupancy, 'free');
      }
    }

    // Verify proximity prompt & 3D stepped brass ground halo within 2.6m vs out of range
    const firstPlaced = sys.getPlacedFurniture('grid_furn_0');
    const firstSock = firstPlaced.sockets[0];
    const approachWorld = extractPositionFromMat4(
      multiplyMat4(firstPlaced.worldMatrix, firstSock.approachLocal)
    );

    const nearPrompt = sys.findNearestInteractableFurniture(
      { x: approachWorld.x, y: 0, z: approachWorld.z + 0.35 },
      Math.PI,
      2.6
    );
    assert.ok(nearPrompt, 'Expected nearby [F] furniture prompt within 2.6m');
    assert.equal(nearPrompt.keyHint, '[F]');
    assert.equal(nearPrompt.assetId, firstPlaced.assetId);
    assert.equal(nearPrompt.functionalSlotType, firstPlaced.functionalSlotType);
    assert.ok(nearPrompt.promptZh.startsWith('[F]'));
    assert.ok(nearPrompt.socketId.startsWith('grid_furn_0::'));

    const halo = sys.getBrassHaloObject3D();
    assert.ok(halo instanceof THREE.Group);
    assert.equal(halo.visible, true);
    assert.equal(halo.userData.keyHint, '[F]');
    assert.equal(halo.userData.socketId, nearPrompt.socketId);

    const farPrompt = sys.findNearestInteractableFurniture({ x: -999, y: 0, z: -999 }, 0, 2.6);
    assert.equal(farPrompt, null);
    assert.equal(halo.visible, false);
  } finally {
    await sys.dispose();
  }
});

/* ============================================================================
 * 2. Seats & Benches `[F]` Loop (`seated`, Anti-Hijack Lock, `exitLocal`)
 * ========================================================================== */

test('T(W8-B7-05).2 Chair/Bench [F] Seated Alignment, Exclusive Occupancy Lock & [F]/Movement Exit', async () => {
  const scene = new THREE.Scene();
  const sys = createInteriorFurnishingSystem({ scene });

  try {
    await sys.indexAllFurnishingPacks({
      packIds: ['pack_c1_furnishings_interior_fixtures', 'pack_c9_hub_social_exhibits_and_life'],
    });

    const bench = sys.placeFurnitureInstance({
      instanceId: 'test_seaview_bench_01',
      assetId: 'c9_exh_wrought_seaview_bench',
      position: { x: 10, y: 0, z: 12 },
      yaw: Math.PI * 0.25,
    });
    assert.equal(bench.interactionMode, 'seat');

    const primarySocket = bench.sockets[0];
    const expectedContactWorld = extractPositionFromMat4(
      multiplyMat4(bench.worldMatrix, primarySocket.contactLocal)
    );
    const expectedExitWorld = extractPositionFromMat4(
      multiplyMat4(bench.worldMatrix, primarySocket.exitLocal)
    );
    const approachWorld = extractPositionFromMat4(
      multiplyMat4(bench.worldMatrix, primarySocket.approachLocal)
    );

    const actorA = {
      actorId: 'player_alpha',
      position: { x: approachWorld.x + 0.2, y: 0, z: approachWorld.z + 0.2 },
      yaw: 0,
      interactionState: 'idle',
    };
    const actorB = {
      actorId: 'companion_beta',
      position: { x: approachWorld.x + 0.15, y: 0, z: approachWorld.z + 0.15 },
      yaw: 0,
      interactionState: 'idle',
    };

    // 1. Actor A presses [F] -> aligns to contactLocal, enters 'seated', marks socket 'occupied'
    const sitRes = sys.handleKeyFInteraction(actorA, { socketId: primarySocket.id });
    assert.equal(sitRes.ok, true);
    assert.equal(sitRes.nextState, 'seated');
    assert.equal(actorA.interactionState, 'seated');
    assert.equal(primarySocket.occupancy, 'occupied');
    assert.equal(primarySocket.occupantId, 'player_alpha');
    assert.ok(
      dist3D(actorA.position, expectedContactWorld) < 1e-4,
      `Expected seated position ${JSON.stringify(expectedContactWorld)}, got ${JSON.stringify(actorA.position)}`
    );

    // 2. Actor B tries to sit on the exact same occupied seat -> rejected with SOCKET_OCCUPIED
    const hijackRes = sys.handleKeyFInteraction(actorB, { socketId: primarySocket.id });
    assert.equal(hijackRes.ok, false);
    assert.equal(hijackRes.code, 'SOCKET_OCCUPIED');
    assert.equal(hijackRes.occupantId, 'player_alpha');
    assert.equal(actorB.interactionState, 'idle');

    // 3. Actor A presses [F] again -> releases to 'free' and stands at exitLocal
    const standRes = sys.handleKeyFInteraction(actorA);
    assert.equal(standRes.ok, true);
    assert.equal(standRes.transitioned, 'released');
    assert.equal(standRes.nextState, 'idle');
    assert.equal(actorA.interactionState, 'idle');
    assert.equal(primarySocket.occupancy, 'free');
    assert.equal(primarySocket.occupantId, null);
    assert.ok(
      dist3D(actorA.position, expectedExitWorld) < 1e-4,
      `Expected stand-up exit position ${JSON.stringify(expectedExitWorld)}, got ${JSON.stringify(actorA.position)}`
    );

    // 4. Re-sit and release via movement vector (`notifyActorMovement`)
    const sitAgain = sys.handleKeyFInteraction(actorA, { socketId: primarySocket.id });
    assert.equal(sitAgain.ok, true);
    assert.equal(primarySocket.occupancy, 'occupied');

    const moveRelease = sys.notifyActorMovement(actorA, { x: 0.8, z: 0.2 });
    assert.equal(moveRelease.released, true);
    assert.equal(actorA.interactionState, 'idle');
    assert.equal(primarySocket.occupancy, 'free');
    assert.ok(dist3D(actorA.position, expectedExitWorld) < 1e-4);
  } finally {
    await sys.dispose();
  }
});

/* ============================================================================
 * 3. Bed `[F]` Rest Recovery & Storage Chest `[F]` Persistent Idempotent Ledger
 * ========================================================================== */

test('T(W8-B7-05).3 Bed [F] Rest Recovery & Storage Chest [F] Idempotent Zero-Duplication Container', async () => {
  const scene = new THREE.Scene();
  let advancedClockPayload = null;
  let restCallbackPayload = null;

  const sys = createInteriorFurnishingSystem({
    scene,
    onAdvanceTime: (p) => {
      advancedClockPayload = p;
    },
    onRestComplete: (p) => {
      restCallbackPayload = p;
    },
  });

  try {
    await sys.indexAllFurnishingPacks({ packIds: ['pack_c1_furnishings_interior_fixtures'] });

    // --- Part A: Bed Rest ---
    const bed = sys.placeFurnitureInstance({
      instanceId: 'inn_canopy_bed_01',
      assetId: 'c1_furn_morningstar_canopy_four_poster_bed',
      position: { x: 0, y: 0, z: 0 },
      yaw: 0,
    });
    assert.equal(bed.interactionMode, 'bed');
    const bedSock = bed.sockets[0];
    const bedApproach = extractPositionFromMat4(multiplyMat4(bed.worldMatrix, bedSock.approachLocal));
    const bedExit = extractPositionFromMat4(multiplyMat4(bed.worldMatrix, bedSock.exitLocal));

    const tiredHero = {
      actorId: 'hero_rest_tester',
      position: { x: bedApproach.x, y: 0, z: bedApproach.z },
      yaw: 0,
      hp: 28,
      maxHp: 96,
      fatigue: 75,
      exhaustion: 2,
      interactionState: 'idle',
    };

    const restEnter = sys.handleKeyFInteraction(tiredHero, {
      socketId: bedSock.id,
      restHours: 8,
    });
    assert.equal(restEnter.ok, true);
    assert.equal(restEnter.nextState, 'resting');
    assert.equal(tiredHero.interactionState, 'resting');
    assert.equal(bedSock.occupancy, 'occupied');
    assert.equal(tiredHero.hp, 96);
    assert.equal(tiredHero.fatigue, 0);
    assert.equal(tiredHero.exhaustion, 1);
    assert.equal(restEnter.restOutcome.hpRestored, 68);
    assert.equal(restEnter.restOutcome.fatigueCleared, 75);
    assert.equal(advancedClockPayload?.hours, 8);
    assert.equal(restCallbackPayload?.hpAfter, 96);

    const wakeRes = sys.handleKeyFInteraction(tiredHero);
    assert.equal(wakeRes.ok, true);
    assert.equal(tiredHero.interactionState, 'idle');
    assert.equal(bedSock.occupancy, 'free');
    assert.ok(dist3D(tiredHero.position, bedExit) < 1e-4);

    // --- Part B: Storage Chest Persistent Idempotent Container ---
    const chest = sys.placeFurnitureInstance({
      instanceId: 'camphor_storage_chest_01',
      assetId: 'c1_furn_mithril_clasped_camphor_chest',
      position: { x: 4.5, y: 0, z: 0 },
      yaw: 0,
      containerInitialItems: [{ itemId: 'potion_herbal_salve', titleZh: '百草药膏', quantity: 2 }],
    });
    assert.equal(chest.interactionMode, 'storage');
    assert.equal(chest.lidState, 'closed');

    const chestSock = chest.sockets[0];
    const chestApproach = extractPositionFromMat4(
      multiplyMat4(chest.worldMatrix, chestSock.approachLocal)
    );
    const playerBag = [
      { itemId: 'ingot_veinsilver_refined', titleZh: '青纹银精锭', quantity: 5 },
    ];
    const looter = {
      actorId: 'hero_chest_tester',
      position: { x: chestApproach.x, y: 0, z: chestApproach.z },
      yaw: Math.PI,
      interactionState: 'idle',
    };

    const openRes = sys.handleKeyFInteraction(looter, { socketId: chestSock.id });
    assert.equal(openRes.ok, true);
    assert.equal(openRes.nextState, 'storage_open');
    assert.equal(chest.lidState, 'open');
    assert.equal(chest.object3D.userData.lidState, 'open');
    assert.ok(openRes.containerSession);

    // Deposit 3 ingots with commandId; replay same commandId -> 0 duplicate items!
    const dep1 = openRes.containerSession.deposit(
      playerBag,
      { itemId: 'ingot_veinsilver_refined', titleZh: '青纹银精锭', quantity: 3 },
      'cmd_chest_dep_1'
    );
    assert.equal(dep1.ok, true);
    assert.equal(dep1.idempotentReplay, false);

    const depReplay = openRes.containerSession.deposit(
      playerBag,
      { itemId: 'ingot_veinsilver_refined', titleZh: '青纹银精锭', quantity: 3 },
      'cmd_chest_dep_1'
    );
    assert.equal(depReplay.ok, true);
    assert.equal(depReplay.idempotentReplay, true);

    // Total ingots across bag (2) + chest (3) MUST equal initial 5
    const bagIngotsAfterDep = playerBag.find((x) => x.itemId === 'ingot_veinsilver_refined')?.quantity || 0;
    const chestIngotsAfterDep =
      openRes.containerSession.getItems().find((x) => x.itemId === 'ingot_veinsilver_refined')?.quantity || 0;
    assert.equal(bagIngotsAfterDep, 2);
    assert.equal(chestIngotsAfterDep, 3);
    assert.equal(bagIngotsAfterDep + chestIngotsAfterDep, 5);

    // Withdraw 1 ingot + 2 potions with commandId idempotency
    const wd1 = openRes.containerSession.withdraw(
      playerBag,
      'ingot_veinsilver_refined',
      1,
      'cmd_chest_wd_1'
    );
    const wdReplay = openRes.containerSession.withdraw(
      playerBag,
      'ingot_veinsilver_refined',
      1,
      'cmd_chest_wd_1'
    );
    assert.equal(wd1.ok, true);
    assert.equal(wdReplay.idempotentReplay, true);
    assert.equal(playerBag.find((x) => x.itemId === 'ingot_veinsilver_refined').quantity, 3);

    // Close chest with [F] -> lid closes, socket frees, contents persist when re-opened
    const closeRes = sys.handleKeyFInteraction(looter);
    assert.equal(closeRes.ok, true);
    assert.equal(chest.lidState, 'closed');
    assert.equal(chest.object3D.userData.lidState, 'closed');
    assert.equal(chestSock.occupancy, 'free');

    looter.position = { x: chestApproach.x, y: 0, z: chestApproach.z };
    const reopenRes = sys.handleKeyFInteraction(looter, { socketId: chestSock.id });
    assert.equal(reopenRes.ok, true);
    assert.equal(
      reopenRes.containerSession.getItems().find((x) => x.itemId === 'ingot_veinsilver_refined')?.quantity,
      2
    );
    sys.handleKeyFInteraction(looter);
  } finally {
    await sys.dispose();
  }
});

/* ============================================================================
 * 4. Artisan Workstations, Hearths & Counters `[F]` Across All 5 Domains
 * ========================================================================== */

test('T(W8-B7-05).4 Workstations & Hearths [F] Crafting Sessions across all 5 Domains', async () => {
  const scene = new THREE.Scene();
  const openedSessions = [];
  const sys = createInteriorFurnishingSystem({
    scene,
    onCraftingSessionOpen: (s) => openedSessions.push(s.stationType),
  });

  try {
    await sys.indexAllFurnishingPacks({
      packIds: [
        'pack_c1_furnishings_interior_fixtures',
        'pack_c8_interior_shops_and_guild_rooms',
        'pack_c11_artisan_workshops_and_machines',
      ],
    });

    const stationMatrix = [
      {
        assetId: 'c1_furn_dwarven_bellows_forge_anvil',
        expectedDomain: 'smithing',
        recipeId: 'rcp_smith_veinsilver_ingot',
        materials: { ore_veinsilver_raw: 2, fuel_charcoal: 1 },
        expectedOutputId: 'ingot_veinsilver_refined',
      },
      {
        assetId: 'c11_mch_two_tier_jacquard_loom',
        expectedDomain: 'tailoring',
        recipeId: 'rcp_tailor_lined_travel_cloak',
        materials: { bolt_fine_linen: 2, thread_waxed: 1 },
        expectedOutputId: 'garment_lined_travel_cloak',
      },
      {
        assetId: 'c8_shop_furn_mortar_dosing_desk',
        expectedDomain: 'alchemy',
        recipeId: 'rcp_alch_mistfen_salve',
        materials: { herb_silverleaf: 2, vial_spring_water: 1 },
        expectedOutputId: 'potion_herbal_salve',
      },
      {
        assetId: 'c8_shop_furn_brick_bread_oven',
        expectedDomain: 'baking_cooking',
        recipeId: 'rcp_bake_stone_hearth_loaf',
        materials: { grain_golden_flour: 2, starter_sourdough: 1 },
        expectedOutputId: 'food_hearth_sourdough_loaf',
      },
      {
        assetId: 'c8_shop_furn_bullion_grate_counter',
        expectedDomain: 'exchange_counter',
        recipeId: 'rcp_counter_trade_voucher',
        materials: { bullion_silver_bar: 1 },
        expectedOutputId: 'doc_sealed_trade_voucher',
      },
    ];

    assert.deepEqual(
      stationMatrix.map((s) => s.expectedDomain),
      [...CRAFTING_STATION_DOMAINS]
    );

    for (let i = 0; i < stationMatrix.length; i += 1) {
      const spec = stationMatrix[i];
      const placed = sys.placeFurnitureInstance({
        instanceId: `station_${spec.expectedDomain}`,
        assetId: spec.assetId,
        position: { x: i * 8, y: 0, z: 0 },
        yaw: 0,
      });
      assert.equal(placed.interactionMode, 'crafting');
      assert.equal(placed.craftingStationType, spec.expectedDomain);

      const sock = placed.sockets[0];
      const approach = extractPositionFromMat4(multiplyMat4(placed.worldMatrix, sock.approachLocal));

      const crafter = {
        actorId: `artisan_${spec.expectedDomain}`,
        position: { x: approach.x, y: 0, z: approach.z },
        yaw: Math.PI,
        interactionState: 'idle',
      };
      const rival = {
        actorId: `rival_${spec.expectedDomain}`,
        position: { x: approach.x, y: 0, z: approach.z },
        yaw: Math.PI,
        interactionState: 'idle',
      };

      const enterRes = sys.handleKeyFInteraction(crafter, { socketId: sock.id });
      assert.equal(enterRes.ok, true);
      assert.equal(enterRes.nextState, 'crafting');
      assert.equal(enterRes.craftingStationType, spec.expectedDomain);
      assert.equal(sock.occupancy, 'occupied');
      assert.ok(enterRes.craftingSession.recipes.length >= 1);

      // Rival cannot hijack occupied workstation
      const rivalTry = sys.handleKeyFInteraction(rival, { socketId: sock.id });
      assert.equal(rivalTry.ok, false);
      assert.equal(rivalTry.code, 'SOCKET_OCCUPIED');

      // Execute recipe craft
      const inv = { ...spec.materials };
      const craftRes = enterRes.craftingSession.craft(spec.recipeId, inv);
      assert.equal(craftRes.ok, true);
      assert.ok((inv[spec.expectedOutputId] || 0) >= 1);

      // Press [F] again to release station
      const leaveRes = sys.handleKeyFInteraction(crafter);
      assert.equal(leaveRes.ok, true);
      assert.equal(sock.occupancy, 'free');
      assert.equal(enterRes.craftingSession.status, 'closed');
    }

    assert.deepEqual(openedSessions, [...CRAFTING_STATION_DOMAINS]);
  } finally {
    await sys.dispose();
  }
});

/* ============================================================================
 * 5. On-Demand `rooms[]` Interiors, 2D OBB Non-Overlap & `ResourceScope` Zero-Leak
 * ========================================================================== */

test('T(W8-B7-05).5 On-Demand rooms[] Shop & Residential Interiors: 0 Outdoor Load, 0 Overlap, >=1.4m Doorway & 0 Leak Teardown', async () => {
  const scene = new THREE.Scene();
  const sys = new InteriorFurnishingAndFurnitureInteraction({ scene });

  try {
    // 1. Outdoor baseline MUST keep 0 interior soft-furnishing meshes in THREE.Scene
    const outdoorBaseline = sys.getActiveInteriorStats();
    assert.equal(outdoorBaseline.isOutdoorZeroInteriorLoad, true);
    assert.equal(outdoorBaseline.activeBuildingCount, 0);
    assert.equal(outdoorBaseline.activeInteriorMeshCount, 0);
    assert.equal(outdoorBaseline.activeInteriorSocketCount, 0);
    assert.equal(countInteriorGroupsInScene(scene), 0);

    // Pre-index building archetypes from pack_c1_buildings_civic_landmarks as well
    const civicPack = await sys.packLoader.loadPack('pack_c1_buildings_civic_landmarks');
    sys.indexLoadedPack(civicPack);

    const buildingsToTest = [
      {
        buildingId: 'shop_apothecary_01',
        archetypeId: 'c8_shop_hundred_herb_apothecary', // Real 2-room rooms[] shop from pack_c8!
        position: { x: 24, y: 0, z: -12 },
        yaw: 0,
      },
      {
        buildingId: 'shop_bakery_02',
        archetypeId: 'c8_shop_redbrick_hearth_bakery',
        position: { x: 42, y: 0, z: -12 },
        yaw: Math.PI * 0.5,
      },
      {
        buildingId: 'shop_tailor_03',
        archetypeId: 'c8_shop_brocade_tailor_atelier',
        position: { x: 60, y: 0, z: -12 },
        yaw: 0,
      },
      {
        buildingId: 'shop_armory_04',
        archetypeId: 'c8_shop_heavy_armor_fitting_hall',
        position: { x: 78, y: 0, z: -12 },
        yaw: 0,
      },
      {
        buildingId: 'shop_bookhall_05',
        archetypeId: 'c8_shop_tiered_archive_bookhall',
        position: { x: 96, y: 0, z: -12 },
        yaw: 0,
      },
      {
        buildingId: 'civic_tavern_06',
        archetypeId: 'c1_civic_three_story_banquet_grand_tavern', // Real 3-room rooms[] complex!
        position: { x: 120, y: 0, z: 18 },
        yaw: 0,
      },
      {
        buildingId: 'home_bedroom_07',
        interiorRoomType: 'residence_bedroom',
        rooms: [
          {
            roomId: 1,
            floorId: 0,
            bounds: { center: { x: 0, y: 1.6, z: 0 }, halfExtents: { x: 4.4, y: 1.6, z: 3.8 } },
          },
        ],
        portals: [
          {
            id: 'home_front_door',
            center: { x: 0, y: 0, z: 3.8 },
            normal: { x: 0, y: 0, z: 1 },
            width: 1.6,
          },
        ],
        position: { x: -18, y: 0, z: 20 },
        yaw: 0,
      },
    ];

    for (const bldg of buildingsToTest) {
      const interior = await sys.enterBuildingInterior(bldg);
      assert.equal(interior.ok, true);
      assert.ok(interior.placedItems.length >= 3, `Expected >= 3 placed furnishings in ${bldg.buildingId}`);
      assert.ok(interior.socketIds.length >= 3, `Expected >= 3 registered indoor [F] sockets in ${bldg.buildingId}`);
      assert.equal(countInteriorGroupsInScene(scene), 1);

      // Verify 2D OBB non-overlapping placement & >= 1.4m doorway clearance
      assert.equal(
        interior.layoutValidation.ok,
        true,
        `Layout validation failed for ${bldg.buildingId}: ${JSON.stringify(interior.layoutValidation)}`
      );
      assert.equal(interior.layoutValidation.pairwiseOverlapCount, 0);
      assert.equal(interior.layoutValidation.doorwayViolationCount, 0);
      assert.ok(
        interior.layoutValidation.minDoorwayClearanceM >= DOORWAY_MIN_CLEARANCE_M,
        `Expected doorway clearance >= ${DOORWAY_MIN_CLEARANCE_M}m, got ${interior.layoutValidation.minDoorwayClearanceM}m`
      );

      // Verify real THREE.Mesh instances with BufferGeometry exist inside interiorRootGroup
      let realMeshCount = 0;
      interior.interiorRootGroup.traverse((node) => {
        if (node instanceof THREE.Mesh && node.geometry instanceof THREE.BufferGeometry) {
          assert.ok(node.geometry.getAttribute('position').count > 0);
          realMeshCount += 1;
        }
      });
      assert.ok(realMeshCount >= interior.placedItems.length);

      // Occupy an indoor furniture socket via [F], then leave the building while occupied
      const firstFurn = interior.placedItems[0];
      const firstSock = firstFurn.sockets[0];
      const approach = extractPositionFromMat4(
        multiplyMat4(firstFurn.worldMatrix, firstSock.approachLocal)
      );
      const visitor = {
        actorId: `visitor_${bldg.buildingId}`,
        position: { x: approach.x, y: approach.y, z: approach.z },
        yaw: 0,
        interactionState: 'idle',
      };
      const occupyRes = sys.handleKeyFInteraction(visitor, { socketId: firstSock.id });
      assert.equal(occupyRes.ok, true);
      assert.equal(firstSock.occupancy, 'occupied');

      // Leave building -> auto-releases occupied actor, unregisters sockets, detaches scene & disposes scope!
      const leaveReport = await sys.leaveBuildingInterior(bldg.buildingId);
      assert.equal(leaveReport.ok, true);
      assert.equal(leaveReport.scopeDisposed, true);
      assert.equal(leaveReport.remainingScopeHandles, 0);
      assert.equal(interior.interiorScope.disposed, true);
      assert.equal(interior.interiorScope.getStats().activeHandles, 0);
      assert.equal(interior.interiorRootGroup.parent, null);
      assert.equal(visitor.interactionState, 'idle');

      for (const sid of interior.socketIds) {
        assert.equal(
          sys.socketRegistry.getSocket(sid),
          null,
          `Indoor socket ${sid} must be completely unregistered on leaveBuildingInterior`
        );
      }

      const afterLeaveStats = sys.getActiveInteriorStats();
      assert.equal(afterLeaveStats.isOutdoorZeroInteriorLoad, true);
      assert.equal(afterLeaveStats.activeInteriorMeshCount, 0);
      assert.equal(afterLeaveStats.activeInteriorSocketCount, 0);
      assert.equal(afterLeaveStats.activeScopeHandleCount, 0);
      assert.equal(countInteriorGroupsInScene(scene), 0);
    }
  } finally {
    await sys.dispose();
  }
});

/* ============================================================================
 * 6. Strict Copy, IP & Text Hygiene Gate (0 Errors, 0 Warnings, 0 Emoji)
 * ========================================================================== */

test('T(W8-B7-05).6 Copy, IP & Text Hygiene Gate across all W8-B7-05 deliverables', () => {
  const files = [
    'src/systems/InteriorFurnishingAndFurnitureInteraction.js',
    'tests/wp/W8-B7-05/furniture-f-interaction-and-on-demand-interiors.test.js',
  ];
  const handoffRel = 'docs/engineering/handoffs/W8-B7-05.md';
  if (fs.existsSync(path.join(REPO_ROOT, handoffRel))) {
    files.push(handoffRel);
  }

  for (const rel of files) {
    const abs = path.join(REPO_ROOT, rel);
    const content = fs.readFileSync(abs, 'utf8');

    const hygiene = validateTextHygiene(content, rel);
    assert.equal(
      hygiene.ok,
      true,
      `Text hygiene violation in ${rel}: ${JSON.stringify(hygiene.errors)}`
    );
    assert.equal(
      content.includes(' \u00b7 '),
      false,
      `Forbidden spaced middle-dot found in ${rel}`
    );

    const ipFindings = scanSourceForCopyAndIp(content, rel);
    assert.equal(
      ipFindings.length,
      0,
      `Copy/IP violations or warnings in ${rel}: ${JSON.stringify(ipFindings)}`
    );
  }
});
