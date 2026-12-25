/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_pig.js
 * Wave-10A W10A-05 | Seat session2 | Quadruped Anatomy V2
 * Asset: `c4_wildlife_pig` (荒野花猪 / Wildlife Pig)
 * Plump rosy-pink domestic pig at 0.0125m/v: broad rounded barrel body, flat pink
 * disc snout, forward-tipped floppy ears, tight curly tail, short sturdy cloven-hoof legs,
 * and gentle dark Option B lateral eyes.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c4_wildlife_pig';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE_M = 0.0125;
const VS = VOXEL_SIZE_M;

export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['root_forage', 'trot_cluster', 'startle_squeal']);

const PIG = Object.freeze({
  pinkHi: 0xf0c2c0,
  pinkMid: 0xe3a8a6,
  pinkShade: 0xc98b89,
  snoutRose: 0xd98e96,
  spotBrown: 0xb68d84,
  spotSoft: 0xcf9f98,
  irisDark: 0x3b2a1e,
  irisBright: 0x7a5438,
  pupil: 0x0e0e10,
  sclera: 0xeee8e2,
  catchlight: 0xffffff,
  eyelid: 0xc98b89,
  hoofDark: 0x382e2b,
  hoofEdge: 0x5c4c47,
});

function hashP(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function shadePig(x, y, z, v = 0) {
  const n = hashP(x, y, z);
  const patch = Math.sin(z * 0.08 + 0.5) * Math.cos(x * 0.07) * 0.65 + (y - 38) * 0.015;
  if (patch > 0.62 && y > 38) {
    return { color: patch > 0.72 ? PIG.spotBrown : PIG.spotSoft, mat: 'hide' };
  }
  if (v < -0.45) return { color: PIG.pinkShade, mat: 'hide' };
  return { color: n > 0.5 ? PIG.pinkHi : PIG.pinkMid, mat: 'hide' };
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine', archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low', dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect', nocturnalDilate: 0.2, nightGlow: 0.04,
  moodTint: 'calm_dark', nearLodMode: 'option_2', farLodMode: 'option_1',
  corneaMaterialId: 30, eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#422d2a', eyelidHex: '#c98b89' },
    mouth: { bone: 'jaw', lipHex: '#c98b89', backingHex: '#422426' },
    overlays: { eyeGlow01: 0.04, eyeGlowHex: '#7a5438' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = [0, 38, 30];
const EYE_X = 9;
const EYE_Y = 42;
const EYE_Z = 42;

function pigEyeSock(side, s) {
  const m = (v, p) => Math.round((v - p) * VS * 10000) / 10000;
  const cx = s * (EYE_X - 1);
  const ox = s * EYE_X;
  return Object.freeze({
    side, bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([m(Math.min(cx, ox), HEAD_PIVOT[0]), m(EYE_Y - 1, HEAD_PIVOT[1]), m(EYE_Z - 2, HEAD_PIVOT[2])]),
      max: Object.freeze([m(Math.max(cx, ox) + 1, HEAD_PIVOT[0]), m(EYE_Y + 2, HEAD_PIVOT[1]), m(EYE_Z + 3, HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([m(cx + 0.5, HEAD_PIVOT[0]), m(EYE_Y + 0.5, HEAD_PIVOT[1]), m(EYE_Z + 0.5, HEAD_PIVOT[2])]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VS, pupilShape: 'HorizontalRect', irisHex: '#7a5438', eyelidHex: '#c98b89',
    nocturnal: false, lod0Style: 'option2_flush_rpg', lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([pigEyeSock('L', -1), pigEyeSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const availableActions = Object.freeze(['idle', 'walk', 'run', 'backstep', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death']);
export const motionProfile = Object.freeze({
  archetype: 'quadruped', idle: 'forage', strideHz: 1.62, sway: 0.048, lateral: 0.032,
  counter: 0.024, tailLag: 0.72, breathHz: 0.40, breath: 0.017,
  anatomicalPreset: 'ungulate', eyeProfile: EYE_PROFILE, eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const motionFit = Object.freeze({
  version: 1, preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.08, 0.02]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.08, 0.02]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.08, 0.02]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.08, 0.02]), ...UP }),
  ]),
  anchors: Object.freeze([Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.0, 0.22]), ...UP })]),
});

const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.20, 0.22], ry: [-0.20, 0.20], rz: [-0.16, 0.16] }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.20, 0.20], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.26, 0.38], ry: [-0.30, 0.30], rz: [-0.12, 0.12] }),
  head: jointLimits('head', false, { rx: [-0.22, 0.34], ry: [-0.32, 0.32], rz: [-0.12, 0.12] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.32], ry: [-0.22, 0.22], rz: [-0.22, 0.28] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.32], ry: [-0.22, 0.22], rz: [-0.28, 0.22] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.36], ry: [-0.42, 0.42], rz: [-0.28, 0.28] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.44, 0.44], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.68], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.10, 0.10] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.44, 0.44], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.68], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.10, 0.10] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.44, 0.44], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.68, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.10, 0.10] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.44, 0.44], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.68, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.10, 0.10] }),
});

const PIG_TORSO = anatomicalProfile([
  { z: -40, cy: 37.5, rx: 2.4, ryTop: 2.2, ryBot: 2.2, station: ANATOMY_STATIONS.muscular_croup },
  { z: -37, cy: 37.0, rx: 9.8, ryTop: 9.4, ryBot: 8.8, station: ANATOMY_STATIONS.muscular_croup },
  { z: -33, cy: 36.5, rx: 15.8, ryTop: 15.2, ryBot: 14.5, station: ANATOMY_STATIONS.muscular_croup },
  { z: -18, cy: 37.0, rx: 20.8, ryTop: 18.8, ryBot: 19.5, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 2, cy: 37.5, rx: 22.0, ryTop: 19.8, ryBot: 20.5, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 18, cy: 38.0, rx: 20.5, ryTop: 19.0, ryBot: 19.2, station: ANATOMY_STATIONS.withers_crest },
  { z: 28, cy: 38.0, rx: 17.0, ryTop: 16.5, ryBot: 16.5, station: ANATOMY_STATIONS.chest_keel },
]);

const PIG_HEAD = anatomicalProfile([
  { z: 26, cy: 39.0, rx: 13.5, ryTop: 12.6, ryBot: 11.4, station: ANATOMY_STATIONS.head_cranium },
  { z: 38, cy: 38.5, rx: 12.0, ryTop: 11.0, ryBot: 9.6, station: ANATOMY_STATIONS.head_cranium },
  { z: 48, cy: 36.0, rx: 7.4, ryTop: 6.4, ryBot: 5.8, station: ANATOMY_STATIONS.head_muzzle },
  { z: 54, cy: 35.0, rx: 6.2, ryTop: 5.2, ryBot: 4.8, station: ANATOMY_STATIONS.head_muzzle },
]);

const pigRelief = (x, y, z) => coatFlowRelief(x, y, z, 0.55, 0.16, 1409);

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 33, 32];
  const mouth = oralSculpt(
    (z) => {
      const s = PIG_HEAD(Math.max(26, Math.min(54, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 33.8, tip: 52, baleen: false, skin: () => PIG.snoutRose, gum: 0x9c5c62, palate: 0x8f464e, tongue: 0xcc7882 }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2, oral: mouth.meta, limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? motionFit, motionProfile: ctx.motionProfile ?? motionProfile,
    availableActions: ctx.availableActions ?? availableActions,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 36, -18], [-26, 15, -42], [26, 62, 6], ({ loft }) => {
    loft(PIG_TORSO, -40, 2, shadePig, { relief: pigRelief, maxReliefPad: 1.4 });
  });

  part('torso', 'pelvis', [0, 37, 2], [-27, 15, -12], [27, 62, 34], ({ loft, plug }) => {
    plug(PIG_TORSO, 2, -1, 0.28, PIG.pinkShade, 2);
    loft(PIG_TORSO, 2, 28, shadePig, { relief: pigRelief, maxReliefPad: 1.4 });
  });

  part('neck_0', 'torso', [0, 38, 26], [-18, 22, 18], [18, 56, 36], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 38, z: 24, rx: 15.8, ry: 15.6 },
        { x: 0, y: 38.5, z: 31, rx: 14.0, ry: 13.8 },
      ],
      (x, y, z) => shadePig(x, y, z),
      { startCollar: { length: 4, bendRad: 0.26 }, endCollar: { length: 4, bendRad: 0.24 }, relief: pigRelief }
    );
  });

  // Iconic tight curly pig tail
  part('tail_0', 'pelvis', [0, 41, -33], [-8, 34, -46], [8, 52, -30], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 41, z: -32, rx: 2.0, ry: 2.0 },
        { x: 2.5, y: 44, z: -37, rx: 1.6, ry: 1.6 },
        { x: 0, y: 47, z: -40, rx: 1.4, ry: 1.4 },
        { x: -2.5, y: 44, z: -39, rx: 1.2, ry: 1.2 },
        { x: -1.0, y: 40, z: -37, rx: 1.0, ry: 1.0 },
      ],
      () => ({ color: PIG.pinkShade, mat: 'hide' }),
      { capEnd: true }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-16, 25, 22], [16, 54, 60], ({ point, clear, loft, sweep }) => {
    loft(PIG_HEAD, 26, 54, (_x, _y, z) => {
      if (z >= 50) return { color: PIG.snoutRose, mat: 'hide' };
      return { color: PIG.pinkMid, mat: 'hide' };
    });
    sweep(
      [
        { x: 0, y: 36.0, z: 52, rx: 6.4, ry: 5.0 },
        { x: 0, y: 35.6, z: 56.2, rx: 5.6, ry: 4.4 },
      ],
      () => ({ color: PIG.snoutRose, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VS,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: PIG.irisDark, irisBrightHex: PIG.irisBright,
      pupilHex: PIG.pupil, scleraHex: PIG.sclera, catchlightHex: PIG.catchlight,
      eyelidHex: PIG.eyelid, browHex: PIG.pinkShade, nocturnal: false,
    });
    // Crisp forward-facing (+Z) strictly symmetric eye read brought forward to z=47 with clear contrast
    for (const s of [-1, 1]) {
      const innerX = s * 5;
      const outerX = s * 6;
      // Clear any loft voxels directly in front of the +Z eye window
      for (const y of [41, 42, 43]) {
        clear(innerX, y, 48);
        clear(outerX, y, 48);
        clear(innerX, y, 49);
        clear(outerX, y, 49);
      }
      // Solid dark backing at z=46 to prevent any gaps from oblique angles
      point(innerX, 41, 46, PIG.pupil, 'eye_cornea');
      point(outerX, 41, 46, PIG.irisDark, 'eye_cornea');
      point(innerX, 42, 46, PIG.pupil, 'eye_cornea');
      point(outerX, 42, 46, PIG.irisDark, 'eye_cornea');
      // Forward +Z high-contrast eye face at z=47
      point(innerX, 41, 47, PIG.irisDark, 'eye_cornea');
      point(outerX, 41, 47, PIG.sclera, 'eye_cornea');
      point(innerX, 42, 47, PIG.pupil, 'eye_cornea');
      point(outerX, 42, 47, PIG.catchlight, 'eye_cornea');
      // Crisp eyelid/brow ridge above the eye for clear silhouette contrast
      point(innerX, 43, 46, PIG.pinkShade, 'eyelid_skin');
      point(outerX, 43, 46, PIG.pinkShade, 'eyelid_skin');
      point(innerX, 43, 47, PIG.pinkShade, 'eyelid_skin');
      point(outerX, 43, 47, PIG.pinkShade, 'eyelid_skin');
    }
  });

  part('jaw', 'head', jawPivot, [-9, 27, 30], [9, 38, 54], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 33, z: 32, rx: 6.2, ry: 3.0 },
        { x: 0, y: 32.5, z: 42, rx: 5.2, ry: 2.5 },
        { x: 0, y: 32.2, z: 50, rx: 4.0, ry: 2.0 },
      ],
      () => ({ color: PIG.pinkHi, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 9;
    part(`ear_${side}`, 'head', [ex, 46, 31], [Math.min(ex, ex + s * 9) - 3, 38, 28], [Math.max(ex, ex + s * 9) + 3, 54, 44], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 46, z: 31, rx: 2.6, ry: 2.8 },
          { x: ex + s * 4.5, y: 47, z: 35, rx: 2.2, ry: 2.4 },
          { x: ex + s * 6.5, y: 44, z: 40, rx: 1.4, ry: 1.5 },
        ],
        () => ({ color: PIG.pinkShade, mat: 'hide' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 16, midZ: 14, kneeZ: 15, footZ: 16, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 16, midZ: 14, kneeZ: 15, footZ: 16, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -22, midZ: -27, kneeZ: -25, footZ: -22, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -22, midZ: -27, kneeZ: -25, footZ: -22, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 13;
    part(`leg_${id}_upper`, parent, [x, 26, topZ], [x - 10, 14, Math.min(topZ, midZ) - 10], [x + 10, 38, Math.max(topZ, midZ) + 10], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 31, z: topZ, rxLat: 6.8, rxMed: 6.2, rFront: 7.0, rBack: 7.2 },
            { x, y: 23, z: midZ + 1, rxLat: 5.5, rxMed: 5.1, rFront: 5.7, rBack: 5.9 },
            { x, y: 17, z: kneeZ, rxLat: 4.7, rxMed: 4.5, rFront: 4.9, rBack: 4.9 },
          ]
          : [
            { x, y: 31, z: topZ, rxLat: 7.2, rxMed: 6.5, rFront: 7.4, rBack: 7.4 },
            { x, y: 23, z: midZ + 1, rxLat: 5.7, rxMed: 5.2, rFront: 5.9, rBack: 6.2 },
            { x, y: 17, z: kneeZ, rxLat: 4.8, rxMed: 4.5, rFront: 5.0, rBack: 5.2 },
          ],
        (lx, ly, lz) => shadePig(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 17, kneeZ], [x - 8, 5, Math.min(kneeZ, footZ) - 8], [x + 8, 21, Math.max(kneeZ, footZ) + 8], ({ limb }) => {
      limb(
        [
          { x, y: 18, z: kneeZ, rxLat: 4.6, rxMed: 4.4, rFront: 4.8, rBack: 4.9 },
          { x, y: 12, z: (kneeZ + footZ) * 0.5, rxLat: 4.2, rxMed: 4.1, rFront: 4.4, rBack: 4.6 },
          { x, y: 8, z: footZ, rxLat: 4.3, rxMed: 4.2, rFront: 4.5, rBack: 4.6 },
        ],
        () => ({ color: PIG.pinkMid, mat: 'hide' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 8, footZ], [x - 8, 0, footZ - 8], [x + 8, 11, footZ + 8], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 9, pasternR: 4.1, hoofRadiusX: 4.8,
        hoofLenBack: 4.4, hoofLenFront: 5.2, hoofHeight: 4, pasternFwd: 0.8,
        cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: { color: PIG.pinkShade, mat: 'hide' },
          coronet: { color: PIG.hoofEdge, mat: 'hoof' },
          hoofWall: { color: PIG.hoofDark, mat: 'hoof' },
          hoofEdge: { color: PIG.hoofEdge, mat: 'hoof' },
        },
      });
    });
  }

  const h = rigH.complete();
  h.eyeSockets = sockets;
  h.expressionSpec = EXPRESSION_SPEC;
  if (typeof h.animate === 'function' && h.joints?.pelvis && h.joints?.root) {
    const baseAnimate = h.animate.bind(h);
    const j = h.joints;
    const restPelvisY = j.pelvis.position.y;
    const restPelvisZ = j.pelvis.position.z;
    const clampVal = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
    const clampGroundClearance = (minClearM = 0.004) => {
      const rY = j.root.position.y;
      const pY = j.pelvis.position.y;
      const pRx = j.pelvis.rotation.x;
      const tRx = j.torso ? j.torso.rotation.x : 0;
      const a0 = pRx + tRx;
      const c0 = Math.cos(a0);
      const s0 = Math.sin(a0);
      const cp = Math.cos(pRx);
      const sp = Math.sin(pRx);

      // Analytical hoof-bottom world Y estimates
      const legMinY = (u, l, f, dy, dz, baseA, baseC, baseS) => {
        if (!u || !l) return Infinity;
        const yHip = rY + pY + dy * baseC - dz * baseS;
        const a1 = baseA + u.rotation.x;
        const a2 = a1 + l.rotation.x;
        const a3 = a2 + (f ? f.rotation.x : 0);
        const yKnee = yHip - 0.1125 * Math.cos(a1);
        const yAnkle = yKnee - 0.1125 * Math.cos(a2);
        return yAnkle - 0.052 * Math.cos(a3);
      };

      let minY = Math.min(
        legMinY(j.leg_FL_upper, j.leg_FL_lower, j.hoof_FL, -0.125, 0.425, a0, c0, s0),
        legMinY(j.leg_FR_upper, j.leg_FR_lower, j.hoof_FR, -0.125, 0.425, a0, c0, s0),
        legMinY(j.leg_BL_upper, j.leg_BL_lower, j.hoof_BL, -0.125, -0.050, pRx, cp, sp),
        legMinY(j.leg_BR_upper, j.leg_BR_lower, j.hoof_BR, -0.125, -0.050, pRx, cp, sp),
      );

      // Analytical snout/chin world Y estimate so head-dip clips never sink nose below y=0
      if (j.neck_0 && j.head) {
        const yNeck = rY + pY + 0.025 * c0 - 0.55 * s0;
        const aN = a0 + j.neck_0.rotation.x;
        const aH = aN + j.head.rotation.x;
        const yHead = yNeck - 0.05 * Math.sin(aN);
        const ySnout = yHead - 0.32 * Math.sin(aH) - 0.068 * Math.cos(aH);
        if (ySnout < minY) minY = ySnout;
      }

      if (minY < minClearM) {
        j.pelvis.position.y += minClearM - minY;
      }
    };

    h.animate = function animatePig(t, clip = 'idle', params) {
      baseAnimate(t, clip, params);
      const name = String(clip || 'idle').toLowerCase();
      const tt = Number.isFinite(t) ? t : 0;

      if (name === 'graze') {
        if (j.neck_0) j.neck_0.rotation.x = clampVal(j.neck_0.rotation.x, -0.22, 0.24);
        if (j.head) j.head.rotation.x = clampVal(j.head.rotation.x, -0.18, 0.22);
        if (j.leg_FL_upper) j.leg_FL_upper.rotation.x = clampVal(j.leg_FL_upper.rotation.x, -0.24, 0.24);
        if (j.leg_FR_upper) j.leg_FR_upper.rotation.x = clampVal(j.leg_FR_upper.rotation.x, -0.24, 0.24);
        if (j.leg_FL_lower) j.leg_FL_lower.rotation.x = clampVal(j.leg_FL_lower.rotation.x, 0, 0.42);
        if (j.leg_FR_lower) j.leg_FR_lower.rotation.x = clampVal(j.leg_FR_lower.rotation.x, 0, 0.42);
        if (j.pelvis.position.y < restPelvisY) j.pelvis.position.y = restPelvisY;
        clampGroundClearance(0.004);
      } else if (name === 'backstep') {
        // Smooth, C1-continuous cautious reverse-trot cycle eliminating pop & sink
        const phase = tt * Math.PI * 2.2;
        const sA = Math.sin(phase);
        const sB = Math.sin(phase + Math.PI);
        const lA = Math.max(0, Math.sin(phase + 0.5));
        const lB = Math.max(0, Math.sin(phase + Math.PI + 0.5));
        const bob = Math.abs(Math.sin(phase)) * 0.012;
        j.pelvis.position.y = restPelvisY + bob;
        j.pelvis.position.z = restPelvisZ - (0.02 + 0.015 * Math.sin(phase * 0.5));
        j.pelvis.rotation.x = 0.015 * Math.sin(phase);
        if (j.torso) j.torso.rotation.x = -0.012 * Math.sin(phase);
        if (j.neck_0) j.neck_0.rotation.x = -0.04 + 0.025 * Math.cos(phase);
        if (j.head) j.head.rotation.x = 0.03 - 0.02 * Math.cos(phase);
        if (j.leg_FL_upper) j.leg_FL_upper.rotation.x = 0.20 * sA;
        if (j.leg_FR_upper) j.leg_FR_upper.rotation.x = 0.20 * sB;
        if (j.leg_BL_upper) j.leg_BL_upper.rotation.x = 0.18 * sB;
        if (j.leg_BR_upper) j.leg_BR_upper.rotation.x = 0.18 * sA;
        if (j.leg_FL_lower) j.leg_FL_lower.rotation.x = 0.18 * lA;
        if (j.leg_FR_lower) j.leg_FR_lower.rotation.x = 0.18 * lB;
        if (j.leg_BL_lower) j.leg_BL_lower.rotation.x = -0.18 * lB;
        if (j.leg_BR_lower) j.leg_BR_lower.rotation.x = -0.18 * lA;
        if (j.hoof_FL) j.hoof_FL.rotation.x = -0.10 * sA;
        if (j.hoof_FR) j.hoof_FR.rotation.x = -0.10 * sB;
        if (j.hoof_BL) j.hoof_BL.rotation.x = -0.08 * sB;
        if (j.hoof_BR) j.hoof_BR.rotation.x = -0.08 * sA;
        clampGroundClearance(0.004);
      } else if (name === 'attack' || name === 'attack_charge') {
        // Smooth, grounded pig headbutt/charge arc (no 78cm jump or 14cm frame pop)
        const u = ((tt % 1.0) + 1.0) % 1.0;
        const smooth = (x) => {
          const c = clampVal(x, 0, 1);
          return c * c * (3 - 2 * c);
        };
        let env;
        if (u < 0.35) {
          env = -0.45 * smooth(u / 0.35); // smooth wind-up crouch back
        } else if (u < 0.62) {
          env = -0.45 + 1.45 * smooth((u - 0.35) / 0.27); // smooth forward headbutt lunge
        } else {
          env = 1.0 - smooth((u - 0.62) / 0.38); // smooth recovery to rest
        }
        const hop = Math.max(0, Math.sin(clampVal((u - 0.32) / 0.36, 0, 1) * Math.PI)) * 0.025;
        j.pelvis.position.z = restPelvisZ + env * 0.095;
        j.pelvis.position.y = restPelvisY + hop;
        j.pelvis.rotation.x = -env * 0.08;
        if (j.torso) j.torso.rotation.x = env * 0.03;
        if (j.neck_0) j.neck_0.rotation.x = env * 0.14;
        if (j.head) j.head.rotation.x = env * 0.16;
        if (j.leg_FL_upper) j.leg_FL_upper.rotation.x = -env * 0.22;
        if (j.leg_FR_upper) j.leg_FR_upper.rotation.x = -env * 0.22;
        if (j.leg_BL_upper) j.leg_BL_upper.rotation.x = env * 0.20;
        if (j.leg_BR_upper) j.leg_BR_upper.rotation.x = env * 0.20;
        if (j.leg_FL_lower) j.leg_FL_lower.rotation.x = Math.max(0, env * 0.24);
        if (j.leg_FR_lower) j.leg_FR_lower.rotation.x = Math.max(0, env * 0.24);
        if (j.leg_BL_lower) j.leg_BL_lower.rotation.x = -Math.max(0, -env * 0.22);
        if (j.leg_BR_lower) j.leg_BR_lower.rotation.x = -Math.max(0, -env * 0.22);
        if (j.hoof_FL) j.hoof_FL.rotation.x = 0;
        if (j.hoof_FR) j.hoof_FR.rotation.x = 0;
        if (j.hoof_BL) j.hoof_BL.rotation.x = 0;
        if (j.hoof_BR) j.hoof_BR.rotation.x = 0;
        clampGroundClearance(0.004);
      }
    };
  }
  return h;
}

export function build(idOrCtx, maybeCtx) {
  return buildVisual(typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {}));
}

export function createInstance(overrides = {}) {
  return { id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, contractVersion: CONTRACT_VERSION, voxelSizeMeters: VS, ...overrides };
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, name: '荒野花猪', nameEn: 'Wildlife Pig',
  category: 'fauna', rigCategory: 'quadruped', contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS, speciesTaxonomy: SPECIES_TAXONOMY, expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS, motionProfile, availableActions, motionFit,
  intelligenceTier, emergentActions, createInstance, build, buildVisual,
});
export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
