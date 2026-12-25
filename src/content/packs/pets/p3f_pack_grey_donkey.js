/**
 * @file src/content/packs/pets/p3f_pack_grey_donkey.js
 * Wave-10A W10A-04 | Seat session2 | Quadruped Anatomy V2
 * Asset: `c5_pet_pack_grey_donkey` (灰毛驮驴 / Pack Grey Donkey)
 * Sturdy slate-grey working donkey at 0.0145m/v: iconic long upright ears with
 * dark tips, pale cream muzzle & eye rings, dark dorsal cross-stripe, stiff upright
 * charcoal mane, tufted switch tail, single solid hooves flush at y=0, Option B lateral eyes.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { createDefaultHumanoidExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c5_pet_pack_grey_donkey';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.0145;
const VS = VOXEL_SIZE;

const DNK = Object.freeze({
  greyMain: 0x808086,
  greyDark: 0x5c5c63,
  greyLight: 0x9c9ca3,
  stripeDark: 0x2f2f34,
  cream: 0xe3dfd4,
  noseDark: 0x3b3838,
  irisDark: 0x473320,
  irisBright: 0x8f6b44,
  pupil: 0x0e0e10,
  sclera: 0xe6e2d8,
  catchlight: 0xffffff,
  eyelid: 0x3e3e44,
  hoofDark: 0x222226,
  hoofEdge: 0x47474d,
});

function hashD(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function shadeDonkey(x, y, z) {
  const n = hashD(x, y, z);
  // Iconic dorsal cross stripe
  if (y > 68 && (Math.abs(x) <= 2 || (Math.abs(z - 16) <= 2 && Math.abs(x) <= 14))) {
    return { color: DNK.stripeDark, mat: 'fur' };
  }
  if (y < 42 && Math.abs(x) < 12) return { color: DNK.cream, mat: 'fur' };
  return { color: n > 0.5 ? DNK.greyLight : (n > 0.18 ? DNK.greyMain : DNK.greyDark), mat: 'fur' };
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine', archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low', dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect', nocturnalDilate: 0.2, nightGlow: 0.05,
  moodTint: 'calm_brown', nearLodMode: 'option_2', farLodMode: 'option_1',
  corneaMaterialId: 30, eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#222226', eyelidHex: '#3e3e44' },
    mouth: { bone: 'jaw', lipHex: '#3b3838', backingHex: '#181414' },
    overlays: { eyeGlow01: 0.05, eyeGlowHex: '#8f6b44' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = [0, 74, 42];
const EYE_X = 8.5;
const EYE_Y = 78;
const EYE_Z = 51;

function dnkEyeSock(side, s) {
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
    voxelSize: VS, pupilShape: 'HorizontalRect', irisHex: '#8f6b44', eyelidHex: '#3e3e44',
    nocturnal: false, lod0Style: 'option2_flush_rpg', lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.1305,
        0.0435,
        0.1015
      ],
      "max": [
        -0.1015,
        0.087,
        0.174
      ]
    },
    "center": [
      -0.1087,
      0.0653,
      0.1378
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0145,
    "pupilShape": "HorizontalRect",
    "irisHex": "#8f6b44",
    "eyelidHex": "#3e3e44",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.116,
        0.0435,
        0.1015
      ],
      "max": [
        0.145,
        0.087,
        0.174
      ]
    },
    "center": [
      0.1233,
      0.0653,
      0.1378
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0145,
    "pupilShape": "HorizontalRect",
    "irisHex": "#8f6b44",
    "eyelidHex": "#3e3e44",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const AVAILABLE_ACTIONS = Object.freeze(['idle', 'walk', 'run', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death']);
export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped', idle: 'forage', strideHz: 1.44, sway: 0.034, lateral: 0.022,
  counter: 0.028, tailLag: 0.58, breathHz: 0.34, breath: 0.014,
  anatomicalPreset: 'ungulate', eyeProfile: EYE_PROFILE, eyeSockets: EYE_SOCKETS,
});

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.18, 0.18], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.40, 0.58], ry: [-0.42, 0.42], rz: [-0.16, 0.16] }),
  head: jointLimits('head', false, { rx: [-0.30, 0.48], ry: [-0.42, 0.42], rz: [-0.16, 0.16] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.36], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.38, 0.52], ry: [-0.45, 0.45], rz: [-0.18, 0.18] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.62, 0.62], ry: [-0.14, 0.14], rz: [-0.18, 0.18] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.62, 0.62], ry: [-0.14, 0.14], rz: [-0.18, 0.18] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.62, 0.62], ry: [-0.14, 0.14], rz: [-0.18, 0.18] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.62, 0.62], ry: [-0.14, 0.14], rz: [-0.18, 0.18] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [0, 0], rz: [0, 0] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [0, 0], rz: [0, 0] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [0, 0], rz: [0, 0] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [0, 0], rz: [0, 0] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [0, 0], rz: [-0.12, 0.12] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [0, 0], rz: [-0.12, 0.12] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [0, 0], rz: [-0.12, 0.12] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [0, 0], rz: [-0.12, 0.12] }),
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1, preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.10, 0.03]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.10, 0.03]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.10, 0.03]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.10, 0.03]), ...UP }),
  ]),
  anchors: Object.freeze([Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.04, 0.34]), ...UP })]),
});

const DNK_TORSO = anatomicalProfile([
  { z: -40, cy: 56.0, rx: 12.2, ryTop: 11.8, ryBot: 11.2, station: ANATOMY_STATIONS.muscular_croup },
  { z: -26, cy: 57.0, rx: 17.6, ryTop: 15.0, ryBot: 15.5, station: ANATOMY_STATIONS.muscular_croup, flankFlat: 0.42 },
  { z: -2, cy: 57.2, rx: 18.8, ryTop: 15.6, ryBot: 17.6, station: ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.46 },
  { z: 18, cy: 58.0, rx: 18.6, ryTop: 17.8, ryBot: 18.0, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.25 },
  { z: 32, cy: 57.5, rx: 15.0, ryTop: 15.2, ryBot: 15.5, station: ANATOMY_STATIONS.chest_keel },
]);

const DNK_HEAD = anatomicalProfile([
  { z: 39, cy: 76.0, rx: 9.6, ryTop: 9.2, ryBot: 8.4, station: ANATOMY_STATIONS.head_cranium },
  { z: 51, cy: 75.2, rx: 8.8, ryTop: 8.2, ryBot: 7.4, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.42 },
  { z: 62, cy: 70.5, rx: 6.4, ryTop: 5.8, ryBot: 5.2, station: ANATOMY_STATIONS.head_muzzle },
  { z: 70, cy: 68.0, rx: 5.4, ryTop: 4.8, ryBot: 4.4, station: ANATOMY_STATIONS.head_muzzle },
]);

const dnkRelief = (x, y, z) => coatFlowRelief(x, y, z, 0.65, 0.16, 1013);

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 68, 46];
  const mouth = oralSculpt(
    (z) => {
      const s = DNK_HEAD(Math.max(39, Math.min(70, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 68.5, tip: 68, baleen: false, skin: () => DNK.cream, gum: 0x523b38, palate: 0x7a4248, tongue: 0xb06c74 }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2, oral: mouth.meta, limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT, motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 56, -24], [-23, 32, -46], [23, 80, 10], ({ loft }) => {
    loft(DNK_TORSO, -40, -2, shadeDonkey, { relief: dnkRelief, maxReliefPad: 1.5, capStart: true });
    const capLen = 5;
    loft((z) => {
      const s = DNK_TORSO(-2);
      const t = Math.max(0, Math.min(1, (z - (-2)) / capLen));
      const k = Math.sqrt(Math.max(0, 1 - t * t)) * 0.96;
      return { ...s, rx: s.rx * k, ryTop: s.ryTop * k, ryBot: s.ryBot * k };
    }, -1, -2 + capLen, shadeDonkey, { capEnd: true });
  });

  part('torso', 'pelvis', [0, 57, -2], [-24, 32, -14], [24, 82, 38], ({ loft, plug }) => {
    plug(DNK_TORSO, -2, -1, 0.28, DNK.cream, 2);
    loft(DNK_TORSO, -2, 32, shadeDonkey, { relief: dnkRelief, maxReliefPad: 1.5 });
  });

  part('neck_0', 'torso', [0, 62, 26], [-14, 44, 18], [14, 88, 48], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 58, z: 24, rx: 12.6, ry: 13.8 },
        { x: 0, y: 66, z: 32, rx: 11.2, ry: 12.4 },
        { x: 0, y: 74, z: 40, rx: 9.8, ry: 10.6 },
      ],
      (nx, ny, nz) => (Math.abs(nx) <= 2 && ny > 66 + (nz - 24) * 0.5 ? { color: DNK.stripeDark, mat: 'fur' } : shadeDonkey(nx, ny, nz)),
      { startCollar: { length: 5, bendRad: 0.36 }, endCollar: { length: 4, bendRad: 0.32 }, relief: dnkRelief }
    );
    // Stiff upright charcoal donkey mane crest
    sweep(
      [
        { x: 0, y: 72, z: 25, rx: 2.2, ry: 3.4 },
        { x: 0, y: 79, z: 33, rx: 2.0, ry: 3.6 },
        { x: 0, y: 84, z: 41, rx: 1.8, ry: 3.2 },
      ],
      () => ({ color: DNK.stripeDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  part('tail_0', 'pelvis', [0, 58, -38], [-6, 22, -54], [6, 64, -34], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 58, z: -37, rx: 2.8, ry: 2.8 },
        { x: 0, y: 46, z: -45, rx: 2.0, ry: 2.0 },
        { x: 0, y: 34, z: -47, rx: 1.8, ry: 1.8 },
        { x: 0, y: 26, z: -46, rx: 2.8, ry: 3.0 },
      ],
      (_x, y) => ({ color: y < 32 ? DNK.stripeDark : DNK.greyMain, mat: 'fur' }),
      { capEnd: true, startCollar: { length: 3, bendRad: 0.32 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-13, 60, 35], [13, 92, 74], ({ point, clear, loft }) => {
    loft(DNK_HEAD, 39, 70, (_x, _y, z) => {
      if (z >= 67) return { color: DNK.noseDark, mat: 'hide' };
      if (z >= 61) return { color: DNK.cream, mat: 'fur' };
      return { color: DNK.greyMain, mat: 'fur' };
    });
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VS,
      eyeXAbs: Math.round(EYE_X), eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: DNK.irisDark, irisBrightHex: DNK.irisBright,
      pupilHex: DNK.pupil, scleraHex: DNK.sclera, catchlightHex: DNK.catchlight,
      eyelidHex: DNK.eyelid, browHex: DNK.greyDark, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-7, 62, 42], [7, 72, 69], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 68, z: 45, rx: 5.0, ry: 2.6 },
        { x: 0, y: 67.2, z: 56, rx: 4.2, ry: 2.2 },
        { x: 0, y: 66.8, z: 65, rx: 3.4, ry: 1.8 },
      ],
      () => ({ color: DNK.cream, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  // Iconic LONG upright donkey ears with dark tips
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 6;
    part(`ear_${side}`, 'head', [ex, 84, 42], [Math.min(ex, ex + s * 6) - 4, 80, 34], [Math.max(ex, ex + s * 6) + 4, 110, 48], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 84, z: 42, rx: 2.6, ry: 2.8 },
          { x: ex + s * 2.5, y: 92, z: 41, rx: 2.4, ry: 2.6 },
          { x: ex + s * 4.0, y: 100, z: 40, rx: 1.9, ry: 2.0 },
          { x: ex + s * 4.5, y: 106, z: 39, rx: 1.1, ry: 1.2 },
        ],
        (_lx, ly) => ({ color: ly >= 100 ? DNK.stripeDark : (ly >= 90 ? DNK.greyLight : DNK.greyMain), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 20, midZ: 17, kneeZ: 18, footZ: 19, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 20, midZ: 17, kneeZ: 18, footZ: 19, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -26, midZ: -33, kneeZ: -30, footZ: -26, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -26, midZ: -33, kneeZ: -30, footZ: -26, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 11;
    part(`leg_${id}_upper`, parent, [x, 46, topZ], [x - 10, 24, Math.min(topZ, midZ) - 10], [x + 10, 58, Math.max(topZ, midZ) + 10], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 52, z: topZ, rxLat: 6.4, rxMed: 5.9, rFront: 6.6, rBack: 6.8 },
            { x, y: 39, z: midZ + 1, rxLat: 5.1, rxMed: 4.7, rFront: 5.3, rBack: 5.5 },
            { x, y: 27, z: kneeZ, rxLat: 4.3, rxMed: 4.0, rFront: 4.5, rBack: 4.5 },
          ]
          : [
            { x, y: 51, z: topZ, rxLat: 6.9, rxMed: 6.2, rFront: 7.1, rBack: 7.1 },
            { x, y: 39, z: midZ + 1, rxLat: 5.4, rxMed: 4.9, rFront: 5.6, rBack: 5.9 },
            { x, y: 27, z: kneeZ, rxLat: 4.5, rxMed: 4.1, rFront: 4.7, rBack: 4.9 },
          ],
        (lx, ly, lz) => shadeDonkey(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 27, kneeZ], [x - 8, 6, Math.min(kneeZ, footZ) - 8], [x + 8, 31, Math.max(kneeZ, footZ) + 8], ({ limb }) => {
      limb(
        [
          { x, y: 28, z: kneeZ, rxLat: 4.2, rxMed: 4.0, rFront: 4.4, rBack: 4.6 },
          { x, y: 18, z: (kneeZ + footZ) * 0.5, rxLat: 3.9, rxMed: 3.8, rFront: 4.1, rBack: 4.3 },
          { x, y: 10, z: footZ, rxLat: 4.1, rxMed: 4.0, rFront: 4.3, rBack: 4.4 },
        ],
        (_lx, ly) => ({ color: ly < 16 ? DNK.greyDark : DNK.greyMain, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 8, 0, footZ - 8], [x + 8, 13, footZ + 8], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 4.0, hoofRadiusX: 4.8,
        hoofLenBack: 4.5, hoofLenFront: 5.5, hoofHeight: 5, pasternFwd: 0.9,
        cloven: false, dewclaws: false, horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: { color: DNK.greyDark, mat: 'fur' },
          coronet: { color: DNK.hoofEdge, mat: 'hoof' },
          hoofWall: { color: DNK.hoofDark, mat: 'hoof' },
          hoofEdge: { color: DNK.hoofEdge, mat: 'hoof' },
        },
      });
    });
  }

  const h = rigH.complete();
  h.eyeSockets = sockets;
  h.expressionSpec = EXPRESSION_SPEC;
  return h;
}

export function build(idOrCtx, maybeCtx) {
  return buildVisual(typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {}));
}

export function createInstance(overrides = {}) {
  return { id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, contractVersion: CONTRACT_VERSION, voxelSizeMeters: VS, ...overrides };
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, name: '灰毛驮驴', nameEn: 'Pack Grey Donkey',
  category: 'pet', rigCategory: 'quadruped', contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS, speciesTaxonomy: SPECIES_TAXONOMY, expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS, motionProfile: MOTION_PROFILE, availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT, createInstance, build, buildVisual,
});
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
