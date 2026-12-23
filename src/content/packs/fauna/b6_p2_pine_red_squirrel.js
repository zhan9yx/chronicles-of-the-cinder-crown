/**
 * @file src/content/packs/fauna/b6_p2_pine_red_squirrel.js
 * Wave-9B W9B-08 | Quadruped Anatomy V2 (Eurasian Pine Red Squirrel Rebuild)
 *
 * Asset: `c2_fauna_pine_red_squirrel`
 * Pack: `pack_c2_fauna_natural_wildlife`
 * Name: 松林红松鼠 / Pine Red Squirrel
 *
 * Distinct perched Eurasian red squirrel at 0.0042m/v (~0.23m body, ~0.14m raised withers):
 * - Upright poised perched posture with snowy-white throat/chest bib
 * - Iconic tall dark-mahogany articulated ear tufts (`ear_L`, `ear_R`)
 * - Vertical S-curved fluffy copper-mahogany plume tail with Voronoi fur tuft texture
 * - Blunt rounded squirrel muzzle, solid tucked haunches, clawed paws (zero hooves)
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
  woolLockField,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_fauna_pine_red_squirrel';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE = 0.0042;

export const SPECIES_TAXONOMY = Object.freeze({
  class: 'mammal',
  family: 'sciurid',
  species: 'pine_red_squirrel',
  archetype: 'quadruped',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'attack_charge', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

const PINE_PAL = Object.freeze({
  auburn: 0xa44122,
  mahogany: 0x6c2612,
  copperLight: 0xc95f32,
  snowBib: 0xf4efe5,
  tuftChar: 0x45170b,
  earShell: 0xcf947a,
  noseDark: 0x261a14,
  pawRust: 0x762e18,
  clawTip: 0x241510,
  irisDark: 0x2b170e,
  irisBright: 0x5c341f,
  pupil: 0x090604,
  sclera: 0xe6dfd3,
  catchlight: 0xfffef8,
  eyelid: 0x6f2e18,
  brow: 0x4c1e0f,
});

export const EYE_PROFILE = Object.freeze({
  scheme: 'option_b_lateral',
  pupilShape: 'Round',
  irisHex: '#2b170e',
  irisBrightHex: '#5c341f',
  pupilHex: '#090604',
  scleraHex: '#e6dfd3',
  catchlightHex: '#fffef8',
  eyelidHex: '#6f2e18',
  browHex: '#4c1e0f',
  nocturnal: false,
});
export const eyeProfile = EYE_PROFILE;

const PINE_HEAD_PIVOT = [0, 27, 14];
const PINE_EYE_POS = Object.freeze([8, 30, 21]);

function makePineSocket(side, dir) {
  const toM = (v, p) => Math.round((v - p) * VOXEL_SIZE * 10000) / 10000;
  const cx = dir * (PINE_EYE_POS[0] - 1);
  const ox = dir * PINE_EYE_POS[0];
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([toM(Math.min(cx, ox), 0), toM(PINE_EYE_POS[1] - 1, PINE_HEAD_PIVOT[1]), toM(PINE_EYE_POS[2] - 2, PINE_HEAD_PIVOT[2])]),
      max: Object.freeze([toM(Math.max(cx, ox) + 1, 0), toM(PINE_EYE_POS[1] + 2, PINE_HEAD_PIVOT[1]), toM(PINE_EYE_POS[2] + 3, PINE_HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([toM(cx + 0.5, 0), toM(PINE_EYE_POS[1] + 0.5, PINE_HEAD_PIVOT[1]), toM(PINE_EYE_POS[2] + 0.5, PINE_HEAD_PIVOT[2])]),
    facing: Object.freeze([dir, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#5c341f',
    eyelidHex: '#6f2e18',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.0286,
        0.0132,
        0.0274
      ],
      "max": [
        -0.0236,
        0.0282,
        0.0524
      ]
    },
    "center": [
      -0.0261,
      0.0207,
      0.0399
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0042,
    "pupilShape": "Round",
    "irisHex": "#5c341f",
    "eyelidHex": "#6f2e18",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0414,
        0.0132,
        0.0274
      ],
      "max": [
        0.0464,
        0.0282,
        0.0524
      ]
    },
    "center": [
      0.0439,
      0.0207,
      0.0399
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0042,
    "pupilShape": "Round",
    "irisHex": "#5c341f",
    "eyelidHex": "#6f2e18",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#4c1e0f',
  lipHex: '#59281a',
  backingHex: '#1a0e0a',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('PineRedSquirrel invalid EXPRESSION_SPEC');
}

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 3.1,
  sway: 0.024,
  lateral: 0.018,
  counter: 0.026,
  tailLag: 0.085,
  breathHz: 1.3,
  breath: 0.013,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.42, 0.58], ry: [-0.5, 0.5], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.54], ry: [-0.48, 0.48], rz: [-0.22, 0.22] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.34], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.32, 0.32], ry: [-0.3, 0.3], rz: [-0.28, 0.28] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.32, 0.32], ry: [-0.3, 0.3], rz: [-0.28, 0.28] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.4, 0.4], ry: [-0.45, 0.45], rz: [-0.28, 0.28] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

const PINE_FRAME = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']), at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...PINE_FRAME }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']), at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...PINE_FRAME }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']), at: Object.freeze([0, -4 * VOXEL_SIZE, 3 * VOXEL_SIZE]), ...PINE_FRAME }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']), at: Object.freeze([0, -4 * VOXEL_SIZE, 3 * VOXEL_SIZE]), ...PINE_FRAME }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0, 15 * VOXEL_SIZE]), ...PINE_FRAME }),
  ]),
});

// Perched alert Eurasian red squirrel spine (raised forechest + rounded rump)
const PINE_BODY = anatomicalProfile([
  { z: -25, cy: 17.5, rx: 4.2, ryTop: 4.2, ryBot: 3.6, station: ANATOMY_STATIONS.muscular_croup },
  { z: -20, cy: 19.6, rx: 9.4, ryTop: 9.2, ryBot: 7.8, station: ANATOMY_STATIONS.muscular_croup },
  { z: -11, cy: 21.8, rx: 10.8, ryTop: 10.2, ryBot: 8.8, station: ANATOMY_STATIONS.muscular_croup },
  { z: 0, cy: 23.0, rx: 9.8, ryTop: 9.4, ryBot: 8.2, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 10, cy: 23.8, rx: 9.2, ryTop: 8.8, ryBot: 8.0, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 16, cy: 24.4, rx: 7.2, ryTop: 6.8, ryBot: 6.4, station: ANATOMY_STATIONS.chest_keel },
]);

const PINE_HEAD = anatomicalProfile([
  { z: 14, cy: 28.4, rx: 7.8, ryTop: 7.0, ryBot: 5.8, station: ANATOMY_STATIONS.head_cranium },
  { z: 21, cy: 28.8, rx: 7.8, ryTop: 6.8, ryBot: 5.6, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.16 },
  { z: 26, cy: 27.6, rx: 5.2, ryTop: 4.4, ryBot: 3.8, station: ANATOMY_STATIONS.head_muzzle },
  { z: 29, cy: 27.2, rx: 2.8, ryTop: 2.4, ryBot: 2.1, station: ANATOMY_STATIONS.head_muzzle },
]);

function pineCoatShader(x, y, z, vNorm = 0) {
  const onBib = (z > 4 && y < 22 && Math.abs(x) < 6.2) || vNorm < -0.56 || (y < 14.5 && z > -15);
  if (onBib) return { color: PINE_PAL.snowBib, mat: 'fur' };
  const tuft = woolLockField(x, y, z, { amp: 0.7, lockSize: 4.4, droop: 0.2, seed: 109 });
  if (Math.abs(x) < 4.5 && y > 28) return { color: PINE_PAL.mahogany, mat: 'fur' };
  if (tuft.tuftVal > 0.25) return { color: PINE_PAL.copperLight, mat: 'fur' };
  return { color: PINE_PAL.auburn, mat: 'fur' };
}

function buildGraspingPaw(sweep, point, xPos, zBase, lenFwd, lenBack, halfW) {
  sweep(
    [
      { x: xPos, y: 1.8, z: zBase - lenBack, rx: halfW * 0.8, ry: 1.8 },
      { x: xPos, y: 1.7, z: zBase, rx: halfW, ry: 1.7 },
      { x: xPos, y: 1.4, z: zBase + lenFwd, rx: halfW * 0.95, ry: 1.4 },
    ],
    (_x, y) => ({ color: y <= 0 ? PINE_PAL.clawTip : PINE_PAL.pawRust, mat: 'fur' }),
    { capStart: true, capEnd: 'dome' }
  );
  // Crisp flat ground sole + 4 curved arboreal grasping toes
  for (let z = Math.round(zBase - lenBack); z <= Math.round(zBase + lenFwd); z++) {
    for (let dx = -Math.floor(halfW * 0.8); dx <= Math.floor(halfW * 0.8); dx++) {
      point(Math.round(xPos) + dx, 0, z, PINE_PAL.clawTip, 'fur');
    }
  }
  for (const sOff of [-2, -1, 1, 2]) {
    const tx = Math.round(xPos + sOff * (halfW * 0.45));
    const tz = Math.round(zBase + lenFwd + (Math.abs(sOff) === 1 ? 1.5 : 0.5));
    point(tx, 1, tz, PINE_PAL.pawRust, 'fur');
    point(tx, 0, tz, PINE_PAL.clawTip, 'fur');
    point(tx, 0, tz + 1, PINE_PAL.clawTip, 'horn');
  }
}

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 25, 20];
  const mouth = oralSculpt(
    (z) => {
      const s = PINE_HEAD(Math.max(14, Math.min(29, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 25.4, tip: 28, baleen: false, skin: () => PINE_PAL.noseDark, gum: PINE_PAL.noseDark, palate: 0x6e3a32, tongue: 0xa85e5e }
  );

  const rigH = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const add = createAnatomicalSculptor(rigH);
  const softCoat = (x, y, z) => woolLockField(x, y, z, { amp: 0.45, lockSize: 4.6, droop: 0.2, seed: 103 });
  let sockets = EYE_SOCKETS;

  add('pelvis', 'root', [0, 19, -11], [-15, 8, -29], [15, 34, 1], ({ loft, sweep }) => {
    loft(PINE_BODY, -25, 0, pineCoatShader, { relief: softCoat, maxReliefPad: 1.4 });
    sweep(
      [
        { x: 0, y: 18.2, z: -22, rx: 6.8, ry: 6.4 },
        { x: 0, y: 17.8, z: -26.5, rx: 3.4, ry: 3.2 },
      ],
      (x, y, z) => pineCoatShader(x, y, z, 0),
      { capStart: true, capEnd: 'dome' }
    );
  });

  add('torso', 'pelvis', [0, 23, 0], [-14, 11, -7], [14, 36, 21], ({ loft, plug }) => {
    plug(PINE_BODY, 0, -1, 0.34, PINE_PAL.snowBib, 2);
    loft(PINE_BODY, 0, 16, pineCoatShader, { relief: softCoat, maxReliefPad: 1.4 });
  });

  add('neck_0', 'torso', [0, 25, 14], [-10, 18, 10], [10, 35, 22], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 24.4, z: 13, rx: 7.0, ry: 6.6 },
        { x: 0, y: 26.8, z: 16, rx: 6.4, ry: 6.0 },
        { x: 0, y: 28.2, z: 18.5, rx: 6.0, ry: 5.6 },
      ],
      (x, y, z) => pineCoatShader(x, y, z, (y - 25) / 6),
      { startCollar: { length: 3, bendRad: 0.34 }, endCollar: { length: 3, bendRad: 0.32 } }
    );
  });

  // Tall vertical-S bottle-brush pine squirrel tail with fluffy Voronoi fur tufts
  add('tail_0', 'pelvis', [0, 21, -22], [-12, 13, -40], [12, 62, -12], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 20.5, z: -21, rx: 5.0, ry: 4.8 },
        { x: 0, y: 29.0, z: -30, rx: 7.0, ry: 6.6 },
        { x: 0, y: 42.0, z: -33, rx: 8.2, ry: 7.6 },
        { x: 0, y: 53.0, z: -29, rx: 7.4, ry: 6.8 },
        { x: 0, y: 57.5, z: -23, rx: 4.8, ry: 4.4 },
      ],
      (x, y, z) => {
        const wl = woolLockField(x, y, z, { amp: 0.9, lockSize: 4.0, droop: 0.1, seed: 141 });
        if (Math.abs(x) > 4.6 || wl.tuftVal < -0.3) return { color: PINE_PAL.mahogany, mat: 'fur' };
        if (y > 46 || wl.tuftVal > 0.35) return { color: PINE_PAL.copperLight, mat: 'fur' };
        return { color: PINE_PAL.auburn, mat: 'fur' };
      },
      {
        capStart: true,
        capEnd: 'dome',
        startCollar: { length: 4, bendRad: 0.38 },
        relief: (x, y, z) => woolLockField(x, y, z, { amp: 1.0, lockSize: 4.2, droop: 0.15, seed: 141 }),
        maxReliefPad: 1.8,
      }
    );
  });

  add('head', 'neck_0', PINE_HEAD_PIVOT, [-11, 21, 11], [11, 38, 32], ({ point, clear, loft, sweep }) => {
    loft(PINE_HEAD, 14, 29, (x, y, z) => {
      if (z >= 28 && Math.abs(x) <= 2 && y >= 26 && y <= 29) return { color: PINE_PAL.noseDark, mat: 'skin' };
      if (y < 24.6) return { color: PINE_PAL.snowBib, mat: 'fur' };
      return { color: z > 22 ? PINE_PAL.copperLight : PINE_PAL.auburn, mat: 'fur' };
    }, { maxReliefPad: 1.0 });
    // Soft puffy cheek contour + dark rounded nose button
    for (const s of [-1, 1]) {
      sweep(
        [
          { x: s * 4.5, y: 26.8, z: 21.5, rx: 3.1, ry: 2.6 },
          { x: s * 4.0, y: 26.5, z: 25.0, rx: 2.3, ry: 2.0 },
        ],
        () => ({ color: PINE_PAL.copperLight, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
    point(0, 28, 30, PINE_PAL.noseDark, 'skin');
    point(-1, 27, 30, PINE_PAL.noseDark, 'skin');
    point(0, 27, 30, PINE_PAL.noseDark, 'skin');
    point(1, 27, 30, PINE_PAL.noseDark, 'skin');

    sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: PINE_HEAD_PIVOT,
      voxelSize: VOXEL_SIZE,
      eyeXAbs: PINE_EYE_POS[0],
      eyeY: PINE_EYE_POS[1],
      eyeZ: PINE_EYE_POS[2],
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'Round',
      irisHex: PINE_PAL.irisDark,
      irisBrightHex: PINE_PAL.irisBright,
      pupilHex: PINE_PAL.pupil,
      scleraHex: PINE_PAL.sclera,
      catchlightHex: PINE_PAL.catchlight,
      eyelidHex: PINE_PAL.eyelid,
      browHex: PINE_PAL.brow,
      nocturnal: false,
    });
  });

  add('jaw', 'head', jawPivot, [-6, 21, 19], [6, 27, 29], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 24.8, z: 20, rx: 3.8, ry: 1.8 },
        { x: 0, y: 24.6, z: 25, rx: 2.8, ry: 1.5 },
        { x: 0, y: 24.8, z: 27.6, rx: 1.9, ry: 1.2 },
      ],
      () => ({ color: PINE_PAL.snowBib, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  // Iconic tall dark-tufted Eurasian pine squirrel ears (articulated)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    add(`ear_${tag}`, 'head', [s * 4.5, 34, 17], [s < 0 ? -11 : 0, 31, 11], [s < 0 ? 0 : 11, 52, 22], ({ sweep }) => {
      sweep(
        [
          { x: s * 4.5, y: 34.0, z: 17.5, rx: 2.5, ry: 2.3 },
          { x: s * 5.2, y: 39.5, z: 16.5, rx: 2.1, ry: 1.7 },
          { x: s * 5.6, y: 45.0, z: 15.5, rx: 1.3, ry: 1.1 },
          { x: s * 5.8, y: 49.5, z: 14.5, rx: 0.85, ry: 0.75 },
        ],
        (x, y, z) => {
          if (y > 41) return { color: PINE_PAL.tuftChar, mat: 'fur' };
          if (z > 16.8 && Math.abs(x) < 5.1) return { color: PINE_PAL.earShell, mat: 'skin' };
          return { color: PINE_PAL.auburn, mat: 'fur' };
        },
        { capStart: true, capEnd: 'dome' }
      );
    });
  }

  // Agile perched forelegs + grasping paws
  for (const [id, s] of [['FL', -1], ['FR', 1]]) {
    const lx = s * 6.0;
    add(`leg_${id}_upper`, 'torso', [lx, 18, 10], [lx - 5, 8, 3], [lx + 5, 25, 17], ({ limb }) => {
      limb(
        [
          { x: lx, y: 21.0, z: 10.5, rxLat: 3.2, rxMed: 2.9, rFront: 3.4, rBack: 3.5 },
          { x: lx, y: 14.5, z: 9.2, rxLat: 2.6, rxMed: 2.4, rFront: 2.8, rBack: 2.9 },
          { x: lx, y: 9.8, z: 9.8, rxLat: 2.3, rxMed: 2.1, rFront: 2.4, rBack: 2.5 },
        ],
        (x, y, z) => pineCoatShader(x, y, z, 0),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    add(`leg_${id}_lower`, `leg_${id}_upper`, [lx, 10, 10], [lx - 4, 2, 6], [lx + 4, 13, 16], ({ limb }) => {
      limb(
        [
          { x: lx, y: 10.5, z: 10.0, rxLat: 2.2, rxMed: 2.1, rFront: 2.3, rBack: 2.4 },
          { x: lx, y: 6.5, z: 11.2, rxLat: 2.0, rxMed: 1.9, rFront: 2.1, rBack: 2.2 },
          { x: lx, y: 3.0, z: 12.2, rxLat: 2.0, rxMed: 1.9, rFront: 2.1, rBack: 2.1 },
        ],
        () => ({ color: PINE_PAL.pawRust, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    add(`paw_${id}`, `leg_${id}_lower`, [lx, 3, 12], [lx - 5, 0, 9], [lx + 5, 5, 19], ({ sweep, point }) => {
      buildGraspingPaw(sweep, point, lx, 12.2, 3.6, 1.5, 2.4);
    });
  }

  // Solid crouched hind haunches + grasping hind paws
  for (const [id, s] of [['BL', -1], ['BR', 1]]) {
    const hx = s * 7.8;
    add(`leg_${id}_upper`, 'pelvis', [hx, 16, -11], [hx - 7, 7, -23], [hx + 7, 25, -1], ({ sweep, limb }) => {
      sweep(
        [
          { x: hx - s * 1.1, y: 16.5, z: -10.5, rx: 4.6, ry: 6.5 },
          { x: hx - s * 0.4, y: 13.0, z: -12.5, rx: 4.2, ry: 5.6 },
          { x: hx, y: 9.5, z: -14.8, rx: 3.2, ry: 3.8 },
        ],
        (x, y, z) => pineCoatShader(x, y, z, 0),
        { capStart: true, capEnd: true }
      );
      limb(
        [
          { x: hx, y: 17.0, z: -12.2, rxLat: 4.2, rxMed: 3.8, rFront: 5.6, rBack: 5.0 },
          { x: hx, y: 12.0, z: -11.8, rxLat: 3.6, rxMed: 3.3, rFront: 4.8, rBack: 4.4 },
          { x: hx, y: 9.0, z: -15.5, rxLat: 2.9, rxMed: 2.7, rFront: 3.4, rBack: 3.1 },
        ],
        () => ({ color: PINE_PAL.mahogany, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    add(`leg_${id}_lower`, `leg_${id}_upper`, [hx, 9, -15], [hx - 5, 2, -21], [hx + 5, 13, -9], ({ limb }) => {
      limb(
        [
          { x: hx, y: 10.0, z: -15.4, rxLat: 2.8, rxMed: 2.6, rFront: 3.1, rBack: 2.9 },
          { x: hx, y: 6.4, z: -16.8, rxLat: 2.4, rxMed: 2.3, rFront: 2.7, rBack: 2.5 },
          { x: hx, y: 3.5, z: -14.8, rxLat: 2.3, rxMed: 2.2, rFront: 2.5, rBack: 2.4 },
        ],
        () => ({ color: PINE_PAL.pawRust, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    add(`paw_${id}`, `leg_${id}_lower`, [hx, 4, -14], [hx - 5, 0, -20], [hx + 5, 6, -4], ({ sweep, point }) => {
      buildGraspingPaw(sweep, point, hx, -13.0, 4.8, 4.2, 2.6);
    });
  }

  const res = rigH.complete();
  res.speciesTaxonomy = SPECIES_TAXONOMY;
  res.expressionSpec = EXPRESSION_SPEC;
  res.eyeProfile = EYE_PROFILE;
  res.eyeSockets = EYE_SOCKETS;
  res.availableActions = AVAILABLE_ACTIONS;
  res.motionProfile = MOTION_PROFILE;
  res.motionFit = MOTION_FIT;
  return res;
}

export function build(ctx = {}) { return buildVisual(ctx); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '松林红松鼠',
  nameEn: 'Pine Red Squirrel',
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
