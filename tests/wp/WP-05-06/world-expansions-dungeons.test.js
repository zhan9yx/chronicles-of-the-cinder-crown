/**
 * @file tests/wp/WP-05-06/world-expansions-dungeons.test.js
 * T(05-06) Automated Verification Suite for WP-05-06 (Wave 5 | world-expansions-dungeons):
 *   1. Authoritative Eight Pelagic Offshore Islands Registry, 1:1 Explicit Evidence-Backed
 *      Legacy ID Mapping (zero array-index guessing; verbatim preservation of unknown IDs),
 *      above-sea grounded landing points, and 8-island Land -> In-Place Save -> Reload -> Return Harbor loop.
 *   2. Deep Subterranean Multi-Floor Traversal (Surface -> B1 -> B2 -> B3 -> In-Place Save/Reload -> Surface),
 *      WP-04-07 MapDomainResolver & SubterraneanFogMapModel floor-isolated sync, 3D floor node cleanup,
 *      and Zero Cross-Domain Coordinate Pollution.
 *   3. Floating Sky Island entry, In-Place Save/Reload, and Surface Return Anchor loop.
 *   4. Features.d.ts GameFeature lifecycle contract & disabled-feature save slice preservation.
 *   5. Text hygiene (0 Emoji, 0 spaced U+00B7) and 0 smooth Three.js primitives across all WP-05-06 files.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
function validateSavePayloadSerializability(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, reason: 'not_plain_object' };
  }
  const seen = new WeakSet();
  const check = (node) => {
    if (node === null || node === undefined) return true;
    const t = typeof node;
    if (t === 'bigint' || t === 'symbol' || t === 'function') return false;
    if (t !== 'object') return true;
    if (
      node.isObject3D === true ||
      node.isMesh === true ||
      node.isMaterial === true ||
      node.isTexture === true ||
      node.isBufferGeometry === true ||
      typeof node.nodeType === 'number'
    ) {
      return false;
    }
    if (seen.has(node)) return false;
    seen.add(node);
    if (Array.isArray(node)) return node.every(check);
    return Object.values(node).every(check);
  };
  if (!check(payload)) return { ok: false, reason: 'non_serializable_value' };
  const roundTrip = JSON.parse(JSON.stringify(payload));
  return { ok: Boolean(roundTrip && typeof roundTrip === 'object') };
}
import { SEA_LEVEL_Y } from '../../../src/world/MacroWorldGraph.js';
import { SPATIAL_DOMAIN_IDS } from '../../../src/ui/maps/index.js';
import MaritimeSeafaringDirector3D, {
  OFFSHORE_ISLANDS_AND_REEFS,
} from '../../../src/systems/MaritimeSeafaringAndShips3D.js';
import SubterraneanWorldAndFactionsDirector3D from '../../../src/systems/SubterraneanWorldAndFactions3D.js';
import {
  LabyrinthInstanceController3D,
} from '../../../src/dungeons/ProceduralAincradLabyrinth3D.js';
import {
  CANONICAL_PELAGIC_ISLAND_IDS,
  EXPLICIT_LEGACY_ISLAND_EVIDENCE_CATALOG,
  PELAGIC_EIGHT_ISLANDS_AUTHORITATIVE_CATALOG,
  PelagicEightIslandsRegistry,
  resolvePelagicIslandId,
  DomainTransitionAndSaveCoordinator,
  ExplorationDomainsFeature,
  EXPLORATION_DOMAIN_EVENTS,
  createExplorationDomainsFeature,
} from '../../../src/extensions/exploration/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function createMockFeatureContext() {
  const listeners = new Map();
  const trackedDisposables = [];
  return {
    sessionId: 'session_wp_05_06_test',
    clock: { frame: 1, deltaSeconds: 0.016, elapsedSeconds: 1.0, timeOfDayHours: 12 },
    inventory: { hasItem: () => false, getQuantity: () => 0, grantItem: () => true, consumeItem: () => true },
    economy: { getBalanceCopper: () => 5000, adjustBalanceCopper: () => true },
    spatial: { queryGroundHeight: () => 8.5, queryNearbyColliders: () => [], registerCollider: () => () => {} },
    events: {
      on(topic, handler) {
        if (!listeners.has(topic)) listeners.set(topic, new Set());
        listeners.get(topic).add(handler);
        return () => listeners.get(topic)?.delete(handler);
      },
      emit(topic, payload) {
        for (const fn of listeners.get(topic) || []) {
          fn(payload);
        }
      },
      listenerCount(topic) {
        return listeners.get(topic)?.size || 0;
      },
    },
    ui: { notify: () => {}, registerPanel: () => () => {} },
    resources: {
      id: 'scope_wp_05_06',
      track(resource) {
        trackedDisposables.push(resource);
        return resource;
      },
      async dispose() {
        while (trackedDisposables.length > 0) {
          const item = trackedDisposables.pop();
          await item?.dispose?.();
        }
      },
    },
  };
}

describe('WP-05-06 | Pelagic Eight Islands Registry, Explicit Legacy Mapping & 8-Island Voyage Closed Loop', () => {
  it('verifies all 8 offshore pelagic islands have unique canonical IDs, safe grounded landing anchors above sea level, markers, and mainland return routes', () => {
    const registry = new PelagicEightIslandsRegistry();
    const audit = registry.validateAllEightIslandsIntegrity();
    assert.equal(audit.ok, true, `8-island integrity failed: ${audit.issues.join('; ')}`);
    assert.equal(audit.islandCount, 8);
    assert.equal(CANONICAL_PELAGIC_ISLAND_IDS.length, 8);
    assert.equal(OFFSHORE_ISLANDS_AND_REEFS.length, 8);

    for (const isl of PELAGIC_EIGHT_ISLANDS_AUTHORITATIVE_CATALOG) {
      assert.equal(isl.landingAnchorPos.y >= SEA_LEVEL_Y + 0.55, true, `${isl.islandId} landingAnchorPos too low`);
      const supportY = registry.sampleIslandGroundElevation(
        isl.islandId,
        isl.landingAnchorPos.x,
        isl.landingAnchorPos.z
      );
      assert.equal(supportY >= SEA_LEVEL_Y + 0.55, true);
      assert.equal(isl.explorationMarkers.length >= 3, true);
      assert.equal(isl.returnVoyageRoute.waypoints.length, 4);
      assert.equal(isl.returnVoyageRoute.harborPierDisembarkPos.y > SEA_LEVEL_Y, true);
    }
  });

  it('maps verified legacy platform island IDs 1-to-1 by explicit semantic evidence (never by array index) and preserves unknown legacy records verbatim', () => {
    assert.equal(EXPLICIT_LEGACY_ISLAND_EVIDENCE_CATALOG.length >= 9, true);

    // Non-matching ordinal pairs proving index guessing is NOT used:
    assert.equal(
      resolvePelagicIslandId('island_03_basalt_guano_crag').canonicalIslandId,
      'island_06_chalk_cliff_seabird_roost'
    );
    assert.equal(
      resolvePelagicIslandId('island_04_sunken_galleon_shoal').canonicalIslandId,
      'island_03_sunken_golden_galleon_reef'
    );
    assert.equal(
      resolvePelagicIslandId('island_05_ambergris_whale_isle').canonicalIslandId,
      'island_08_whaler_driftwood_supply_cay'
    );
    assert.equal(
      resolvePelagicIslandId('island_06_monsoon_spice_archipelago').canonicalIslandId,
      'island_04_sea_cave_smuggler_cove'
    );
    assert.equal(
      resolvePelagicIslandId('island_08_cinder_volcanic_caldera_isle').canonicalIslandId,
      'island_05_volcanic_hotspring_blacksand'
    );
    assert.equal(
      resolvePelagicIslandId('island_06_sunken_galleon_atoll').canonicalIslandId,
      'island_03_sunken_golden_galleon_reef'
    );

    // Numeric array indices and bare ordinals MUST be rejected and preserved as unmapped
    const idxGuess = resolvePelagicIslandId(2, 'legacy_array_slot');
    assert.equal(idxGuess.ok, false);
    assert.equal(idxGuess.unmappedRecord.reasonCode, 'ARRAY_INDEX_GUESSING_FORBIDDEN');

    const bareOrd = resolvePelagicIslandId('island_03', 'legacy_bare_ordinal');
    assert.equal(bareOrd.ok, false);
    assert.equal(bareOrd.unmappedRecord.reasonCode, 'BARE_ORDINAL_INDEX_FORBIDDEN');

    // Ingest mixed verified + unknown legacy records and verify round-trip preservation
    const registry = new PelagicEightIslandsRegistry();
    const mysteryObj = { islandId: 'legacy_v3_uncharted_kraken_fang', shrinesLit: 2, note: 'keep_verbatim' };
    const ingestRes = registry.ingestLegacyIslandSaveRecords(
      [
        'island_01_whitegull_lighthouse_key',
        'island_03_basalt_guano_crag',
        'island_99_modded_leviathan_shoal',
        mysteryObj,
      ],
      'discoveredOffshoreIslandIds'
    );

    assert.deepEqual(ingestRes.mappedIslandIds.sort(), [
      'island_01_cliff_lighthouse_islet',
      'island_06_chalk_cliff_seabird_roost',
    ]);
    assert.equal(ingestRes.unmappedRecordsPreserved.length, 2);

    const saved = registry.serialize();
    const serValid = validateSavePayloadSerializability(saved);
    assert.equal(serValid.ok, true);

    const restoredReg = new PelagicEightIslandsRegistry({ initialSnapshot: saved });
    assert.deepEqual(restoredReg.getDiscoveredIslandIds().sort(), [
      'island_01_cliff_lighthouse_islet',
      'island_06_chalk_cliff_seabird_roost',
    ]);
    const unmapped = restoredReg.getUnmappedLegacyIslandRecords();
    assert.equal(unmapped.length, 2);
    assert.equal(unmapped[0].rawId, 'island_99_modded_leviathan_shoal');
    assert.deepEqual(unmapped[1].rawRecord, mysteryObj);
  });

  it('executes complete Land -> Marker Interact -> In-Place Save -> Reload -> Return Mainland Harbor closed loop across all 8 pelagic islands', () => {
    for (const isl of OFFSHORE_ISLANDS_AND_REEFS) {
      const director = new MaritimeSeafaringDirector3D({ headlessMetadataOnly: true });
      const coordinator = new DomainTransitionAndSaveCoordinator({ maritimeDirector: director });
      const player = { id: 'player', position: { x: 320, y: SEA_LEVEL_Y + 1.0, z: 755 } };

      const boardRes = director.charterOrBoardVessel({
        harborId: isl.homeReturnHarborId,
        vesselId: 'twin_mast_armed_caravel',
        oceanPose: {
          x: isl.anchoragePoint.x,
          y: SEA_LEVEL_Y,
          z: isl.anchoragePoint.z,
          headingYaw: 0,
        },
      });
      assert.equal(boardRes.ok, true, `Boarding failed for ${isl.id}`);

      const anchorRes = director.dropAnchor();
      assert.equal(anchorRes.ok, true);
      assert.equal(anchorRes.islandId, isl.id);

      const landRes = director.disembarkToIsland({ originHarborId: isl.homeReturnHarborId });
      assert.equal(landRes.ok, true);
      assert.equal(landRes.sailingMode, 'exploring_island');
      assert.equal(landRes.landingAnchorPos.y > SEA_LEVEL_Y + 0.5, true);

      const domEnter = coordinator.enterPelagicIslandDomain({
        islandId: isl.id,
        originHarborId: isl.homeReturnHarborId,
        vesselInstanceId: director.activeVessel.instanceId,
        vesselAnchoragePos: isl.anchoragePoint,
        partyUnits: [player],
      });
      assert.equal(domEnter.ok, true);
      assert.equal(domEnter.resolvedMap.domainKey, 'maritime');
      assert.equal(player.position.y > SEA_LEVEL_Y + 0.5, true);

      const primaryMarker = isl.explorationMarkers[0];
      const markerHit = coordinator.islandsRegistry.interactWithIslandMarker(
        isl.id,
        primaryMarker.markerId,
        { x: primaryMarker.x, y: primaryMarker.y, z: primaryMarker.z }
      );
      assert.equal(markerHit.ok, true, `Marker interaction failed on ${isl.id}: ${markerHit.reason}`);

      const returnMarker = isl.explorationMarkers.find((m) => m.kind === 'return_embark_post');
      const embarkMarkerHit = coordinator.islandsRegistry.interactWithIslandMarker(
        isl.id,
        returnMarker.markerId,
        player.position
      );
      assert.equal(embarkMarkerHit.ok, true, `Embark marker interaction failed on ${isl.id}`);

      // In-Place Save while standing ashore on this offshore island
      const snapshot = coordinator.createInPlaceSaveSnapshot();
      assert.equal(validateSavePayloadSerializability(snapshot).ok, true);

      // Reload into fresh MaritimeSeafaringDirector3D + Coordinator
      const reloadedDirector = new MaritimeSeafaringDirector3D({ headlessMetadataOnly: true });
      const reloadedCoord = new DomainTransitionAndSaveCoordinator({ maritimeDirector: reloadedDirector });
      const reloadedPlayer = { id: 'player', position: { x: 0, y: 0, z: 0 } };

      const restoreRes = reloadedCoord.restoreFromSaveSnapshot(snapshot, {
        partyUnits: [reloadedPlayer],
      });
      assert.equal(restoreRes.ok, true);
      assert.equal(restoreRes.domainState.zoneId, isl.id);
      assert.equal(restoreRes.domainState.subKind, 'pelagic_island_ashore');
      assert.equal(reloadedPlayer.position.x, isl.landingAnchorPos.x);
      assert.equal(reloadedPlayer.position.z, isl.landingAnchorPos.z);
      assert.equal(reloadedPlayer.position.y >= SEA_LEVEL_Y + 0.55, true);
      assert.equal(reloadedDirector.discoveredIslandIds.has(isl.id), true);
      assert.equal(reloadedDirector.landedIslandIds.has(isl.id), true);
      assert.equal(reloadedCoord.auditCrossDomainIsolation([reloadedPlayer]).ok, true);

      // Return voyage from offshore island back to mainland harbor pier
      const surfaceReturn = reloadedCoord.returnToSurface({ partyUnits: [reloadedPlayer] });
      assert.equal(surfaceReturn.ok, true);
      assert.equal(surfaceReturn.domainState.mapDomainKey, 'overworld');
      assert.equal(surfaceReturn.voyageReturnReport.harborId, isl.homeReturnHarborId);
      assert.equal(reloadedDirector.sailingMode, 'ashore');
      assert.equal(reloadedPlayer.position.y >= SEA_LEVEL_Y + 0.9, true);
    }
  });
});

describe('WP-05-06 | Deep Subterranean Floor Switching, Fog/Map Sync, In-Place Save/Reload & Zero Coordinate Pollution', () => {
  it('traverses Surface -> B1 -> B2 -> B3 -> In-Place Save at (18, -42, 24) -> Reload -> Surface Return with isolated per-floor fog and zero negative-Y leak', () => {
    const tornDownTokens = [];
    const coordinator = new DomainTransitionAndSaveCoordinator({
      sceneLayerUnmountHook: (token, reason) => tornDownTokens.push({ token, reason }),
    });

    const surfaceAnchor = { x: -16.5, y: 8.5, z: -13.3 };
    const hero = { id: 'player', position: { ...surfaceAnchor } };

    // 1. Enter B1 (floorIndex = -1)
    const b1 = coordinator.enterSubterraneanDomain({
      dungeonId: 'gate_mill_gorge_starter_rift',
      dungeonNameZh: '石磨峡谷裂隙迷宫',
      floorIndex: -1,
      surfaceReturnPos: surfaceAnchor,
      partyUnits: [hero],
    });
    assert.equal(b1.ok, true);
    assert.equal(b1.domainState.floorIndex, -1);
    assert.equal(b1.resolvedMap.domainKey, 'subterranean');
    assert.equal(b1.resolvedMap.floorIndex, -1);
    assert.equal(b1.resolvedMap.surfaceLandmarks.length, 0);
    assert.equal(b1.resolvedMap.allowSurfaceTerrain, false);
    assert.equal(hero.position.y < 0, true);

    const fogModel = coordinator.mapResolver.getOrCreateFogModel('gate_mill_gorge_starter_rift');
    const b1RoomsExploredBefore = b1.resolvedMap.topology.visibleRooms.length;
    assert.equal(b1RoomsExploredBefore >= 1, true);

    // 2. Switch B1 -> B2 (floorIndex = -2)
    const b2 = coordinator.switchSubterraneanFloor({
      targetFloorIndex: -2,
      partyUnits: [hero],
    });
    assert.equal(b2.ok, true);
    assert.equal(b2.floorIndex, -2);
    assert.equal(b2.resolvedMap.domainKey, 'subterranean');
    assert.equal(b2.resolvedMap.floorIndex, -2);
    assert.equal(b2.resolvedMap.surfaceLandmarks.length, 0);
    assert.equal(b2.tornDownLayers.includes('subterranean::gate_mill_gorge_starter_rift::B1'), true);
    assert.deepEqual(coordinator.getMountedSceneLayerTokens(), [
      'subterranean::gate_mill_gorge_starter_rift::B2',
    ]);

    // 3. Switch B2 -> B3 (floorIndex = -3) and move in-place to local (18, -42, 24)
    const b3 = coordinator.switchSubterraneanFloor({
      targetFloorIndex: -3,
      partyUnits: [hero],
    });
    assert.equal(b3.ok, true);
    assert.equal(b3.floorIndex, -3);
    assert.equal(b3.resolvedMap.floorIndex, -3);

    // Verify B3 did NOT inherit B1's unrelated room IDs
    assert.equal(
      fogModel.isRoomExplored(-3, 'f1_room_0_entry_hall'),
      false,
      'B1 room ID must never leak into B3 fog record'
    );

    const moveB3 = coordinator.updateInPlacePlayerPosition(
      { x: 18, y: -42, z: 24, yaw: 1.25 },
      { partyUnits: [hero] }
    );
    assert.equal(moveB3.ok, true);
    assert.deepEqual(
      { x: hero.position.x, y: hero.position.y, z: hero.position.z },
      { x: 18, y: -42, z: 24 }
    );
    assert.equal(fogModel.isCellRevealed(-3, 18, 24), true);

    // Verify overworld/maritime entities are blocked while inside B3
    assert.equal(coordinator.isEntityAllowedInActiveDomain({ domainKey: 'overworld' }), false);
    assert.equal(coordinator.isEntityAllowedInActiveDomain({ domainKey: 'maritime' }), false);
    assert.equal(
      coordinator.isEntityAllowedInActiveDomain({ domainKey: 'subterranean', floorIndex: -2 }),
      false
    );
    assert.equal(
      coordinator.isEntityAllowedInActiveDomain({ domainKey: 'subterranean', floorIndex: -3 }),
      true
    );

    // 4. In-Place Save at B3 (18, -42, 24) -> Reload into brand-new Coordinator
    const b3Save = coordinator.createInPlaceSaveSnapshot();
    assert.equal(validateSavePayloadSerializability(b3Save).ok, true);

    const freshCoordinator = new DomainTransitionAndSaveCoordinator();
    const reloadedHero = { id: 'player', position: { x: 0, y: 0, z: 0 } };
    const restored = freshCoordinator.restoreFromSaveSnapshot(b3Save, {
      partyUnits: [reloadedHero],
    });
    assert.equal(restored.ok, true);
    assert.equal(restored.domainState.spatialDomainId, SPATIAL_DOMAIN_IDS.SUBTERRANEAN);
    assert.equal(restored.domainState.floorIndex, -3);
    assert.deepEqual(
      { x: reloadedHero.position.x, y: reloadedHero.position.y, z: reloadedHero.position.z },
      { x: 18, y: -42, z: 24 }
    );
    assert.equal(restored.resolvedMap.domainKey, 'subterranean');
    assert.equal(restored.resolvedMap.floorIndex, -3);
    assert.equal(restored.resolvedMap.surfaceLandmarks.length, 0);
    const reloadedFog = freshCoordinator.mapResolver.getOrCreateFogModel('gate_mill_gorge_starter_rift');
    assert.equal(reloadedFog.isCellRevealed(-3, 18, 24), true);
    assert.equal(freshCoordinator.auditCrossDomainIsolation([reloadedHero]).ok, true);

    // 5. Return to Surface -> verify exact original surfaceReturnAnchor & zero negative-Y pollution
    const exitRes = freshCoordinator.returnToSurface({ partyUnits: [reloadedHero] });
    assert.equal(exitRes.ok, true);
    assert.equal(exitRes.domainState.spatialDomainId, SPATIAL_DOMAIN_IDS.OVERWORLD);
    assert.equal(exitRes.resolvedMap.domainKey, 'overworld');
    assert.equal(freshCoordinator.getMountedSceneLayerTokens().length, 0);
    assert.deepEqual(
      { x: reloadedHero.position.x, y: reloadedHero.position.y, z: reloadedHero.position.z },
      surfaceAnchor
    );
    assert.equal(reloadedHero.position.y >= 0, true);
    assert.equal(freshCoordinator.auditCrossDomainIsolation([reloadedHero]).ok, true);
  });

  it('verifies live 3D LabyrinthInstanceController3D floor mounting/unmounting, in-place save/reload on B2, and getWalkableY domain isolation', () => {
    const scene = new THREE.Scene();
    const mockWorldDirector = {
      getWalkableY: (_wx, _wz, fallbackY = 8.5) => Math.max(4.5, fallbackY),
    };
    const controller = new LabyrinthInstanceController3D({
      scene,
      worldDirector: mockWorldDirector,
      instanceOffset: { x: 2400, y: -65, z: 2400 },
    });

    const hero = { id: 'player', position: { x: -16.5, y: 8.5, z: -13.3 } };
    const countFloorGroups = (ctrl) =>
      ctrl.instanceSceneRoot.children.filter((c) => c !== ctrl.dungeonLightingRoot).length;

    const enterRes = controller.enterLabyrinth(
      {
        id: 'wp0506_test_rift',
        nameZh: '深层回廊验证裂隙',
        regionId: 'anchor_mill_gorge',
        worldPos: { x: -16.5, y: 8.5, z: -15.5 },
        sizeTier: 'small',
        difficultyRank: 'E',
        themeId: 'mossy_ancient_stone',
        totalFloors: 3,
        seed: 'wp0506_seed_alpha',
      },
      [hero]
    );
    assert.equal(enterRes.ok, true);
    assert.equal(countFloorGroups(controller), 1);

    const mapB1 = controller.resolveSubterraneanMap(hero.position);
    assert.equal(mapB1.domainKey, 'subterranean');
    assert.equal(mapB1.floorIndex, -1);
    assert.equal(mapB1.surfaceLandmarks.length, 0);
    assert.equal(mapB1.topology.surfaceLandmarkCount, 0);

    // Outer subterranean coordinates (> 600m from instanceOffset) MUST stay negative in dungeon domain
    const outerSubY = controller.getWalkableY(3300, 3300, null);
    assert.equal(outerSubY < 0, true, `Expected negative subterranean Y at outer enclave, got ${outerSubY}`);

    // Overworld domain queries while dungeon is active MUST NEVER get negative dungeon Y
    const overworldQueryY = controller.getWalkableY(10, 20, -80, {
      domainId: SPATIAL_DOMAIN_IDS.OVERWORLD,
    });
    assert.equal(overworldQueryY >= 4.5, true);
    assert.equal(
      controller.isWalkable(hero.position.x, hero.position.z, {
        entityDomainId: SPATIAL_DOMAIN_IDS.OVERWORLD,
      }),
      false
    );

    // Advance to B2 and step to an in-place offset inside the entrance room
    const b2Res = controller.nextFloor([hero]);
    assert.equal(b2Res.ok, true);
    assert.equal(b2Res.floorNumber, 2);
    assert.equal(countFloorGroups(controller), 1, 'Previous floor 3D group must be cleanly unmounted');

    const entranceRoom = controller.activeFloorData.rooms.find(
      (r) => r.id === controller.activeFloorData.entranceRoomId
    );
    const customInPlaceX = Number((entranceRoom.centerX + 1.2).toFixed(2));
    const customInPlaceZ = Number((entranceRoom.centerZ - 1.1).toFixed(2));
    const customInPlaceY = controller.getWalkableY(customInPlaceX, customInPlaceZ);
    hero.position.x = customInPlaceX;
    hero.position.y = customInPlaceY;
    hero.position.z = customInPlaceZ;
    controller.update(0.05, 1.0, [hero]);

    const savedSnap = controller.serialize([hero]);
    assert.equal(validateSavePayloadSerializability(savedSnap).ok, true);
    assert.equal(savedSnap.activeFloorIndex, -2);

    // Reload into a fresh 3D controller and verify exact in-place coordinates on B2
    const reloadedScene = new THREE.Scene();
    const reloadedCtrl = new LabyrinthInstanceController3D({
      scene: reloadedScene,
      worldDirector: mockWorldDirector,
    });
    const reloadedHero = { id: 'player', position: { x: 0, y: 0, z: 0 } };
    const deser = reloadedCtrl.deserialize(savedSnap, [reloadedHero]);
    assert.equal(deser.ok, true);
    assert.equal(deser.floorIndex, -2);
    assert.equal(reloadedHero.position.x, customInPlaceX);
    assert.equal(reloadedHero.position.z, customInPlaceZ);
    assert.equal(reloadedHero.position.y < 0, true);
    assert.equal(reloadedCtrl.resolveSubterraneanMap(reloadedHero.position).floorIndex, -2);

    // Exit back to overworld surface
    const exitOut = reloadedCtrl.exitLabyrinth([reloadedHero]);
    assert.equal(exitOut.ok, true);
    assert.equal(countFloorGroups(reloadedCtrl), 0, 'All floor 3D groups must be unmounted on exit');
    assert.deepEqual(reloadedHero.position, { x: -16.5, y: 8.5, z: -13.3 });

    controller.dispose();
    reloadedCtrl.dispose();
  });

  it('serializes and restores SubterraneanWorldAndFactionsDirector3D Underdark strata state and resolves stratum maps cleanly', () => {
    const subDir = new SubterraneanWorldAndFactionsDirector3D({
      seed: 'wp0506_underdark',
      initialFloorNumber: 3,
    });
    subDir.recordDynastyReverenceAct(35);
    const anchors = subDir.getAllRentableShopAnchors();
    assert.equal(anchors.length >= 1, true);
    const leaseRes = subDir.leaseDarkRiverSupplyShop(anchors[0].rentalAnchorId, {
      availableGold: 600,
      shopCustomTitleZh: '灰港远征地下分号',
      initialStock: ['item_magnesium_flare_torch'],
    });
    assert.equal(leaseRes.ok, true);

    const mapF3 = subDir.resolveSubterraneanStratumMap(3);
    assert.equal(mapF3.domainKey, 'subterranean');
    assert.equal(mapF3.floorIndex, -3);
    assert.equal(mapF3.surfaceLandmarks.length, 0);
    assert.equal(mapF3.allowSurfaceTerrain, false);

    const snap = subDir.serialize();
    assert.equal(validateSavePayloadSerializability(snap).ok, true);

    const restoredSub = new SubterraneanWorldAndFactionsDirector3D({ seed: 'wp0506_underdark' });
    const res = restoredSub.deserialize(snap);
    assert.equal(res.ok, true);
    assert.equal(restoredSub.activeStratumFloor, 3);
    assert.equal(restoredSub.dynastyHiddenReverence, 65);
    const restoredAnchors = restoredSub.getAllRentableShopAnchors();
    const matchedLease = restoredAnchors.find((a) => a.rentalAnchorId === anchors[0].rentalAnchorId);
    assert.equal(matchedLease.status, 'LEASED_ACTIVE');
    assert.equal(matchedLease.tenant.shopCustomTitleZh, '灰港远征地下分号');
  });
});

describe('WP-05-06 | Floating Sky Island Loop, ExplorationDomainsFeature Contract & Hygiene Gates', () => {
  it('supports Floating Sky Island entry, In-Place Save/Reload at sky altitude, and safe Surface Return', () => {
    const coordinator = new DomainTransitionAndSaveCoordinator();
    const hero = { id: 'player', position: { x: 42.0, y: 12.4, z: -88.0 } };

    const skyEnter = coordinator.enterFloatingIslandDomain({
      floatingIslandId: 'island_volcanic_ember_crucible_forge',
      islandNameZh: '烬冠活火山黑曜锻星熔炉岛',
      surfaceReturnPos: { ...hero.position },
      landingPos: { x: 985.0, y: 246.0, z: -760.0, yaw: 0.5 },
      partyUnits: [hero],
    });
    assert.equal(skyEnter.ok, true);
    assert.equal(skyEnter.domainState.spatialDomainId, SPATIAL_DOMAIN_IDS.FLOATING_ISLAND);
    assert.equal(skyEnter.resolvedMap.domainKey, 'floating_island');
    assert.equal(hero.position.y, 246.0);

    const skySave = coordinator.createInPlaceSaveSnapshot();
    assert.equal(validateSavePayloadSerializability(skySave).ok, true);

    const reloaded = new DomainTransitionAndSaveCoordinator();
    const reloadedHero = { id: 'player', position: { x: 0, y: 0, z: 0 } };
    reloaded.restoreFromSaveSnapshot(skySave, { partyUnits: [reloadedHero] });
    assert.equal(reloaded.getActiveDomainState().zoneId, 'island_volcanic_ember_crucible_forge');
    assert.deepEqual(reloadedHero.position, { x: 985.0, y: 246.0, z: -760.0 });

    const backToGround = reloaded.returnToSurface({ partyUnits: [reloadedHero] });
    assert.equal(backToGround.ok, true);
    assert.equal(backToGround.domainState.mapDomainKey, 'overworld');
    assert.deepEqual(reloadedHero.position, { x: 42.0, y: 12.4, z: -88.0 });
  });

  it('enforces Features.d.ts GameFeature lifecycle, coalesced initialize(), event routing, and disabled-feature save preservation', async () => {
    const feature = createExplorationDomainsFeature();
    assert.equal(feature.id, 'exploration-domains');
    assert.equal(feature.tier, 2);
    assert.equal(feature.state, 'UNLOADED');

    const ctx = createMockFeatureContext();
    const [p1, p2] = [feature.initialize(ctx), feature.initialize(ctx)];
    await Promise.all([p1, p2]);
    assert.equal(feature.state, 'READY');

    await feature.activate();
    assert.equal(feature.state, 'ACTIVE');
    assert.equal(ctx.events.listenerCount(EXPLORATION_DOMAIN_EVENTS.ENTER_SUBTERRANEAN), 1);

    const hero = { id: 'player', position: { x: 10, y: 6.5, z: 15 } };
    ctx.events.emit(EXPLORATION_DOMAIN_EVENTS.ENTER_SUBTERRANEAN, {
      dungeonId: 'feature_event_crypt',
      floorIndex: -2,
      surfaceReturnPos: { x: 10, y: 6.5, z: 15 },
      spawnPos: { x: 12, y: -24, z: -8 },
      partyUnits: [hero],
    });
    assert.equal(feature.coordinator.getActiveDomainState().floorIndex, -2);

    const activeSnapshot = feature.serialize();
    assert.equal(ExplorationDomainsFeature.requiresExpansionDomainForSave(activeSnapshot), true);

    // Disable feature on a second instance and verify save slice preservation + safe surface recovery
    const disabledFeature = createExplorationDomainsFeature({ enabled: false });
    assert.equal(disabledFeature.state, 'DISABLED');
    await disabledFeature.restore(activeSnapshot);
    const preservedSlice = disabledFeature.serialize();
    assert.deepEqual(preservedSlice.activeDomain, activeSnapshot.activeDomain);

    const recoveryPlan = disabledFeature.getPendingDisabledDomainRecovery();
    assert.equal(recoveryPlan.requiresModuleOrRecovery, true);
    const recoveredHero = { id: 'player', position: { x: 12, y: -24, z: -8 } };
    const recRes = disabledFeature.recoverPlayerToSafeSurfaceWhileDisabled([recoveredHero]);
    assert.equal(recRes.ok, true);
    assert.deepEqual(recoveredHero.position, { x: 10, y: 6.5, z: 15 });

    feature.suspend();
    assert.equal(feature.state, 'SUSPENDED');
    assert.equal(ctx.events.listenerCount(EXPLORATION_DOMAIN_EVENTS.ENTER_SUBTERRANEAN), 0);

    await feature.dispose();
    assert.equal(feature.state, 'DISPOSED');
  });

  it('passes zero-emoji, zero-spaced-middle-dot, and zero-smooth-primitive hygiene checks across all WP-05-06 files', () => {
    const codeFiles = [
      'src/extensions/exploration/PelagicEightIslandsRegistry.js',
      'src/extensions/exploration/DomainTransitionAndSaveCoordinator.js',
      'src/extensions/exploration/ExplorationDomainsFeature.js',
      'src/extensions/exploration/index.js',
      'src/systems/MaritimeSeafaringAndShips3D.js',
      'src/systems/SubterraneanWorldAndFactions3D.js',
      'src/dungeons/ProceduralAincradLabyrinth3D.js',
      'tests/wp/WP-05-06/world-expansions-dungeons.test.js',
    ];

    for (const rel of codeFiles) {
      const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
      const textRes = validateTextHygiene(src);
      assert.equal(
        textRes.errors.length,
        0,
        `Text hygiene violation in ${rel}: ${JSON.stringify(textRes.errors)}`
      );
      const smoothRes = validateNoSmoothPrimitives(src);
      assert.equal(
        smoothRes.errors.length,
        0,
        `Forbidden smooth primitive in ${rel}: ${JSON.stringify(smoothRes.errors)}`
      );
    }

    const handoffPath = path.join(REPO_ROOT, 'docs/engineering/handoffs/WP-05-06.md');
    if (fs.existsSync(handoffPath)) {
      const handoffText = fs.readFileSync(handoffPath, 'utf8');
      const handoffHygiene = validateTextHygiene(handoffText);
      assert.equal(
        handoffHygiene.errors.length,
        0,
        `Text hygiene violation in handoff doc: ${JSON.stringify(handoffHygiene.errors)}`
      );
    }
  });
});
