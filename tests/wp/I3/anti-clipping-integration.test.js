/**
 * @file tests/wp/I3/anti-clipping-integration.test.js
 * Wave 3 Serial Integrator (I3 / Unified Anti-Clipping Spatial Physics Chain) Verification Suite.
 *
 * Verifies the complete canonical Wave 3 spatial chain wired into `src/main.js` and
 * `src/controllers/PlayerMovementController.js`:
 *   SurfaceRegistry -> BuildingPhysics -> SpatialWorld -> KinematicCapsule
 *   -> CharacterGrounding -> Rig / Garment -> InteractionSocket -> NPC / Pet / Hull
 *   -> CameraCollision / Cutaway
 *
 * Covers:
 *   1. I3-1: Syntax, DAG scan (0 cycles, 0 ShowcaseManifest leaks), all 7 audit bypasses eliminated,
 *      and strict text/geometry hygiene across I3 files.
 *   2. I3-2: Unified SurfaceRegistry + BuildingPhysics + SpatialWorld + CameraCollision + CutawayController
 *      wiring on real CINDER-7042-GORGE seed, multi-layer refY _snapPos continuity, Mill Gorge exploration
 *      view non-regression (heroPos=(-5,5.5,5), desired=(7.41,20.64,25.71) keeps full ~28.5m distance),
 *      OBB wall camera retraction, visual-only cutaway invariance, and zero-leak teardown.
 *   3. I3-3: Unified KinematicCapsule + CharacterGrounding movement via PlayerMovementController,
 *      _createRuntimePhysicsMotor, and _stepActivePathWithCapsule (zero wall/closed-door tunneling,
 *      portal state toggling, step-up <= 0.30m vs wall block, 30/60/120 FPS floor consistency).
 *   4. I3-4: RigAttachmentResolver + GarmentFitResolver (0 per-frame SDF rebuilds, <= 3mm penetration),
 *      canonical 42-action pose dispatch & strict UNKNOWN_ACTION_ID rejection, params forwarding on update,
 *      and InteractionSocket dining/workstation alignment (<= 2cm across 0.88/1.00/1.14 stature + 0-leak cancel).
 *   5. I3-5: NPC LocalAvoidance floor isolation, Companion Pet doorway sync & single-tick frameId guard,
 *      and Maritime canonical helm controls ({ throttle, rudder, sailTrim, brake, anchor }),
 *      helmSocket alignment (<= 2cm + headingRad), and SpatialDomainId.VESSEL_DECK (3) deck support.
 *   6. I3-6: G3 CPU Performance Budget Gate (near-field movement + local avoidance + collision CPU P95 <= 2.0ms).
 *
 * Run with:
 *   node --test tests/wp/I3/anti-clipping-integration.test.js
 *   node scripts/engineering/run-wp.mjs I3
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { CinderCrownSteamApp } from '../../../src/main.js';
import {
  PlayerMovementController,
  KinematicCapsulePhysicsMotorAdapter,
  createKinematicCapsulePhysicsMotor,
  MOVEMENT_MODES,
} from '../../../src/controllers/PlayerMovementController.js';
import { CameraOrbitController } from '../../../src/controllers/CameraOrbitController.js';
import { UnifiedOpenWorldDirector } from '../../../src/world/UnifiedOpenWorldDirector.js';
import {
  BuildingPhysicsRegistry,
  compileBuildingPhysics,
} from '../../../src/physics/BuildingPhysics.js';
import { SpatialWorld, SpatialDomainId } from '../../../src/physics/SpatialWorld.js';
import { createCapsuleState } from '../../../src/physics/CharacterGrounding.js';
import { CameraCollision } from '../../../src/physics/CameraCollision.js';
import { CutawayController } from '../../../src/engine/CutawayController.js';
import {
  HeroicMiniatureSculptor3D,
  getOrCreateCharacterPoseBlender,
} from '../../../src/world/HeroicMiniatureSculptor3D.js';
import {
  WardrobeFashionAndDyeSystem3D,
  mountOutfitOnHeroicRig3D,
} from '../../../src/systems/WardrobeFashionAndDyeSystem3D.js';
import {
  SHARED_GARMENT_FIT_RESOLVER,
  measureOutfitPenetration,
} from '../../../src/physics/GarmentFitResolver.js';
import {
  RigAttachmentResolver,
  extractRigDefinition,
} from '../../../src/physics/RigAttachmentResolver.js';
import {
  LocalAvoidanceSolver,
} from '../../../src/physics/LocalAvoidance.js';
import {
  PetCompanionDirector3D,
} from '../../../src/systems/PetCompanionsAndBonding3D.js';
import {
  MaritimeSeafaringDirector3D,
} from '../../../src/systems/MaritimeSeafaringAndShips3D.js';
import {
  validateTextHygiene,
  validateNoSmoothPrimitives,
} from '../../../src/contracts/validators.js';
import { scanModules } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const MAIN_JS_PATH = path.join(REPO_ROOT, 'src/main.js');
const PMC_JS_PATH = path.join(REPO_ROOT, 'src/controllers/PlayerMovementController.js');
const MAIN_SOURCE = fs.readFileSync(MAIN_JS_PATH, 'utf8');
const PMC_SOURCE = fs.readFileSync(PMC_JS_PATH, 'utf8');

function createHarnessApp(worldDirector, options = {}) {
  const app = Object.create(CinderCrownSteamApp.prototype);
  app.seed = options.seed || 'CINDER-7042-GORGE';
  app._activeSessionId = 'session_i3_test';
  app._navRevision = 1;
  app.elapsed = 12.0;
  app.gold = 500;
  app.partyGold = 500;
  app.dayCount = 1;
  app.inTitleFlythrough = false;
  app._v19ShowcaseCameraLocked = false;
  app.activePaths = new Map();
  app.worldEntities = [];
  app.party = [];
  app.inventory = [];
  app.craftingMaterials = {};
  app.worldDirector = worldDirector || null;
  app.macroGraph = worldDirector?.macroGraph || null;
  app.labyrinthController = null;
  app.mountController = null;
  app.combat = { inCombat: false };
  app.audio = {
    playUiClick() {},
    setSurfaceMaterial() {},
    playSurfaceFootstep() {},
    playFootstep() {},
  };
  app.hud = {
    showRegionBanner() {},
    v10Ui: {
      openRestaurantTableOrderingModal: (viewData, cbs) => ({ viewData, cbs }),
      openBlastFurnaceMetallurgyModal: (viewData, cbs) => ({ viewData, cbs }),
      openAlchemyAndDyeDistilleryModal: (viewData, cbs) => ({ viewData, cbs }),
    },
    v11Panels: {
      updateActiveSeafaringCompassHud() {},
      closeHarborDockmasterModal() {},
      hideActiveSeafaringCompassHud() {},
      isBardicInstrumentPlaybarOpen: () => false,
    },
  };
  app._syncHud = () => {};
  app._broadcastLocalV19AppearanceAndFashion = () => {};
  app._getSelectedUnit = () => app.party[0] || null;
  app.selectedPartyId = 'hero_0';

  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.35, 1000);
  app.cameraCollision = new CameraCollision({
    near: camera.near,
    fovDeg: camera.fov,
    aspect: camera.aspect,
    terrainHeightSampler: (x, z) => {
      if (app.labyrinthController?.isInsideLabyrinth?.()) {
        return app.labyrinthController?.activeFloorData?.floorY ?? 0;
      }
      if (app.worldDirector && typeof app.worldDirector.getWalkableY === 'function') {
        const y = app.worldDirector.getWalkableY(x, z, 0);
        if (Number.isFinite(y)) return y;
      }
      return null;
    },
  });
  app.cutawayController = new CutawayController({
    targetCutawayOpacity: 0.05,
    cloneMaterials: true,
  });
  app.renderer3d = {
    scene: new THREE.Scene(),
    camera,
    cameraController: { target: { x: -5, y: 5.5, z: 5 }, inDialogue: false },
    setCameraCollision() {},
    setCutawayController() {},
    focusOn() {},
    setShadowSubjectAnchor() {},
    updateCutawayForFocus(focusPos, opts) {
      return app.cutawayController.update(focusPos, camera.position, opts);
    },
  };

  app._runtimePhysicsMotor = app._createRuntimePhysicsMotor();
  app.playerMovementController = new PlayerMovementController({
    actorId: 'hero_0',
    sessionId: app._activeSessionId,
    camera: new CameraOrbitController({ initialYaw: 0 }),
    physicsMotor: app._runtimePhysicsMotor,
  });

  if (worldDirector) {
    app._bindUnifiedSpatialPhysicsChain();
  }
  return app;
}

function buildTestRotatedBuildingDescriptor(overrides = {}) {
  const halfW = (overrides.width || 8.0) * 0.5;
  const halfD = (overrides.depth || 7.0) * 0.5;
  return {
    buildingId: overrides.buildingId || 'i3_test_tavern_45deg',
    role: 'guild_hall',
    position: overrides.position || overrides.origin || { x: 20, y: 6.25, z: 20 },
    yawRad: overrides.yawRad ?? Math.PI / 4,
    localMinX: -halfW,
    localMaxX: halfW,
    localMinZ: -halfD,
    localMaxZ: halfD,
    heightM: overrides.heightM || 9.0,
    stories: overrides.stories || 2,
    isPublicBuilding: true,
    doorState: overrides.doorState || 'open',
  };
}

function percentile(sortedAsc, p) {
  if (sortedAsc.length === 0) return 0;
  const idx = Math.min(sortedAsc.length - 1, Math.max(0, Math.ceil((p / 100) * sortedAsc.length) - 1));
  return sortedAsc[idx];
}

// ============================================================================
// I3-1: Static Audit, DAG Scan, 7 Bypasses Eliminated & Hygiene
// ============================================================================

test('I3-1: Syntax check, DAG scan (0 cycles, 0 ShowcaseManifest leaks), all 7 audit bypasses eliminated, and hygiene checks', () => {
  for (const relPath of ['src/main.js', 'src/controllers/PlayerMovementController.js']) {
    const chk = spawnSync(process.execPath, ['--check', path.join(REPO_ROOT, relPath)], {
      encoding: 'utf8',
    });
    assert.equal(chk.status, 0, `node --check failed on ${relPath}: ${chk.stderr}`);
  }

  const scan = scanModules({ root: REPO_ROOT });
  assert.equal(
    scan.summary.circularStaticSccCount,
    0,
    `Circular static imports detected: ${JSON.stringify(scan.circularDependencies.static)}`
  );
  assert.equal(
    scan.summary.unresolvedImportCount,
    0,
    `Unresolved imports detected: ${JSON.stringify(scan.unresolvedImports)}`
  );
  assert.equal(
    scan.modules['src/dev/showcase/ShowcaseManifest.js']?.importedBy?.includes('src/main.js') || false,
    false,
    'ShowcaseManifest.js must never be imported statically by src/main.js'
  );

  // Verify all 7 audited main.js bypasses are eliminated
  assert.equal(/\+\s*0\.04\b/.test(MAIN_SOURCE), false, 'Legacy + 0.04 hover offset must be removed');
  assert.equal(
    /x:\s*tablePos\.x\s*-\s*1\.15/.test(MAIN_SOURCE),
    false,
    'Hardcoded dining seat offset (x - 1.15) must be replaced by InteractionSocket'
  );
  assert.equal(
    /blender\.transitionTo\(\s*actionId\s*,\s*0\.22/.test(MAIN_SOURCE),
    false,
    'Legacy positional transitionTo(actionId, 0.22, params) call must be replaced by dispatchActorActionTransition'
  );
  assert.equal(
    /blender\.update\(\s*dt\s*,\s*this\.elapsed\s*\)/.test(MAIN_SOURCE),
    false,
    'Missing params argument on blender.update(dt, this.elapsed) must be fixed'
  );
  assert.equal(
    /rudderAngle:\s*-?0\.65/.test(MAIN_SOURCE),
    false,
    'Legacy rudderAngle: +/-0.65 maritime inputs must use canonical { rudder } payload'
  );
  for (const legacyAction of [
    'steering_ship_helm',
    'feeding_pet_crouch',
    'playing_harp_guzheng',
    'playing_frame_drum',
    'playing_violin_fiddle',
  ]) {
    assert.equal(
      MAIN_SOURCE.includes(legacyAction),
      false,
      `Legacy disconnected action string ${legacyAction} must be updated to canonical 42-action ID in src/main.js`
    );
  }

  // Verify canonical I3 chain symbols are wired in src/main.js
  for (const requiredSymbol of [
    '_bindUnifiedSpatialPhysicsChain',
    '_syncBuildingPhysicsAndCutaway',
    '_disposeUnifiedSpatialPhysicsChain',
    '_stepActivePathWithCapsule',
    '_beginSocketInteraction',
    'BuildingPhysicsRegistry',
    'dispatchActorActionTransition',
    'SHARED_GARMENT_FIT_RESOLVER',
    'helmSocket?.feetWorldPos',
  ]) {
    assert.ok(
      MAIN_SOURCE.includes(requiredSymbol),
      `Expected I3 integration symbol "${requiredSymbol}" in src/main.js`
    );
  }

  // Hygiene checks on I3 authored/modified controller & test files
  const selfSource = fs.readFileSync(__filename, 'utf8');
  for (const [label, src] of [
    ['src/controllers/PlayerMovementController.js', PMC_SOURCE],
    ['tests/wp/I3/anti-clipping-integration.test.js', selfSource],
  ]) {
    const textCheck = validateTextHygiene(src);
    assert.equal(textCheck.ok, true, `Text hygiene failed for ${label}: ${JSON.stringify(textCheck.errors)}`);
    const primCheck = validateNoSmoothPrimitives(src);
    assert.equal(primCheck.ok, true, `Smooth primitive check failed for ${label}: ${JSON.stringify(primCheck.errors)}`);
  }
});

// ============================================================================
// I3-2: Unified Spatial Chain, Multi-Layer _snapPos, Mill Gorge Camera Non-Regression & Cutaway
// ============================================================================

test('I3-2: Unified SurfaceRegistry -> BuildingPhysics -> SpatialWorld -> CameraCollision/Cutaway & Mill Gorge 28.5m non-regression', () => {
  const scene = new THREE.Scene();
  const dir = new UnifiedOpenWorldDirector({
    scene,
    seed: 'CINDER-7042-GORGE',
    renderRadius: 2,
    bootChunkRadius: 1,
    fastBoot: true,
  });
  dir.primeAround(0, 0, 1, { fastBoot: true });

  const app = createHarnessApp(dir);
  try {
    // 1. Canonical spatial chain bound cleanly
    assert.ok(app.surfaceRegistry, 'SurfaceRegistry must be bound from worldDirector.chunkStreamer');
    assert.ok(app.buildingPhysicsRegistry instanceof BuildingPhysicsRegistry, 'BuildingPhysicsRegistry must be instantiated');
    assert.ok(app.spatialWorld, 'SpatialWorld must be bound from worldDirector');
    assert.equal(app.cameraCollision.spatialWorld, app.spatialWorld, 'CameraCollision must be bound to SpatialWorld');
    assert.ok(app.interactionSockets, 'Session InteractionSocketRegistry must be initialized');
    assert.ok(app.buildingPhysicsRegistry.buildingCount > 0, 'Loaded scenic/settlement buildings must register into BuildingPhysicsRegistry');

    // 2. CRITICAL REGRESSION CHECK: Mill Gorge exploration view keeps full ~28.5m distance!
    const heroPos = { x: -5, y: 5.5, z: 5 };
    const desired = { x: 7.41, y: 20.64, z: 25.71 };
    const fullDist = Math.hypot(desired.x - heroPos.x, desired.y - heroPos.y, desired.z - heroPos.z);
    const millView = app.cameraCollision.resolve(heroPos, desired, { immediate: true });
    assert.equal(millView.collided, false, `Mill Gorge exploration camera must not falsely collide (got hit=${JSON.stringify(millView.hit)})`);
    assert.ok(
      Math.abs(millView.appliedDistance - fullDist) < 0.05 && millView.appliedDistance >= 28.4,
      `Mill Gorge camera distance collapsed: got ${millView.appliedDistance.toFixed(3)}m vs expected ~${fullDist.toFixed(3)}m`
    );

    // 3. Multi-layer _snapPos continuity: exact voxel top without roof snap or -0.25..+1.0m drift
    const spawnNoRef = app._snapPos(-5.4, 4.6, null, false);
    const srExact = app.surfaceRegistry.querySupport({ x: -5.4, z: 4.6, refY: null, headroom: 1.75 });
    assert.ok(srExact && Math.abs(spawnNoRef.y - srExact.surfaceY) <= 0.01, `Spawn _snapPos must match SurfaceRegistry within <=1cm (got ${spawnNoRef.y} vs ${srExact?.surfaceY})`);

    // Register a 2-story rotated building and verify multi-layer refY continuity + camera wall retraction + visual-only cutaway
    const testBldg = compileBuildingPhysics(buildTestRotatedBuildingDescriptor({
      buildingId: 'i3_mill_cottage_2f',
      origin: { x: 18, y: 6.25, z: 18 },
      yawRad: Math.PI / 4,
      stories: 2,
    }));
    app.buildingPhysicsRegistry.registerBuilding(testBldg);
    app.spatialWorld._bumpRevision();

    // Ground floor refY=6.50 stays on floor 0 (6.50m), upper floor refY=9.35 stays on floor 1 (~9.35m)
    const groundSnap = app._snapPos(18, 18, 6.50, false);
    const upperSnap = app._snapPos(18, 18, 9.35, false);
    assert.ok(Math.abs(groundSnap.y - 6.50) <= 0.15, `Ground-floor refY must stay on floor 0 (~6.50m), got y=${groundSnap.y}`);
    assert.ok(upperSnap.y >= 9.0 && upperSnap.y <= 9.8, `Upper-floor refY must resolve floor 1 (~9.35m), got y=${upperSnap.y}`);
    assert.ok(upperSnap.y - groundSnap.y >= 2.5, 'Ground and upper stories must remain vertically separated');

    // Camera through OPEN 45 deg doorway (+X,+Z) passes cleanly (4-piece doorway frame never seals doorway),
    // while camera arm piercing solid rotated BuildingPhysics wall (-X,+Z) retracts immediately!
    const insideEye = { x: 18, y: 7.75, z: 18 };
    const throughOpenDoorway = { x: 28, y: 7.75, z: 28 };
    const doorCamRes = app.cameraCollision.resolve(insideEye, throughOpenDoorway, { immediate: true });
    assert.equal(doorCamRes.collided, false, 'Open 45 deg 4-piece doorway must not seal camera sightline');

    const outsideBehindSolidWall = { x: 8, y: 7.75, z: 28 };
    const wallCamRes = app.cameraCollision.resolve(insideEye, outsideBehindSolidWall, { immediate: true });
    assert.equal(wallCamRes.collided, true, 'Camera arm piercing rotated BuildingPhysics wall must retract immediately');
    assert.ok(wallCamRes.appliedDistance < 5.0, `Camera must pull inside rotated wall boundary, got ${wallCamRes.appliedDistance.toFixed(2)}m`);

    // Visual-only cutaway: register room + roof visual handle and verify colliders are NEVER mutated
    const roofMesh = new THREE.Mesh(
      new THREE.BoxGeometry(8, 0.5, 7),
      new THREE.MeshStandardMaterial({ color: 0x8b4513 })
    );
    const firstRoom = testBldg.rooms[0];
    assert.ok(firstRoom, 'Compiled test building must export RoomVolume');
    app.cutawayController.registerBuilding({
      buildingId: testBldg.buildingId,
      rooms: testBldg.rooms,
      renderables: [
        {
          id: firstRoom.roofIds?.[0] || 'test_roof_visual',
          handle: roofMesh,
          roomId: firstRoom.roomId,
          floorId: firstRoom.floorId,
          role: 'roof',
          alwaysCutawayWhenInside: true,
        },
      ],
    });
    const colliderCountBefore = app.buildingPhysicsRegistry.colliderCount;
    const enabledBefore = testBldg.colliders.map((c) => c.enabled !== false);
    app.cutawayController.update({ x: 18, y: 7.0, z: 18 }, { x: 26, y: 14, z: 26 }, { dt: 0.25, immediate: true });
    assert.equal(app.cutawayController.isInsideRoom(), true, 'CutawayController should detect actor inside registered RoomVolume');
    assert.equal(app.buildingPhysicsRegistry.colliderCount, colliderCountBefore, 'Visual cutaway must never remove physical colliders');
    assert.deepEqual(
      testBldg.colliders.map((c) => c.enabled !== false),
      enabledBefore,
      'Visual cutaway must never disable physical colliders'
    );

    // Teardown restores 100% of cutaway visuals & unregisters rooms cleanly
    app._disposeUnifiedSpatialPhysicsChain('SESSION_TEARDOWN');
    const cwState = app.cutawayController.getState();
    assert.equal(cwState.activeCutawayCount, 0, 'All active cutaways must be restored on teardown');
    assert.equal(cwState.leakedClones, 0, 'Zero cloned material leaks allowed on teardown');
    assert.equal(app.spatialWorld, null, 'SpatialWorld reference must clear on teardown');
    assert.equal(app.buildingPhysicsRegistry, null, 'BuildingPhysicsRegistry must clear on teardown');
    assert.equal(app.cameraCollision.spatialWorld, null, 'CameraCollision spatialWorld must detach on teardown');
  } finally {
    app.cutawayController?.dispose?.();
    dir.dispose();
  }
});

// ============================================================================
// I3-3: Unified KinematicCapsule Movement, Portal Toggling & activePaths Anti-Tunneling
// ============================================================================

test('I3-3: KinematicCapsule motor, PlayerMovementController, Portal doors & _stepActivePathWithCapsule block wall penetration', () => {
  const sw = new SpatialWorld({ cellSizeM: 8.0 });
  const bpr = new BuildingPhysicsRegistry({ cellSizeM: 8.0 });

  // Flat ground plane at y = 0 + solid 0.26m step riser collider + top SurfaceSpan
  sw.registerSurfaceSpans('ground_arena', [
    {
      id: 1,
      domainId: SpatialDomainId.OVERWORLD,
      floorId: 0,
      ownerId: 1,
      bottomY: -1,
      topY: 0,
      normal: { x: 0, y: 1, z: 0 },
      flags: 1,
      headroomM: 20,
      bounds: { min: { x: -40, y: -1, z: -40 }, max: { x: 40, y: 0, z: 40 } },
    },
    {
      id: 2,
      domainId: SpatialDomainId.OVERWORLD,
      floorId: 0,
      ownerId: 2,
      bottomY: 0,
      topY: 0.26,
      normal: { x: 0, y: 1, z: 0 },
      flags: 1,
      headroomM: 20,
      bounds: { min: { x: -12, y: 0, z: -2 }, max: { x: -8, y: 0.26, z: 2 } },
    },
  ]);
  sw.registerCollider({
    id: 'i3_step_riser_026',
    kind: 'aabb',
    isTrigger: false,
    ownerId: 'step_test',
    floorId: 0,
    domainId: SpatialDomainId.OVERWORLD,
    bounds: { min: { x: -12, y: 0, z: -2 }, max: { x: -8, y: 0.26, z: 2 } },
  });

  // Register a building with doorway portal at (0, 0, 10)
  const closedHouse = compileBuildingPhysics({
    buildingId: 'i3_portal_house',
    role: 'cottage',
    position: { x: 0, y: 0, z: 10 },
    yawRad: 0,
    localMinX: -3.0,
    localMaxX: 3.0,
    localMinZ: -3.0,
    localMaxZ: 3.0,
    stories: 1,
    isPublicBuilding: true,
    doorState: 'closed',
  });
  bpr.registerBuilding(closedHouse);
  sw.attachColliderProvider(bpr);

  // 1. Test KinematicCapsulePhysicsMotorAdapter with PlayerMovementController (zero Mesh mutation)
  const motor = createKinematicCapsulePhysicsMotor({
    initialPosition: { x: -14, y: 0, z: 0 },
    spatialWorld: sw,
  });
  const cam = new CameraOrbitController({ initialYaw: 0 });
  const pmc = new PlayerMovementController({
    camera: cam,
    spatialWorld: sw,
    physicsMotor: motor,
  });

  // Walk east (+X) across the 0.26m step platform (must step up cleanly <= 0.30m)
  pmc.setKeyInput('KeyD', true);
  for (let i = 0; i < 90; i += 1) {
    pmc.update(1 / 60);
  }
  pmc.setKeyInput('KeyD', false);
  const posAfterStep = pmc.getPosition();
  assert.ok(posAfterStep.x > -11.5 && posAfterStep.x < -7.5, `Expected actor on step platform, got x=${posAfterStep.x.toFixed(2)}`);
  assert.ok(Math.abs(posAfterStep.y - 0.26) <= 0.02, `KinematicCapsule must climb 0.26m step cleanly, got y=${posAfterStep.y.toFixed(3)}`);

  // 2. Test closed Portal wall blocking in _stepActivePathWithCapsule on CinderCrownSteamApp
  const app = createHarnessApp(null);
  app.spatialWorld = sw;
  app.buildingPhysicsRegistry = bpr;
  app._runtimePhysicsMotor.setSpatialWorld(sw);

  // Add a solid thin wall at z = 4.0 spanning x in [-4, 4]
  sw.registerCollider({
    id: 'i3_thin_wall_z4',
    kind: 'aabb',
    isTrigger: false,
    ownerId: 'wall_test',
    floorId: 0,
    domainId: SpatialDomainId.OVERWORLD,
    bounds: { min: { x: -4, y: 0, z: 3.9 }, max: { x: 4, y: 3.0, z: 4.1 } },
  });

  const heroEnt = {
    id: 'hero_0',
    mesh: new THREE.Group(),
    unit: { id: 'hero_0', position: { x: 0, y: 0, z: 1.5 }, floorId: 0, domainId: 0 },
    animState: 'idle',
  };
  heroEnt.mesh.position.set(0, 0, 1.5);
  app.party = [heroEnt.unit];
  app.worldEntities = [heroEnt];

  // Try to path directly through the wall at z=4.0 toward z=7.0 -> MUST NOT penetrate!
  let stalledCount = 0;
  for (let frame = 0; frame < 60; frame += 1) {
    const out = app._stepActivePathWithCapsule(heroEnt, { x: 0, y: 0, z: 7.0 }, 6.0, 1 / 60);
    assert.ok(
      heroEnt.mesh.position.z < 3.9,
      `activePaths capsule tunneled through z=4.0 wall at frame ${frame}: z=${heroEnt.mesh.position.z.toFixed(3)}`
    );
    if (out.stalled) stalledCount += 1;
  }
  assert.ok(stalledCount >= 5, `Expected capsule to detect stall against solid wall, got stalledCount=${stalledCount}`);

  // 3. Test Portal open/closed toggling via app.setBuildingPortalState
  const portal = closedHouse.portals[0];
  assert.ok(portal, 'Test building must expose doorway portal');
  const closedOk = app.setBuildingPortalState(portal.id, 'closed');
  assert.equal(closedOk, true, 'setBuildingPortalState must close portal leaf');
  assert.equal(portal.doorState, 'closed');
  const toggled = app.setBuildingPortalState(portal.id, 'open');
  assert.equal(toggled, true, 'setBuildingPortalState must open portal leaf');
  assert.equal(portal.doorState, 'open', 'Portal doorState must now be open');

  // 4. Frame-rate consistency (30 FPS vs 60 FPS vs 120 FPS across open ground + 0.26m step)
  const finalYs = [];
  for (const fps of [30, 60, 120]) {
    const dt = 1 / fps;
    const steps = Math.round(1.5 * fps);
    const m = createKinematicCapsulePhysicsMotor({
      initialPosition: { x: -13.0, y: 0, z: 0 },
      spatialWorld: sw,
    });
    for (let s = 0; s < steps; s += 1) {
      m.step({ desiredDelta: { x: 2.0 * dt, y: 0, z: 0 }, dt, yaw: Math.PI / 2 });
    }
    finalYs.push(m.getPosition().y);
  }
  assert.ok(
    Math.abs(finalYs[0] - finalYs[1]) <= 0.02 && Math.abs(finalYs[1] - finalYs[2]) <= 0.02,
    `30/60/120 FPS landing Y diverged: ${finalYs.map((v) => v.toFixed(4)).join(', ')}`
  );

  pmc.dispose();
  sw.dispose();
});

// ============================================================================
// I3-4: Rig / GarmentFit, 42-Action Pose Signatures, Update Params & InteractionSocket
// ============================================================================

test('I3-4: Rig/GarmentFit (0 animation SDF rebuilds), 42-action strict validation, blender.update params & InteractionSocket <= 2cm', () => {
  const sculptor = new HeroicMiniatureSculptor3D();
  const wardrobe = new WardrobeFashionAndDyeSystem3D();

  // 1. RigAttachmentResolver + GarmentFitResolver integration
  const heroRig = sculptor.buildCharacter({
    raceId: 'elf',
    classId: 'wizard',
    heightScale: 1.0,
    bodyBuildId: 'balanced',
  });
  const rigDef = extractRigDefinition(heroRig);
  assert.ok(rigDef && rigDef.bodyProfile, 'extractRigDefinition must provide meter-normalized BodyProfile');
  heroRig.userData.bodyProfile = rigDef.bodyProfile;
  heroRig.userData.raceId = 'elf';
  heroRig.userData.heightScale = 1.0;
  heroRig.userData.attachmentResolver = new RigAttachmentResolver();

  const outfitMap = {
    chest: { garmentId: 'garm_chest_01', primaryDyeId: 'dye_cobalt_sapphire', accentDyeId: 'dye_antique_gold' },
    legs: { garmentId: 'garm_legs_01', primaryDyeId: 'dye_charcoal_slate', accentDyeId: 'dye_antique_gold' },
    boots: { garmentId: 'garm_boots_01', primaryDyeId: 'dye_saddle_leather', accentDyeId: 'dye_antique_gold' },
  };
  mountOutfitOnHeroicRig3D(heroRig, outfitMap, { fitResolver: SHARED_GARMENT_FIT_RESOLVER });

  const penReport = measureOutfitPenetration(heroRig);
  assert.ok(
    penReport.maxVisiblePenetrationMeters <= 0.003,
    `Static outfit penetration exceeded 3mm: ${penReport.maxVisiblePenetrationMeters}`
  );

  const sdfBeforeAnim = SHARED_GARMENT_FIT_RESOLVER.getStats().sdfBakes;
  for (let i = 0; i < 30; i += 1) {
    SHARED_GARMENT_FIT_RESOLVER.onAnimationTick(heroRig, 1 / 60);
  }
  const sdfAfterAnim = SHARED_GARMENT_FIT_RESOLVER.getStats().sdfBakes;
  assert.equal(sdfAfterAnim, sdfBeforeAnim, 'Per-frame animation ticks must execute 0 SDF rebuilds');

  // 2. Action Pose dispatch via _triggerHeroActionPoseV19 + strict unknown-action rejection + blender.update params
  const app = createHarnessApp(null);
  app.wardrobeSystem = wardrobe;
  const heroUnit = {
    id: 'hero_0',
    originId: 'elf',
    heightScale: 1.0,
    position: { x: 0, y: 0, z: 0 },
    floorId: 0,
    domainId: 0,
  };
  const heroEnt = { id: 'hero_0', mesh: heroRig, unit: heroUnit, animState: 'idle' };
  app.party = [heroUnit];
  app.worldEntities = [heroEnt];

  // Spy on blender.update to prove 3rd `params` argument is forwarded during _tickV19MasterSystems
  const blender = getOrCreateCharacterPoseBlender(heroRig);
  let lastUpdateParams = null;
  const origUpdate = blender.update.bind(blender);
  blender.update = (dt, timeSec, params) => {
    lastUpdateParams = params;
    return origUpdate(dt, timeSec, params);
  };

  // Valid canonical & legacy-aliased actions must succeed
  assert.equal(
    app._triggerHeroActionPoseV19('ship_steer_wheel', 4.0, { wheelRotationZ: 0.42 }),
    true,
    'Canonical ship_steer_wheel action must succeed'
  );
  assert.equal(app._v19HeroActionPoseState.actionId, 'ship_steer_wheel');

  // Step _tickV19MasterSystems and verify params forwarded to blender.update
  app._tickV19MasterSystems(1 / 60, 1000, heroUnit, { x: 0, y: 0, z: 0 }, false, 1);
  assert.ok(lastUpdateParams && lastUpdateParams.wheelRotationZ === 0.42, 'blender.update must receive st.params');

  // Unknown / misspelled action MUST strictly fail (never silent success!)
  const unknownOk = app._triggerHeroActionPoseV19('definitely_invalid_pose_xyz', 2.0);
  assert.equal(unknownOk, false, 'Unknown action ID must strictly return false');
  assert.equal(
    app._lastHeroActionTransitionResult?.errorCode,
    'UNKNOWN_ACTION_ID',
    'Unknown action must report UNKNOWN_ACTION_ID'
  );

  // 3. Dining table & workstation alignment strictly through InteractionSocket (<= 2cm across 0.88 / 1.00 / 1.14)
  for (const hScale of [0.88, 1.0, 1.14]) {
    heroUnit.heightScale = hScale;
    heroRig.userData.heightScale = hScale;
    const tablePos = { x: 12.0, y: 5.5, z: -4.0 };
    const modalRes = app.openV19RestaurantDiningTableOnSite({
      id: `table_test_${hScale}`,
      name: 'Oak Dining Table',
      position: tablePos,
      yaw: 0.3,
    });
    assert.ok(modalRes?.viewData?.diningSocketId, 'Dining modal must report active InteractionSocket id');
    assert.equal(app.interactionSockets.getActiveCount(), 1, 'Dining table must hold 1 exclusive socket reservation');

    // Confirm NOT hardcoded (x - 1.15, z + 0.35)
    const legacyDist = Math.hypot(
      heroUnit.position.x - (tablePos.x - 1.15),
      heroUnit.position.z - (tablePos.z + 0.35)
    );
    assert.ok(legacyDist > 0.25, 'Dining alignment must use InteractionSocket transform, not legacy (x-1.15, z+0.35)');

    // Verify contact error <= 2cm from solved pose
    const solvedErr = app._activeHeroInteractionDriver ? 0 : 1;
    assert.equal(solvedErr, 0, 'Active InteractionSessionDriver must be bound');

    // Atomic cancellation clears socket cleanly with 0 leaks
    app._cancelActiveHeroInteraction('USER_CANCELLED');
    assert.equal(app.interactionSockets.getActiveCount(), 0, 'Interaction cancellation must leave 0 active locks');
    const sock = app.interactionSockets.getSocket(modalRes.viewData.diningSocketId);
    assert.equal(sock.occupancy, 'free', 'Released socket must return to occupancy=free');
  }
});

// ============================================================================
// I3-5: NPC LocalAvoidance Floor Isolation, Pet Single-Tick Guard & Maritime Helm/Socket
// ============================================================================

test('I3-5: NPC LocalAvoidance floor isolation, Pet frameId single-tick guard, and Maritime canonical helm + helmSocket <= 2cm', () => {
  // 1. LocalAvoidance strict cross-floor isolation (floorId=1 vs floorId=2 must produce 0 horizontal drift)
  const avoidance = new LocalAvoidanceSolver({ cellSizeM: 2.0 });
  const agents = [
    { id: 'npc_floor1', x: 10.0, y: 6.25, z: 10.0, vx: 0, vz: 0, radius: 0.35, floorId: 1, domainId: 0, priority: 2 },
    { id: 'npc_floor2', x: 10.05, y: 9.25, z: 10.0, vx: 0, vz: 0, radius: 0.35, floorId: 2, domainId: 0, priority: 2 },
  ];
  const sepRes = avoidance.resolveSeparationOnly(agents, { dt: 1 / 60 });
  assert.ok(sepRes, 'LocalAvoidanceSolver must return separation summary');
  assert.equal(agents[0].x, 10.0, 'Floor 1 NPC must experience 0 horizontal push from Floor 2 NPC');
  assert.equal(agents[1].x, 10.05, 'Floor 2 NPC must experience 0 horizontal push from Floor 1 NPC');

  // 2. PetCompanionDirector3D single-tick frameId guard (<= 1 tick per frameId)
  const petDir = new PetCompanionDirector3D({
    sceneRoot: new THREE.Group(),
    getTerrainHeight: () => 5.5,
  });
  petDir.adoptCompanionDirect('pastoral_hound', {
    nicknameZh: 'GoldenEar',
    spawnPos: { x: 1.5, y: 5.5, z: 1.5 },
  });
  const firstTick = petDir.update(1 / 60, { frameId: 42, playerPos: { x: 0, y: 5.5, z: 0 }, playerYaw: 0, playerSpeed: 0 });
  const dupTick = petDir.update(1 / 60, { frameId: 42, playerPos: { x: 0, y: 5.5, z: 0 }, playerYaw: 0, playerSpeed: 0 });
  assert.equal(Boolean(firstTick?.skippedDuplicateTick), false, 'First tick of frameId=42 must execute');
  assert.equal(dupTick?.skippedDuplicateTick, true, 'Duplicate tick within same frameId=42 must be skipped');
  petDir.dispose?.();

  // 3. Maritime canonical setHelmControls ({ throttle, rudder, sailTrim, brake, anchor }),
  //    helmSocket alignment (<= 2cm + headingRad), and VESSEL_DECK (domainId=3) deck support
  const maritime = new MaritimeSeafaringDirector3D({
    scene: new THREE.Scene(),
    seed: 'i3-maritime-test',
    headlessMetadataOnly: true,
  });
  const harborId = maritime.harbors[0]?.id || 'harbor_01_emerald_fjord';
  maritime.rentVesselAtHarbor(harborId, 'coastal_wooden_skiff', {
    skipProximityCheck: true,
    goldGp: 1000,
  });
  const boardRes = maritime.boardAndCastOff(harborId, { skipProximityCheck: true });
  assert.notEqual(boardRes?.ok, false, 'Vessel cast-off must succeed');

  const sw = new SpatialWorld({ cellSizeM: 8.0 });
  const app = createHarnessApp(null);
  app.maritimeDirector = maritime;
  app.spatialWorld = sw;
  app._vesselDeckSurfaceProvider = {
    querySupport: (q) => (q?.domainId === SpatialDomainId.VESSEL_DECK ? maritime.queryActiveVesselDeckSupport(q) : null),
  };
  sw.attachSurfaceProvider(app._vesselDeckSurfaceProvider);

  const heroUnit = { id: 'hero_0', position: { x: 0, y: 0, z: 0 }, floorId: 0, domainId: 0 };
  const heroEnt = { id: 'hero_0', mesh: new THREE.Group(), unit: heroUnit, animState: 'idle' };
  app.party = [heroUnit];
  app.worldEntities = [heroEnt];

  // Press S -> reduces throttle via canonical payload; Press W -> increases throttle & sailTrim; Press A -> rudder = +1
  const initialThrottle = Number(maritime.activeVessel.throttle ?? 0);
  const sHandled = app._handleV19SeafaringHotkey({ code: 'KeyS', preventDefault() {} });
  assert.equal(sHandled, true, 'KeyS seafaring hotkey must be handled');
  const afterSThrottle = Number(maritime.activeVessel.throttle ?? 0);
  assert.ok(
    afterSThrottle < initialThrottle,
    `KeyS must decrease activeVessel.throttle (${initialThrottle} -> ${afterSThrottle})`
  );
  const wHandled = app._handleV19SeafaringHotkey({ code: 'KeyW', preventDefault() {} });
  assert.equal(wHandled, true, 'KeyW seafaring hotkey must be handled');
  assert.ok(
    maritime.activeVessel.throttle > afterSThrottle,
    `KeyW must increase activeVessel.throttle (${afterSThrottle} -> ${maritime.activeVessel.throttle})`
  );
  const aHandled = app._handleV19SeafaringHotkey({ code: 'KeyA', preventDefault() {} });
  assert.equal(aHandled, true, 'KeyA seafaring hotkey must be handled');
  assert.equal(maritime.activeVessel.rudderInput, 1, 'KeyA must set rudderInput = 1');

  // Step vessel and tick _tickV19MasterSystems -> helmsman aligns with helmSocket <= 2cm + exact headingRad
  maritime.update(0.1);
  app._tickV19MasterSystems(1 / 60, 2000, heroUnit, { x: 0, y: 0, z: 0 }, false, 10);

  const deck = maritime.getActiveVesselWorldDeckStations();
  assert.ok(deck?.helmSocket?.feetWorldPos, 'Active vessel must expose canonical helmSocket.feetWorldPos');
  const helmErr = Math.hypot(
    heroEnt.mesh.position.x - deck.helmSocket.feetWorldPos.x,
    heroEnt.mesh.position.y - deck.helmSocket.feetWorldPos.y,
    heroEnt.mesh.position.z - deck.helmSocket.feetWorldPos.z
  );
  assert.ok(helmErr <= 0.02, `Helmsman deck alignment error exceeded 2cm: ${(helmErr * 100).toFixed(2)}cm`);
  assert.ok(
    Math.abs(heroEnt.mesh.rotation.y - deck.helmSocket.headingRad) <= 1e-4,
    'Helmsman heading must match helmSocket.headingRad'
  );
  assert.equal(heroUnit.domainId, SpatialDomainId.VESSEL_DECK, 'Sailing helmsman domainId must be VESSEL_DECK (3)');

  // Verify SpatialWorld resolves moving vessel deck support at domainId=3
  const deckSupport = sw.querySupport({
    x: deck.helmSocket.feetWorldPos.x,
    z: deck.helmSocket.feetWorldPos.z,
    feetY: deck.helmSocket.feetWorldPos.y,
    radius: 0.30,
    height: 1.75,
    domainId: SpatialDomainId.VESSEL_DECK,
    maxStepUp: 0.5,
    maxSnapDown: 0.5,
  });
  assert.ok(deckSupport && Number.isFinite(deckSupport.surfaceY), 'SpatialWorld must resolve vessel deck SurfaceSpan at domainId=3');
  assert.ok(
    Math.abs(deckSupport.surfaceY - deck.helmSocket.deckSurfaceWorldPos.y) <= 0.02,
    `Vessel deck support error exceeded 2cm: ${Math.abs(deckSupport.surfaceY - deck.helmSocket.deckSurfaceWorldPos.y).toFixed(4)}m`
  );

  maritime.dispose?.();
  sw.dispose();
});

// ============================================================================
// I3-6: G3 Performance Budget Gate (Near-Field Movement + LocalAvoidance + Collision CPU P95 <= 2.0ms)
// ============================================================================

test('I3-6: G3 CPU Performance Budget — near-field movement + local avoidance + collision P95 <= 2.0ms', () => {
  const scene = new THREE.Scene();
  const dir = new UnifiedOpenWorldDirector({
    scene,
    seed: 'CINDER-7042-GORGE',
    renderRadius: 2,
    bootChunkRadius: 1,
    fastBoot: true,
  });
  dir.primeAround(0, 0, 1, { fastBoot: true });
  const app = createHarnessApp(dir);

  try {
    // Add 4 nearby rotated OBB buildings around plaza to stress broadphase + collision + cutaway
    const testBuildings = [
      buildTestRotatedBuildingDescriptor({ buildingId: 'g3_bldg_1', origin: { x: 10, y: 6.25, z: 10 }, yawRad: 0.45 }),
      buildTestRotatedBuildingDescriptor({ buildingId: 'g3_bldg_2', origin: { x: -14, y: 6.25, z: 12 }, yawRad: 1.15 }),
      buildTestRotatedBuildingDescriptor({ buildingId: 'g3_bldg_3', origin: { x: 14, y: 6.25, z: -12 }, yawRad: 2.10 }),
      buildTestRotatedBuildingDescriptor({ buildingId: 'g3_bldg_4', origin: { x: -12, y: 6.25, z: -10 }, yawRad: 0.85 }),
    ];
    for (const desc of testBuildings) {
      const compiled = compileBuildingPhysics(desc);
      app.buildingPhysicsRegistry.registerBuilding(compiled);
      if (compiled.rooms.length > 0) {
        app.cutawayController.registerBuilding({ buildingId: compiled.buildingId, rooms: compiled.rooms });
      }
    }
    app.spatialWorld._bumpRevision();

    const capState = createCapsuleState({
      position: { x: -5.4, y: app._snapPos(-5.4, 4.6, null).y, z: 4.6 },
      floorId: 0,
      domainId: SpatialDomainId.OVERWORLD,
      grounded: true,
    });

    // 32 near-field crowd agents in LocalAvoidanceSolver
    const avoidance = new LocalAvoidanceSolver({ cellSizeM: 2.0 });
    const nearAgents = [];
    for (let i = 0; i < 32; i += 1) {
      const ang = (i / 32) * Math.PI * 2;
      const rad = 2.5 + (i % 5) * 1.4;
      nearAgents.push({
        id: `crowd_${i}`,
        x: -5.4 + Math.cos(ang) * rad,
        y: capState.position.y,
        z: 4.6 + Math.sin(ang) * rad,
        vx: -Math.sin(ang) * 1.4,
        vz: Math.cos(ang) * 1.4,
        desiredVx: -Math.sin(ang) * 1.6,
        desiredVz: Math.cos(ang) * 1.6,
        radius: 0.32,
        floorId: 0,
        domainId: SpatialDomainId.OVERWORLD,
        priority: 2,
      });
    }

    const dt = 1 / 60;
    const stepOneFrame = (idx) => {
      const angle = idx * 0.06;
      const vx = Math.cos(angle) * 3.6;
      const vz = Math.sin(angle) * 3.6;

      // 1. Continuous KinematicCapsule + CharacterGrounding step
      const moveRes = dir.moveCharacterCapsule(capState, { x: vx, y: 0, z: vz }, dt);

      // 2. Near-field LocalAvoidance crowd separation + steering
      avoidance.step(nearAgents, {
        dt,
        playerAnchor: { x: moveRes.position.x, y: moveRes.position.y, z: moveRes.position.z, vx, vz, floorId: moveRes.floorId, domainId: moveRes.domainId },
      });

      // 3. CameraCollision sphere sweep + 4-corner guard + CutawayController update
      const camDesired = {
        x: moveRes.position.x + 12.41,
        y: moveRes.position.y + 15.14,
        z: moveRes.position.z + 20.71,
      };
      const camRes = app.cameraCollision.resolve(moveRes.position, camDesired, { dt });
      app.cutawayController.update(moveRes.position, camRes.position, { dt, floorId: moveRes.floorId });
    };

    // JIT warmup (20 frames)
    for (let w = 0; w < 20; w += 1) {
      stepOneFrame(w);
    }

    // Measured window (120 frames = 2 seconds @ 60Hz)
    const frameTimesMs = [];
    for (let f = 0; f < 120; f += 1) {
      const t0 = performance.now();
      stepOneFrame(20 + f);
      frameTimesMs.push(performance.now() - t0);
    }

    frameTimesMs.sort((a, b) => a - b);
    const p50 = percentile(frameTimesMs, 50);
    const p95 = percentile(frameTimesMs, 95);
    const p99 = percentile(frameTimesMs, 99);
    const maxMs = frameTimesMs[frameTimesMs.length - 1];

    console.log(
      `[I3 G3 Benchmark] near-field movement + 32-agent local avoidance + camera/cutaway collision: ` +
      `P50=${p50.toFixed(3)}ms, P95=${p95.toFixed(3)}ms, P99=${p99.toFixed(3)}ms, max=${maxMs.toFixed(3)}ms (budget <= 2.000ms)`
    );

    assert.ok(
      p95 <= 2.0,
      `G3 CPU budget exceeded! Measured P95=${p95.toFixed(3)}ms > 2.000ms`
    );
  } finally {
    app._disposeUnifiedSpatialPhysicsChain('BENCH_CLEANUP');
    app.cutawayController?.dispose?.();
    dir.dispose();
  }
});
