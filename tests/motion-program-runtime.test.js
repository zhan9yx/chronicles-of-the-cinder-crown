import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  FACIAL_CHANNEL_BONES,
  MAX_AVIAN_VISIBLE_TIBIA_RATIO,
  MAX_CONTACT_RESIDUAL_M,
  POSE_COMMIT_STAGES,
  PRESENTATION_MODES,
  canonicalBendSignV2,
  compileRigBindPose,
  createMotionRuntimeStateV2,
  evaluateMotionPoseV2,
  parseMotionProgramV2,
  quatToEulerXyz,
  resolveMotionV2,
  solveAvianTuckV2,
  solveTwoBoneSoftIkV2,
  validateMotionProgramV2,
} from '../src/core/creature_motion/MotionProgramRuntime.js';
import { CreatureMotionDriver } from '../src/core/creature_motion/CreatureMotionDriver.js';
import { samplePosture } from '../src/core/creature_motion/PostureCycle.js';
import { solveGroundPose, poseWorldByBone } from '../src/core/creature_motion/ContactSolve.js';
import { resolveSupportTargets } from '../src/core/creature_motion/SupportTargets.js';
import { readMotionFit } from '../src/core/creature_motion/MotionFit.js';
import { jointLimits } from '../src/core/creature_motion/JointConstraints.js';
import { creatureVocabulary } from '../src/core/creature_motion/CreatureVocabulary.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PROGRAM_PATH = path.join(REPO_ROOT, 'public', 'data', 'motion_library', 'motion_program.v2.json');
const RUNTIME_PATH = path.join(REPO_ROOT, 'src', 'core', 'creature_motion', 'MotionProgramRuntime.js');

const PROGRAM_JSON_STR = fs.readFileSync(PROGRAM_PATH, 'utf8');
const PROGRAM = parseMotionProgramV2(PROGRAM_JSON_STR);

function boneEulerFromFrame(poseFrame, boneName) {
  const idx = poseFrame.boneNames.indexOf(boneName);
  assert.notEqual(idx, -1, `expected bone ${boneName} in poseFrame`);
  return quatToEulerXyz(poseFrame.localRotations[idx]);
}

function makeAvianRigDescriptor(speciesId = 'goose_pond_white') {
  const sp = PROGRAM.optionalProfiles.speciesProfiles.species.find((s) => s.speciesId === speciesId);
  assert.ok(sp, `species ${speciesId} must exist`);
  const legL = sp.limbChains.find((c) => c.side === 'left');
  const legR = sp.limbChains.find((c) => c.side === 'right');
  const hipY = sp.bodyMetrics.hipHeightM;
  const joints = {
    root: { name: 'root', parentId: null, pivotLocal: { x: 0, y: 0, z: 0 }, position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
    pelvis: { name: 'pelvis', parentId: 'root', main: true, pivotLocal: { x: 0, y: hipY, z: 0 }, position: { x: 0, y: hipY, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
    torso: { name: 'torso', parentId: 'pelvis', pivotLocal: { x: 0, y: 0.04, z: 0.02 }, position: { x: 0, y: 0.04, z: 0.02 }, rotation: { x: 0, y: 0, z: 0 } },
    neck: { name: 'neck', parentId: 'torso', pivotLocal: { x: 0, y: 0.05, z: 0.06 }, position: { x: 0, y: 0.05, z: 0.06 }, rotation: { x: 0, y: 0, z: 0 } },
    neck_0: { name: 'neck_0', parentId: 'torso', pivotLocal: { x: 0, y: 0.05, z: 0.06 }, position: { x: 0, y: 0.05, z: 0.06 }, rotation: { x: 0, y: 0, z: 0 } },
    neck_1: { name: 'neck_1', parentId: 'neck_0', pivotLocal: { x: 0, y: 0.08, z: 0.01 }, position: { x: 0, y: 0.08, z: 0.01 }, rotation: { x: 0, y: 0, z: 0 } },
    head: { name: 'head', parentId: 'neck_1', pivotLocal: { x: 0, y: 0.06, z: 0.02 }, position: { x: 0, y: 0.06, z: 0.02 }, rotation: { x: 0, y: 0, z: 0 } },
    jaw: { name: 'jaw', parentId: 'head', pivotLocal: { x: 0, y: -0.01, z: 0.04 }, position: { x: 0, y: -0.01, z: 0.04 }, rotation: { x: 0, y: 0, z: 0 } },
    'eyelid.L': { name: 'eyelid.L', parentId: 'head', pivotLocal: { x: -0.02, y: 0.01, z: 0.02 }, position: { x: -0.02, y: 0.01, z: 0.02 }, rotation: { x: 0, y: 0, z: 0 } },
    'eyelid.R': { name: 'eyelid.R', parentId: 'head', pivotLocal: { x: 0.02, y: 0.01, z: 0.02 }, position: { x: 0.02, y: 0.01, z: 0.02 }, rotation: { x: 0, y: 0, z: 0 } },
    'brow.L': { name: 'brow.L', parentId: 'head', pivotLocal: { x: -0.02, y: 0.02, z: 0.02 }, position: { x: -0.02, y: 0.02, z: 0.02 }, rotation: { x: 0, y: 0, z: 0 } },
    'brow.R': { name: 'brow.R', parentId: 'head', pivotLocal: { x: 0.02, y: 0.02, z: 0.02 }, position: { x: 0.02, y: 0.02, z: 0.02 }, rotation: { x: 0, y: 0, z: 0 } },
    wing_L_shoulder: { name: 'wing_L_shoulder', parentId: 'torso', pivotLocal: { x: -0.07, y: 0.03, z: 0 }, position: { x: -0.07, y: 0.03, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
    wing_R_shoulder: { name: 'wing_R_shoulder', parentId: 'torso', pivotLocal: { x: 0.07, y: 0.03, z: 0 }, position: { x: 0.07, y: 0.03, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
    wing_L_elbow: { name: 'wing_L_elbow', parentId: 'wing_L_shoulder', pivotLocal: { x: -0.08, y: 0, z: -0.02 }, position: { x: -0.08, y: 0, z: -0.02 }, rotation: { x: 0, y: 0, z: 0 } },
    wing_R_elbow: { name: 'wing_R_elbow', parentId: 'wing_R_shoulder', pivotLocal: { x: 0.08, y: 0, z: -0.02 }, position: { x: 0.08, y: 0, z: -0.02 }, rotation: { x: 0, y: 0, z: 0 } },
    leg_L_upper: { name: 'leg_L_upper', parentId: 'pelvis', pivotLocal: { x: legL.hipRestLocalM[0], y: legL.hipRestLocalM[1] - hipY, z: legL.hipRestLocalM[2] }, position: { x: legL.hipRestLocalM[0], y: legL.hipRestLocalM[1] - hipY, z: legL.hipRestLocalM[2] }, rotation: { x: 0, y: 0, z: 0 } },
    leg_L_lower: { name: 'leg_L_lower', parentId: 'leg_L_upper', pivotLocal: { x: 0, y: legL.kneeRestLocalM[1] - legL.hipRestLocalM[1], z: legL.kneeRestLocalM[2] - legL.hipRestLocalM[2] }, position: { x: 0, y: legL.kneeRestLocalM[1] - legL.hipRestLocalM[1], z: legL.kneeRestLocalM[2] - legL.hipRestLocalM[2] }, rotation: { x: 0, y: 0, z: 0 } },
    foot_L: { name: 'foot_L', parentId: 'leg_L_lower', pivotLocal: { x: 0, y: legL.ankleRestLocalM[1] - legL.kneeRestLocalM[1], z: legL.ankleRestLocalM[2] - legL.kneeRestLocalM[2] }, position: { x: 0, y: legL.ankleRestLocalM[1] - legL.kneeRestLocalM[1], z: legL.ankleRestLocalM[2] - legL.kneeRestLocalM[2] }, rotation: { x: 0, y: 0, z: 0 } },
    leg_R_upper: { name: 'leg_R_upper', parentId: 'pelvis', pivotLocal: { x: legR.hipRestLocalM[0], y: legR.hipRestLocalM[1] - hipY, z: legR.hipRestLocalM[2] }, position: { x: legR.hipRestLocalM[0], y: legR.hipRestLocalM[1] - hipY, z: legR.hipRestLocalM[2] }, rotation: { x: 0, y: 0, z: 0 } },
    leg_R_lower: { name: 'leg_R_lower', parentId: 'leg_R_upper', pivotLocal: { x: 0, y: legR.kneeRestLocalM[1] - legR.hipRestLocalM[1], z: legR.kneeRestLocalM[2] - legR.hipRestLocalM[2] }, position: { x: 0, y: legR.kneeRestLocalM[1] - legR.hipRestLocalM[1], z: legR.kneeRestLocalM[2] - legR.hipRestLocalM[2] }, rotation: { x: 0, y: 0, z: 0 } },
    foot_R: { name: 'foot_R', parentId: 'leg_R_lower', pivotLocal: { x: 0, y: legR.ankleRestLocalM[1] - legR.kneeRestLocalM[1], z: legR.ankleRestLocalM[2] - legR.kneeRestLocalM[2] }, position: { x: 0, y: legR.ankleRestLocalM[1] - legR.kneeRestLocalM[1], z: legR.ankleRestLocalM[2] - legR.kneeRestLocalM[2] }, rotation: { x: 0, y: 0, z: 0 } },
  };
  return {
    rigId: speciesId,
    topology: 'avian',
    joints,
    sockets: [{ socketId: 'beak_tip', parentBone: 'head', localOffsetM: [0, 0, 0.08] }],
  };
}

function makeQuadrupedRigDescriptor(topology = 'ruminant', rigId = 'sheep_rig') {
  const joints = {
    root: { name: 'root', parentId: null, pivotLocal: { x: 0, y: 0, z: 0 }, position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
    pelvis: { name: 'pelvis', parentId: 'root', main: true, pivotLocal: { x: 0, y: 0.7, z: -0.25 }, position: { x: 0, y: 0.7, z: -0.25 }, rotation: { x: 0, y: 0, z: 0 } },
    spine: { name: 'spine', parentId: 'pelvis', pivotLocal: { x: 0, y: 0.02, z: 0.25 }, position: { x: 0, y: 0.02, z: 0.25 }, rotation: { x: 0, y: 0, z: 0 } },
    torso: { name: 'torso', parentId: 'spine', pivotLocal: { x: 0, y: 0.02, z: 0.25 }, position: { x: 0, y: 0.02, z: 0.25 }, rotation: { x: 0, y: 0, z: 0 } },
    neck: { name: 'neck', parentId: 'torso', pivotLocal: { x: 0, y: 0.14, z: 0.18 }, position: { x: 0, y: 0.14, z: 0.18 }, rotation: { x: 0, y: 0, z: 0 } },
    head: { name: 'head', parentId: 'neck', pivotLocal: { x: 0, y: 0.12, z: 0.12 }, position: { x: 0, y: 0.12, z: 0.12 }, rotation: { x: 0, y: 0, z: 0 } },
    jaw: { name: 'jaw', parentId: 'head', pivotLocal: { x: 0, y: -0.04, z: 0.08 }, position: { x: 0, y: -0.04, z: 0.08 }, rotation: { x: 0, y: 0, z: 0 } },
    ear_L: { name: 'ear_L', parentId: 'head', pivotLocal: { x: -0.06, y: 0.08, z: -0.02 }, position: { x: -0.06, y: 0.08, z: -0.02 }, rotation: { x: 0, y: 0, z: 0 } },
    ear_R: { name: 'ear_R', parentId: 'head', pivotLocal: { x: 0.06, y: 0.08, z: -0.02 }, position: { x: 0.06, y: 0.08, z: -0.02 }, rotation: { x: 0, y: 0, z: 0 } },
    tail_0: { name: 'tail_0', parentId: 'pelvis', pivotLocal: { x: 0, y: 0.04, z: -0.14 }, position: { x: 0, y: 0.04, z: -0.14 }, rotation: { x: 0, y: 0, z: 0 } },
    tail_1: { name: 'tail_1', parentId: 'tail_0', pivotLocal: { x: 0, y: -0.04, z: -0.12 }, position: { x: 0, y: -0.04, z: -0.12 }, rotation: { x: 0, y: 0, z: 0 } },
    tail_2: { name: 'tail_2', parentId: 'tail_1', pivotLocal: { x: 0, y: -0.04, z: -0.12 }, position: { x: 0, y: -0.04, z: -0.12 }, rotation: { x: 0, y: 0, z: 0 } },
  };
  for (const cid of ['FL', 'FR', 'BL', 'BR']) {
    const isFore = cid.startsWith('F');
    const sx = cid.endsWith('L') ? -0.16 : 0.16;
    joints[`leg_${cid}_upper`] = { name: `leg_${cid}_upper`, parentId: isFore ? 'torso' : 'pelvis', pivotLocal: { x: sx, y: -0.05, z: 0 }, position: { x: sx, y: -0.05, z: 0 }, rotation: { x: 0, y: 0, z: 0 } };
    joints[`leg_${cid}_lower`] = { name: `leg_${cid}_lower`, parentId: `leg_${cid}_upper`, pivotLocal: { x: 0, y: -0.32, z: 0 }, position: { x: 0, y: -0.32, z: 0 }, rotation: { x: 0, y: 0, z: 0 } };
    joints[`foot_${cid}`] = { name: `foot_${cid}`, parentId: `leg_${cid}_lower`, pivotLocal: { x: 0, y: -0.32, z: 0 }, position: { x: 0, y: -0.32, z: 0 }, rotation: { x: 0, y: 0, z: 0 } };
  }
  return { rigId, topology, joints, sockets: [{ socketId: 'saddle', parentBone: 'spine', localOffsetM: [0, 0.16, 0] }] };
}

function makeHumanoidRigDescriptor() {
  const joints = {
    root: { name: 'root', parentId: null, pivotLocal: { x: 0, y: 0, z: 0 } },
    pelvis: { name: 'pelvis', parentId: 'root', main: true, pivotLocal: { x: 0, y: 0.95, z: 0 } },
    spine: { name: 'spine', parentId: 'pelvis', pivotLocal: { x: 0, y: 0.18, z: 0 } },
    chest: { name: 'chest', parentId: 'spine', pivotLocal: { x: 0, y: 0.22, z: 0 } },
    neck: { name: 'neck', parentId: 'chest', pivotLocal: { x: 0, y: 0.12, z: 0 } },
    head: { name: 'head', parentId: 'neck', pivotLocal: { x: 0, y: 0.14, z: 0 } },
    jaw: { name: 'jaw', parentId: 'head', pivotLocal: { x: 0, y: -0.04, z: 0.08 } },
    'eyelid.L': { name: 'eyelid.L', parentId: 'head', pivotLocal: { x: -0.03, y: 0.02, z: 0.07 } },
    'eyelid.R': { name: 'eyelid.R', parentId: 'head', pivotLocal: { x: 0.03, y: 0.02, z: 0.07 } },
    'brow.L': { name: 'brow.L', parentId: 'head', pivotLocal: { x: -0.03, y: 0.04, z: 0.07 } },
    'brow.R': { name: 'brow.R', parentId: 'head', pivotLocal: { x: 0.03, y: 0.04, z: 0.07 } },
    'shoulder.L': { name: 'shoulder.L', parentId: 'chest', pivotLocal: { x: -0.1045, y: 0.09, z: 0 } },
    'shoulder.R': { name: 'shoulder.R', parentId: 'chest', pivotLocal: { x: 0.1045, y: 0.09, z: 0 } },
    'upperArm.L': { name: 'upperArm.L', parentId: 'shoulder.L', pivotLocal: { x: -0.0855, y: 0, z: 0 } },
    'upperArm.R': { name: 'upperArm.R', parentId: 'shoulder.R', pivotLocal: { x: 0.0855, y: 0, z: 0 } },
    'forearm.L': { name: 'forearm.L', parentId: 'upperArm.L', pivotLocal: { x: 0, y: -0.3, z: 0 } },
    'forearm.R': { name: 'forearm.R', parentId: 'upperArm.R', pivotLocal: { x: 0, y: -0.3, z: 0 } },
    'hand.L': { name: 'hand.L', parentId: 'forearm.L', pivotLocal: { x: 0, y: -0.27, z: 0 } },
    'hand.R': { name: 'hand.R', parentId: 'forearm.R', pivotLocal: { x: 0, y: -0.27, z: 0 } },
    'thigh.L': { name: 'thigh.L', parentId: 'pelvis', pivotLocal: { x: -0.1064, y: 0, z: 0 } },
    'thigh.R': { name: 'thigh.R', parentId: 'pelvis', pivotLocal: { x: 0.1064, y: 0, z: 0 } },
    'shin.L': { name: 'shin.L', parentId: 'thigh.L', pivotLocal: { x: 0, y: -0.456, z: 0 } },
    'shin.R': { name: 'shin.R', parentId: 'thigh.R', pivotLocal: { x: 0, y: -0.456, z: 0 } },
    'foot.L': { name: 'foot.L', parentId: 'shin.L', pivotLocal: { x: 0, y: -0.437, z: 0 } },
    'foot.R': { name: 'foot.R', parentId: 'shin.R', pivotLocal: { x: 0, y: -0.437, z: 0 } },
  };
  return {
    rigId: 'humanoid_standard',
    topology: 'humanoid',
    joints,
    sockets: [
      { socketId: 'weapon_r', parentBone: 'hand.R', localOffsetM: [0, -0.07, 0] },
      { socketId: 'shield_l', parentBone: 'hand.L', localOffsetM: [0, -0.05, 0] },
    ],
  };
}

test('loads real compiled motion_program.v2.json with 0 errors and zero three imports', () => {
  const check = validateMotionProgramV2(PROGRAM);
  assert.equal(check.ok, true, check.issues.join('; '));
  assert.equal(PROGRAM.schemaVersion, 2);
  assert.equal(PROGRAM.rigTopologies.topologies.length, 11);
  assert.equal(PROGRAM.layerMasks.poseCommitOrder.length, 10);
  assert.equal(PROGRAM.optionalProfiles.speciesProfiles.species.length, 30);
  assert.equal(PROGRAM.optionalProfiles.postureProfiles.profiles.length, 17);
  assert.equal(PROGRAM.optionalProfiles.gaitProfiles.speciesProfiles.length, 9);
  assert.equal(PROGRAM.optionalProfiles.combatSets.combatSets.length, 14);

  const src = fs.readFileSync(RUNTIME_PATH, 'utf8');
  const codeOnly = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  assert.equal(/from\s+['"]three['"]/.test(codeOnly), false, 'MotionProgramRuntime.js must have zero three imports');
  assert.equal(src.includes(' \u00b7 '), false, 'must not contain spaced middle-dot');

  // Verify unified bendSign polarity across all canonical topologies
  assert.equal(canonicalBendSignV2(PROGRAM, 'equine', 'FL'), 1);
  assert.equal(canonicalBendSignV2(PROGRAM, 'equine', 'FR'), 1);
  assert.equal(canonicalBendSignV2(PROGRAM, 'equine', 'BL'), -1);
  assert.equal(canonicalBendSignV2(PROGRAM, 'equine', 'BR'), -1);
  assert.equal(canonicalBendSignV2(PROGRAM, 'ruminant', 'FL'), 1);
  assert.equal(canonicalBendSignV2(PROGRAM, 'ruminant', 'BL'), -1);
  assert.equal(canonicalBendSignV2(PROGRAM, 'avian', 'leg_L'), -1);
  assert.equal(canonicalBendSignV2(PROGRAM, 'humanoid', 'leg_L'), 1);
  assert.equal(canonicalBendSignV2(PROGRAM, 'humanoid', 'arm_R'), -1);
});

test('avian Z-fold rest on goose and chicken enforces posterior pole, zero forward kick, and <= 1mm residual', () => {
  for (const [speciesId, assetId] of [
    ['goose_pond_white', 'c10_amb_riverbend_white_goose'],
    ['chicken', 'c4_wildlife_chicken'],
  ]) {
    const bindPose = compileRigBindPose(makeAvianRigDescriptor(speciesId), PROGRAM);
    const state = createMotionRuntimeStateV2({ simMs: 0 });

    const res = evaluateMotionPoseV2(PROGRAM, bindPose, state, 0.016, {
      speciesId: assetId,
      topology: 'avian',
      activity: 'avian_tucked_rest',
      simMs: 1200,
      stage: 'tucked_rest',
      stageProgress01: 1.0,
      environment: { surface: 'land', groundYM: 0 },
    });

    assert.equal(res.ok, true, `${speciesId} tuck failed: ${res.reason}`);
    assert.equal(res.route, 'v2');
    assert.equal(res.isV2Migrated, true);
    assert.equal(res.legacyOverrideSkipped, true);
    assert.deepEqual(res.diagnostics.stageTrace, [...POSE_COMMIT_STAGES]);
    assert.equal(res.diagnostics.commitOrderVerified, true);
    assert.equal(res.diagnostics.fkRevalidated, true);
    assert.equal(res.diagnostics.inversionDetected, false);

    const upperL = boneEulerFromFrame(res.poseFrame, 'leg_L_upper');
    const upperR = boneEulerFromFrame(res.poseFrame, 'leg_R_upper');
    const lowerL = boneEulerFromFrame(res.poseFrame, 'leg_L_lower');
    const lowerR = boneEulerFromFrame(res.poseFrame, 'leg_R_lower');

    // Avian Z-fold: thigh pulls backward (rx > 0), intertarsal folds forward (rx < 0)!
    assert.ok(upperL[0] > 0.2, `${speciesId} leg_L_upper.rx must be > 0, got ${upperL[0]}`);
    assert.ok(upperR[0] > 0.2, `${speciesId} leg_R_upper.rx must be > 0, got ${upperR[0]}`);
    assert.ok(lowerL[0] < -0.5, `${speciesId} leg_L_lower.rx must be < 0, got ${lowerL[0]}`);
    assert.ok(lowerR[0] < -0.5, `${speciesId} leg_R_lower.rx must be < 0, got ${lowerR[0]}`);
    // Strict bilateral symmetry
    assert.ok(Math.abs(upperL[0] - upperR[0]) < 1e-4, `${speciesId} asymmetric upper legs`);
    assert.ok(Math.abs(lowerL[0] - lowerR[0]) < 1e-4, `${speciesId} asymmetric lower legs`);

    // Stage 7 avian verification metrics
    const av = res.metrics.avian;
    assert.ok(av, 'avian metrics must be returned');
    assert.equal(av.feetAheadOfChest, 0, `${speciesId} must have 0 feet ahead of chest`);
    assert.ok(av.maxVisibleTibiaRatio <= MAX_AVIAN_VISIBLE_TIBIA_RATIO, `${speciesId} visible tibia ${av.maxVisibleTibiaRatio} > 0.15`);
    assert.ok(av.maxContactResidualM <= MAX_CONTACT_RESIDUAL_M, `${speciesId} residual ${av.maxContactResidualM} > 1mm`);
    assert.equal(av.inversionDetected, false);
  }

  // Perch sleep allowed on chicken with perch anchor, rejected on non-perching goose
  const chickenPerch = resolveMotionV2(PROGRAM, {
    speciesId: 'chicken',
    topology: 'avian',
    activity: 'avian_perch_sleep',
    environment: { surface: 'perch', availableAnchors: ['perch'] },
  });
  assert.equal(chickenPerch.ok, true);
  assert.equal(chickenPerch.activityId, 'avian_perch_sleep');

  const goosePerch = resolveMotionV2(PROGRAM, {
    speciesId: 'goose_pond_white',
    topology: 'avian',
    activity: 'avian_perch_sleep',
    environment: { surface: 'perch', availableAnchors: ['perch'] },
  });
  assert.equal(goosePerch.ok, false);
  assert.equal(goosePerch.legacyOverrideSkipped, true);
  assert.equal(goosePerch.approvedFallback, 'avian_tucked_rest');

  // Water float rest on goose requires water surface + >= 0.12m depth
  const gooseWaterOk = resolveMotionV2(PROGRAM, {
    speciesId: 'goose_pond_white',
    topology: 'avian',
    activity: 'avian_water_float_rest',
    environment: { surface: 'water', waterDepthM: 0.25 },
  });
  assert.equal(gooseWaterOk.ok, true);
  const gooseShallow = resolveMotionV2(PROGRAM, {
    speciesId: 'goose_pond_white',
    topology: 'avian',
    activity: 'avian_water_float_rest',
    environment: { surface: 'water', waterDepthM: 0.04 },
  });
  assert.equal(gooseShallow.ok, false);
  assert.equal(gooseShallow.approvedFallback, 'avian_tucked_rest');
});

test('equine standing sleep, ruminant sternal rest, canid curl, forbidden fallbacks, and terminal death', () => {
  // 1. Equine standing sleep (stay apparatus: 3 loaded hooves + 1 cocked hind, fore +1, hind -1)
  const horseRig = compileRigBindPose(makeQuadrupedRigDescriptor('equine', 'horse'), PROGRAM);
  const horseStand = evaluateMotionPoseV2(PROGRAM, horseRig, createMotionRuntimeStateV2(), 0.016, {
    speciesId: 'horse',
    topology: 'equine',
    activity: 'sleep',
    restIntent: 'doze',
    simMs: 1200,
    environment: { surface: 'land', groundYM: 0 },
  });
  assert.equal(horseStand.ok, true);
  assert.equal(horseStand.diagnostics.resolvedActivity, 'equine_standing_rest');
  assert.equal(horseStand.legacyOverrideSkipped, true);
  assert.ok(Math.abs(horseStand.poseFrame.rootDeltaM[1]) <= 0.015, 'horse standing sleep must not drop pelvis');
  assert.ok(boneEulerFromFrame(horseStand.poseFrame, 'leg_FL_lower')[0] >= 0);
  assert.ok(boneEulerFromFrame(horseStand.poseFrame, 'leg_BL_lower')[0] <= 0);
  assert.equal(horseStand.poseFrame.contacts.filter((c) => c.weight === 1).length, 3);
  assert.equal(horseStand.poseFrame.contacts.filter((c) => c.weight < 1 && c.weight > 0).length, 1);

  // Equine deep sleep blocked when alerted or without flat bedding, with approved fallback equine_standing_rest
  const horseAlertedDeep = resolveMotionV2(PROGRAM, {
    speciesId: 'horse',
    topology: 'equine',
    activity: 'equine_deep_sleep',
    environment: { surface: 'land', alerted: true, availableAnchors: ['flat_bedding'] },
  });
  assert.equal(horseAlertedDeep.ok, false);
  assert.equal(horseAlertedDeep.reason, 'AlertStateBlocksDeepSleep');
  assert.equal(horseAlertedDeep.approvedFallback, 'equine_standing_rest');

  const horseNoBedding = resolveMotionV2(PROGRAM, {
    speciesId: 'horse',
    topology: 'equine',
    activity: 'equine_deep_sleep',
    environment: { surface: 'land', alerted: false },
  });
  assert.equal(horseNoBedding.ok, false);
  assert.equal(horseNoBedding.approvedFallback, 'equine_standing_rest');

  // 2. Ruminant sternal rest (sheep)
  const sheepRig = compileRigBindPose(makeQuadrupedRigDescriptor('ruminant', 'sheep'), PROGRAM);
  const sheepRest = evaluateMotionPoseV2(PROGRAM, sheepRig, createMotionRuntimeStateV2(), 0.016, {
    speciesId: 'sheep',
    topology: 'ruminant',
    activity: 'ruminant_sternal_rest',
    simMs: 1400,
    environment: { surface: 'land', groundYM: 0 },
  });
  assert.equal(sheepRest.ok, true);
  assert.equal(sheepRest.diagnostics.resolvedActivity, 'ruminant_sternal_rest');
  assert.ok(boneEulerFromFrame(sheepRest.poseFrame, 'leg_FL_lower')[0] > 0.8);
  assert.ok(boneEulerFromFrame(sheepRest.poseFrame, 'leg_BL_lower')[0] < -0.8);
  assert.ok(sheepRest.diagnostics.maxContactResidualM <= MAX_CONTACT_RESIDUAL_M);

  // 3. Canid / Felid loaf vs curled sleep
  const catRig = compileRigBindPose(makeQuadrupedRigDescriptor('canid_felid', 'cat'), PROGRAM);
  const catLoaf = evaluateMotionPoseV2(PROGRAM, catRig, createMotionRuntimeStateV2(), 0.016, {
    speciesId: 'cat',
    topology: 'canid_felid',
    activity: 'canid_curled_rest',
    restIntent: 'rest',
    simMs: 1200,
    environment: { surface: 'land', groundYM: 0 },
  });
  assert.equal(catLoaf.ok, true);
  assert.ok(boneEulerFromFrame(catLoaf.poseFrame, 'leg_FL_lower')[0] > 1.0);
  assert.ok(boneEulerFromFrame(catLoaf.poseFrame, 'leg_BL_lower')[0] < -1.0);

  // 4. Forbidden cross-species fallbacks strictly blocked!
  const horseCurl = resolveMotionV2(PROGRAM, { speciesId: 'horse', topology: 'equine', activity: 'canid_curled_rest' });
  assert.equal(horseCurl.ok, false);
  assert.equal(horseCurl.reason, 'TopologyExplicitlyForbidden');
  assert.equal(horseCurl.legacyOverrideSkipped, true);

  const birdSit = resolveMotionV2(PROGRAM, { speciesId: 'chicken', topology: 'avian', activity: 'humanoid_seated_rest' });
  assert.equal(birdSit.ok, false);
  assert.equal(birdSit.reason, 'TopologyExplicitlyForbidden');

  const birdLegacySit = resolveMotionV2(PROGRAM, { speciesId: 'goose_pond_white', topology: 'avian', activity: 'sit' });
  assert.equal(birdLegacySit.ok, false);
  assert.equal(birdLegacySit.reason, 'TopologyExplicitlyForbidden');

  const dragonTantrum = resolveMotionV2(PROGRAM, { speciesId: 'winged_drake', topology: 'winged_drake', activity: 'tantrum_stomp' });
  assert.equal(dragonTantrum.ok, false);
  assert.equal(dragonTantrum.reason, 'TopologyExplicitlyForbidden');

  // Humanoid seated rest rejects missing seat anchor and saddle -> seat alias
  const noSeat = resolveMotionV2(PROGRAM, {
    speciesId: 'humanoid_standard',
    topology: 'humanoid',
    activity: 'humanoid_seated_rest',
    environment: { surface: 'seat', availableAnchors: [] },
  });
  assert.equal(noSeat.ok, false);
  assert.equal(noSeat.reason, 'MissingRequiredAnchor');

  const saddleSeat = resolveMotionV2(PROGRAM, {
    speciesId: 'humanoid_standard',
    topology: 'humanoid',
    activity: 'humanoid_seated_rest',
    environment: { surface: 'seat', availableAnchors: ['saddle'], anchorAliases: { saddle: 'seat' } },
  });
  assert.equal(saddleSeat.ok, false);
  assert.equal(saddleSeat.reason, 'DisallowedAnchorAlias');

  // 5. Collapse vs Terminal Death (zero breath, bit-identical across arbitrary simMs!)
  const deathA = evaluateMotionPoseV2(PROGRAM, sheepRig, createMotionRuntimeStateV2(), 0, {
    speciesId: 'sheep',
    topology: 'ruminant',
    activity: 'death_terminal',
    simMs: 5000,
    collapseInput: { elapsedMs: 1000, settleDurationMs: 650, impactDirXz: [1, 0] },
    additive: { breathAmplitudeRad: 0.05, headLookYawRad: 0.4 },
  });
  const deathB = evaluateMotionPoseV2(PROGRAM, sheepRig, createMotionRuntimeStateV2(), 0, {
    speciesId: 'sheep',
    topology: 'ruminant',
    activity: 'death_terminal',
    simMs: 95000,
    collapseInput: { elapsedMs: 1000, settleDurationMs: 650, impactDirXz: [1, 0] },
    additive: { breathAmplitudeRad: 0.05, headLookYawRad: 0.4 },
  });
  assert.equal(deathA.ok, true);
  assert.equal(deathA.metrics.posture.isVoluntaryRest, false);
  assert.equal(deathA.metrics.posture.isTerminal, true);
  assert.equal(deathA.metrics.posture.breathAmplitudeRad, 0);
  assert.equal(deathA.diagnostics.activeLayers.includes('additive_breath_recoil'), false);
  assert.equal(deathA.diagnostics.activeLayers.includes('head_look_at'), false);
  assert.deepEqual(deathA.poseFrame.rootDeltaM, deathB.poseFrame.rootDeltaM);
  assert.deepEqual(deathA.poseFrame.localRotations, deathB.poseFrame.localRotations);
});

test('sheep 4-hoof gallop enforces bounce <= 0.14*H, spine <= 22 deg, FL != BL anti-lockstep, and 3 presentation modes', () => {
  const sheepRig = compileRigBindPose(makeQuadrupedRigDescriptor('ruminant', 'sheep'), PROGRAM);
  const sheepProfile = PROGRAM.optionalProfiles.gaitProfiles.speciesProfiles.find((p) => p.id === 'sheep');
  assert.ok(sheepProfile);
  const maxBounceM = 0.14 * sheepProfile.bodyHeightM;
  const maxSpineRad = (22 * Math.PI) / 180;

  let sawDistinctFLvsBL = false;
  let sawSuspension = false;
  const touchdownOrder = [];
  let prevStance = null;
  for (let i = 0; i < 80; i += 1) {
    const phase = i / 80;
    const state = createMotionRuntimeStateV2();
    const res = evaluateMotionPoseV2(PROGRAM, sheepRig, state, 0, {
      speciesId: 'sheep',
      topology: 'ruminant',
      activity: 'quadruped_gallop_transverse',
      speedMps: 4.8,
      lead: 'L',
      phaseOverride: phase,
      presentationMode: PRESENTATION_MODES.IN_PLACE,
      simMs: i * 12,
    });
    assert.equal(res.ok, true);
    assert.equal(res.isV2Migrated, true);
    assert.equal(res.legacyOverrideSkipped, true);
    assert.equal(res.diagnostics.inversionDetected, false);

    const m = res.metrics.gait.metrics;
    assert.ok(m.bounceAmplitudeM <= maxBounceM + 1e-6, `bounce ${m.bounceAmplitudeM} > ${maxBounceM}`);
    assert.ok(m.cumulativeSpinePitchRad <= maxSpineRad + 1e-6, `spine ${m.cumulativeSpinePitchRad} > ${maxSpineRad}`);

    const flLower = boneEulerFromFrame(res.poseFrame, 'leg_FL_lower')[0];
    const frLower = boneEulerFromFrame(res.poseFrame, 'leg_FR_lower')[0];
    const blLower = boneEulerFromFrame(res.poseFrame, 'leg_BL_lower')[0];
    const brLower = boneEulerFromFrame(res.poseFrame, 'leg_BR_lower')[0];
    assert.ok(flLower >= -1e-4, `FL carpus inverted: ${flLower}`);
    assert.ok(frLower >= -1e-4, `FR carpus inverted: ${frLower}`);
    assert.ok(blLower <= 1e-4, `BL hock inverted: ${blLower}`);
    assert.ok(brLower <= 1e-4, `BR hock inverted: ${brLower}`);

    const flUpper = boneEulerFromFrame(res.poseFrame, 'leg_FL_upper')[0];
    const blUpper = boneEulerFromFrame(res.poseFrame, 'leg_BL_upper')[0];
    if (Math.abs(flUpper - blUpper) > 0.05) sawDistinctFLvsBL = true;
    if (m.suspensionFrame) sawSuspension = true;

    const curStance = Object.fromEntries(res.metrics.gait.feet.map((f) => [f.id, f.stance]));
    if (prevStance) {
      for (const cid of ['FL', 'FR', 'BL', 'BR']) {
        if (curStance[cid] && !prevStance[cid]) touchdownOrder.push(cid);
      }
    }
    prevStance = curStance;
  }
  assert.equal(sawDistinctFLvsBL, true, 'FL and BL must never move in lockstep');
  assert.equal(sawSuspension, true, 'sheep gallop must exhibit a suspension phase');
  assert.deepEqual(touchdownOrder, ['BL', 'FR', 'FL'], 'left-lead sheep transverse gallop strikes BL -> FR -> FL after BR@0');

  // All 3 presentation modes: in_place, treadmill, real_move
  for (const mode of [PRESENTATION_MODES.IN_PLACE, PRESENTATION_MODES.TREADMILL, PRESENTATION_MODES.REAL_MOVE]) {
    const state = createMotionRuntimeStateV2({ presentationMode: mode });
    let lastRes = null;
    for (let step = 1; step <= 10; step += 1) {
      lastRes = evaluateMotionPoseV2(PROGRAM, sheepRig, state, 0.05, {
        speciesId: 'sheep',
        topology: 'ruminant',
        activity: 'quadruped_gallop_transverse',
        speedMps: 4.5,
        snapSpeed: true,
        presentationMode: mode,
        simMs: step * 50,
      });
      assert.equal(lastRes.ok, true);
      assert.equal(lastRes.diagnostics.presentationMode, mode);
    }
    assert.ok(state.strideClock.cycle > 0.5, `${mode} must advance stride cycle`);
    if (mode === PRESENTATION_MODES.IN_PLACE) {
      assert.equal(lastRes.metrics.gait.rootDisplacementWorldZ, 0);
      assert.equal(lastRes.metrics.gait.treadmillBeltM, 0);
    } else if (mode === PRESENTATION_MODES.TREADMILL) {
      assert.equal(lastRes.metrics.gait.rootDisplacementWorldZ, 0);
      assert.ok(lastRes.metrics.gait.treadmillBeltM > 1.0);
    } else {
      assert.ok(lastRes.metrics.gait.rootDisplacementWorldZ > 1.0);
      assert.equal(lastRes.metrics.gait.treadmillBeltM, 0);
    }
  }
});

test('all 14 humanoid weapon x magic combat sets execute cleanly with mutual exclusion, 2H IK <= 1mm, and magic_staff vs staff_melee split', () => {
  const humanRig = compileRigBindPose(makeHumanoidRigDescriptor(), PROGRAM);
  const all14 = [
    ['unarmed', { weaponClass: null, grip: 'unarmed' }, 'upper_combat_weapon'],
    ['1h_sword', { weaponClass: 'sword', grip: 'one_hand' }, 'upper_combat_weapon'],
    ['sword_shield', { weaponClass: 'sword', hasShield: true, grip: 'one_hand' }, 'upper_combat_weapon'],
    ['2h_greatsword', { weaponClass: 'greatsword', grip: 'two_hand' }, 'full_body_combat'],
    ['2h_hammer', { weaponClass: 'warhammer', grip: 'two_hand' }, 'full_body_combat'],
    ['polearm_spear', { weaponClass: 'spear', grip: 'two_hand' }, 'upper_combat_weapon'],
    ['1h_axe', { weaponClass: 'axe', grip: 'one_hand' }, 'upper_combat_weapon'],
    ['dagger_dual', { weaponClass: 'dagger', grip: 'dual' }, 'upper_combat_weapon'],
    ['bow_ranged', { weaponClass: 'bow', grip: 'bow' }, 'upper_combat_weapon'],
    ['magic_staff', { weaponClass: 'staff', grip: 'two_hand', canCastMagic: true }, 'upper_combat_magic'],
    ['staff_melee', { weaponClass: 'staff', grip: 'two_hand', canCastMagic: false }, 'upper_combat_weapon'],
    ['magic_wand', { weaponClass: 'wand', grip: 'one_hand', canCastMagic: true }, 'upper_combat_magic'],
    ['magic_hands', { weaponClass: null, grip: 'unarmed', canCastMagic: true }, 'upper_combat_magic'],
    ['hybrid_spellsword', { weaponClass: 'sword', grip: 'one_hand', canCastMagic: true }, 'upper_combat_magic'],
  ];

  const activeTimeline = {
    actionId: 101,
    skillId: 'test_skill',
    phase: 'active',
    startMs: 0,
    activeAtMs: 220,
    recoverAtMs: 480,
    endMs: 800,
    impactAtMs: 300,
    elapsedMs: 300,
    cancelled: false,
  };

  const resultsById = new Map();
  for (const [setId, eq, expectedLayer] of all14) {
    const res = evaluateMotionPoseV2(PROGRAM, humanRig, createMotionRuntimeStateV2(), 0.016, {
      topology: 'humanoid',
      speciesId: 'humanoid_standard',
      combatSetId: setId,
      equipment: eq,
      action: { ...activeTimeline, skillId: setId },
      simMs: 300,
      prevSimMs: 280,
    });
    assert.equal(res.ok, true, `combat set ${setId} failed: ${res.reason}`);
    assert.equal(res.route, 'v2');
    assert.equal(res.isV2Migrated, true);
    assert.equal(res.legacyOverrideSkipped, true);
    assert.equal(res.metrics.combat.setId, setId);
    assert.equal(res.metrics.combat.layerId, expectedLayer, `${setId} layer mismatch`);
    assert.equal(res.diagnostics.inversionDetected, false, `${setId} inverted joint`);
    assert.ok(boneEulerFromFrame(res.poseFrame, 'forearm.R')[0] <= 1e-4, `${setId} elbow R inverted`);
    assert.ok(boneEulerFromFrame(res.poseFrame, 'forearm.L')[0] <= 1e-4, `${setId} elbow L inverted`);
    assert.ok(boneEulerFromFrame(res.poseFrame, 'shin.R')[0] >= -1e-4, `${setId} knee R inverted`);

    if (res.metrics.combat.secondaryGripTargetWorldM) {
      assert.ok(
        res.metrics.combat.secondaryGripResidualM <= MAX_CONTACT_RESIDUAL_M,
        `${setId} secondary grip residual ${res.metrics.combat.secondaryGripResidualM} > 1mm`,
      );
    }
    resultsById.set(setId, res);
  }

  // Distinct magic_staff (upper_combat_magic) vs staff_melee (upper_combat_weapon)
  const staffMagic = resultsById.get('magic_staff');
  const staffMelee = resultsById.get('staff_melee');
  assert.equal(staffMagic.metrics.combat.delivery, 'magic');
  assert.equal(staffMelee.metrics.combat.delivery, 'physical');
  assert.notEqual(staffMagic.metrics.combat.layerId, staffMelee.metrics.combat.layerId);
  const magicArmR = boneEulerFromFrame(staffMagic.poseFrame, 'upperArm.R');
  const meleeArmR = boneEulerFromFrame(staffMelee.poseFrame, 'upperArm.R');
  assert.ok(Math.hypot(magicArmR[0] - meleeArmR[0], magicArmR[1] - meleeArmR[1], magicArmR[2] - meleeArmR[2]) > 0.1);

  // Mutual exclusion: upper_combat_weapon + upper_combat_magic conflict rejected
  const conflict = resolveMotionV2(PROGRAM, {
    topology: 'humanoid',
    combatSetId: '1h_sword',
    equipment: { weaponClass: 'sword', grip: 'one_hand' },
    activeOtherLayers: ['upper_combat_magic'],
  });
  assert.equal(conflict.ok, false);
  assert.equal(conflict.reason, 'LayerPriorityConflict');

  // Silenced mage -> magic_staff rejected with approvedFallback staff_melee
  const silenced = resolveMotionV2(PROGRAM, {
    topology: 'humanoid',
    combatSetId: 'magic_staff',
    equipment: { weaponClass: 'staff', grip: 'two_hand', canCastMagic: true, silenced: true },
  });
  assert.equal(silenced.ok, false);
  assert.equal(silenced.reason, 'Silenced');
  assert.equal(silenced.approvedFallback, 'staff_melee');

  // Broken offhand arm -> 2h_greatsword rejected cleanly
  const brokenOffhand = resolveMotionV2(PROGRAM, {
    topology: 'humanoid',
    combatSetId: '2h_greatsword',
    equipment: { weaponClass: 'greatsword', grip: 'two_hand', armLIntact: false },
  });
  assert.equal(brokenOffhand.ok, false);
  assert.equal(brokenOffhand.reason, 'BrokenOrMissingLimb');
});

test('10-stage pipeline enforces Soft-IK (>0.94*L damping, >0.96*L pelvis drop, <=1mm residual), Stage 8 facial isolation, and Stage 10 read-only sockets', () => {
  const humanRig = compileRigBindPose(makeHumanoidRigDescriptor(), PROGRAM);

  // Direct Soft-IK unit verification (> 0.94*L smooth damping, bendSign locked)
  const softRes = solveTwoBoneSoftIkV2({
    hipWorldPos: [0, 0.95, 0],
    parentWorldRot: [0, 0, 0, 1],
    targetWorldPos: [0, 0.08, 0], // dist 0.87m vs totalLen 0.893m (> 0.94 * 0.893 = 0.839m)
    upperBindVec: [0, -0.456, 0],
    lowerBindVec: [0, -0.437, 0],
    bendSign: 1,
    poleLocal: [0, 0, 1],
    flexionRangeRad: [0, 2.3038],
  });
  assert.equal(softRes.softDamped, true);
  assert.ok(softRes.effectiveDist < softRes.rawDist);
  assert.ok(softRes.hingeRx >= 0, 'humanoid knee must stay >= 0');

  // Stage 6 pelvis drop (> 0.96 * L_total) + <= 1mm foot residual + Stage 8 facial isolation
  const reqBase = {
    topology: 'humanoid',
    speciesId: 'humanoid_standard',
    activity: 'humanoid_walk',
    speedMps: 0,
    simMs: 200,
    contactConstraints: [
      { kind: 'foot_plant', limbId: 'leg_L', boneName: 'foot.L', contactId: 'foot_L_sole', targetWorldM: [-0.1064, 0.02, 0.05], groundNormal: [0, 1, 0], weight: 1, softDamping: false },
      { kind: 'foot_plant', limbId: 'leg_R', boneName: 'foot.R', contactId: 'foot_R_sole', targetWorldM: [0.1064, 0.02, 0.05], groundNormal: [0, 1, 0], weight: 1, softDamping: false },
    ],
  };

  const noFace = evaluateMotionPoseV2(PROGRAM, humanRig, createMotionRuntimeStateV2(), 0.016, reqBase);
  const withFace = evaluateMotionPoseV2(PROGRAM, humanRig, createMotionRuntimeStateV2(), 0.016, {
    ...reqBase,
    facial: { jawOpenRad: 0.42, blinkL: 0.9, blinkR: 0.9, browPitchL: 0.15, browPitchR: -0.1 },
  });

  assert.equal(noFace.ok, true);
  assert.equal(withFace.ok, true);
  assert.ok(noFace.diagnostics.pelvisDropAppliedM > 0, 'pelvis drop must activate above 0.96*L');
  assert.ok(noFace.diagnostics.maxContactResidualM <= MAX_CONTACT_RESIDUAL_M, `residual ${noFace.diagnostics.maxContactResidualM} > 1mm`);
  assert.equal(withFace.diagnostics.stage8IsolationVerified, true);
  assert.equal(withFace.diagnostics.commitOrderVerified, true);

  // Bit-identical non-facial bones and rootDeltaM across Stage 8 facial write
  assert.deepEqual(withFace.poseFrame.rootDeltaM, noFace.poseFrame.rootDeltaM);
  for (let i = 0; i < noFace.poseFrame.boneNames.length; i += 1) {
    const bone = noFace.poseFrame.boneNames[i];
    if (FACIAL_CHANNEL_BONES.includes(bone)) continue;
    assert.deepEqual(withFace.poseFrame.localRotations[i], noFace.poseFrame.localRotations[i], `Stage 8 mutated non-facial bone ${bone}`);
  }
  assert.ok(boneEulerFromFrame(withFace.poseFrame, 'jaw')[0] > 0.35);

  // Stage 10 read-only secondary socket follows present
  assert.ok(withFace.secondaryFollows.weapon_r);
  assert.ok(withFace.secondaryFollows.shield_l);
  assert.equal(Object.isFrozen(withFace.secondaryFollows.weapon_r), true);
});

test('CreatureMotionDriver blocks legacy double-write on migrated V2 actions and preserves explicit legacy route for unmigrated clips', () => {
  const gooseDesc = makeAvianRigDescriptor('goose_pond_white');
  let legacyBaseCalls = 0;
  const handle = {
    assetId: 'c10_amb_riverbend_white_goose',
    archetype: 'avian_winged',
    joints: gooseDesc.joints,
    availableActions: ['idle', 'walk', 'run', 'attack', 'special', 'sleep', 'preen'],
    motionProgram: PROGRAM,
    animate() {
      legacyBaseCalls += 1;
    },
  };
  const driver = new CreatureMotionDriver(handle, {
    archetype: 'avian_winged',
    topology: 'avian',
    speciesId: 'goose_pond_white',
    anatomicalPreset: 'avian',
  });

  // 1. Migrated V2 action (avian_tucked_rest / sleep) -> strictly skips legacy base() & overrides!
  const okV2 = driver.update(1.2, 'sleep', { environment: { surface: 'land', groundYM: 0 } });
  assert.equal(okV2, true);
  assert.equal(legacyBaseCalls, 0, 'legacy handle.animate MUST NOT run on migrated V2 actions');
  assert.equal(driver.motionState.route, 'v2');
  assert.equal(driver.motionState.isV2Migrated, true);
  assert.equal(driver.motionState.legacyOverrideSkipped, true);
  assert.equal(driver.lastMotionRoute.route, 'v2');
  assert.ok(handle.joints.leg_L_upper.rotation.x > 0.2, 'driver committed avian Z-fold upper_rx > 0');
  assert.ok(handle.joints.leg_L_lower.rotation.x < -0.5, 'driver committed avian Z-fold lower_rx < 0');

  // 2. Forbidden cross-topology action (goose -> sit) -> rejected with ZERO legacy fallback!
  const okSit = driver.update(1.5, 'sit');
  assert.equal(okSit, false);
  assert.equal(legacyBaseCalls, 0, 'forbidden V2 action must never fall through to legacy base()');
  assert.equal(driver.motionState.route, 'v2');
  assert.equal(driver.motionState.legacyOverrideSkipped, true);
  assert.equal(driver.motionState.reason, 'TopologyExplicitlyForbidden');

  // 3. Unmigrated legacy action (preen) -> explicit traceable legacy route!
  const okLegacy = driver.update(2.0, 'preen');
  assert.equal(okLegacy, true);
  assert.ok(legacyBaseCalls > 0, 'unmigrated legacy action must run explicit legacy path');
  assert.equal(driver.lastMotionRoute.route, 'legacy');
  assert.equal(driver.motionState.route, 'legacy');
  assert.equal(driver.motionState.isV2Migrated, false);
  assert.equal(driver.motionState.legacyOverrideSkipped, false);

  // 4. PostureCycle delegates V2 avian tuck cleanly and rejects non-humanoid sit
  const pcAvian = samplePosture({
    key: 'avian_tucked_rest',
    stage: 'tucked_rest',
    u: 1,
    joints: gooseDesc.joints,
    motionProgram: PROGRAM,
    topology: 'avian',
    speciesId: 'goose_pond_white',
  });
  assert.equal(pcAvian.ok, true);
  assert.equal(pcAvian.route, 'v2');
  assert.equal(pcAvian.legacyOverrideSkipped, true);
  assert.ok(pcAvian.pose.rotation.leg_L_upper[0] > 0.2);
  assert.ok(pcAvian.pose.rotation.leg_L_lower[0] < -0.5);

  const pcBirdSit = samplePosture({
    fit: { preset: 'avian', contacts: [], anchors: [] },
    key: 'sit',
    stage: 'hold',
    u: 1,
  });
  assert.equal(pcBirdSit.ok, false);
  assert.equal(pcBirdSit.reason, 'topology_explicitly_forbidden');

  // 5. CreatureVocabulary explicit route metadata
  const v2Route = creatureVocabulary.resolveMotionRoute({ key: 'avian_tucked_rest', topology: 'avian', hasMotionProgram: true });
  assert.equal(v2Route.route, 'v2');
  assert.equal(v2Route.legacyOverrideSkipped, true);
  const legacyRoute = creatureVocabulary.resolveMotionRoute({ key: 'preen', topology: 'avian', hasMotionProgram: true });
  assert.equal(legacyRoute.route, 'legacy');
  assert.equal(legacyRoute.legacyOverrideSkipped, false);
});

test('ContactSolve unifies quadruped bendSign (FL/FR = +1, BL/BR = -1) without knee/hock inversion', () => {
  const up = [0, 1, 0];
  const fwd = [0, 0, 1];
  const joints = {
    root: { name: 'root', parentId: null, pivotLocal: { x: 0, y: 0, z: 0 } },
    pelvis: { name: 'pelvis', parentId: 'root', pivotLocal: { x: 0, y: 1.0, z: -0.3 }, main: true, limits: jointLimits('pelvis', true) },
    torso: { name: 'torso', parentId: 'pelvis', pivotLocal: { x: 0, y: 0, z: 0.3 }, limits: jointLimits('torso', false) },
  };
  const contacts = ['FL', 'FR', 'BL', 'BR'].map((id) => {
    const isFore = id.startsWith('F');
    const sx = id.endsWith('L') ? -0.2 : 0.2;
    const upper = `leg_${id}_upper`;
    const lower = `leg_${id}_lower`;
    const foot = `foot_${id}`;
    joints[upper] = { name: upper, parentId: isFore ? 'torso' : 'pelvis', pivotLocal: { x: sx, y: 0, z: isFore ? 0.3 : 0 }, limits: jointLimits(upper, false) };
    joints[lower] = { name: lower, parentId: upper, pivotLocal: { x: 0, y: -0.45, z: 0 }, limits: jointLimits(lower, false) };
    joints[foot] = { name: foot, parentId: lower, pivotLocal: { x: 0, y: -0.45, z: 0 }, limits: jointLimits(foot, false) };
    return { id, chain: [upper, lower, foot], at: [0, -0.1, 0], up, forward: fwd };
  });
  const fit = readMotionFit({ version: 1, preset: 'ungulate', contacts }, joints);
  const restPose = { mainDelta: [0, 0, 0], rotation: {} };
  const worldByBone = poseWorldByBone({ joints, pose: restPose });
  const phase = contacts.map(({ id }) => ({ id, stance: true, weight: 1 }));
  const { supports } = resolveSupportTargets({
    fit,
    worldByBone,
    phase,
    sampleGround: ([x, , z]) => ({ at: [x, 0, z], normal: up }),
  });

  // Compress body downward by 12cm so all four legs bend under ground contact IK.
  const solved = solveGroundPose({
    fit,
    pose: { mainDelta: [0, -0.12, 0], rotation: {} },
    joints,
    supports,
    allowMain: false,
  });

  assert.ok(solved.pose.rotation.leg_FL_lower[0] > 0.1, `FL carpus must bend +1 (>=0), got ${solved.pose.rotation.leg_FL_lower[0]}`);
  assert.ok(solved.pose.rotation.leg_FR_lower[0] > 0.1, `FR carpus must bend +1 (>=0), got ${solved.pose.rotation.leg_FR_lower[0]}`);
  assert.ok(solved.pose.rotation.leg_BL_lower[0] < -0.1, `BL hock must bend -1 (<=0), got ${solved.pose.rotation.leg_BL_lower[0]}`);
  assert.ok(solved.pose.rotation.leg_BR_lower[0] < -0.1, `BR hock must bend -1 (<=0), got ${solved.pose.rotation.leg_BR_lower[0]}`);
  for (const r of solved.residuals) {
    assert.ok(r.distanceM <= MAX_CONTACT_RESIDUAL_M, `contact ${r.id} residual ${r.distanceM} > 1mm`);
  }
});
