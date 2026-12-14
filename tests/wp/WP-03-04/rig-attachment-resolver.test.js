/**
 * @file tests/wp/WP-03-04/rig-attachment-resolver.test.js
 * T(03-04) Automated Verification Suite for WP-03-04:
 *   1. 17 Playable Races x 3 Height Scales (0.88 / 1.00 / 1.14) = 51 Character Instances
 *      (+ slender / balanced / broad builds): meter-normalized BodyProfile, footPlaneY === 0
 *      (standing sole error <= 1mm), 20 CanonicalBoneId nodes, 17+1 BodyRegionBounds,
 *      0 NaN/Infinity, 0 degenerate/sheared bone or socket matrices.
 *   2. RigAttachmentResolver: exact rigid formula W_item = W_bone_rigid * L_socket * L_grip^-1,
 *      zero double-scaling, zero non-uniform shear on greatsword, round shield, pipa/harp,
 *      and cape, plus dorsal CAPE_VOLUME normal clearance and BACK_CENTER/LEFT/RIGHT mutual exclusion.
 *   3. 42 Canonical Actions + 6 Audit-2.4.1 Disconnected Action IDs across phase in
 *      {0, 0.25, 0.5, 0.75, 1} + explicit UNKNOWN_ACTION_ID rejection on unknown actions.
 *   4. Zero-emoji, zero-spaced-middle-dot, and zero-smooth-primitive hygiene gate across all WP-03-04 files.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  BODY_REGIONS,
  validateBodyProfile,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';

import {
  CANONICAL_BONE_IDS,
  CANONICAL_SOCKET_IDS,
  EXCLUSIVE_ATTACH_CHANNELS,
  PLAYABLE_17_RACE_IDS,
  RigAttachmentResolver,
  extractRigDefinition,
  extractRigidBoneMatrix4,
  getCharacterBoneNode,
  resolveAssetNativeUnitMultiplier,
  resolveCanonicalBoneId,
  resolveCanonicalSocketId,
  resolveRaceBodyProfile,
  solveRigidSocketMatrix4,
  validateAttachmentMatrix,
} from '../../../src/physics/RigAttachmentResolver.js';

import {
  CANONICAL_42_ACTIONS,
  CHARACTER_ACTION_STATE_LIST_V19,
  CharacterActionPoseBlender,
  HeroicMiniatureSculptor3D,
  PLAYABLE_SEVENTEEN_RACE_IDS_V19,
  applyCharacterActionPose3D,
  applyV19AppearanceFashionAndInstrumentToRig3D,
  buildHeroicPartitionedCharacter3D,
  evaluateActionPose,
  getOrCreateCharacterPoseBlender,
  resolveActionRegistration,
  resolveCanonicalActionId,
} from '../../../src/world/HeroicMiniatureSculptor3D.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function createSteppedBoxProp(name, sx, sy, sz, offsetZ = 0) {
  const group = new THREE.Group();
  group.name = name;
  const geom = new THREE.BoxGeometry(sx, sy, sz);
  geom.translate(0, 0, offsetZ);
  geom.computeBoundingBox();
  const mat = new THREE.MeshBasicMaterial({ color: 0x998877 });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.name = `${name}_mesh`;
  group.add(mesh);
  return group;
}

test('T(03-04)-1: All 17 playable races x 3 heightScales (51 instances) + 3 builds satisfy BodyProfile, footPlaneY === 0 (<=1mm), 20 canonical bones, and 0 invalid matrices', () => {
  assert.equal(PLAYABLE_SEVENTEEN_RACE_IDS_V19.length, 17);
  assert.deepEqual(PLAYABLE_SEVENTEEN_RACE_IDS_V19, PLAYABLE_17_RACE_IDS);
  assert.equal(CANONICAL_BONE_IDS.length, 20);

  const heightTiers = [0.88, 1.0, 1.14];
  const buildTiers = ['slender', 'balanced', 'broad'];
  const worldBox = new THREE.Box3();
  let instanceCount = 0;

  for (let rIdx = 0; rIdx < PLAYABLE_SEVENTEEN_RACE_IDS_V19.length; rIdx += 1) {
    const raceId = PLAYABLE_SEVENTEEN_RACE_IDS_V19[rIdx];

    // Also verify all 3 body builds produce strictly monotonic shoulder widths and pass validateBodyProfile
    const pSlender = resolveRaceBodyProfile(raceId, { heightScale: 1.0, bodyBuildId: 'slender' });
    const pBalanced = resolveRaceBodyProfile(raceId, { heightScale: 1.0, bodyBuildId: 'balanced' });
    const pBroad = resolveRaceBodyProfile(raceId, { heightScale: 1.0, bodyBuildId: 'broad' });
    assert.equal(validateBodyProfile(pSlender).ok, true);
    assert.equal(validateBodyProfile(pBalanced).ok, true);
    assert.equal(validateBodyProfile(pBroad).ok, true);
    assert.ok(pSlender.shoulderWidth < pBalanced.shoulderWidth && pBalanced.shoulderWidth < pBroad.shoulderWidth);

    for (let hIdx = 0; hIdx < heightTiers.length; hIdx += 1) {
      const heightScale = heightTiers[hIdx];
      const bodyBuildId = buildTiers[(rIdx + hIdx) % buildTiers.length];

      const actor = buildHeroicPartitionedCharacter3D('fighter', {
        raceId,
        heightScale,
        bodyBuildId,
        isPlayer: true,
        seed: rIdx * 10 + hIdx,
      });
      instanceCount += 1;

      actor.updateMatrixWorld(true);
      worldBox.setFromObject(actor);

      // 1. Standing foot contact plane strictly at y = 0 within <= 1mm (0.001m)
      assert.ok(
        Number.isFinite(worldBox.min.y) && Math.abs(worldBox.min.y) <= 0.001,
        `Expected ${raceId} @ ${heightScale} (${bodyBuildId}) standing min.y within 1mm of 0, got ${worldBox.min.y}`
      );

      // 2. RigDefinition & BodyProfile validation
      const rigDef = extractRigDefinition(actor);
      const bpCheck = validateBodyProfile(rigDef.bodyProfile);
      assert.equal(bpCheck.ok, true, `BodyProfile invalid for ${raceId}: ${JSON.stringify(bpCheck.errors)}`);
      assert.equal(rigDef.bodyProfile.raceId, raceId);
      assert.equal(rigDef.bodyProfile.footPlaneY, 0);
      assert.equal(rigDef.voxelUnitMeters, 0.036);

      // 3. 20 CanonicalBoneIds present in scene graph & bindPose with 0 NaN/Infinity and 0 shear
      const bindKeys = Object.keys(rigDef.bindPose);
      assert.deepEqual(bindKeys, [...CANONICAL_BONE_IDS]);
      for (const boneId of CANONICAL_BONE_IDS) {
        const boneNode = getCharacterBoneNode(actor, boneId);
        assert.ok(boneNode && boneNode.isObject3D, `Missing canonical bone node ${boneId} on ${raceId}`);
        if (boneId !== 'root') {
          assert.equal(actor.getObjectByName(boneId), boneNode);
        }

        const matCheck = validateAttachmentMatrix(rigDef.bindPose[boneId]);
        assert.equal(
          matCheck.ok,
          true,
          `Invalid bindPose matrix on ${raceId} bone ${boneId}: ${matCheck.errors.join(',')}`
        );

        // Raw bone world matrix must also have 0 NaN/Infinity and positive determinant
        const rawEls = boneNode.matrixWorld.elements;
        for (let k = 0; k < 16; k += 1) {
          assert.equal(Number.isFinite(rawEls[k]), true, `Non-finite matrixWorld[${k}] on ${raceId}:${boneId}`);
        }
        assert.ok(boneNode.matrixWorld.determinant() > 1e-6, `Non-positive det on ${raceId}:${boneId}`);
      }

      // 4. All canonical sockets valid & rigid
      for (const socketId of CANONICAL_SOCKET_IDS) {
        const sock = rigDef.sockets[socketId];
        assert.ok(sock, `Missing socket ${socketId} on ${raceId}`);
        const sockCheck = validateAttachmentMatrix(sock.localMatrix);
        assert.equal(sockCheck.ok, true, `Invalid socket matrix ${socketId}: ${sockCheck.errors.join(',')}`);
      }

      // 5. BodyRegions metadata populated for WP-03-05 body-mask culling
      assert.ok(actor.userData.bodyRegions, `Missing userData.bodyRegions on ${raceId}`);
      assert.deepEqual(Object.keys(actor.userData.bodyRegions), [...BODY_REGIONS]);
      for (const regionId of BODY_REGIONS) {
        const reg = actor.userData.bodyRegions[regionId];
        assert.equal(reg.regionId, regionId);
        assert.ok(CANONICAL_BONE_IDS.includes(reg.boneId));
        assert.ok(reg.radiusMeters > 0 && Number.isFinite(reg.radiusMeters));
        assert.ok(reg.halfExtents.x > 0 && reg.halfExtents.y > 0 && reg.halfExtents.z > 0);
      }
      assert.ok(actor.userData.bodyRegions.HEAD && actor.userData.bodyRegions.HEAD.boneId === 'head');
    }
  }

  assert.equal(instanceCount, 51);

  // Also verify bone snake_case alias resolution and meter unit guard
  assert.equal(resolveCanonicalBoneId('clavicle_l'), 'shoulder.L');
  assert.equal(resolveCanonicalBoneId('upper_arm_r'), 'upperArm.R');
  assert.equal(resolveCanonicalBoneId('spine_lower'), 'spine');
  assert.equal(resolveCanonicalBoneId('spine_upper'), 'chest');
  assert.equal(resolveCanonicalSocketId('forearm_shield_l'), 'shield.L');
  assert.equal(resolveAssetNativeUnitMultiplier(0.030, { alreadyInMeters: true }), 1.0);
  assert.equal(resolveAssetNativeUnitMultiplier(0.030, { alreadyInMeters: false }), 0.030);
});

test('T(03-04)-2: RigAttachmentResolver prevents double-scaling & non-uniform shear on greatsword, round shield, pipa/harp, and cape across extreme racial builds', () => {
  // Dwarf with broad build & 0.88 heightScale has strong non-uniform X/Z vs Y scaling
  const dwarf = buildHeroicPartitionedCharacter3D('fighter', {
    raceId: 'dwarf',
    heightScale: 0.88,
    bodyBuildId: 'broad',
    isPlayer: true,
  });

  // Deliberately apply tilted arm, tilted torso, and non-uniform breathing scale to maximize raw parent shear
  const rig = dwarf.userData.rig;
  rig.torsoMesh.rotation.set(0.24, -0.31, 0.18);
  rig.torsoMesh.scale.set(1.06, 0.94, 1.09);
  rig.leftArmPivot.rotation.set(-0.68, 0.39, -0.51);
  rig.rightArmPivot.rotation.set(-0.82, -0.28, 0.44);
  dwarf.position.set(12.5, 3.2, -7.8);
  dwarf.rotation.y = 0.73;
  dwarf.updateMatrixWorld(true);

  // Confirm raw forearm bone matrixWorld DOES contain non-uniform scale & shear before rigid extraction
  const forearmL = getCharacterBoneNode(dwarf, 'forearm.L');
  const rawForearmCheck = validateAttachmentMatrix(forearmL.matrixWorld);
  assert.equal(rawForearmCheck.ok, false, 'Expected raw non-uniformly scaled rotated forearm matrix to exhibit shear/non-uniformity');

  const resolver = new RigAttachmentResolver({ minCapeClearanceMeters: 0.038 });

  // 1. Mount circular shield on rotated forearm shield.L with custom grip offset
  const roundShield = createSteppedBoxProp('round_shield_prop', 0.06, 0.56, 0.56);
  const shieldMount = resolver.attachItem(dwarf, roundShield, {
    id: 'round_shield',
    primarySocket: 'shield.L',
    primaryGrip: {
      position: { x: 0.02, y: 0.0, z: 0.0 },
      rotationEuler: { x: 0.15, y: 0.0, z: -0.10 },
    },
    inheritScale: false,
    itemScale: 1.0,
  });
  assert.equal(shieldMount.ok, true);

  const shieldMatCheck = validateAttachmentMatrix(roundShield.matrixWorld);
  assert.equal(shieldMatCheck.ok, true, `Shield matrixWorld has shear or scale drift: ${shieldMatCheck.errors.join(',')}`);
  assert.ok(Math.abs(shieldMatCheck.determinant - 1.0) < 1e-5);
  assert.ok(shieldMatCheck.maxOrthogonalityError < 1e-5);

  // Sample 16 points on a 0.28m radius circle in shield local Y-Z plane and verify world circle has 0 elliptical eccentricity
  const centerWorld = new THREE.Vector3(0, 0, 0).applyMatrix4(roundShield.matrixWorld);
  let minR = Infinity;
  let maxR = -Infinity;
  for (let i = 0; i < 16; i += 1) {
    const theta = (i / 16) * Math.PI * 2;
    const pt = new THREE.Vector3(0, Math.cos(theta) * 0.28, Math.sin(theta) * 0.28).applyMatrix4(roundShield.matrixWorld);
    const dist = pt.distanceTo(centerWorld);
    if (dist < minR) minR = dist;
    if (dist > maxR) maxR = dist;
  }
  assert.ok(Math.abs(maxR - minR) < 1e-6, `Circular shield sheared into ellipse: minR=${minR}, maxR=${maxR}`);
  assert.ok(Math.abs(maxR - 0.28) < 1e-6, `Shield double-scaled by Dwarf root: radius=${maxR}`);

  // 2. Mount two-handed greatsword in right hand grip.R with controlled itemScale = 1.05 and verify exact formula + grip pinpoint accuracy
  const greatsword = createSteppedBoxProp('twohand_greatsword_prop', 0.08, 1.32, 0.04);
  const gripLocalPos = { x: 0.0, y: -0.42, z: 0.01 };
  const swordMount = resolver.attachItem(dwarf, greatsword, {
    id: 'greatsword_main',
    primarySocket: 'grip.R',
    primaryGrip: {
      position: gripLocalPos,
      rotationEuler: { x: 0.35, y: 0.0, z: 0.0 },
    },
    secondaryGrip: {
      position: { x: 0.0, y: -0.56, z: 0.01 },
      rotationEuler: { x: 0.35, y: 0.0, z: 0.0 },
    },
    inheritScale: false,
    itemScale: 1.05,
    exclusiveChannels: ['HAND_R'],
  });
  assert.equal(swordMount.ok, true);
  const swordCheck = validateAttachmentMatrix(greatsword.matrixWorld);
  assert.equal(swordCheck.ok, true);
  assert.ok(Math.abs(swordCheck.axisScales[0] - 1.05) < 1e-5);
  assert.ok(Math.abs(swordCheck.determinant - Math.pow(1.05, 3)) < 1e-5);
  assert.ok(Array.isArray(swordMount.secondaryTargetWorldMatrix) && swordMount.secondaryTargetWorldMatrix.length === 16);

  // Verify W_item maps the sword's local grip point directly onto the hand.R rigid socket origin (0mm drift!)
  const handR = getCharacterBoneNode(dwarf, 'hand.R');
  const handRRigid = extractRigidBoneMatrix4(handR.matrixWorld);
  const expectedSocketPos = new THREE.Vector3().setFromMatrixPosition(handRRigid);
  const actualGripWorld = new THREE.Vector3(gripLocalPos.x, gripLocalPos.y, gripLocalPos.z).applyMatrix4(greatsword.matrixWorld);
  assert.ok(
    actualGripWorld.distanceTo(expectedSocketPos) < 1e-5,
    `Grip point drifted from socket origin by ${actualGripWorld.distanceTo(expectedSocketPos)}m`
  );

  // 3. Mount harp/pipa on chest.cradle on a petite Gnome (0.88 slender) and verify zero double-scaling and zero shear
  const gnome = buildHeroicPartitionedCharacter3D('bard', {
    raceId: 'gnome',
    heightScale: 0.88,
    bodyBuildId: 'slender',
    isPlayer: true,
  });
  gnome.updateMatrixWorld(true);
  const harpProp = createSteppedBoxProp('elven_harp_prop', 0.14, 0.48, 0.28);
  const harpMount = resolver.attachItem(gnome, harpProp, {
    id: 'elven_harp',
    primarySocket: 'chest.cradle',
    primaryGrip: {
      position: { x: 0, y: -0.10, z: -0.05 },
      rotationEuler: { x: -0.08, y: -0.12, z: 0.05 },
    },
    inheritScale: false,
    itemScale: 1.0,
  });
  assert.equal(harpMount.ok, true);
  const harpCheck = validateAttachmentMatrix(harpProp.matrixWorld);
  assert.equal(harpCheck.ok, true);
  assert.ok(Math.abs(harpCheck.axisScales[0] - 1.0) < 1e-5, 'Harp must not shrink by Gnome root scale when inheritScale=false');

  // Also verify built-in applyEquippedWeaponVisuals and V19 musical instrument mounter produce shear-free rigid matrices
  HeroicMiniatureSculptor3D.applyEquippedWeaponVisuals(dwarf, 'wpn_greatsword', 'arm_heraldic_iron_round_shield');
  applyV19AppearanceFashionAndInstrumentToRig3D(dwarf, {
    appearance: { raceId: 'dwarf', heightScale: 0.88, bodyBuildId: 'broad' },
    instrument: { instrumentId: 'elven_gilded_harp', carryMode: 'in_hand_playing' },
  });
  dwarf.updateMatrixWorld(true);
  const mountedRightWpn = dwarf.rightGripPivot.children.find((c) => c.userData?.weaponSculptId);
  const mountedLeftShield = dwarf.leftGripPivot.children.find((c) => c.userData?.weaponSculptId);
  const mountedHarpRoot = dwarf.userData.rig.v19MountedInstrumentState?.instrumentRoot;
  assert.ok(mountedRightWpn && validateAttachmentMatrix(mountedRightWpn.matrixWorld).ok);
  assert.ok(mountedLeftShield && validateAttachmentMatrix(mountedLeftShield.matrixWorld).ok);
  assert.ok(mountedHarpRoot && validateAttachmentMatrix(mountedHarpRoot.matrixWorld).ok);
});

test('T(03-04)-3: Dorsal exclusive channels (BACK_CENTER, BACK_LEFT, BACK_RIGHT, CAPE_VOLUME) prevent cloak piercing and weapon collisions', () => {
  const goliath = buildHeroicPartitionedCharacter3D('fighter', {
    raceId: 'goliath',
    heightScale: 1.14,
    bodyBuildId: 'broad',
    isPlayer: true,
  });
  // Hide baked default cape so we test explicit CAPE_VOLUME attachment both before and after back weapons
  if (goliath.userData.rig.capeMesh) {
    goliath.userData.rig.capeMesh.visible = false;
  }
  goliath.updateMatrixWorld(true);

  const resolver = new RigAttachmentResolver({
    minCapeClearanceMeters: 0.038,
    dorsalLayerStepMeters: 0.048,
  });
  assert.deepEqual(EXCLUSIVE_ATTACH_CHANNELS, [
    'BACK_CENTER',
    'BACK_LEFT',
    'BACK_RIGHT',
    'CAPE_VOLUME',
    'HAND_L',
    'HAND_R',
  ]);

  const stowedGreatsword = createSteppedBoxProp('stowed_greatsword', 0.14, 1.35, 0.06);
  const stowedLongbow = createSteppedBoxProp('stowed_longbow', 0.24, 1.25, 0.05);
  const heavyCloak = createSteppedBoxProp('heavy_cloak', 0.54, 1.10, 0.09, -0.045);

  // Mount greatsword FIRST onto BACK_CENTER (before cloak is attached)
  const swordBeforeCape = resolver.attachItem(goliath, stowedGreatsword, {
    id: 'back_greatsword',
    mode: 'stowed',
    stowSocket: 'back.high',
    exclusiveChannels: ['BACK_CENTER'],
  });
  assert.equal(swordBeforeCape.ok, true);
  assert.deepEqual(swordBeforeCape.resolvedChannels, ['BACK_CENTER']);

  // Now mount cloak onto CAPE_VOLUME: resolver must automatically push stowedGreatsword outward behind cloak
  const cloakRes = resolver.attachItem(goliath, heavyCloak, {
    id: 'dorsal_cloak',
    primarySocket: 'cape.root',
    exclusiveChannels: ['CAPE_VOLUME'],
    capeThicknessMeters: 0.09,
  });
  assert.equal(cloakRes.ok, true);

  const updatedSwordRec = resolver.getChannelOccupant('BACK_CENTER');
  assert.ok(updatedSwordRec, 'BACK_CENTER should remain occupied by greatsword');
  assert.equal(updatedSwordRec.displacedByCape, true);
  assert.ok(
    updatedSwordRec.capeClearanceMeters >= 0.035,
    `Expected >= 35mm dorsal normal clearance behind cloak, got ${updatedSwordRec.capeClearanceMeters}m`
  );

  // Verify actual mesh surface separation in rigid chest coordinates (zero piercing!)
  const chestBone = getCharacterBoneNode(goliath, 'chest');
  const chestRigidInv = extractRigidBoneMatrix4(chestBone.matrixWorld).invert();
  const boxInChest = (obj) => {
    const b = new THREE.Box3();
    obj.updateWorldMatrix(true, true);
    obj.traverse((n) => {
      if (!n.isMesh || !n.geometry) return;
      if (!n.geometry.boundingBox) n.geometry.computeBoundingBox();
      const rel = new THREE.Matrix4().multiplyMatrices(chestRigidInv, n.matrixWorld);
      b.union(n.geometry.boundingBox.clone().applyMatrix4(rel));
    });
    return b;
  };
  const cloakBox = boxInChest(heavyCloak);
  const swordBox = boxInChest(stowedGreatsword);
  const physicalGapM = cloakBox.min.z - swordBox.max.z;
  assert.ok(
    physicalGapM >= 0.035,
    `Greatsword pierced or crowded CAPE_VOLUME: physicalGapM=${physicalGapM.toFixed(4)}m`
  );

  // Strict conflict policy rejects duplicate BACK_CENTER claim
  const strictConflict = resolver.attachItem(
    goliath,
    stowedLongbow,
    {
      id: 'back_longbow_strict',
      mode: 'stowed',
      stowSocket: 'back.high',
      exclusiveChannels: ['BACK_CENTER'],
    },
    { conflictPolicy: 'strict_reject' }
  );
  assert.equal(strictConflict.ok, false);
  assert.equal(strictConflict.errorCode, 'EXCLUSIVE_CHANNEL_CONFLICT');

  // Default smart routing assigns stowedLongbow to free BACK_LEFT channel with safe normal offset behind cloak
  const reroutedBow = resolver.attachItem(goliath, stowedLongbow, {
    id: 'back_longbow',
    mode: 'stowed',
    stowSocket: 'back.high',
    exclusiveChannels: ['BACK_CENTER'],
  });
  assert.equal(reroutedBow.ok, true);
  assert.equal(reroutedBow.reroutedFromChannel, 'BACK_CENTER');
  assert.deepEqual(reroutedBow.resolvedChannels, ['BACK_LEFT']);
  assert.equal(reroutedBow.socketId, 'back.left');
  assert.ok(reroutedBow.capeClearanceMeters >= 0.035);
  assert.equal(validateAttachmentMatrix(stowedLongbow.matrixWorld).ok, true);
});

test('T(03-04)-4: All 42 canonical actions + 6 Audit-2.4.1 disconnected action names evaluate across phases {0, 0.25, 0.5, 0.75, 1} and unknown actions explicitly fail', () => {
  assert.equal(CANONICAL_42_ACTIONS.length, 42);
  assert.deepEqual([...CANONICAL_42_ACTIONS], [...CHARACTER_ACTION_STATE_LIST_V19]);

  const auditSixDisconnected = [
    ['steering_ship_helm', 'ship_steer_wheel'],
    ['feeding_pet_crouch', 'crouch_pet_and_feed_animal'],
    ['playing_harp_guzheng', 'playing_harp_glockenspiel'],
    ['playing_frame_drum', 'tapping_tambourine_dance'],
    ['playing_violin_fiddle', 'playing_fiddle_morin_bow'],
    ['admiring_new_outfit', 'social_chat_gesture'],
  ];

  for (const [aliasId, expectedCanonical] of auditSixDisconnected) {
    assert.equal(resolveCanonicalActionId(aliasId), expectedCanonical);
    const reg = resolveActionRegistration(aliasId);
    assert.equal(reg.ok, true);
    assert.equal(reg.canonicalActionId, expectedCanonical);
  }

  const actor = buildHeroicPartitionedCharacter3D('bard', {
    raceId: 'tiefling',
    heightScale: 1.0,
    bodyBuildId: 'balanced',
    isPlayer: true,
    seed: 42,
  });

  const all48Actions = [
    ...CANONICAL_42_ACTIONS,
    ...auditSixDisconnected.map(([alias]) => alias),
  ];
  const phases = [0, 0.25, 0.5, 0.75, 1];

  for (const actionId of all48Actions) {
    const armSamples = [];
    for (const phase of phases) {
      const res = evaluateActionPose(actor, actionId, phase, { enableLifeProps: true });
      assert.equal(res.ok, true, `Action ${actionId} failed at phase=${phase}`);
      assert.ok(CANONICAL_42_ACTIONS.includes(res.actionId));
      armSamples.push(`${res.pose.lArmX.toFixed(4)}:${res.pose.rArmX.toFixed(4)}:${res.pose.torsoPitch.toFixed(4)}`);

      for (const boneId of CANONICAL_BONE_IDS) {
        const bm = res.boneMatrices[boneId];
        const wm = res.boneWorldMatrices[boneId];
        assert.equal(validateAttachmentMatrix(bm).ok, true, `Invalid boneMatrix ${boneId} in ${actionId}@${phase}`);
        assert.equal(validateAttachmentMatrix(wm).ok, true, `Invalid boneWorldMatrix ${boneId} in ${actionId}@${phase}`);
      }
    }
    // Verify none of the 6 audit actions are frozen static neutral poses across all phases
    if (auditSixDisconnected.some(([a]) => a === actionId)) {
      const uniquePoses = new Set(armSamples);
      assert.ok(uniquePoses.size >= 2, `Audit action ${actionId} remained static across phases: ${armSamples.join(', ')}`);
    }
  }

  // Strict rejection of unknown / misspelled action IDs (never silently falling back to idle breathing!)
  const beforeRotX = actor.leftArmPivot.rotation.x;
  const unknownEval = evaluateActionPose(actor, 'non_existent_dance_xyz', 0.5);
  assert.equal(unknownEval.ok, false);
  assert.equal(unknownEval.errorCode, 'UNKNOWN_ACTION_ID');
  assert.equal(actor.leftArmPivot.rotation.x, beforeRotX, 'Unknown action must not overwrite current rig pose');

  assert.equal(resolveCanonicalActionId('non_existent_dance_xyz'), null);
  const unknownResObj = resolveCanonicalActionId('non_existent_dance_xyz', { asResult: true });
  assert.equal(unknownResObj.ok, false);
  assert.equal(unknownResObj.errorCode, 'UNKNOWN_ACTION_ID');

  assert.throws(
    () => evaluateActionPose(actor, 'non_existent_dance_xyz', 0.5, { strict: true }),
    (err) => err && err.errorCode === 'UNKNOWN_ACTION_ID'
  );
  assert.throws(
    () => resolveCanonicalActionId('non_existent_dance_xyz', { strict: true }),
    (err) => err && err.errorCode === 'UNKNOWN_ACTION_ID'
  );

  // Verify CharacterActionPoseBlender supports both (id, options) and legacy (id, durationSec, params) & rejects unknown actions
  const blender = getOrCreateCharacterPoseBlender(actor);
  assert.ok(blender instanceof CharacterActionPoseBlender);
  const okLegacyCall = blender.transitionTo('steering_ship_helm', 0.22, { speedMultiplier: 1.1 });
  assert.equal(okLegacyCall.ok, true);
  assert.equal(okLegacyCall.actionId, 'ship_steer_wheel');
  blender.update(0.05, 0.25);

  const rejectedTransition = blender.transitionTo('non_existent_dance_xyz', 0.22, {});
  assert.equal(rejectedTransition.ok, false);
  assert.equal(rejectedTransition.errorCode, 'UNKNOWN_ACTION_ID');
  assert.equal(blender.getActiveActionId(), 'ship_steer_wheel');

  const badApply = applyCharacterActionPose3D(actor, 'non_existent_dance_xyz', 0.5, 1.0);
  assert.equal(badApply.ok, false);
  assert.equal(badApply.errorCode, 'UNKNOWN_ACTION_ID');
});

test('T(03-04)-5: Source & handoff files uphold 0 emoji, 0 spaced middle-dot, and 0 smooth primitive hygiene', () => {
  const filesToAudit = [
    'src/world/HeroicMiniatureSculptor3D.js',
    'src/physics/RigAttachmentResolver.js',
    'tests/wp/WP-03-04/rig-attachment-resolver.test.js',
  ];
  const handoffRel = 'docs/engineering/handoffs/WP-03-04.md';
  if (fs.existsSync(path.join(REPO_ROOT, handoffRel))) {
    filesToAudit.push(handoffRel);
  }

  for (const relPath of filesToAudit) {
    const absPath = path.join(REPO_ROOT, relPath);
    const content = fs.readFileSync(absPath, 'utf8');

    const hygiene = validateTextHygiene(content, relPath);
    assert.equal(hygiene.ok, true, `Text hygiene violation in ${relPath}: ${JSON.stringify(hygiene.errors)}`);

    // Explicitly assert zero spaced middle-dots everywhere and zero middle-dots in newly created WP-03-04 files
    assert.equal(/\s\u00b7|\u00b7\s/.test(content), false, `Spaced middle-dot found in ${relPath}`);
    if (relPath !== 'src/world/HeroicMiniatureSculptor3D.js') {
      assert.equal(content.includes('\u00b7'), false, `Middle-dot character found in ${relPath}`);
    }

    const smooth = validateNoSmoothPrimitives(content, relPath);
    assert.equal(smooth.ok, true, `Smooth primitive violation in ${relPath}: ${JSON.stringify(smooth.errors)}`);
  }
});
