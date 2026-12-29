/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_prismhorn_monocular.js
 * Wave-9B (W9B-06) Quadruped Anatomy V2 upgrade:
 * `c8_end_prismhorn_monocular` (Prismhorn Monocular Beast / 晶角独目兽).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c8_end_prismhorn_monocular';
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
export const VOXEL_SIZE = 0.022;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'megafauna_pachyderm',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'ApexRegal',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.28,
  moodTint: Object.freeze([0.78, 0.56, 1.0]),
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#3c344f',
  lipHex: '#383044',
  backingHex: '#1b1624',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('PrismhornMonocular invalid EXPRESSION_SPEC');
}

const HEAD_PIVOT = [0, 74, 42];
const EYE_X = 12.6;
const EYE_Y = 78;
const EYE_Z = 54;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.286,
        0.066,
        0.22
      ],
      "max": [
        -0.242,
        0.132,
        0.33
      ]
    },
    "center": [
      -0.253,
      0.099,
      0.275
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e67aff",
    "eyelidHex": "#4b405f",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.264,
        0.066,
        0.22
      ],
      "max": [
        0.308,
        0.132,
        0.33
      ]
    },
    "center": [
      0.275,
      0.099,
      0.275
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e67aff",
    "eyelidHex": "#4b405f",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const AVAILABLE_ACTIONS = Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_charge', 'special', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.05,
  sway: 0.048,
  lateral: 0.034,
  counter: 0.04,
  tailLag: 0.36,
  breathHz: 0.32,
  breath: 0.015,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const PRISM_AVAILABLE_ACTIONS = AVAILABLE_ACTIONS;
export const PRISM_MOTION_PROFILE = MOTION_PROFILE;

export const PRISM_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.18, 0.22], ry: [-0.22, 0.22], rz: [-0.12, 0.12] }),
  head: jointLimits('head', false, { rx: [-0.28, 0.3], ry: [-0.34, 0.34], rz: [-0.16, 0.16] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.2, 0.2], ry: [-0.26, 0.26], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
});
export const JOINT_LIMITS = PRISM_JOINT_LIMITS;

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.132, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.132, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.132, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.132, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.04, 0.34]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});
export const PRISM_MOTION_FIT = MOTION_FIT;

const PAL = Object.freeze({
  hide: 0x453d56,
  hideDark: 0x2b2538,
  plate: 0x5c5172,
  prismBase: 0x8b4fe0,
  prismMid: 0xc278ff,
  prismTip: 0x88f4ff,
  gemCore: 0xffc8ff,
  pad: 0x221e2b,
  irisDark: 0x8c2cc8,
  irisBright: 0xf49eff,
  pupil: 0x120a18,
  sclera: 0xf8ecff,
  catchlight: 0xffffff,
  eyelid: 0x4b405f,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

const TORSO = anatomicalProfile([
  { z: -40, cy: 58, rx: 13, ryTop: 13, ryBot: 13 },
  { z: -22, cy: 62, rx: 22, ryTop: 20, ryBot: 20 },
  { z: 0, cy: 66, rx: 26, ryTop: 24, ryBot: 23 },
  { z: 24, cy: 71, rx: 27, ryTop: 27, ryBot: 24 },
  { z: 38, cy: 70, rx: 20, ryTop: 21, ryBot: 20 },
]);

const HEAD = anatomicalProfile([
  { z: 40, cy: 74, rx: 14.5, ryTop: 14.0, ryBot: 12.0 },
  { z: 54, cy: 74, rx: 13.5, ryTop: 13.0, ryBot: 11.2 },
  { z: 66, cy: 69, rx: 9.8, ryTop: 9.4, ryBot: 8.6 },
  { z: 74, cy: 66, rx: 7.5, ryTop: 6.8, ryBot: 6.4 },
]);

const hideRel = (x, y, z) => coatFlowRelief(x, y, z, 1.4, 0.22, 373);

function shadePrismBeast(x, y, z) {
  const h = hash3(x, y, z);
  if (y > 80 && z > 2) return { color: h > 0.55 ? PAL.plate : PAL.hide, mat: 'stone' };
  if (y < 48) return { color: PAL.hideDark, mat: 'scale' };
  return { color: h > 0.58 ? PAL.hideDark : PAL.hide, mat: 'scale' };
}

function buildPrismhornRig(assetId = ASSET_ID, ctx = {}) {
  const jawPivot = [0, 66, 50];
  const mouth = oralSculpt(
    (z) => {
      const s = HEAD(Math.max(40, Math.min(74, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 66.5, tip: 72, baleen: false, skin: () => PAL.hideDark, gum: PAL.hideDark, palate: 0x4b244e, tongue: 0xa2548e }
  );

  const rigH = rig(assetId, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: PRISM_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });
  const _origBone = rigH.bone;
  rigH.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _origBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = name.startsWith('hoof_') ? 'stone' : 'scale';
    return _origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
    });
  };

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 60, -22], [-32, 32, -46], [32, 92, -2], ({ loft }) => {
    loft(TORSO, -40, -4, shadePrismBeast, { relief: hideRel, maxReliefPad: 1.8 });
  });

  part('torso', 'pelvis', [0, 66, -4], [-34, 34, -14], [34, 112, 42], ({ loft, plug, sweep }) => {
    plug(TORSO, -4, -1, 0.35, PAL.hideDark, 2);
    loft(TORSO, -4, 38, shadePrismBeast, { relief: hideRel, maxReliefPad: 2.0 });
    // Faceted prism crystal dorsal plates
    for (const sp of [
      { z: 26, y0: 93, y1: 108, r: 4.5 },
      { z: 12, y0: 89, y1: 103, r: 3.8 },
      { z: -4, y0: 85, y1: 96, r: 3.2 },
    ]) {
      sweep(
        [
          { x: 0, y: sp.y0, z: sp.z, rx: sp.r, ry: sp.r },
          { x: 0, y: sp.y1, z: sp.z - 4, rx: 1.3, ry: 1.3 },
        ],
        (x, y) => ({ color: y > (sp.y0 + sp.y1) * 0.6 ? PAL.prismTip : PAL.prismMid, mat: 'glass' }),
        { capStart: true, capEnd: true }
      );
    }
  });

  part('neck_0', 'torso', [0, 70, 34], [-22, 48, 28], [22, 98, 48], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 70, z: 29, rx: 3.5, ry: 3.5 },
        { x: 0, y: 70, z: 31, rx: 11.5, ry: 12.0 },
        { x: 0, y: 70, z: 34, rx: 17.5, ry: 18.0 },
        { x: 0, y: 72, z: 41, rx: 15.0, ry: 15.5 },
        { x: 0, y: 73, z: 44, rx: 10.0, ry: 10.5 },
        { x: 0, y: 73, z: 46, rx: 3.5, ry: 3.5 },
      ],
      shadePrismBeast,
      { capStart: true, capEnd: true }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-20, 56, 34], [20, 118, 96], ({ point, clear, loft, sweep }) => {
    loft(HEAD, 40, 74, shadePrismBeast, { relief: hideRel, maxReliefPad: 1.4 });
    // Glowing forehead monocular prism gem
    sweep(
      [
        { x: 0, y: 80, z: 60, rx: 3.2, ry: 3.2 },
        { x: 0, y: 80, z: 65, rx: 2.0, ry: 2.0 },
      ],
      () => ({ color: PAL.gemCore, mat: 'emissive_rune' }),
      { capStart: true, capEnd: true }
    );
    // Iconic massive curved prism horn off the nasal bridge
    sweep(
      [
        { x: 0, y: 70, z: 68, rx: 5.5, ry: 5.5 },
        { x: 0, y: 76, z: 78, rx: 4.5, ry: 4.5 },
        { x: 0, y: 88, z: 86, rx: 3.3, ry: 3.3 },
        { x: 0, y: 102, z: 90, rx: 2.0, ry: 2.0 },
        { x: 0, y: 112, z: 90, rx: 1.1, ry: 1.1 },
      ],
      (x, y) => ({ color: y > 96 ? PAL.prismTip : y > 82 ? PAL.prismMid : PAL.prismBase, mat: 'glass' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VOXEL_SIZE,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: PAL.irisDark, irisBrightHex: PAL.irisBright,
      pupilHex: PAL.pupil, scleraHex: PAL.sclera,
      catchlightHex: PAL.catchlight, eyelidHex: PAL.eyelid,
      browHex: PAL.plate, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-9, 58, 46], [9, 70, 72], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 65, z: 50, rx: 6.8, ry: 3.4 },
        { x: 0, y: 63, z: 64, rx: 5.0, ry: 2.6 },
      ],
      () => ({ color: PAL.hideDark, mat: 'scale' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 12, 82, 46], [s < 0 ? -24 : 6, 76, 38], [s < 0 ? -6 : 24, 94, 52], ({ sweep }) => {
      sweep(
        [
          { x: s * 12, y: 82, z: 46, rx: 2.8, ry: 3.8 },
          { x: s * 18, y: 84, z: 43, rx: 1.8, ry: 2.8 },
        ],
        () => ({ color: PAL.plate, mat: 'scale' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  part('tail_0', 'pelvis', [0, 58, -38], [-8, 28, -52], [8, 64, -32], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 59, z: -36, rx: 3.0, ry: 3.0 },
        { x: 0, y: 45, z: -44, rx: 2.0, ry: 2.0 },
        { x: 0, y: 34, z: -46, rx: 3.2, ry: 3.2 },
      ],
      (x, y) => ({ color: y < 40 ? PAL.prismMid : PAL.hideDark, mat: y < 40 ? 'glass' : 'scale' }),
      { capStart: true, capEnd: true }
    );
  });

  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 22, midZ: 21, kneeZ: 21, footZ: 21, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 22, midZ: 21, kneeZ: 21, footZ: 21, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -22, midZ: -24, kneeZ: -24, footZ: -23, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -22, midZ: -24, kneeZ: -24, footZ: -23, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ } of limbs) {
    const x = s * 15;
    part(`leg_${id}_upper`, parent, [x, 52, topZ], [x - 13, 26, Math.min(topZ, midZ) - 13], [x + 13, 66, Math.max(topZ, midZ) + 13], ({ limb }) => {
      limb(
        [
          { x, y: 56, z: topZ, rxLat: 9.2, rxMed: 8.2, rFront: 9.6, rBack: 9.6 },
          { x, y: 42, z: midZ, rxLat: 7.6, rxMed: 7.0, rFront: 7.8, rBack: 8.0 },
          { x, y: 30, z: kneeZ, rxLat: 6.8, rxMed: 6.4, rFront: 6.8, rBack: 7.0 },
        ],
        (lx, ly, lz) => shadePrismBeast(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 30, kneeZ], [x - 11, 5, Math.min(kneeZ, footZ) - 11], [x + 11, 34, Math.max(kneeZ, footZ) + 11], ({ limb }) => {
      limb(
        [
          { x, y: 31, z: kneeZ, rxLat: 6.6, rxMed: 6.2, rFront: 6.6, rBack: 6.8 },
          { x, y: 19, z: (kneeZ + footZ) * 0.5, rxLat: 6.2, rxMed: 6.0, rFront: 6.2, rBack: 6.4 },
          { x, y: 10, z: footZ, rxLat: 6.4, rxMed: 6.2, rFront: 6.4, rBack: 6.6 },
        ],
        () => ({ color: PAL.hideDark, mat: 'scale' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 11, 0, footZ - 11], [x + 11, 14, footZ + 11], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 5.8,
        hoofRadiusX: 7.0, hoofLenBack: 6.6, hoofLenFront: 7.2, hoofHeight: 6,
        pasternFwd: 0.4, cloven: false, dewclaws: false,
        horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: { color: PAL.hideDark, mat: 'scale' },
          coronet: { color: PAL.pad, mat: 'stone' },
          hoofWall: { color: PAL.pad, mat: 'stone' },
          hoofEdge: { color: PAL.pad, mat: 'stone' },
        },
      });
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

export function buildVisual(ctx = {}) { return buildPrismhornRig(ASSET_ID, ctx); }
export function build(ctx = {}) { return buildPrismhornRig(ASSET_ID, ctx); }
export function createInstance(ctx = {}) { return buildPrismhornRig(ASSET_ID, ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '晶角独目兽',
  nameEn: 'Prismhorn Monocular Beast',
  domain: 'monsters',
  rigCategory: 'quadruped',
  sizeTier: 'huge',
  voxelSizeMeters: VOXEL_SIZE,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  limits: PRISM_JOINT_LIMITS,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
