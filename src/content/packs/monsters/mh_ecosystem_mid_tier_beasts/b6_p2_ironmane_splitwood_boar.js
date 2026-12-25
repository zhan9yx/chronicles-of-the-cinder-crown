/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_ironmane_splitwood_boar.js
 * Wave-9B (W9B-05) Quadruped Anatomy V2 upgrade:
 * `c11_mhb_mon_ironmane_splitwood_boar` (Iron-Mane Splitwood Tusker / 铁鬃裂木猪).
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

export const ASSET_ID = 'c11_mhb_mon_ironmane_splitwood_boar';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.014;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.16,
  moodTint: Object.freeze([0.92, 0.62, 0.2]),
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#2f3236',
  lipHex: '#3f322c',
  backingHex: '#1b1614',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('IronmaneSplitwoodBoar invalid EXPRESSION_SPEC');
}

const HEAD_PIVOT = [0, 50, 38];
const EYE_X = 10.6;
const EYE_Y = 53;
const EYE_Z = 50;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.154,
        0.028,
        0.14
      ],
      "max": [
        -0.126,
        0.07,
        0.21
      ]
    },
    "center": [
      -0.133,
      0.049,
      0.175
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#f0a626",
    "eyelidHex": "#4b5056",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.14,
        0.028,
        0.14
      ],
      "max": [
        0.168,
        0.07,
        0.21
      ]
    },
    "center": [
      0.147,
      0.049,
      0.175
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#f0a626",
    "eyelidHex": "#4b5056",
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
  strideHz: 1.85,
  sway: 0.042,
  lateral: 0.03,
  counter: 0.04,
  tailLag: 0.32,
  breathHz: 0.45,
  breath: 0.014,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.096, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.096, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.096, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.096, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.03, 0.28]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});

const PAL = Object.freeze({
  hide: 0x4b423c,
  hideDark: 0x2e2824,
  ironMane: 0x5c646c,
  ironRim: 0x828c96,
  snout: 0x625852,
  tuskBase: 0xbcb29c,
  tuskTip: 0xe6e0cf,
  hoof: 0x1a1c1e,
  irisDark: 0xc97b12,
  irisBright: 0xf7c23c,
  pupil: 0x14100c,
  sclera: 0xeee8dc,
  catchlight: 0xfff6d8,
  eyelid: 0x4b5056,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

const TORSO = anatomicalProfile([
  { z: -42, cy: 46, rx: 11, ryTop: 11, ryBot: 10 },
  { z: -26, cy: 47, rx: 17.5, ryTop: 16.5, ryBot: 16.0 },
  { z: -2, cy: 48, rx: 20.0, ryTop: 19.5, ryBot: 18.5 },
  { z: 22, cy: 52, rx: 22.0, ryTop: 23.0, ryBot: 20.5 },
  { z: 36, cy: 51, rx: 17.5, ryTop: 18.5, ryBot: 16.5 },
]);

const HEAD = anatomicalProfile([
  { z: 38, cy: 50, rx: 12.2, ryTop: 11.4, ryBot: 9.8 },
  { z: 50, cy: 49, rx: 11.6, ryTop: 10.8, ryBot: 9.4 },
  { z: 60, cy: 45, rx: 8.4, ryTop: 7.6, ryBot: 7.0 },
  { z: 68, cy: 43, rx: 6.2, ryTop: 5.5, ryBot: 5.2 },
]);

const coatRel = (x, y, z) => coatFlowRelief(x, y, z, 1.5, 0.25, 347);

function shadeIronBoar(x, y, z) {
  const h = hash3(x, y, z);
  if (z > 4 && y > 60) return { color: h > 0.55 ? PAL.ironRim : PAL.ironMane, mat: 'metallic_forged' };
  if (y < 34) return { color: PAL.hideDark, mat: 'hide' };
  return { color: h > 0.55 ? PAL.hideDark : PAL.hide, mat: 'hide' };
}

const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.22, 0.22], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.42], ry: [-0.30, 0.30], rz: [-0.14, 0.14] }),
  head: jointLimits('head', false, { rx: [-0.24, 0.38], ry: [-0.32, 0.32], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.05], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.05], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-1.05, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-1.05, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.45, 0.45], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.45, 0.45], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.45, 0.45], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.45, 0.45], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
});

function buildIronmaneRig(assetId = ASSET_ID, ctx = {}) {
  const jawPivot = [0, 44, 48];
  const mouth = oralSculpt(
    (z) => {
      const s = HEAD(Math.max(38, Math.min(68, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 44.5, tip: 66, baleen: false, skin: () => PAL.hideDark, gum: PAL.snout, palate: 0x5c2c34, tongue: 0xa4525c }
  );

  const rigH = rig(assetId, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 47, -22], [-26, 26, -48], [26, 68, 4], ({ loft, point }) => {
    loft(TORSO, -42, -2, shadeIronBoar, { relief: coatRel, maxReliefPad: 1.8 });
    const sF = TORSO(-2);
    const cyF = sF.cy ?? sF[0] ?? 48;
    const rxF = sF.rx ?? sF[1] ?? 18;
    const ryF = sF.ryTop ?? sF.ry ?? sF[2] ?? 17;
    for (let step = 1; step <= 4; step++) {
      const zc = -2 + step;
      const sc = Math.sqrt(Math.max(0.08, 1 - (step / 4.4) ** 2));
      const rrx = Math.max(1, rxF * sc);
      const rry = Math.max(1, ryF * sc);
      for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx++) {
        for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy++) {
          if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
            point(dx, Math.round(cyF + dy), zc, PAL.hideDark, 'hide');
          }
        }
      }
    }
  });

  part('torso', 'pelvis', [0, 49, -2], [-28, 26, -14], [28, 86, 40], ({ loft, plug, sweep }) => {
    plug(TORSO, -2, -1, 0.35, PAL.hideDark, 2);
    loft(TORSO, -2, 36, shadeIronBoar, { relief: coatRel, maxReliefPad: 2.0 });
    // Jagged metallic iron-mane dorsal crest
    for (const sp of [
      { z: 30, y0: 71, y1: 83, r: 3.8 },
      { z: 20, y0: 70, y1: 82, r: 3.5 },
      { z: 10, y0: 66, y1: 77, r: 3.2 },
      { z: 0, y0: 63, y1: 72, r: 2.8 },
    ]) {
      sweep(
        [
          { x: 0, y: sp.y0, z: sp.z, rx: sp.r, ry: sp.r },
          { x: 0, y: sp.y1, z: sp.z - 4, rx: 1.2, ry: 1.2 },
        ],
        (x, y) => ({ color: y > (sp.y0 + sp.y1) * 0.5 ? PAL.ironRim : PAL.ironMane, mat: 'metallic_forged' }),
        { capStart: true, capEnd: true }
      );
    }
  });

  part('neck_0', 'torso', [0, 51, 32], [-20, 32, 22], [20, 72, 46], ({ sweep, point }) => {
    sweep(
      [
        { x: 0, y: 51, z: 30, rx: 16.5, ry: 16.5 },
        { x: 0, y: 50, z: 40, rx: 13.0, ry: 12.2 },
      ],
      (x, y) => ({ color: y > 59 ? PAL.ironMane : PAL.hide, mat: y > 59 ? 'metallic_forged' : 'hide' }),
      { startCollar: { length: 4, bendRad: 0.35 }, endCollar: { length: 4, bendRad: 0.32 }, capStart: true, capEnd: true }
    );
    for (let step = 1; step <= 4; step++) {
      const zc = 27 - step;
      const sc = Math.sqrt(Math.max(0.08, 1 - (step / 4.4) ** 2));
      const rrx = Math.max(1, 14.5 * sc);
      const rry = Math.max(1, 14.5 * sc);
      for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx++) {
        for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy++) {
          if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
            point(dx, Math.round(51 + dy), zc, PAL.hideDark, 'hide');
          }
        }
      }
    }
  });

  part('head', 'neck_0', HEAD_PIVOT, [-16, 36, 34], [16, 66, 72], ({ point, clear, loft }) => {
    loft(HEAD, 38, 68, (x, y, z) => ({
      color: z > 63 ? PAL.snout : (y > 57 && z < 56 ? PAL.ironRim : hash3(x, y, z) > 0.5 ? PAL.hideDark : PAL.hide),
      mat: y > 57 && z < 56 ? 'metallic_forged' : 'hide',
    }), { maxReliefPad: 1.5 });
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VOXEL_SIZE,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: PAL.irisDark, irisBrightHex: PAL.irisBright,
      pupilHex: PAL.pupil, scleraHex: PAL.sclera,
      catchlightHex: PAL.catchlight, eyelidHex: PAL.eyelid,
      browHex: PAL.ironMane, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-10, 34, 44], [10, 50, 68], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 42, z: 48, rx: 7.0, ry: 3.4 },
        { x: 0, y: 41, z: 58, rx: 5.5, ry: 2.7 },
        { x: 0, y: 40.5, z: 65, rx: 4.4, ry: 2.2 },
      ],
      () => ({ color: PAL.hideDark, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    // Giant sweeping splitwood tusks
    part(`tusk_${side}`, 'head', [s * 6, 41, 60], [s < 0 ? -24 : 2, 36, 52], [s < 0 ? -2 : 24, 64, 84], ({ sweep }) => {
      sweep(
        [
          { x: s * 6, y: 41, z: 60, rx: 2.8, ry: 2.8 },
          { x: s * 13, y: 43, z: 65, rx: 2.4, ry: 2.4 },
          { x: s * 18, y: 49, z: 72, rx: 1.8, ry: 1.8 },
          { x: s * 16, y: 58, z: 76, rx: 1.1, ry: 1.1 },
        ],
        (x, y) => ({ color: y > 50 ? PAL.tuskTip : PAL.tuskBase, mat: 'horn' }),
        { capStart: true, capEnd: true }
      );
    });

    part(`ear_${side}`, 'head', [s * 10, 58, 42], [s < 0 ? -20 : 6, 52, 36], [s < 0 ? -6 : 20, 70, 48], ({ sweep }) => {
      sweep(
        [
          { x: s * 10, y: 58, z: 42, rx: 2.6, ry: 2.6 },
          { x: s * 13, y: 63, z: 40, rx: 1.8, ry: 1.8 },
        ],
        () => ({ color: PAL.ironMane, mat: 'hide' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  part('tail_0', 'pelvis', [0, 45, -40], [-7, 22, -52], [7, 52, -34], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 46, z: -38, rx: 2.4, ry: 2.4 },
        { x: 0, y: 36, z: -45, rx: 1.8, ry: 1.8 },
        { x: 0, y: 27, z: -47, rx: 2.6, ry: 2.6 },
      ],
      (x, y) => ({ color: y < 34 ? PAL.ironMane : PAL.hideDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 20, midZ: 17, kneeZ: 18, footZ: 19, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 20, midZ: 17, kneeZ: 18, footZ: 19, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -24, midZ: -28, kneeZ: -27, footZ: -24, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -24, midZ: -28, kneeZ: -27, footZ: -24, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of limbs) {
    const x = s * 13;
    part(`leg_${id}_upper`, parent, [x, 40, topZ], [x - 11, 18, Math.min(topZ, midZ) - 11], [x + 11, 50, Math.max(topZ, midZ) + 11], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 43, z: topZ, rxLat: 7.4, rxMed: 6.6, rFront: 7.8, rBack: 8.0 },
            { x, y: 32, z: midZ + 1, rxLat: 5.8, rxMed: 5.2, rFront: 6.0, rBack: 6.2 },
            { x, y: 22, z: kneeZ, rxLat: 4.8, rxMed: 4.4, rFront: 4.8, rBack: 5.0 },
          ]
          : [
            { x, y: 42, z: topZ, rxLat: 8.0, rxMed: 7.2, rFront: 8.4, rBack: 8.6 },
            { x, y: 31, z: midZ + 1, rxLat: 5.9, rxMed: 5.3, rFront: 6.2, rBack: 6.4 },
            { x, y: 22, z: kneeZ, rxLat: 4.9, rxMed: 4.5, rFront: 4.9, rBack: 5.1 },
          ],
        (lx, ly) => ({ color: front && ly > 34 ? PAL.ironMane : PAL.hide, mat: front && ly > 34 ? 'metallic_forged' : 'hide' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 22, kneeZ], [x - 9, 5, Math.min(kneeZ, footZ) - 9], [x + 9, 26, Math.max(kneeZ, footZ) + 9], ({ limb }) => {
      limb(
        [
          { x, y: 23, z: kneeZ, rxLat: 4.6, rxMed: 4.4, rFront: 4.6, rBack: 4.8 },
          { x, y: 15, z: (kneeZ + footZ) * 0.5, rxLat: 4.3, rxMed: 4.1, rFront: 4.3, rBack: 4.5 },
          { x, y: 10, z: footZ, rxLat: 4.4, rxMed: 4.2, rFront: 4.4, rBack: 4.6 },
        ],
        () => ({ color: PAL.hideDark, mat: 'hide' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 9, 0, footZ - 9], [x + 9, 13, footZ + 9], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 4.8,
        hoofRadiusX: 6.2, hoofLenBack: 5.6, hoofLenFront: 6.4, hoofHeight: 5,
        pasternFwd: 0.7, cloven: true, dewclaws: true,
        horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: { color: PAL.hideDark, mat: 'hide' },
          coronet: { color: PAL.hoof, mat: 'hoof' },
          hoofWall: { color: PAL.hoof, mat: 'hoof' },
          hoofEdge: { color: PAL.hoof, mat: 'hoof' },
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

export function buildVisual(ctx = {}) { return buildIronmaneRig(ASSET_ID, ctx); }
export function build(ctx = {}) { return buildIronmaneRig(ASSET_ID, ctx); }
export function createInstance(ctx = {}) { return buildIronmaneRig(ASSET_ID, ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '铁鬃裂木猪',
  nameEn: 'Iron-Mane Splitwood Tusker',
  domain: 'monsters',
  rigCategory: 'quadruped',
  sizeTier: 'large',
  voxelSizeMeters: VOXEL_SIZE,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
