/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_icecrown_mammoth.js
 * Wave-9B (W9B-06) Quadruped Anatomy V2 upgrade:
 * `c7_apex_icecrown_mammoth` (Icecrown Tundra Mammoth / 冰冠猛犸兽).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c7_apex_icecrown_mammoth';
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
export const VOXEL_SIZE = 0.024;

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
  nightGlow: 0.14,
  moodTint: Object.freeze([0.75, 0.88, 1.0]),
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#3b332e',
  lipHex: '#4f4640',
  backingHex: '#1f1a16',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('IcecrownMammoth invalid EXPRESSION_SPEC');
}

const HEAD_PIVOT = [0, 82, 42];
const EYE_X = 14.0;
const EYE_Y = 86;
const EYE_Z = 54;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.336,
        0.072,
        0.24
      ],
      "max": [
        -0.288,
        0.144,
        0.36
      ]
    },
    "center": [
      -0.3,
      0.108,
      0.3
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "HorizontalRect",
    "irisHex": "#9ad8ff",
    "eyelidHex": "#5a4e46",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.312,
        0.072,
        0.24
      ],
      "max": [
        0.36,
        0.144,
        0.36
      ]
    },
    "center": [
      0.324,
      0.108,
      0.3
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "HorizontalRect",
    "irisHex": "#9ad8ff",
    "eyelidHex": "#5a4e46",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const AVAILABLE_ACTIONS = Object.freeze(['idle', 'walk', 'run', 'attack', 'special', 'attack_charge', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.0,
  sway: 0.05,
  lateral: 0.036,
  counter: 0.04,
  tailLag: 0.4,
  breathHz: 0.3,
  breath: 0.016,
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
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.144, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.144, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.144, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.144, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.04, 0.36]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});

const PAL = Object.freeze({
  wool: 0x4b382e,
  woolDark: 0x2f231e,
  frost: 0xcbe4f5,
  frostMid: 0x89b3cc,
  tuskBase: 0xd0c6b0,
  tuskTip: 0xf4f0e4,
  pad: 0x2c2826,
  irisDark: 0x3b86b8,
  irisBright: 0x9ad8ff,
  pupil: 0x101820,
  sclera: 0xedf6ff,
  catchlight: 0xffffff,
  eyelid: 0x5a4e46,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

const TORSO = anatomicalProfile([
  { z: -42, cy: 62, rx: 14, ryTop: 14, ryBot: 14 },
  { z: -24, cy: 66, rx: 24, ryTop: 22, ryBot: 22 },
  { z: 0, cy: 71, rx: 28, ryTop: 26, ryBot: 25 },
  { z: 24, cy: 77, rx: 30, ryTop: 31, ryBot: 26 },
  { z: 38, cy: 77, rx: 22, ryTop: 23, ryBot: 22 },
]);

const HEAD = anatomicalProfile([
  { z: 40, cy: 82, rx: 16.0, ryTop: 17.5, ryBot: 14.0 },
  { z: 54, cy: 82, rx: 14.8, ryTop: 16.5, ryBot: 13.0 },
  { z: 64, cy: 77, rx: 10.5, ryTop: 11.0, ryBot: 9.5 },
]);

const woolRel = (x, y, z) => coatFlowRelief(x, y, z, 2.0, 0.2, 367);

function shadeMammoth(x, y, z) {
  const h = hash3(x, y, z);
  if (y > 88 && z > 8) return { color: h > 0.45 ? PAL.frost : PAL.frostMid, mat: 'wool' };
  if (y > 84 && h > 0.55) return { color: PAL.frostMid, mat: 'wool' };
  if (y < 52) return { color: PAL.woolDark, mat: 'wool' };
  return { color: h > 0.55 ? PAL.woolDark : PAL.wool, mat: 'wool' };
}

function buildMammothRig(assetId = ASSET_ID, ctx = {}) {
  const jawPivot = [0, 72, 50];
  const mouth = oralSculpt(
    (z) => {
      const s = HEAD(Math.max(40, Math.min(64, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 72.5, tip: 62, baleen: false, skin: () => PAL.woolDark, gum: PAL.woolDark, palate: 0x562a32, tongue: 0xa2545e }
  );

  const rigH = rig(assetId, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 64, -22], [-34, 34, -48], [34, 98, -2], ({ loft }) => {
    loft(TORSO, -42, -4, shadeMammoth, { relief: woolRel, maxReliefPad: 2.2 });
  });

  part('torso', 'pelvis', [0, 72, -4], [-36, 36, -16], [36, 114, 44], ({ loft, plug }) => {
    plug(TORSO, -4, -1, 0.35, PAL.woolDark, 2);
    loft(TORSO, -4, 38, shadeMammoth, { relief: woolRel, maxReliefPad: 2.4 });
  });

  part('neck_0', 'torso', [0, 78, 34], [-24, 54, 28], [24, 108, 48], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 77, z: 29, rx: 3.5, ry: 4.0 },
        { x: 0, y: 77, z: 31, rx: 12.0, ry: 13.0 },
        { x: 0, y: 77, z: 34, rx: 19.0, ry: 20.0 },
        { x: 0, y: 80, z: 41, rx: 16.5, ry: 17.5 },
        { x: 0, y: 81, z: 44, rx: 11.0, ry: 11.5 },
        { x: 0, y: 81, z: 46, rx: 3.5, ry: 3.5 },
      ],
      shadeMammoth,
      { capStart: true, capEnd: true }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-22, 16, 34], [22, 110, 90], ({ point, clear, loft, sweep }) => {
    loft(HEAD, 40, 64, shadeMammoth, { relief: woolRel, maxReliefPad: 1.6 });
    // Sweeping muscular mammoth trunk
    sweep(
      [
        { x: 0, y: 74, z: 59, rx: 8.0, ry: 7.5 },
        { x: 0, y: 60, z: 68, rx: 6.2, ry: 6.0 },
        { x: 0, y: 42, z: 72, rx: 4.8, ry: 4.8 },
        { x: 0, y: 26, z: 74, rx: 3.8, ry: 3.8 },
        { x: 0, y: 22, z: 81, rx: 3.2, ry: 3.0 },
      ],
      (x, y, z) => ({ color: y > 58 && z < 70 ? PAL.frostMid : PAL.woolDark, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VOXEL_SIZE,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: PAL.irisDark, irisBrightHex: PAL.irisBright,
      pupilHex: PAL.pupil, scleraHex: PAL.sclera,
      catchlightHex: PAL.catchlight, eyelidHex: PAL.eyelid,
      browHex: PAL.frostMid, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-10, 64, 46], [10, 76, 62], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 71, z: 50, rx: 7.0, ry: 3.5 },
        { x: 0, y: 69, z: 58, rx: 5.5, ry: 2.8 },
      ],
      () => ({ color: PAL.woolDark, mat: 'wool' }),
      { capStart: true, capEnd: true }
    );
  });

  // Huge sweeping ivory mammoth tusks arcing down, forward, and upward
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`tusk_${side}`, 'head', [s * 10, 70, 56], [s < 0 ? -36 : 4, 24, 50], [s < 0 ? -4 : 36, 92, 108], ({ sweep }) => {
      sweep(
        [
          { x: s * 10, y: 70, z: 56, rx: 4.5, ry: 4.5 },
          { x: s * 16, y: 54, z: 66, rx: 4.0, ry: 4.0 },
          { x: s * 22, y: 40, z: 80, rx: 3.2, ry: 3.2 },
          { x: s * 24, y: 42, z: 96, rx: 2.3, ry: 2.3 },
          { x: s * 19, y: 56, z: 102, rx: 1.3, ry: 1.3 },
        ],
        (x, y, z) => ({ color: z > 84 ? PAL.tuskTip : PAL.tuskBase, mat: 'horn' }),
        { capStart: true, capEnd: true }
      );
    });

    part(`ear_${side}`, 'head', [s * 14, 86, 46], [s < 0 ? -28 : 8, 72, 38], [s < 0 ? -8 : 28, 98, 52], ({ sweep }) => {
      sweep(
        [
          { x: s * 14, y: 86, z: 46, rx: 3.2, ry: 6.5 },
          { x: s * 20, y: 84, z: 42, rx: 2.0, ry: 5.5 },
        ],
        () => ({ color: PAL.woolDark, mat: 'wool' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  part('tail_0', 'pelvis', [0, 62, -40], [-8, 30, -52], [8, 68, -34], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 63, z: -38, rx: 3.2, ry: 3.2 },
        { x: 0, y: 49, z: -45, rx: 2.2, ry: 2.2 },
        { x: 0, y: 36, z: -47, rx: 3.2, ry: 3.2 },
      ],
      () => ({ color: PAL.woolDark, mat: 'wool' }),
      { capStart: true, capEnd: true }
    );
  });

  // Heavy columnar pachyderm legs (cannon >= 9v)
  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 24, midZ: 23, kneeZ: 23, footZ: 23, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 24, midZ: 23, kneeZ: 23, footZ: 23, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -24, midZ: -26, kneeZ: -26, footZ: -25, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -24, midZ: -26, kneeZ: -26, footZ: -25, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of limbs) {
    const x = s * 16;
    part(`leg_${id}_upper`, parent, [x, 56, topZ], [x - 14, 28, Math.min(topZ, midZ) - 14], [x + 14, 70, Math.max(topZ, midZ) + 14], ({ limb }) => {
      limb(
        [
          { x, y: 60, z: topZ, rxLat: 9.8, rxMed: 8.8, rFront: 10.2, rBack: 10.2 },
          { x, y: 45, z: midZ, rxLat: 8.2, rxMed: 7.4, rFront: 8.4, rBack: 8.6 },
          { x, y: 32, z: kneeZ, rxLat: 7.2, rxMed: 6.8, rFront: 7.2, rBack: 7.4 },
        ],
        (lx, ly, lz) => shadeMammoth(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 32, kneeZ], [x - 12, 5, Math.min(kneeZ, footZ) - 12], [x + 12, 36, Math.max(kneeZ, footZ) + 12], ({ limb }) => {
      limb(
        [
          { x, y: 33, z: kneeZ, rxLat: 7.0, rxMed: 6.6, rFront: 7.0, rBack: 7.2 },
          { x, y: 20, z: (kneeZ + footZ) * 0.5, rxLat: 6.6, rxMed: 6.4, rFront: 6.6, rBack: 6.8 },
          { x, y: 10, z: footZ, rxLat: 6.8, rxMed: 6.6, rFront: 6.8, rBack: 7.0 },
        ],
        () => ({ color: PAL.woolDark, mat: 'wool' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 12, 0, footZ - 12], [x + 12, 14, footZ + 12], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 6.2,
        hoofRadiusX: 7.4, hoofLenBack: 7.0, hoofLenFront: 7.6, hoofHeight: 6,
        pasternFwd: 0.4, cloven: false, dewclaws: false,
        horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: { color: PAL.woolDark, mat: 'wool' },
          coronet: { color: PAL.pad, mat: 'hoof' },
          hoofWall: { color: PAL.pad, mat: 'hoof' },
          hoofEdge: { color: PAL.pad, mat: 'hoof' },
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

export function buildVisual(ctx = {}) { return buildMammothRig(ASSET_ID, ctx); }
export function build(ctx = {}) { return buildMammothRig(ASSET_ID, ctx); }
export function createInstance(ctx = {}) { return buildMammothRig(ASSET_ID, ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '冰冠猛犸兽',
  nameEn: 'Icecrown Tundra Mammoth',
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
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
