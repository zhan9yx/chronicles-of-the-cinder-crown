/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/p3f_redtail_squirrel.js
 * Wave-9B W9B-07 | Quadruped Anatomy V2 (Canopy Red-Tailed Squirrel Rebuild)
 *
 * Asset: `c10_amb_redtail_squirrel`
 * Pack: `pack_c10_ambient_wildlife_and_critters`
 * Name: 红尾大松鼠 / Red-Tailed Canopy Squirrel
 *
 * Compact arboreal sciurid at 0.0045m/v (~0.25m body, ~0.14m crouched withers):
 * - Rounded cheek-pouch rodent face with short blunt dark nose button (zero fox snout)
 * - Dramatic 2-bone high-arching bushy fox-red plume tail curling forward over back
 * - Solid crouched rounded haunches and nimble splayed clawed arboreal paws (zero hooves)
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
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c10_amb_redtail_squirrel';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.0045;

const CANOPY_PAL = Object.freeze({
  barkBrown: 0x694930,
  warmRusset: 0x96572c,
  plumeCrimson: 0xbe4622,
  plumeOrange: 0xdf662b,
  plumeTipGold: 0xef9442,
  creamBelly: 0xefe7d8,
  cheekBuff: 0xc29e7a,
  earRose: 0xbc866c,
  noseButton: 0x291c16,
  pawBrown: 0x5c3e26,
  clawDark: 0x261a12,
  irisDark: 0x2d180d,
  irisBright: 0x623920,
  pupil: 0x0a0705,
  sclera: 0xe3dcd1,
  catchlight: 0xfffef8,
  eyelid: 0x5a3c26,
  brow: 0x3b2618,
});

const SQ_HEAD_PIVOT = [0, 23, 15];
const SQ_EYE = Object.freeze({ x: 8, y: 26, z: 22 });

function sqNoise(x, y, z) {
  let n = Math.imul(Math.round(x), 374761393) + Math.imul(Math.round(y), 668265263) + Math.imul(Math.round(z), 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function shadeRedtailBody(x, y, z, vNorm = 0) {
  if (vNorm < -0.52 || (y < 14 + Math.abs(x) * 0.2 && z > -20 && z < 16)) {
    return { color: CANOPY_PAL.creamBelly, mat: 'fur' };
  }
  const n = sqNoise(x, y, z);
  if (z < -12) return { color: n > 0.45 ? CANOPY_PAL.plumeCrimson : CANOPY_PAL.warmRusset, mat: 'fur' };
  if (n > 0.62) return { color: CANOPY_PAL.warmRusset, mat: 'fur' };
  return { color: CANOPY_PAL.barkBrown, mat: 'fur' };
}

function shadeRedtailHead(x, y, z) {
  if (z >= 29 && Math.abs(x) <= 2 && y >= 22 && y <= 25) return { color: CANOPY_PAL.noseButton, mat: 'fur' };
  if (y < 20.5) return { color: CANOPY_PAL.creamBelly, mat: 'fur' };
  if (z >= 23 && Math.abs(x) >= 3 && y <= 24) return { color: CANOPY_PAL.cheekBuff, mat: 'fur' };
  return { color: sqNoise(x, y, z) > 0.5 ? CANOPY_PAL.warmRusset : CANOPY_PAL.barkBrown, mat: 'fur' };
}

function sculptClawedSquirrelPaw(point, cx, cz, halfW, lenBack, lenFwd, sideSign) {
  for (let y = 0; y <= 3; y++) {
    for (let z = Math.floor(cz - lenBack); z <= Math.ceil(cz + lenFwd); z++) {
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        const dx = (x - cx) / Math.max(0.8, halfW);
        const dz = (z - (cz + (lenFwd - lenBack) * 0.35)) / Math.max(1.0, (lenBack + lenFwd) * 0.55);
        if (dx * dx + dz * dz <= (y === 3 ? 0.72 : 1.0)) {
          point(x, y, z, y === 0 ? CANOPY_PAL.clawDark : CANOPY_PAL.pawBrown, 'fur');
        }
      }
    }
  }
  // 4 slender splayed arboreal digits with dark little claw tips
  const offsets = [-1.0, -0.35, 0.35, 1.0];
  for (let i = 0; i < offsets.length; i++) {
    const f = offsets[i];
    const tx = Math.round(cx + f * (halfW * 0.92) + sideSign * 0.15);
    const tz = Math.round(cz + lenFwd + (Math.abs(f) < 0.5 ? 1.5 : 0.6));
    point(tx, 1, tz - 1, CANOPY_PAL.pawBrown, 'fur');
    point(tx, 0, tz - 1, CANOPY_PAL.clawDark, 'fur');
    point(tx, 1, tz, CANOPY_PAL.pawBrown, 'fur');
    point(tx, 0, tz, CANOPY_PAL.clawDark, 'fur');
    point(tx, 0, tz + 1, CANOPY_PAL.clawDark, 'plaster');
  }
}

export const SPECIES_TAXONOMY = Object.freeze({
  class: 'mammal',
  family: 'sciurid',
  species: 'redtail_squirrel',
  archetype: 'quadruped',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'attack_charge', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death',
]);
export const availableActions = AVAILABLE_ACTIONS;

export const EYE_PROFILE = Object.freeze({
  scheme: 'option_b_lateral',
  pupilShape: 'Round',
  irisHex: '#2d180d',
  irisBrightHex: '#623920',
  pupilHex: '#0a0705',
  scleraHex: '#e3dcd1',
  catchlightHex: '#fffef8',
  eyelidHex: '#5a3c26',
  browHex: '#3b2618',
  nocturnal: false,
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.031,
        0.012,
        0.0265
      ],
      "max": [
        -0.0265,
        0.027,
        0.0515
      ]
    },
    "center": [
      -0.02875,
      0.0195,
      0.039
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0045,
    "pupilShape": "Round",
    "irisHex": "#623920",
    "eyelidHex": "#5a3c26",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0395,
        0.012,
        0.0265
      ],
      "max": [
        0.044,
        0.027,
        0.0515
      ]
    },
    "center": [
      0.04175,
      0.0195,
      0.039
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0045,
    "pupilShape": "Round",
    "irisHex": "#623920",
    "eyelidHex": "#5a3c26",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#3b2618',
  lipHex: '#5c3c2e',
  backingHex: '#1a110c',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('RedtailSquirrel invalid EXPRESSION_SPEC');
}

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 2.9,
  sway: 0.025,
  lateral: 0.018,
  counter: 0.028,
  tailLag: 0.09,
  breathHz: 1.25,
  breath: 0.014,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});
export const motionProfile = MOTION_PROFILE;

const REF_AXIS = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']), at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...REF_AXIS }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']), at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...REF_AXIS }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']), at: Object.freeze([0, -4 * VOXEL_SIZE, 3 * VOXEL_SIZE]), ...REF_AXIS }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']), at: Object.freeze([0, -4 * VOXEL_SIZE, 3 * VOXEL_SIZE]), ...REF_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0, 15 * VOXEL_SIZE]), ...REF_AXIS }),
  ]),
});
export const motionFit = MOTION_FIT;

export const JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.42, 0.58], ry: [-0.48, 0.48], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.52], ry: [-0.48, 0.48], rz: [-0.22, 0.22] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.34], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.42, 0.42], ry: [-0.46, 0.46], rz: [-0.3, 0.3] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.46, 0.46], ry: [-0.5, 0.5], rz: [-0.34, 0.34] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

// Compact arched canopy squirrel torso at 0.0045m/v: body ~56v (0.252m), withers ~31v (0.140m)
const SQUIRREL_TRUNK = anatomicalProfile([
  { z: -26, cy: 19.0, rx: 4.5, ryTop: 4.4, ryBot: 3.8, station: ANATOMY_STATIONS.muscular_croup },
  { z: -21, cy: 20.5, rx: 9.8, ryTop: 9.2, ryBot: 8.0, station: ANATOMY_STATIONS.muscular_croup },
  { z: -12, cy: 21.8, rx: 11.4, ryTop: 10.4, ryBot: 9.2, station: ANATOMY_STATIONS.muscular_croup },
  { z: -2, cy: 21.6, rx: 10.2, ryTop: 9.6, ryBot: 8.6, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 8, cy: 20.4, rx: 9.8, ryTop: 9.0, ryBot: 8.2, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 16, cy: 20.4, rx: 7.4, ryTop: 7.0, ryBot: 6.6, station: ANATOMY_STATIONS.chest_keel },
]);

// Rounded squirrel skull with plump cheeks and short blunt button snout
const SQUIRREL_SKULL = anatomicalProfile([
  { z: 15, cy: 24.4, rx: 8.2, ryTop: 7.2, ryBot: 6.0, station: ANATOMY_STATIONS.head_cranium },
  { z: 22, cy: 25.0, rx: 8.2, ryTop: 7.0, ryBot: 5.8, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.18 },
  { z: 27, cy: 23.6, rx: 5.6, ryTop: 4.6, ryBot: 4.0, station: ANATOMY_STATIONS.head_muzzle },
  { z: 30, cy: 23.2, rx: 3.0, ryTop: 2.6, ryBot: 2.2, station: ANATOMY_STATIONS.head_muzzle },
]);

const furFlow = (x, y, z) => coatFlowRelief(x, y, z, 0.55, 0.22, 67);

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 21, 21];
  const mouth = oralSculpt(
    (z) => {
      const s = SQUIRREL_SKULL(Math.max(15, Math.min(30, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 21.4, tip: 29, baleen: false, skin: () => CANOPY_PAL.noseButton, gum: CANOPY_PAL.noseButton, palate: 0x6e3f38, tongue: 0xa65c5c }
  );

  const rigH = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const _w13HexLut = new Map([
    [CANOPY_PAL.noseButton, 'skin_living'],
    [CANOPY_PAL.earRose, 'skin_living'],
    [CANOPY_PAL.clawDark, 'plaster'],
    [CANOPY_PAL.creamBelly, 'fur'],
    [CANOPY_PAL.cheekBuff, 'fur'],
    [CANOPY_PAL.barkBrown, 'fur'],
    [CANOPY_PAL.warmRusset, 'fur'],
    [CANOPY_PAL.plumeCrimson, 'fur'],
    [CANOPY_PAL.plumeOrange, 'fur'],
    [CANOPY_PAL.plumeTipGold, 'fur'],
    [CANOPY_PAL.pawBrown, 'fur'],
  ]);
  _i6w13WrapRigMaterials(rigH, 'fur', (bn, p) => {
    const rgb = (p.r << 16) | (p.g << 8) | p.b;
    if (/claw|nail|tooth|teeth/i.test(bn)) return 'plaster';
    if (/acorn|nut/i.test(bn)) return p.lum > 130 ? 'timber' : 'scale';
    if (rgb === CANOPY_PAL.earRose) return 'skin_living';
    if (rgb === CANOPY_PAL.noseButton && /head|nose|snout/i.test(bn)) return 'skin_living';
    if (_w13HexLut.has(rgb)) return _w13HexLut.get(rgb);
    return 'fur';
  });

  const bonePart = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  bonePart('pelvis', 'root', [0, 20, -12], [-16, 9, -30], [16, 35, 0], ({ loft, sweep }) => {
    loft(SQUIRREL_TRUNK, -26, -2, shadeRedtailBody, { relief: furFlow, maxReliefPad: 1.4 });
    sweep(
      [
        { x: 0, y: 19.5, z: -23, rx: 7.2, ry: 6.6 },
        { x: 0, y: 19.2, z: -27, rx: 3.6, ry: 3.2 },
      ],
      (x, y, z) => shadeRedtailBody(x, y, z, 0),
      { capStart: true, capEnd: 'dome' }
    );
  });

  bonePart('torso', 'pelvis', [0, 21, -2], [-15, 10, -8], [15, 34, 21], ({ loft, plug }) => {
    plug(SQUIRREL_TRUNK, -2, -1, 0.34, CANOPY_PAL.creamBelly, 2);
    loft(SQUIRREL_TRUNK, -2, 16, shadeRedtailBody, { relief: furFlow, maxReliefPad: 1.4 });
  });

  bonePart('neck_0', 'torso', [0, 21, 14], [-11, 14, 10], [11, 31, 22], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 20.6, z: 13, rx: 7.4, ry: 6.8 },
        { x: 0, y: 22.8, z: 16.5, rx: 6.8, ry: 6.2 },
        { x: 0, y: 24.4, z: 19, rx: 6.4, ry: 5.8 },
      ],
      (x, y, z) => shadeRedtailBody(x, y, z, (y - 21) / 7),
      { startCollar: { length: 3, bendRad: 0.34 }, endCollar: { length: 3, bendRad: 0.32 } }
    );
  });

  // 2-segment dramatic arched bushy fox-red canopy plume tail
  bonePart('tail_0', 'pelvis', [0, 22, -23], [-12, 14, -44], [12, 46, -18], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 21.5, z: -22, rx: 5.4, ry: 5.2 },
        { x: 0, y: 29.0, z: -33, rx: 7.6, ry: 7.0 },
        { x: 0, y: 41.0, z: -38, rx: 8.6, ry: 8.0 },
      ],
      (x, y, z) => ({
        color: sqNoise(x, y, z) > 0.55 ? CANOPY_PAL.plumeOrange : CANOPY_PAL.plumeCrimson,
        mat: 'fur',
      }),
      { capEnd: true, startCollar: { length: 4, bendRad: 0.38 }, relief: furFlow, maxReliefPad: 1.6 }
    );
  });

  bonePart('tail_1', 'tail_0', [0, 41, -38], [-12, 34, -44], [12, 62, -6], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 40.5, z: -38, rx: 8.2, ry: 7.6 },
        { x: 0, y: 51.5, z: -34, rx: 8.8, ry: 8.0 },
        { x: 0, y: 56.0, z: -23, rx: 8.0, ry: 7.2 },
        { x: 0, y: 51.5, z: -13, rx: 5.2, ry: 4.8 },
      ],
      (x, y, z) => {
        if (z > -20 && y > 49) return { color: CANOPY_PAL.plumeTipGold, mat: 'fur' };
        if (y > 46 && Math.abs(x) < 5.5) return { color: CANOPY_PAL.plumeOrange, mat: 'fur' };
        return { color: CANOPY_PAL.plumeCrimson, mat: 'fur' };
      },
      { capStart: true, capEnd: 'dome', relief: furFlow, maxReliefPad: 1.6 }
    );
  });

  bonePart('head', 'neck_0', SQ_HEAD_PIVOT, [-12, 17, 12], [12, 40, 33], ({ point, clear, loft, sweep }) => {
    loft(SQUIRREL_SKULL, 15, 30, shadeRedtailHead, { maxReliefPad: 1.0 });
    // Plump rounded cheek pouches + rounded alert canopy squirrel ears
    for (const s of [-1, 1]) {
      sweep(
        [
          { x: s * 4.8, y: 22.8, z: 22, rx: 3.4, ry: 2.9 },
          { x: s * 4.2, y: 22.4, z: 26, rx: 2.6, ry: 2.3 },
        ],
        () => ({ color: CANOPY_PAL.cheekBuff, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
      sweep(
        [
          { x: s * 5.2, y: 29.8, z: 18, rx: 2.6, ry: 2.4 },
          { x: s * 6.0, y: 34.4, z: 17, rx: 2.3, ry: 1.9 },
          { x: s * 5.8, y: 37.2, z: 16.5, rx: 1.5, ry: 1.3 },
        ],
        (x, y, z) => ({ color: z > 17.6 && Math.abs(x) < 5.8 ? CANOPY_PAL.earRose : CANOPY_PAL.warmRusset, mat: 'fur' }),
        { capStart: true, capEnd: 'dome' }
      );
    }
    // Crisp dark button nose at blunt snout tip
    for (let dx = -1; dx <= 1; dx++) {
      point(dx, 24, 31, CANOPY_PAL.noseButton, 'fur');
      point(dx, 23, 31, CANOPY_PAL.noseButton, 'fur');
    }

    sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: SQ_HEAD_PIVOT,
      voxelSize: VOXEL_SIZE,
      eyeXAbs: SQ_EYE.x,
      eyeY: SQ_EYE.y,
      eyeZ: SQ_EYE.z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'Round',
      irisHex: CANOPY_PAL.irisDark,
      irisBrightHex: CANOPY_PAL.irisBright,
      pupilHex: CANOPY_PAL.pupil,
      scleraHex: CANOPY_PAL.sclera,
      catchlightHex: CANOPY_PAL.catchlight,
      eyelidHex: CANOPY_PAL.eyelid,
      browHex: CANOPY_PAL.brow,
      nocturnal: false,
    });
  });

  bonePart('jaw', 'head', jawPivot, [-6, 17, 20], [6, 23, 30], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 20.8, z: 21, rx: 4.0, ry: 1.9 },
        { x: 0, y: 20.5, z: 26, rx: 3.0, ry: 1.5 },
        { x: 0, y: 20.8, z: 28.8, rx: 2.0, ry: 1.2 },
      ],
      () => ({ color: CANOPY_PAL.creamBelly, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  // Nimble crouched forelegs + clawed paws
  for (const [id, s] of [['FL', -1], ['FR', 1]]) {
    const x = s * 6.5;
    bonePart(`leg_${id}_upper`, 'torso', [x, 16, 10], [x - 5, 7, 3], [x + 5, 22, 17], ({ limb }) => {
      limb(
        [
          { x, y: 18.5, z: 10.5, rxLat: 3.4, rxMed: 3.0, rFront: 3.6, rBack: 3.6 },
          { x, y: 13.0, z: 9.2, rxLat: 2.7, rxMed: 2.5, rFront: 2.9, rBack: 3.0 },
          { x, y: 9.0, z: 9.8, rxLat: 2.4, rxMed: 2.2, rFront: 2.5, rBack: 2.6 },
        ],
        (lx, ly, lz) => shadeRedtailBody(lx, ly, lz, 0),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    bonePart(`leg_${id}_lower`, `leg_${id}_upper`, [x, 9, 10], [x - 4, 2, 6], [x + 4, 12, 16], ({ limb }) => {
      limb(
        [
          { x, y: 9.8, z: 10.0, rxLat: 2.3, rxMed: 2.2, rFront: 2.4, rBack: 2.5 },
          { x, y: 6.2, z: 11.2, rxLat: 2.1, rxMed: 2.0, rFront: 2.2, rBack: 2.3 },
          { x, y: 3.0, z: 12.2, rxLat: 2.0, rxMed: 2.0, rFront: 2.1, rBack: 2.1 },
        ],
        () => ({ color: CANOPY_PAL.pawBrown, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    bonePart(`paw_${id}`, `leg_${id}_lower`, [x, 3, 12], [x - 5, 0, 9], [x + 5, 5, 19], ({ point }) => {
      sculptClawedSquirrelPaw(point, x, 12.2, 2.5, 1.5, 3.8, s);
    });
  }

  // Fleshy crouched muscular haunches + clawed arboreal hind feet
  for (const [id, s] of [['BL', -1], ['BR', 1]]) {
    const hx = s * 8.4;
    bonePart(`leg_${id}_upper`, 'pelvis', [hx, 17, -12], [hx - 7, 7, -24], [hx + 7, 26, -2], ({ sweep, limb }) => {
      // Full rounded squirrel haunch fusing cleanly to pelvis/flank (zero boomerang void!)
      sweep(
        [
          { x: hx - s * 1.2, y: 17.5, z: -11.5, rx: 4.8, ry: 6.8 },
          { x: hx - s * 0.4, y: 14.0, z: -13.5, rx: 4.5, ry: 6.0 },
          { x: hx, y: 10.0, z: -15.5, rx: 3.4, ry: 4.0 },
        ],
        (lx, ly, lz) => shadeRedtailBody(lx, ly, lz, 0),
        { capStart: true, capEnd: true }
      );
      limb(
        [
          { x: hx, y: 17.8, z: -13.0, rxLat: 4.4, rxMed: 4.0, rFront: 5.8, rBack: 5.2 },
          { x: hx, y: 12.5, z: -12.5, rxLat: 3.8, rxMed: 3.5, rFront: 5.0, rBack: 4.6 },
          { x: hx, y: 9.5, z: -16.2, rxLat: 3.0, rxMed: 2.8, rFront: 3.6, rBack: 3.3 },
        ],
        () => ({ color: CANOPY_PAL.warmRusset, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    bonePart(`leg_${id}_lower`, `leg_${id}_upper`, [hx, 10, -16], [hx - 5, 2, -22], [hx + 5, 13, -9], ({ limb }) => {
      limb(
        [
          { x: hx, y: 10.6, z: -16.0, rxLat: 2.9, rxMed: 2.7, rFront: 3.2, rBack: 3.0 },
          { x: hx, y: 6.8, z: -17.4, rxLat: 2.5, rxMed: 2.4, rFront: 2.8, rBack: 2.6 },
          { x: hx, y: 3.5, z: -15.4, rxLat: 2.4, rxMed: 2.3, rFront: 2.6, rBack: 2.5 },
        ],
        () => ({ color: CANOPY_PAL.pawBrown, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    bonePart(`paw_${id}`, `leg_${id}_lower`, [hx, 4, -15], [hx - 5, 0, -21], [hx + 5, 6, -5], ({ point }) => {
      sculptClawedSquirrelPaw(point, hx, -13.5, 2.7, 4.5, 5.2, s);
    });
  }

  const out = rigH.complete();
  out.speciesTaxonomy = SPECIES_TAXONOMY;
  out.expressionSpec = EXPRESSION_SPEC;
  out.eyeProfile = EYE_PROFILE;
  out.eyeSockets = EYE_SOCKETS;
  out.availableActions = AVAILABLE_ACTIONS;
  out.motionProfile = MOTION_PROFILE;
  out.motionFit = MOTION_FIT;
  return out;
}

export function build(ctx = {}) { return buildVisual(ctx); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }

export function createArchetypeMeta() {
  return Object.freeze({
    assetId: ASSET_ID,
    packId: PACK_ID,
    archetype: 'quadruped',
    speciesTaxonomy: SPECIES_TAXONOMY,
    availableActions: AVAILABLE_ACTIONS,
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '红尾大松鼠',
  nameEn: 'Red-Tailed Canopy Squirrel',
  category: 'fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  archetype: 'quadruped',
  buildVisual,
  build,
  createInstance,
  createArchetypeMeta,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  limits: JOINT_LIMITS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;


function _i6w13RgbProps(col) {
  const c = (col >>> 0) & 0xffffff;
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const sat = mx > 0 ? (mx - mn) / mx : 0;
  return { r, g, b, lum, sat };
}

function _i6w13WrapRigMaterials(rigObj, primaryMat, classify) {
  if (!rigObj || typeof rigObj.bone !== 'function') return;
  const origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (typeof sculpt !== 'function') {
      return origBone(name, parent, origin, dims, anchor, sculpt);
    }
    return origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primaryMat];
        g._matIndexByKey = new Map([[primaryMat, 1]]);
      }
      sculpt(g, ...rest);
      if (!g || !g.cells || typeof g._resolveMatId !== 'function') return;
      const bn = String(name || '');
      const cells = g.cells;
      const sx = g.dimX ?? g.sx ?? 1;
      const sy = g.dimY ?? g.sy ?? 1;
      const sz = g.dimZ ?? g.sz ?? 1;
      const strideY = g._strideY ?? (sx * sz);
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell) continue;
        const matId = cell >>> 24;
        if (matId !== 1) continue; // Strictly preserve eye_cornea, eyelid_skin, emissive_rune, and explicit slots >= 2
        const col = cell & 0xffffff;
        const p = _i6w13RgbProps(col);
        const y = Math.floor(i / strideY);
        const rem = i - y * strideY;
        const z = Math.floor(rem / sx);
        const x = rem - z * sx;
        const nextMat = classify(bn, p, x, y, z, sx, sy, sz);
        if (nextMat && nextMat !== primaryMat) {
          const id = g._resolveMatId(nextMat);
          cells[i] = ((id & 0xff) << 24) | col;
        }
      }
    });
  };
}
