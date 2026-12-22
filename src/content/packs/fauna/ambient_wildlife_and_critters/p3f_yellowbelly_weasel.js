/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/p3f_yellowbelly_weasel.js
 * Wave-9B W9B-07 | Quadruped Anatomy V2 (Mustelid Surgical Rebuild)
 *
 * Asset: `c10_amb_yellowbelly_weasel`
 * Pack: `pack_c10_ambient_wildlife_and_critters`
 * Name: 黄腹小鼬鼠 / Yellow-Bellied Stone Weasel
 *
 * Authentic sleek low-slung mustelid at 0.0048m/v (~0.31m body, ~0.115m withers):
 * - Supple elongated cylindrical mustelid trunk hugging close to the ground
 * - Compact flattened carnivoran skull with short blunt muzzle and small rounded low ears
 * - Short sturdy muscled legs with solid rounded thighs and 5-toe padded paws (zero hooves)
 * - Low sweeping dark-tipped 2-segment tail and vivid golden-yellow throat/belly
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
  valueNoise3D,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c10_amb_yellowbelly_weasel';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.0048;

export const SPECIES_TAXONOMY = Object.freeze({
  class: 'mammal',
  family: 'mustelid',
  species: 'yellowbelly_weasel',
  archetype: 'quadruped',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'attack_charge', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

const WEASEL_HUES = Object.freeze({
  russetBack: 0x8a5228,
  chestnutSpine: 0x5f3618,
  amberFlank: 0xa46834,
  saffronBelly: 0xe8be4c,
  lemonThroat: 0xf4da7c,
  earRose: 0xbf8b6a,
  noseJet: 0x221814,
  tailChar: 0x261c16,
  pawSable: 0x5c371c,
  toePad: 0x2b1b12,
  irisDark: 0x28180e,
  irisBright: 0x543520,
  pupil: 0x070504,
  sclera: 0xdcd6ca,
  catchlight: 0xfffef8,
  eyelid: 0x5e3b22,
  brow: 0x422816,
});

export const EYE_PROFILE = Object.freeze({
  scheme: 'option_b_lateral',
  pupilShape: 'Round',
  irisHex: '#28180e',
  irisBrightHex: '#543520',
  pupilHex: '#070504',
  scleraHex: '#dcd6ca',
  catchlightHex: '#fffef8',
  eyelidHex: '#5e3b22',
  browHex: '#422816',
  nocturnal: false,
});
export const eyeProfile = EYE_PROFILE;

const WEASEL_HEAD_PIVOT = [0, 18, 22];
const W_EYE = Object.freeze({ x: 7, y: 20, z: 29 });

export const EYE_SOCKETS = Object.freeze(['L', 'R'].map((side, idx) => {
  const s = idx === 0 ? -1 : 1;
  const toM = (v, p) => Math.round((v - p) * VOXEL_SIZE * 10000) / 10000;
  const cx = s * (W_EYE.x - 1);
  const ox = s * W_EYE.x;
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([toM(Math.min(cx, ox), 0), toM(W_EYE.y - 1, WEASEL_HEAD_PIVOT[1]), toM(W_EYE.z - 2, WEASEL_HEAD_PIVOT[2])]),
      max: Object.freeze([toM(Math.max(cx, ox) + 1, 0), toM(W_EYE.y + 2, WEASEL_HEAD_PIVOT[1]), toM(W_EYE.z + 3, WEASEL_HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([toM(cx + 0.5, 0), toM(W_EYE.y + 0.5, WEASEL_HEAD_PIVOT[1]), toM(W_EYE.z + 0.5, WEASEL_HEAD_PIVOT[2])]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#543520',
    eyelidHex: '#5e3b22',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  });
}));
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#422816',
  lipHex: '#4a2e1e',
  backingHex: '#18100c',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('YellowbellyWeasel invalid EXPRESSION_SPEC');
}

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 2.85,
  sway: 0.028,
  lateral: 0.022,
  counter: 0.03,
  tailLag: 0.08,
  breathHz: 1.2,
  breath: 0.011,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.62], ry: [-0.55, 0.55], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.52], ry: [-0.5, 0.5], rz: [-0.22, 0.22] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.36], ry: [-0.48, 0.48], rz: [-0.26, 0.26] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.4, 0.4], ry: [-0.52, 0.52], rz: [-0.28, 0.28] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

const W_AXIS = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']), at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...W_AXIS }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']), at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...W_AXIS }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']), at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...W_AXIS }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']), at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...W_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0, 13 * VOXEL_SIZE]), ...W_AXIS }),
  ]),
});

// Sleek low-slung tubular mustelid torso at 0.0048m/v: body ~65v (0.312m), withers ~23v (0.110m)
const WEASEL_SPINE = anatomicalProfile([
  { z: -30, cy: 14.5, rx: 4.0, ryTop: 4.0, ryBot: 3.4, station: ANATOMY_STATIONS.muscular_croup },
  { z: -24, cy: 15.6, rx: 8.0, ryTop: 7.4, ryBot: 6.2, station: ANATOMY_STATIONS.muscular_croup },
  { z: -14, cy: 16.2, rx: 9.0, ryTop: 8.0, ryBot: 6.6, station: ANATOMY_STATIONS.muscular_croup },
  { z: 0, cy: 16.0, rx: 8.0, ryTop: 7.4, ryBot: 6.4, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 14, cy: 15.8, rx: 7.8, ryTop: 7.2, ryBot: 6.4, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 22, cy: 16.6, rx: 6.8, ryTop: 6.2, ryBot: 5.8, station: ANATOMY_STATIONS.chest_keel },
]);

// Compact flattened triangular carnivoran skull with SHORT blunt mustelid snout
const WEASEL_SKULL = anatomicalProfile([
  { z: 22, cy: 19.0, rx: 7.2, ryTop: 5.6, ryBot: 4.8, station: ANATOMY_STATIONS.head_cranium },
  { z: 29, cy: 19.0, rx: 6.8, ryTop: 5.2, ryBot: 4.4, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.25 },
  { z: 33, cy: 18.0, rx: 4.6, ryTop: 3.6, ryBot: 3.2, station: ANATOMY_STATIONS.head_muzzle },
  { z: 35.5, cy: 17.8, rx: 2.8, ryTop: 2.3, ryBot: 2.0, station: ANATOMY_STATIONS.head_muzzle },
]);

function paintWeaselPelt(x, y, z, vNorm = 0) {
  const bellyCutoff = 13.8 + Math.abs(x) * 0.22;
  if (vNorm < -0.42 || y < bellyCutoff) {
    return { color: z > 10 ? WEASEL_HUES.lemonThroat : WEASEL_HUES.saffronBelly, mat: 'fur' };
  }
  const nv = valueNoise3D(x * 0.25, y * 0.25, z * 0.22, 83);
  if (Math.abs(x) < 3.6 && y > 20.5) return { color: WEASEL_HUES.chestnutSpine, mat: 'fur' };
  if (nv > 0.25) return { color: WEASEL_HUES.amberFlank, mat: 'fur' };
  if (nv < -0.3) return { color: WEASEL_HUES.chestnutSpine, mat: 'fur' };
  return { color: WEASEL_HUES.russetBack, mat: 'fur' };
}

function paintMustelidPaw(point, cx, cz, halfW, lenBack, lenFwd) {
  for (let y = 0; y <= 3; y++) {
    for (let z = Math.floor(cz - lenBack); z <= Math.ceil(cz + lenFwd); z++) {
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        const dx = (x - cx) / Math.max(0.8, halfW);
        const dz = (z - (cz + (lenFwd - lenBack) * 0.3)) / Math.max(1.0, (lenBack + lenFwd) * 0.55);
        if (dx * dx + dz * dz <= (y === 3 ? 0.68 : 1.0)) {
          point(x, y, z, y === 0 ? WEASEL_HUES.toePad : WEASEL_HUES.pawSable, 'fur');
        }
      }
    }
  }
  // 5 compact carnivoran padded toes
  for (const frac of [-0.95, -0.45, 0, 0.45, 0.95]) {
    const tx = Math.round(cx + frac * halfW);
    const tz = Math.round(cz + lenFwd + (Math.abs(frac) < 0.5 ? 1.2 : 0.4));
    point(tx, 1, tz, WEASEL_HUES.pawSable, 'fur');
    point(tx, 0, tz, WEASEL_HUES.toePad, 'fur');
  }
}

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 16, 27];
  const mouth = oralSculpt(
    (z) => {
      const s = WEASEL_SKULL(Math.max(22, Math.min(35.5, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 16.5, tip: 34, baleen: false, skin: () => WEASEL_HUES.noseJet, gum: WEASEL_HUES.noseJet, palate: 0x733a33, tongue: 0xa65852 }
  );

  const rigH = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const sculpt = createAnatomicalSculptor(rigH);
  const sleekRelief = (x, y, z) => coatFlowRelief(x, y, z, 0.38, 0.2, 79);
  let sockets = EYE_SOCKETS;

  sculpt('pelvis', 'root', [0, 15, -14], [-13, 6, -34], [13, 27, 0], ({ loft, sweep }) => {
    loft(WEASEL_SPINE, -30, -2, paintWeaselPelt, { relief: sleekRelief, maxReliefPad: 1.1 });
    sweep(
      [
        { x: 0, y: 15.0, z: -27, rx: 6.4, ry: 5.8 },
        { x: 0, y: 14.5, z: -31, rx: 3.4, ry: 3.0 },
      ],
      (x, y, z) => paintWeaselPelt(x, y, z, 0),
      { capStart: true, capEnd: 'dome' }
    );
  });

  sculpt('torso', 'pelvis', [0, 16, -2], [-13, 7, -8], [13, 26, 26], ({ loft, plug }) => {
    plug(WEASEL_SPINE, -2, -1, 0.34, WEASEL_HUES.saffronBelly, 2);
    loft(WEASEL_SPINE, -2, 22, paintWeaselPelt, { relief: sleekRelief, maxReliefPad: 1.1 });
  });

  sculpt('neck_0', 'torso', [0, 17, 19], [-10, 10, 14], [10, 25, 27], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 16.6, z: 18, rx: 6.8, ry: 6.0 },
        { x: 0, y: 18.0, z: 22, rx: 6.4, ry: 5.5 },
        { x: 0, y: 18.8, z: 25, rx: 6.0, ry: 5.2 },
      ],
      (x, y, z) => paintWeaselPelt(x, y, z, (y - 17.5) / 6),
      { startCollar: { length: 3, bendRad: 0.38 }, endCollar: { length: 3, bendRad: 0.34 } }
    );
  });

  // Low sinuous 2-segment black-tipped weasel tail
  sculpt('tail_0', 'pelvis', [0, 15, -29], [-6, 8, -45], [6, 21, -26], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 14.8, z: -28, rx: 3.8, ry: 3.4 },
        { x: 0, y: 13.0, z: -36, rx: 3.3, ry: 3.0 },
        { x: 0, y: 12.2, z: -43, rx: 2.8, ry: 2.6 },
      ],
      (x, y, z) => ({ color: y < 11.2 ? WEASEL_HUES.saffronBelly : WEASEL_HUES.russetBack, mat: 'fur' }),
      { capStart: true, capEnd: true, startCollar: { length: 3, bendRad: 0.36 } }
    );
  });

  sculpt('tail_1', 'tail_0', [0, 12, -43], [-6, 8, -57], [6, 19, -40], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 12.2, z: -42, rx: 2.8, ry: 2.5 },
        { x: 0, y: 12.6, z: -49, rx: 2.4, ry: 2.2 },
        { x: 0, y: 14.2, z: -55, rx: 1.7, ry: 1.6 },
      ],
      (_x, _y, z) => ({ color: z < -48 ? WEASEL_HUES.tailChar : WEASEL_HUES.russetBack, mat: 'fur' }),
      { capStart: true, capEnd: 'dome' }
    );
  });

  sculpt('head', 'neck_0', WEASEL_HEAD_PIVOT, [-10, 13, 19], [10, 27, 38], ({ point, clear, loft, sweep }) => {
    loft(WEASEL_SKULL, 22, 35, (x, y, z) => {
      if (z >= 34 && Math.abs(x) <= 2 && y >= 17 && y <= 19) return { color: WEASEL_HUES.noseJet, mat: 'skin' };
      if (y < 16.8) return { color: WEASEL_HUES.lemonThroat, mat: 'fur' };
      return { color: y > 22 && Math.abs(x) < 4 ? WEASEL_HUES.chestnutSpine : WEASEL_HUES.russetBack, mat: 'fur' };
    }, { maxReliefPad: 0.9 });
    // Small low rounded mustelid ears + whisker pads
    for (const s of [-1, 1]) {
      sweep(
        [
          { x: s * 5.2, y: 21.8, z: 25, rx: 2.2, ry: 2.0 },
          { x: s * 6.0, y: 24.4, z: 24.5, rx: 1.6, ry: 1.5 },
        ],
        (_x, _y, z) => ({ color: z > 25.0 ? WEASEL_HUES.earRose : WEASEL_HUES.chestnutSpine, mat: 'fur' }),
        { capStart: true, capEnd: 'dome' }
      );
      sweep(
        [
          { x: s * 2.5, y: 17.2, z: 32.0, rx: 1.9, ry: 1.5 },
          { x: s * 2.2, y: 17.0, z: 34.0, rx: 1.5, ry: 1.3 },
        ],
        () => ({ color: WEASEL_HUES.lemonThroat, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
    point(0, 18, 36, WEASEL_HUES.noseJet, 'skin');
    point(-1, 18, 36, WEASEL_HUES.noseJet, 'skin');
    point(1, 18, 36, WEASEL_HUES.noseJet, 'skin');

    sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: WEASEL_HEAD_PIVOT,
      voxelSize: VOXEL_SIZE,
      eyeXAbs: W_EYE.x,
      eyeY: W_EYE.y,
      eyeZ: W_EYE.z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'Round',
      irisHex: WEASEL_HUES.irisDark,
      irisBrightHex: WEASEL_HUES.irisBright,
      pupilHex: WEASEL_HUES.pupil,
      scleraHex: WEASEL_HUES.sclera,
      catchlightHex: WEASEL_HUES.catchlight,
      eyelidHex: WEASEL_HUES.eyelid,
      browHex: WEASEL_HUES.brow,
      nocturnal: false,
    });
  });

  sculpt('jaw', 'head', jawPivot, [-5, 13, 26], [5, 18, 35], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 16.0, z: 27, rx: 3.4, ry: 1.6 },
        { x: 0, y: 15.8, z: 31, rx: 2.5, ry: 1.3 },
        { x: 0, y: 16.0, z: 33.8, rx: 1.8, ry: 1.1 },
      ],
      () => ({ color: WEASEL_HUES.lemonThroat, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  // Short sturdy muscled forelegs + padded 5-toe paws
  for (const [id, s] of [['FL', -1], ['FR', 1]]) {
    const x = s * 5.8;
    sculpt(`leg_${id}_upper`, 'torso', [x, 12, 16], [x - 5, 5, 10], [x + 5, 18, 22], ({ limb }) => {
      limb(
        [
          { x, y: 14.8, z: 16.2, rxLat: 3.2, rxMed: 2.9, rFront: 3.5, rBack: 3.6 },
          { x, y: 10.2, z: 15.2, rxLat: 2.7, rxMed: 2.5, rFront: 2.9, rBack: 3.0 },
          { x, y: 7.2, z: 15.8, rxLat: 2.4, rxMed: 2.3, rFront: 2.5, rBack: 2.6 },
        ],
        (lx, ly, lz) => paintWeaselPelt(lx, ly, lz, 0.2),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    sculpt(`leg_${id}_lower`, `leg_${id}_upper`, [x, 7, 16], [x - 4, 2, 12], [x + 4, 10, 21], ({ limb }) => {
      limb(
        [
          { x, y: 7.8, z: 16.0, rxLat: 2.3, rxMed: 2.2, rFront: 2.4, rBack: 2.5 },
          { x, y: 5.0, z: 17.0, rxLat: 2.1, rxMed: 2.0, rFront: 2.2, rBack: 2.2 },
          { x, y: 2.6, z: 17.6, rxLat: 2.1, rxMed: 2.0, rFront: 2.2, rBack: 2.2 },
        ],
        () => ({ color: WEASEL_HUES.pawSable, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    sculpt(`paw_${id}`, `leg_${id}_lower`, [x, 3, 18], [x - 5, 0, 14], [x + 5, 5, 24], ({ point }) => {
      paintMustelidPaw(point, x, 18.0, 2.5, 1.8, 3.4);
    });
  }

  // Solid low muscled hind thighs + padded paws (ZERO boomerang gaps!)
  for (const [id, s] of [['BL', -1], ['BR', 1]]) {
    const x = s * 6.8;
    sculpt(`leg_${id}_upper`, 'pelvis', [x, 13, -17], [x - 6, 5, -26], [x + 6, 20, -9], ({ sweep, limb }) => {
      sweep(
        [
          { x: x - s * 1.0, y: 13.5, z: -16.5, rx: 4.0, ry: 5.2 },
          { x: x - s * 0.3, y: 10.5, z: -18.5, rx: 3.6, ry: 4.4 },
          { x, y: 7.6, z: -20.2, rx: 2.8, ry: 3.0 },
        ],
        (lx, ly, lz) => paintWeaselPelt(lx, ly, lz, 0.2),
        { capStart: true, capEnd: true }
      );
      limb(
        [
          { x, y: 14.0, z: -17.5, rxLat: 3.8, rxMed: 3.4, rFront: 4.8, rBack: 4.4 },
          { x, y: 9.8, z: -18.0, rxLat: 3.1, rxMed: 2.9, rFront: 3.8, rBack: 3.5 },
          { x, y: 7.2, z: -20.6, rxLat: 2.6, rxMed: 2.4, rFront: 3.0, rBack: 2.8 },
        ],
        () => ({ color: WEASEL_HUES.russetBack, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    sculpt(`leg_${id}_lower`, `leg_${id}_upper`, [x, 7, -20], [x - 5, 2, -26], [x + 5, 10, -14], ({ limb }) => {
      limb(
        [
          { x, y: 7.8, z: -20.4, rxLat: 2.5, rxMed: 2.4, rFront: 2.8, rBack: 2.6 },
          { x, y: 5.0, z: -21.4, rxLat: 2.2, rxMed: 2.1, rFront: 2.4, rBack: 2.3 },
          { x, y: 2.6, z: -19.8, rxLat: 2.2, rxMed: 2.1, rFront: 2.4, rBack: 2.3 },
        ],
        () => ({ color: WEASEL_HUES.pawSable, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    sculpt(`paw_${id}`, `leg_${id}_lower`, [x, 3, -19], [x - 5, 0, -25], [x + 5, 5, -12], ({ point }) => {
      paintMustelidPaw(point, x, -18.5, 2.6, 3.2, 4.0);
    });
  }

  const out = rigH.complete();
  out.speciesTaxonomy = SPECIES_TAXONOMY;
  out.expressionSpec = EXPRESSION_SPEC;
  out.eyeProfile = EYE_PROFILE;
  out.eyeSockets = sockets;
  out.availableActions = AVAILABLE_ACTIONS;
  out.motionProfile = MOTION_PROFILE;
  out.motionFit = MOTION_FIT;
  return out;
}

export function build(ctx = {}) { return buildVisual(ctx); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '黄腹小鼬鼠',
  nameEn: 'Yellow-Bellied Stone Weasel',
  category: 'fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  archetype: 'quadruped',
  buildVisual,
  build,
  createInstance,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  jointLimits: JOINT_LIMITS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
