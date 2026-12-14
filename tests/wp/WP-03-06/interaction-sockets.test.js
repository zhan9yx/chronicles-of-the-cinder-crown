/**
 * @file tests/wp/WP-03-06/interaction-sockets.test.js
 * T(03-06) Comprehensive Unit & Stress Suite for Unified Interaction Sockets:
 * 1. 42 actions x 3 heightScales (0.88, 1.00, 1.14) x 21 phase samples = 2,646 pose samples:
 *    - 0 NaN / non-finite bone matrices, right-handed SE(3) orthonormal frames
 *    - Spatial contact error strictly <= 0.02m (2cm)
 * 2. Entity-specific contact accuracy (<= 0.02m) across Chair/Banquet seats, Workbench/Anvil/
 *    Furnace/Alchemy/Helm stations, all 10 Land & Sky Mounts (SaddleSocket + StirrupSocketL/R +
 *    ReinGripSocket + DismountSockets[4]), and all 12 Musical Instruments (single authoritative
 *    InstrumentSocket + SecondaryHandTarget with zero double-offset stacking).
 * 3. Deterministic 10-phase state machine, exclusive mutex reservation ('SOCKET_OCCUPIED'),
 *    through-wall anti-teleport clearance ('CLEARANCE_BLOCKED'), AlignTween blocked abort
 *    ('ALIGN_BLOCKED'), and 4-way obstacle-aware SafeExit / Dismount selection.
 * 4. 4 x 100 = 400 random mid-phase cancellations across Seating, Mounting, Bardic Performance,
 *    and Workbench interactions: 0 lock leaks, 0 orphaned parenting, 0 dangling instrument/hat
 *    nodes, and 100% collision-free safe exit landing.
 * 5. Unknown action explicit failure ('UNKNOWN_ACTION_ID' / 'UNKNOWN_ACTION') + legacy signature
 *    normalization + 100% preserved exports & text/geometry hygiene gates.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  validateTextHygiene,
  validateNoSmoothPrimitives,
} from '../../../src/contracts/validators.js';

import {
  MAX_CONTACT_ERROR_METERS,
  CANONICAL_42_ACTION_IDS,
  INTERACTION_KINDS,
  createInteractionSocket,
  createInteractionSocketRegistry,
  InteractionSocketRegistry,
  InteractionSessionDriver,
  resolveCanonicalActionId,
  dispatchActorActionTransition,
  solveHeightAdaptiveContactPose,
  composeRigidMat4,
  quatFromYaw,
  isValidFiniteMat4,
} from '../../../src/physics/InteractionSocket.js';

import * as MountsModule from '../../../src/world/FloatingIslandsAndMounts3D.js';
import * as BardicModule from '../../../src/systems/BardicMusicAndInstruments3D.js';

const {
  CANONICAL_10_MOUNT_IDS,
  buildMount3DRig,
  getMountSaddleAndDismountSockets,
  solveMountedRiderContactPose,
  MountAndFlightController3D,
} = MountsModule;

const {
  MUSICAL_INSTRUMENT_IDS,
  INSTRUMENT_SOCKET_PROFILES,
  resolveInstrumentId,
  solveInstrumentRigidSocketPose,
  BardicPerformanceDirector3D,
} = BardicModule;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function createSeededRng(seed = 20261213) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function matrixDet3x3(m) {
  const a = m[0], b = m[4], c = m[8];
  const d = m[1], e = m[5], f = m[9];
  const g = m[2], h = m[6], i = m[10];
  return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
}

function makeRiderActor3D(id = 'hero_01', heightScale = 1.0, pos = { x: 0, y: 0, z: 0 }) {
  const root = new THREE.Group();
  root.name = `Actor_${id}`;
  root.position.set(pos.x, pos.y, pos.z);
  const torsoMesh = new THREE.Group();
  torsoMesh.position.set(0, 0.86 * heightScale, 0);
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.48 * heightScale, 0);
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.21 * heightScale, 1.34 * heightScale, 0);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.21 * heightScale, 1.34 * heightScale, 0);
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.105 * heightScale, 0.672 * heightScale, 0);
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.105 * heightScale, 0.672 * heightScale, 0);

  root.add(torsoMesh, headPivot, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot);
  root.userData = {
    actorId: id,
    heightScale,
    walkCapsulePaused: false,
    rig: {
      baseHipY: 0.672,
      heightScale,
      torsoMesh,
      headPivot,
      leftArmPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      v19MountedInstrumentState: null,
    },
  };
  return root;
}

function isPointInsideAnyObstacle(pt, obstacles, margin = 0.12) {
  for (const obs of obstacles) {
    const b = obs.bounds || obs;
    if (
      pt.x > b.min.x - margin &&
      pt.x < b.max.x + margin &&
      pt.z > b.min.z - margin &&
      pt.z < b.max.z + margin &&
      pt.y >= b.min.y - 0.1 &&
      pt.y <= b.max.y + 0.1
    ) {
      return true;
    }
  }
  return false;
}

test('1. 42 actions x 3 heightScales (0.88, 1.00, 1.14) x 21 phases = 2,646 samples: 0 NaN matrices and contact error <= 0.02m', () => {
  assert.equal(CANONICAL_42_ACTION_IDS.length, 42);
  const heightScales = [0.88, 1.00, 1.14];
  const phaseCount = 21;

  const entityWorldMat = composeRigidMat4({ x: 14.2, y: 1.5, z: -9.4 }, quatFromYaw(0.65));
  let totalSamples = 0;
  let worstErrorM = 0;

  for (const actionId of CANONICAL_42_ACTION_IDS) {
    for (const heightScale of heightScales) {
      for (let k = 0; k < phaseCount; k += 1) {
        const phase01 = k / (phaseCount - 1);
        const pose = solveHeightAdaptiveContactPose({
          actionId,
          heightScale,
          phase01,
          entityWorldMatrix: entityWorldMat,
        });

        assert.equal(pose.ok, true, `Failed pose solve for ${actionId} @ h=${heightScale}, u=${phase01}`);
        assert.equal(pose.allMatricesValid, true, `Invalid/NaN matrix in ${actionId} @ h=${heightScale}`);
        assert.equal(isValidFiniteMat4(pose.actorWorldMatrix), true);

        for (const [boneName, mat] of Object.entries(pose.bones)) {
          assert.equal(isValidFiniteMat4(mat), true, `NaN in bone ${boneName} for ${actionId}`);
          const det = matrixDet3x3(mat);
          assert.ok(
            Math.abs(det - 1.0) < 1e-4,
            `Non-orthonormal bone ${boneName} det=${det} in ${actionId}`
          );
        }

        assert.ok(
          pose.maxContactErrorM <= MAX_CONTACT_ERROR_METERS,
          `Contact error ${pose.maxContactErrorM}m > 0.02m for ${actionId} (h=${heightScale}, u=${phase01})`
        );
        if (pose.maxContactErrorM > worstErrorM) {
          worstErrorM = pose.maxContactErrorM;
        }
        totalSamples += 1;
      }
    }
  }

  assert.equal(totalSamples, 2646);
  assert.ok(worstErrorM <= 0.02);
});

test('2. Chair, Workbench/Anvil, Ship Helm, 10 Land/Sky Mounts SaddleSocket, and 12 Instruments align within <= 0.02m across [0.88, 1.00, 1.14]', () => {
  const heights = [0.88, 1.00, 1.14];

  // A. Chair seating & Blacksmith anvil & Ship helm explicit contact sockets
  const stations = [
    {
      name: 'oak_dining_chair',
      actionId: 'seated_table_dining_toast',
      contactLocal: composeRigidMat4({ x: 0, y: 0.46, z: 0 }, quatFromYaw(0)),
      handTargets: {
        'hand.L': composeRigidMat4({ x: -0.16, y: 0.76, z: 0.32 }, quatFromYaw(0)),
        'hand.R': composeRigidMat4({ x: 0.16, y: 0.76, z: 0.32 }, quatFromYaw(0)),
      },
    },
    {
      name: 'blacksmith_anvil',
      actionId: 'work_hammer_anvil',
      contactLocal: composeRigidMat4({ x: 0, y: 0, z: -0.44 }, quatFromYaw(0)),
      handTargets: {
        'hand.L': composeRigidMat4({ x: -0.12, y: 0.85, z: -0.06 }, quatFromYaw(0)),
        'hand.R': composeRigidMat4({ x: 0.12, y: 0.88, z: -0.06 }, quatFromYaw(0)),
      },
    },
    {
      name: 'ship_quarterdeck_helm',
      actionId: 'steering_ship_helm',
      contactLocal: composeRigidMat4({ x: 0, y: 0, z: -0.42 }, quatFromYaw(0)),
      handTargets: {
        'hand.L': composeRigidMat4({ x: -0.22, y: 0.98, z: -0.04 }, quatFromYaw(0)),
        'hand.R': composeRigidMat4({ x: 0.22, y: 0.98, z: -0.04 }, quatFromYaw(0)),
      },
    },
  ];

  for (const st of stations) {
    for (const h of heights) {
      const solved = solveHeightAdaptiveContactPose({
        actionId: st.actionId,
        heightScale: h,
        phase01: 0.5,
        contactLocal: st.contactLocal,
        handTargetsLocal: st.handTargets,
      });
      assert.equal(solved.ok, true);
      assert.ok(
        solved.maxContactErrorM <= 0.02,
        `${st.name} @ h=${h} exceeded 2cm error: ${solved.maxContactErrorM}m`
      );
    }
  }

  // B. All 10 Canonical Land & Sky Mounts: SaddleSocket, StirrupSocketL/R, ReinGripSocket & DismountSockets[4]
  assert.equal(CANONICAL_10_MOUNT_IDS.length, 10);
  const mountController = new MountAndFlightController3D({
    enableFloatingArchipelago: false,
    enableWindBoostRings: false,
  });
  const worldScene = new THREE.Group();
  worldScene.add(mountController.rootGroup);

  for (const mountId of CANONICAL_10_MOUNT_IDS) {
    const mountGroup = buildMount3DRig(mountId, { seed: `test_seed_${mountId}` });
    const desc = getMountSaddleAndDismountSockets(mountGroup);

    assert.ok(desc.saddleSocket, `${mountId} missing SaddleSocket`);
    assert.ok(desc.saddleSeatSurface, `${mountId} missing SaddleSeatSurface`);
    assert.ok(desc.stirrupSocketL, `${mountId} missing StirrupSocketL`);
    assert.ok(desc.stirrupSocketR, `${mountId} missing StirrupSocketR`);
    assert.ok(desc.reinGripSocket, `${mountId} missing ReinGripSocket`);
    assert.equal(desc.dismountSockets.length, 4, `${mountId} must export 4 DismountSockets`);
    assert.deepEqual(
      desc.dismountSockets.map((s) => s.userData.dismountSide),
      ['left', 'right', 'rear_left', 'rear_right']
    );

    for (const h of heights) {
      const mountPose = solveMountedRiderContactPose(mountGroup, {
        heightScale: h,
        phase01: 0.35,
      });
      assert.equal(mountPose.ok, true);
      assert.equal(mountPose.allMatricesValid, true);
      assert.ok(
        mountPose.maxContactErrorM <= 0.02,
        `Mount ${mountId} @ h=${h} contact error ${mountPose.maxContactErrorM}m > 0.02m`
      );

      // Verify live MountAndFlightController3D rider-on-saddle world pelvis contact <= 0.02m
      const rider = makeRiderActor3D(`rider_${mountId}_${h}`, h, { x: 4, y: 0, z: 4 });
      worldScene.add(rider);
      const mRes = mountController.mountUp(rider, mountId, {
        allowLockedPreview: true,
        immediate: true,
      });
      assert.equal(mRes.ok, true);
      assert.equal(rider.parent, mRes.saddleSocket);
      assert.equal(rider.userData.walkCapsulePaused, true);

      mRes.mountGroup.updateMatrixWorld(true);
      const saddleSurfaceWorld = new THREE.Vector3();
      mRes.mountGroup.saddleSeatSurface.getWorldPosition(saddleSurfaceWorld);

      const riderHipObj = rider.userData.rig.leftLegPivot;
      const hipWorldL = new THREE.Vector3();
      const hipWorldR = new THREE.Vector3();
      riderHipObj.getWorldPosition(hipWorldL);
      rider.userData.rig.rightLegPivot.getWorldPosition(hipWorldR);
      const pelvisMidWorld = hipWorldL.add(hipWorldR).multiplyScalar(0.5);
      // Seated hip pivot sits directly at SaddleSeatSurface Y (within <= 2cm)
      const verticalSeatDelta = Math.abs(pelvisMidWorld.y - saddleSurfaceWorld.y);
      assert.ok(
        verticalSeatDelta <= 0.02,
        `Live mounted pelvis Y error ${verticalSeatDelta}m > 0.02m on ${mountId} @ h=${h}`
      );

      const dRes = mountController.dismount('test_verify');
      assert.equal(dRes.ok, true);
      assert.equal(rider.parent, worldScene);
      assert.equal(rider.userData.walkCapsulePaused, false);
    }
  }
  mountController.dispose();

  // C. All 12 Musical Instruments + aliases (lute, harp, guzheng, frame_drum, violin, flute)
  assert.equal(MUSICAL_INSTRUMENT_IDS.length, 12);
  const aliasChecks = [
    ['lute', 'oak_lute'],
    ['guzheng', 'elven_gilded_harp'],
    ['harp', 'elven_gilded_harp'],
    ['frame_drum', 'sheepskin_tambourine'],
    ['violin', 'tavern_spruce_fiddle'],
    ['flute', 'bamboo_transverse_flute'],
  ];
  for (const [alias, expected] of aliasChecks) {
    assert.equal(resolveInstrumentId(alias), expected);
  }

  const bardDir = new BardicPerformanceDirector3D();
  for (const instId of MUSICAL_INSTRUMENT_IDS) {
    assert.ok(INSTRUMENT_SOCKET_PROFILES[instId], `Missing socket profile for ${instId}`);
    for (const h of heights) {
      for (const phase01 of [0.0, 0.25, 0.5, 0.75, 1.0]) {
        const solved = solveInstrumentRigidSocketPose(instId, {
          heightScale: h,
          phase01,
          actorPosition: { x: -3, y: 0, z: 6 },
          actorYaw: 0.4,
        });
        assert.equal(solved.ok, true);
        assert.equal(solved.pose.allMatricesValid, true);
        assert.ok(
          solved.chestClearanceMeters >= 0.14,
          `Instrument ${instId} clips chest (clearance=${solved.chestClearanceMeters}m)`
        );
        assert.ok(
          solved.maxContactErrorM <= 0.02,
          `Instrument ${instId} @ h=${h} hand contact error ${solved.maxContactErrorM}m > 0.02m`
        );
      }
    }

    // Verify zero double-offset stacking & non-uniform parent scale compensation on equipInstrument
    const actor = makeRiderActor3D('bard_tester', 1.0);
    const dedicatedChestSocket = new THREE.Group();
    dedicatedChestSocket.userData.isCanonicalSocket = true;
    dedicatedChestSocket.position.set(0, 1.25, 0.22);
    dedicatedChestSocket.scale.set(1.18, 0.92, 1.12); // Non-uniform breathing/morph parent scale!
    actor.add(dedicatedChestSocket);

    const eq = bardDir.equipInstrument('bard_tester', instId, {
      actorRig3D: actor,
      instrumentSocket3D: dedicatedChestSocket,
      carryMode: 'in_hand_playing',
    });
    // Position must be grip-inverse (0,0,0), NOT double-stacked with handGripTransform offset!
    assert.equal(eq.mesh3D.position.length() < 0.01, true);
    // World scale of instrument must be compensated back to uniform (1, 1, 1)
    actor.updateMatrixWorld(true);
    const worldScale = new THREE.Vector3();
    (eq.mesh3D.userData.rigidOrientationPivot || eq.mesh3D).getWorldScale(worldScale);
    assert.ok(Math.abs(worldScale.x - 1.0) < 1e-4);
    assert.ok(Math.abs(worldScale.y - 1.0) < 1e-4);
    assert.ok(Math.abs(worldScale.z - 1.0) < 1e-4);

    bardDir.unequipInstrument('bard_tester');
    assert.equal(dedicatedChestSocket.children.length, 0);
  }
  bardDir.dispose();
});

test('3. 10-Phase state machine, exclusive mutex (SOCKET_OCCUPIED), anti-wall-teleport (CLEARANCE_BLOCKED), and 4-way obstacle-aware dismount', () => {
  const registry = createInteractionSocketRegistry({ sessionId: 'sess_mutex' });
  const chairSocket = registry.registerSocket({
    id: 'tavern_chair_01',
    entityId: 'chair_entity_01',
    floorId: 0,
    actionId: 'sit_chair_relaxed',
    approachLocal: composeRigidMat4({ x: 0, y: 0, z: 0.50 }, quatFromYaw(0)),
    contactLocal: composeRigidMat4({ x: 0, y: 0.46, z: 0 }, quatFromYaw(0)),
    exitPoints: [
      composeRigidMat4({ x: 0, y: 0, z: 0.65 }, quatFromYaw(0)),     // front (index 0)
      composeRigidMat4({ x: -0.70, y: 0, z: 0.1 }, quatFromYaw(0)),  // left (index 1)
      composeRigidMat4({ x: 0.70, y: 0, z: 0.1 }, quatFromYaw(0)),   // right (index 2)
      composeRigidMat4({ x: 0, y: 0, z: -0.70 }, quatFromYaw(0)),    // rear (index 3)
    ],
  });

  const actorA = makeRiderActor3D('actor_A', 1.0, { x: 0, y: 0, z: 0.9 });
  const actorB = makeRiderActor3D('actor_B', 1.0, { x: 0.4, y: 0, z: 0.9 });

  // Actor A reserves tavern_chair_01
  const resA = registry.beginInteraction(
    {
      requestId: 'req_a1',
      actorId: 'actor_A',
      sessionId: 'sess_mutex',
      targetEntityId: 'chair_entity_01',
      socketId: 'tavern_chair_01',
      actionId: 'sit_chair_relaxed',
      sourceDevice: 'keyboard',
      requestedAtMs: Date.now(),
    },
    {
      actor: actorA,
      entityWorldMatrix: composeRigidMat4({ x: 0, y: 0, z: 0 }, quatFromYaw(0)),
    }
  );
  assert.equal(resA.ok, true);
  assert.equal(chairSocket.occupancy, 'reserved');
  assert.equal(chairSocket.occupantId, 'actor_A');

  // Actor B concurrently tries to grab the same chair -> rejected with SOCKET_OCCUPIED!
  const resB = registry.beginInteraction(
    {
      requestId: 'req_b1',
      actorId: 'actor_B',
      sessionId: 'sess_mutex',
      targetEntityId: 'chair_entity_01',
      socketId: 'tavern_chair_01',
      actionId: 'sit_chair_relaxed',
      sourceDevice: 'mouse',
      requestedAtMs: Date.now(),
    },
    { actor: actorB }
  );
  assert.equal(resB.ok, false);
  assert.equal(resB.code, 'SOCKET_OCCUPIED');
  assert.equal(resB.cancelReason, 'SOCKET_OCCUPIED');

  // Step Actor A all the way to Active and verify phase history
  const activeState = resA.driver.advanceToActive();
  assert.equal(activeState.ok, true);
  assert.equal(resA.driver.phase, 'Active');
  assert.equal(chairSocket.occupancy, 'occupied');

  // Block front exit (index 0) with a table/wall obstacle so SafeExit picks left exit (index 1)!
  resA.driver.obstacles = [
    {
      id: 'blocking_dining_table',
      ownerId: 'table_99',
      bounds: { min: { x: -0.5, y: 0, z: 0.35 }, max: { x: 0.5, y: 1.2, z: 1.1 } },
    },
  ];
  const exitRes = resA.driver.releaseToSafeExit();
  assert.equal(exitRes.ok, true);
  assert.equal(exitRes.safeExit.candidateIndex, 1);
  assert.ok(Math.abs(actorA.position.x - -0.70) < 1e-3);
  assert.equal(chairSocket.occupancy, 'free');
  assert.equal(chairSocket.occupantId, null);

  assert.deepEqual(resA.driver.phaseHistory, [
    'Idle',
    'Reserve',
    'NavigateToApproach',
    'ValidateClearance',
    'AlignTween',
    'PoseBlend',
    'Active',
    'Release',
    'SafeExit',
    'Idle',
  ]);

  // Anti-wall-teleport check: place solid stone wall between Actor B and Chair
  const stoneWall = {
    id: 'stone_partition_wall',
    ownerId: 'building_wall_01',
    bounds: { min: { x: -2.0, y: 0, z: 0.20 }, max: { x: 2.0, y: 2.8, z: 0.38 } },
  };
  actorB.position.set(0, 0, 0.52); // On the far side of stoneWall from contactLocal (0, 0, 0)!
  const blockedAttempt = registry.beginInteraction(
    {
      requestId: 'req_b_wall',
      actorId: 'actor_B',
      sessionId: 'sess_mutex',
      targetEntityId: 'chair_entity_01',
      socketId: 'tavern_chair_01',
      actionId: 'sit_chair_relaxed',
      sourceDevice: 'mouse',
      requestedAtMs: Date.now(),
    },
    {
      actor: actorB,
      entityWorldMatrix: composeRigidMat4({ x: 0, y: 0, z: 0 }, quatFromYaw(0)),
      obstacles: [stoneWall],
    }
  );
  assert.equal(blockedAttempt.ok, true);
  const stepWallRes = blockedAttempt.driver.step(0.02);
  assert.equal(stepWallRes.ok, false);
  assert.equal(stepWallRes.cancelReason, 'CLEARANCE_BLOCKED');
  assert.equal(chairSocket.occupancy, 'free');
  assert.equal(chairSocket.occupantId, null);

  // AlignTween blocked slide check (> 0.03m error -> ALIGN_BLOCKED)
  const alignBlockAttempt = registry.beginInteraction(
    {
      requestId: 'req_align_blocked',
      actorId: 'actor_A',
      sessionId: 'sess_mutex',
      targetEntityId: 'chair_entity_01',
      socketId: 'tavern_chair_01',
      actionId: 'sit_chair_relaxed',
      sourceDevice: 'keyboard',
      requestedAtMs: Date.now(),
    },
    {
      actor: makeRiderActor3D('actor_A', 1.0, { x: 0, y: 0, z: 0.45 }),
      entityWorldMatrix: composeRigidMat4({ x: 0, y: 0, z: 0 }, quatFromYaw(0)),
      moveCapsuleTo: () => ({ blocked: true, error: 0.075 }),
    }
  );
  const alignFail = alignBlockAttempt.driver.step(0.05);
  assert.equal(alignFail.ok, false);
  assert.equal(alignFail.cancelReason, 'ALIGN_BLOCKED');
  assert.equal(chairSocket.occupancy, 'free');

  // 4-Way Mount Dismount obstacle cascade: block Left -> picks Right; block Left+Right -> picks Rear-Left
  const mountCtrl = new MountAndFlightController3D({
    enableFloatingArchipelago: false,
    enableWindBoostRings: false,
  });
  const scene = new THREE.Group();
  scene.add(mountCtrl.rootGroup);
  const rider = makeRiderActor3D('alley_rider', 1.0, { x: 0, y: 0, z: 0 });
  scene.add(rider);

  mountCtrl.mountUp(rider, 'travel_horse', { immediate: true });
  const alleyWalls = [
    // Left wall blocking x < -0.55
    { id: 'alley_wall_L', bounds: { min: { x: -2.5, y: -1, z: -0.6 }, max: { x: -0.55, y: 3, z: 2.0 } } },
    // Right wall blocking x > +0.55
    { id: 'alley_wall_R', bounds: { min: { x: 0.55, y: -1, z: -0.6 }, max: { x: 2.5, y: 3, z: 2.0 } } },
  ];
  const alleyDismount = mountCtrl.dismount('narrow_alley_test', { obstacles: alleyWalls });
  assert.equal(alleyDismount.ok, true);
  assert.equal(alleyDismount.selectedDismountSide, 'rear_left');
  assert.equal(isPointInsideAnyObstacle(alleyDismount.safeGroundPosition, alleyWalls), false);

  mountCtrl.dispose();
  registry.dispose();
});

test('4. Stress test: 100x random mid-phase cancellations EACH across Seating, Mounting, Bardic Performance, and Workbench (400 total) with 0 leaks', async () => {
  const rng = createSeededRng(0x0306c0de);
  const cancelReasons = [
    'USER_CANCELLED',
    'COMBAT_INTERRUPTED',
    'DIALOGUE_INTERRUPTED',
    'SESSION_TEARDOWN',
    'ENTITY_DISPOSED',
  ];

  // --- Category A: 100x Chair / Banquet Seating Random-Phase Cancellations ---
  {
    const registry = createInteractionSocketRegistry({ sessionId: 'stress_chair' });
    const worldScene = new THREE.Group();
    const obstacles = [
      // Wall blocking front exit so SafeExit must route to side exit whenever past AlignTween
      { id: 'wall_front', ownerId: 'wall_f', bounds: { min: { x: -1.5, y: 0, z: 0.45 }, max: { x: 1.5, y: 2.5, z: 1.2 } } },
    ];

    for (let i = 0; i < 100; i += 1) {
      const sockId = `chair_sock_${i}`;
      const sock = registry.registerSocket({
        id: sockId,
        entityId: `chair_ent_${i}`,
        actionId: i % 2 === 0 ? 'sit_chair_relaxed' : 'seated_table_dining_toast',
        approachLocal: composeRigidMat4({ x: -0.45, y: 0, z: 0.1 }, quatFromYaw(0)),
        contactLocal: composeRigidMat4({ x: 0, y: 0.46, z: 0 }, quatFromYaw(0)),
      });
      const actor = makeRiderActor3D(`patron_${i}`, [0.88, 1.0, 1.14][i % 3], { x: -0.9, y: 0, z: 0.1 });
      worldScene.add(actor);

      const started = registry.beginInteraction(
        {
          requestId: `chair_req_${i}`,
          actorId: `patron_${i}`,
          sessionId: 'stress_chair',
          targetEntityId: `chair_ent_${i}`,
          socketId: sockId,
          actionId: sock.actionId,
          sourceDevice: 'keyboard',
          requestedAtMs: Date.now(),
        },
        {
          actor,
          entityWorldMatrix: composeRigidMat4({ x: 0, y: 0, z: 0 }, quatFromYaw(0)),
          obstacles,
        }
      );
      assert.equal(started.ok, true);

      // Step a random number of ticks (0..22) to hit every intermediate phase randomly
      const randomTicks = Math.floor(rng() * 23);
      for (let t = 0; t < randomTicks; t += 1) {
        started.driver.step(0.025);
      }

      const reason = cancelReasons[Math.floor(rng() * cancelReasons.length)];
      if (reason === 'ENTITY_DISPOSED') {
        await registry.unregisterEntity(`chair_ent_${i}`);
      } else {
        await started.reservation.cancel(reason);
      }

      assert.equal(registry.getActiveCount(), 0);
      assert.equal(sock.occupancy, 'free');
      assert.equal(sock.occupantId, null);
      assert.equal(actor.parent, worldScene);
      assert.equal(actor.walkCapsulePaused, false);
      assert.equal(isPointInsideAnyObstacle(actor.position, obstacles), false);
    }
    registry.dispose();
  }

  // --- Category B: 100x Mount Riding Random-Phase Cancellations Across All 10 Mounts ---
  {
    const worldScene = new THREE.Group();
    const mountCtrl = new MountAndFlightController3D({
      enableFloatingArchipelago: false,
      enableWindBoostRings: false,
    });
    worldScene.add(mountCtrl.rootGroup);
    const registry = createInteractionSocketRegistry({ sessionId: 'stress_mounts' });

    for (let i = 0; i < 100; i += 1) {
      const mountId = CANONICAL_10_MOUNT_IDS[i % CANONICAL_10_MOUNT_IDS.length];
      const rider = makeRiderActor3D(`cavalier_${i}`, [0.88, 1.0, 1.14][i % 3], { x: 2, y: 0, z: 2 });
      worldScene.add(rider);

      // Randomly block 1 to 3 dismount sides with walls around (2, 0, 2)
      const sideObstacles = [];
      if (rng() < 0.7) {
        sideObstacles.push({
          id: 'left_wall',
          bounds: { min: { x: -0.5, y: -1, z: 1.2 }, max: { x: 1.35, y: 3, z: 2.8 } },
        });
      }
      if (rng() < 0.5) {
        sideObstacles.push({
          id: 'right_wall',
          bounds: { min: { x: 2.65, y: -1, z: 1.2 }, max: { x: 4.5, y: 3, z: 2.8 } },
        });
      }

      const mountRes = mountCtrl.mountUp(rider, mountId, {
        allowLockedPreview: true,
        immediate: false,
      });
      assert.equal(mountRes.ok, true);
      const saddleSocket = mountRes.saddleSocket;
      const mountInteractionSocket = mountRes.interactionSocket;

      // Advance random blend/riding frames (0..15) before abrupt cancel/dismount
      const frames = Math.floor(rng() * 16);
      for (let f = 0; f < frames; f += 1) {
        mountCtrl.update(0.02);
      }

      const reason = cancelReasons[Math.floor(rng() * cancelReasons.length)];
      const dismountRes = mountCtrl.dismount(reason, { obstacles: sideObstacles });
      assert.equal(dismountRes.ok, true);

      // Zero lock leaks, zero rider child left under SaddleSocket, zero mount left in rootGroup!
      assert.equal(mountCtrl.isMounted, false);
      assert.equal(mountInteractionSocket.occupancy, 'free');
      assert.equal(mountInteractionSocket.occupantId, null);
      const leftoverRiders = saddleSocket.children.filter((c) => c.userData?.isMountedRiderVisual);
      assert.equal(leftoverRiders.length, 0);
      assert.equal(mountCtrl.rootGroup.children.includes(mountRes.mountGroup), false);
      assert.equal(rider.parent, worldScene);
      assert.equal(rider.userData.walkCapsulePaused, false);
      assert.equal(isPointInsideAnyObstacle(rider.position, sideObstacles), false);

      worldScene.remove(rider);
    }
    registry.dispose();
    mountCtrl.dispose();
  }

  // --- Category C: 100x Bardic Instrument Performance Random-Phase Cancellations ---
  {
    const sceneRoot = new THREE.Group();
    const bardDir = new BardicPerformanceDirector3D({ sceneRoot });
    const registry = createInteractionSocketRegistry({ sessionId: 'stress_bard' });

    for (let i = 0; i < 100; i += 1) {
      const instId = MUSICAL_INSTRUMENT_IDS[i % MUSICAL_INSTRUMENT_IDS.length];
      const actor = makeRiderActor3D(`minstrel_${i}`, [0.88, 1.0, 1.14][i % 3], { x: 5, y: 0, z: 5 });
      sceneRoot.add(actor);
      const baselineActorChildren = actor.userData.rig.torsoMesh.children.length;

      const perfSocket = registry.registerSocket(
        bardDir.createPerformanceInteractionSocket(instId, { entityId: `stage_${i}` })
      );

      let perfStarted = false;
      const started = registry.beginInteraction(
        {
          requestId: `bard_req_${i}`,
          actorId: `minstrel_${i}`,
          sessionId: 'stress_bard',
          targetEntityId: `stage_${i}`,
          socketId: perfSocket.id,
          actionId: perfSocket.actionId,
          sourceDevice: 'keyboard',
          requestedAtMs: Date.now(),
        },
        {
          actor,
          entityWorldMatrix: composeRigidMat4({ x: 5, y: 0, z: 5 }, quatFromYaw(0)),
          onAttachProp: () => {
            perfStarted = true;
            bardDir.startSongPerformance({
              actorId: `minstrel_${i}`,
              instrumentId: instId,
              actorRig3D: actor,
              position: { x: 5, y: 0, z: 5 },
              isBusking: true,
            });
            return null;
          },
          onDetachProp: (_drv, reason) => {
            bardDir.cancelPerformance(`minstrel_${i}`, reason || 'USER_CANCELLED');
          },
        }
      );
      assert.equal(started.ok, true);

      const ticks = Math.floor(rng() * 26);
      for (let t = 0; t < ticks; t += 1) {
        started.driver.step(0.025);
        if (perfStarted) {
          bardDir.update(0.025);
        }
      }

      const reason = cancelReasons[Math.floor(rng() * cancelReasons.length)];
      await started.reservation.cancel(reason);
      // Also ensure direct cancelPerformance is idempotent if cancelled before PoseBlend
      bardDir.cancelPerformance(`minstrel_${i}`, reason);

      assert.equal(registry.getActiveCount(), 0);
      assert.equal(perfSocket.occupancy, 'free');
      assert.equal(perfSocket.occupantId, null);
      assert.equal(bardDir.activeSessionsByActorId.size, 0);
      assert.equal(bardDir.equippedByActorId.size, 0);
      assert.equal(actor.userData.rig.torsoMesh.children.length, baselineActorChildren);
      assert.equal(actor.userData.rig.v19MountedInstrumentState, null);

      sceneRoot.remove(actor);
      // Zero leftover busking tip hats or temporary meshes in sceneRoot!
      assert.equal(sceneRoot.children.length, 0);
    }

    bardDir.dispose();
    registry.dispose();
  }

  // --- Category D: 100x Workbench / Anvil / Furnace / Alchemy Random-Phase Cancellations ---
  {
    const registry = createInteractionSocketRegistry({ sessionId: 'stress_workbench' });
    const worldScene = new THREE.Group();
    const benchActions = [
      'work_hammer_anvil',
      'pumping_furnace_bellows',
      'grinding_alchemy_mortar_pestle',
      'pouring_molten_crucible',
    ];

    for (let i = 0; i < 100; i += 1) {
      const actionId = benchActions[i % benchActions.length];
      const sock = registry.registerSocket({
        id: `bench_sock_${i}`,
        entityId: `bench_ent_${i}`,
        actionId,
        approachLocal: composeRigidMat4({ x: 0, y: 0, z: 0.55 }, quatFromYaw(Math.PI)),
        contactLocal: composeRigidMat4({ x: 0, y: 0, z: 0.42 }, quatFromYaw(Math.PI)),
      });
      const crafter = makeRiderActor3D(`crafter_${i}`, [0.88, 1.0, 1.14][i % 3], { x: 0, y: 0, z: 0.95 });
      worldScene.add(crafter);
      const baseChildCount = crafter.children.length;

      const started = registry.beginInteraction(
        {
          requestId: `bench_req_${i}`,
          actorId: `crafter_${i}`,
          sessionId: 'stress_workbench',
          targetEntityId: `bench_ent_${i}`,
          socketId: sock.id,
          actionId,
          sourceDevice: 'mouse',
          requestedAtMs: Date.now(),
        },
        {
          actor: crafter,
          entityWorldMatrix: composeRigidMat4({ x: 0, y: 0, z: 0 }, quatFromYaw(0)),
          onAttachProp: (drv) => {
            const tempHammer = new THREE.Group();
            tempHammer.name = 'temp_craft_tool';
            return drv.attachTemporaryProp(tempHammer, crafter);
          },
        }
      );
      assert.equal(started.ok, true);

      const ticks = Math.floor(rng() * 24);
      for (let t = 0; t < ticks; t += 1) {
        started.driver.step(0.025);
      }

      const reason = cancelReasons[Math.floor(rng() * cancelReasons.length)];
      await started.reservation.cancel(reason);

      assert.equal(registry.getActiveCount(), 0);
      assert.equal(sock.occupancy, 'free');
      assert.equal(sock.occupantId, null);
      assert.equal(crafter.parent, worldScene);
      assert.equal(crafter.children.length, baseChildCount);
      worldScene.remove(crafter);
    }
    registry.dispose();
  }
});

test('5. dispatchActorActionTransition resolves all 42 actions + Audit 2.4.1 aliases and rejects unknown actionIds explicitly', () => {
  const receivedCalls = [];
  const mockPoseBlender = {
    transitionTo(actionId, options) {
      assert.equal(typeof options, 'object');
      assert.equal(typeof options.durationSec, 'number');
      receivedCalls.push({ actionId, options });
      return { ok: true, actionId };
    },
  };

  // All 42 canonical IDs + 6 Audit 2.4.1 previously broken aliases must resolve 100%
  const auditAliases = [
    ['steering_ship_helm', 'ship_steer_wheel'],
    ['feeding_pet_crouch', 'crouch_pet_and_feed_animal'],
    ['admiring_new_outfit', 'social_chat_gesture'],
    ['playing_harp_guzheng', 'playing_harp_glockenspiel'],
    ['playing_frame_drum', 'tapping_tambourine_dance'],
    ['playing_violin_fiddle', 'playing_fiddle_morin_bow'],
  ];

  for (const [alias, expectedCanonical] of auditAliases) {
    // Test legacy signature `(controller, actionId, 0.22, params)` normalization!
    const res = dispatchActorActionTransition(mockPoseBlender, alias, 0.22, { source: 'audit_test' });
    assert.equal(res.ok, true);
    assert.equal(res.canonicalActionId, expectedCanonical);
    assert.equal(res.params.source, 'audit_test');
  }
  assert.equal(receivedCalls.length, auditAliases.length);

  // Unknown / misspelled / empty action IDs MUST fail explicitly with UNKNOWN_ACTION_ID (never silent ok: true!)
  for (const badId of ['nonexistent_magic_flip', 'sitting_wrong_id', '', '   ', null]) {
    const res = dispatchActorActionTransition(mockPoseBlender, badId);
    assert.equal(res.ok, false);
    assert.equal(res.errorCode, 'UNKNOWN_ACTION_ID');
    assert.equal(res.cancelReason, 'UNKNOWN_ACTION');
  }

  // InteractionSocketRegistry.beginInteraction MUST also reject unknown actionId without locking socket!
  const registry = createInteractionSocketRegistry();
  const sock = registry.registerSocket({
    id: 'test_sock_unknown',
    entityId: 'ent_unknown',
    actionId: 'sit_chair_relaxed',
  });
  const badReq = registry.beginInteraction({
    requestId: 'req_bad',
    actorId: 'hero_01',
    sessionId: 's1',
    targetEntityId: 'ent_unknown',
    socketId: 'test_sock_unknown',
    actionId: 'totally_invalid_action_999',
    sourceDevice: 'keyboard',
    requestedAtMs: Date.now(),
  });
  assert.equal(badReq.ok, false);
  assert.equal(badReq.errorCode, 'UNKNOWN_ACTION_ID');
  assert.equal(badReq.cancelReason, 'UNKNOWN_ACTION');
  assert.equal(sock.occupancy, 'free');
  registry.dispose();
});

test('6. Preserves 100% of existing exports and passes zero-emoji, zero-spaced-middle-dot, zero-smooth-primitive, and keepNames gates', () => {
  // Verify key original exports remain intact on both modified modules
  const requiredMountExports = [
    'MAX_FLIGHT_ALTITUDE_AGL',
    'SKY_ISLAND_ARCHETYPE_CLASSES',
    'SkyboundFloatingRuinsArchipelago3D',
    'MountAndUtilityBeastArchetypeBase',
    'UTILITY_MOUNT_ARCHETYPE_CLASSES',
    'MOUNT_CATALOG',
    'MOUNT_IDS',
    'buildMount3DRig',
    'animateMount3DRig',
    'MountAndFlightController3D',
    'clearMountGeometryCache',
  ];
  for (const expName of requiredMountExports) {
    assert.ok(expName in MountsModule, `Missing preserved export ${expName} in FloatingIslandsAndMounts3D.js`);
  }

  const requiredBardicExports = [
    'INSTRUMENT_MICRO_VOXEL_SIZE_M',
    'MusicalInstrumentArchetypeBase',
    'BardicSongArchetypeBase',
    'MUSICAL_INSTRUMENTS_12_CATALOG',
    'MUSICAL_INSTRUMENTS_BY_ID',
    'MUSICAL_INSTRUMENT_IDS',
    'buildMusicalInstrumentVoxelMesh3D',
    'buildBuskingTipHatVoxelMesh3D',
    'WebAudioPhysicalInstrumentSynthesizer',
    'BARDIC_SONGS_36_REPERTOIRE',
    'animatePerformerAndInstrument3D',
    'BardicPerformanceDirector3D',
  ];
  for (const expName of requiredBardicExports) {
    assert.ok(expName in BardicModule, `Missing preserved export ${expName} in BardicMusicAndInstruments3D.js`);
  }

  // Text & geometry hygiene audit across all WP-03-06 files
  const wpFiles = [
    'src/physics/InteractionSocket.js',
    'src/world/FloatingIslandsAndMounts3D.js',
    'src/systems/BardicMusicAndInstruments3D.js',
    'tests/wp/WP-03-06/interaction-sockets.test.js',
    'docs/engineering/handoffs/WP-03-06.md',
  ];

  for (const rel of wpFiles) {
    const abs = path.join(REPO_ROOT, rel);
    if (!fs.existsSync(abs)) {
      if (rel.endsWith('.md')) continue;
      assert.fail(`Missing WP-03-06 file: ${rel}`);
    }
    const text = fs.readFileSync(abs, 'utf8');
    const hygiene = validateTextHygiene(text, rel);
    assert.deepEqual(
      hygiene,
      { ok: true, errors: [] },
      `Hygiene violation in ${rel}: ${JSON.stringify(hygiene.errors)}`
    );
    if (rel.startsWith('src/')) {
      const smooth = validateNoSmoothPrimitives(text, rel);
      assert.deepEqual(
        smooth,
        { ok: true, errors: [] },
        `Smooth primitive violation in ${rel}: ${JSON.stringify(smooth.errors)}`
      );
    }
  }

  // Verify named class & function identifiers for esbuild keepNames: true
  assert.equal(InteractionSocketRegistry.name, 'InteractionSocketRegistry');
  assert.equal(InteractionSessionDriver.name, 'InteractionSessionDriver');
  assert.equal(MountAndFlightController3D.name, 'MountAndFlightController3D');
  assert.equal(BardicPerformanceDirector3D.name, 'BardicPerformanceDirector3D');
  assert.equal(createInteractionSocket.name, 'createInteractionSocket');
  assert.equal(dispatchActorActionTransition.name, 'dispatchActorActionTransition');
});
