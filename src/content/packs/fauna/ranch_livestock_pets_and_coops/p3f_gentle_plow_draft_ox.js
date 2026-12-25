/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_gentle_plow_draft_ox.js
 * Wave-10A W10A-02 | Seat session2 | Quadruped Anatomy V2
 * Asset: `c8_rnch_gentle_plow_draft_ox` (温顺挽耕牛 / Gentle Plow Draft Ox)
 * Stocky warm fawn-and-cream draft ox at 0.0155m/v: thick yoke-ready shoulders,
 * pale cream dorsal spine & muzzle, short sturdy forward-curved horns, broad
 * calm eyes, thick sturdy legs with cloven hooves flush at y=0.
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

export const ASSET_ID = 'c8_rnch_gentle_plow_draft_ox';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.0155;
const VS = VOXEL_SIZE;

const DOX = Object.freeze({
  fawnMain: 0xb88b5a,
  fawnDark: 0x8a613a,
  fawnLight: 0xd6b487,
  creamBelly: 0xebe0ce,
  muzzlePink: 0xd4a49c,
  hornCream: 0xdcd0b6,
  hornBase: 0x8f7e66,
  irisDark: 0x4f341b,
  irisBright: 0x99693b,
  pupil: 0x101013,
  sclera: 0xe3ddd0,
  catchlight: 0xf8fbff,
  eyelid: 0x5c3e26,
  hoofDark: 0x24201c,
  hoofEdge: 0x4a4036,
});

function hashDox(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function shadeDraftOx(x, y, z, v = 0) {
  const n = hashDox(x, y, z);
  if (y < 48 && Math.abs(x) < 15) return { color: DOX.creamBelly, mat: 'hide' };
  if (Math.abs(x) < 5 && y > 82) return { color: DOX.fawnLight, mat: 'hide' };
  if (v < -0.35) return { color: DOX.fawnDark, mat: 'hide' };
  return { color: n > 0.45 ? DOX.fawnMain : DOX.fawnDark, mat: 'hide' };
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect', nocturnalDilate: 0.2, nightGlow: 0.05,
  moodTint: 'gentle_brown', nearLodMode: 'option_2', farLodMode: 'option_1',
  corneaMaterialId: 30, eyelidMaterialId: 31,
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#261d16', eyelidHex: '#5c3e26' },
    mouth: { bone: 'jaw', lipHex: '#7d564c', backingHex: '#2b1b18' },
    overlays: { eyeGlow01: 0.05, eyeGlowHex: '#99693b' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = [0, 72, 50];
const EYE_X = 11.5;
const EYE_Y = 76;
const EYE_Z = 60;

function doxEyeSock(side, s) {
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
    voxelSize: VS, pupilShape: 'HorizontalRect', irisHex: '#99693b', eyelidHex: '#5c3e26',
    nocturnal: false, lod0Style: 'option2_flush_rpg', lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.186,
        0.0465,
        0.124
      ],
      "max": [
        -0.155,
        0.093,
        0.2015
      ]
    },
    "center": [
      -0.1627,
      0.0698,
      0.1628
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0155,
    "pupilShape": "HorizontalRect",
    "irisHex": "#99693b",
    "eyelidHex": "#5c3e26",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.1705,
        0.0465,
        0.124
      ],
      "max": [
        0.2015,
        0.093,
        0.2015
      ]
    },
    "center": [
      0.1783,
      0.0698,
      0.1628
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0155,
    "pupilShape": "HorizontalRect",
    "irisHex": "#99693b",
    "eyelidHex": "#5c3e26",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  }
]);
export const eyeSockets = EYE_SOCKETS;

const AVAILABLE_ACTIONS = Object.freeze(['idle', 'walk', 'run', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death']);
const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped', idle: 'forage', strideHz: 1.22, sway: 0.04, lateral: 0.025,
  counter: 0.026, tailLag: 0.62, breathHz: 0.30, breath: 0.015,
  anatomicalPreset: 'heavy', eyeProfile: EYE_PROFILE, eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
const MOTION_FIT = Object.freeze({
  version: 1, preset: 'heavy',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
  ]),
  anchors: Object.freeze([Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.04, 0.36]), ...UP })]),
});

const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.18, 0.18], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.56], ry: [-0.38, 0.38], rz: [-0.15, 0.15] }),
  head: jointLimits('head', false, { rx: [-0.28, 0.46], ry: [-0.40, 0.40], rz: [-0.15, 0.15] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.52], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.65, 0.65], ry: [-0.45, 0.45], rz: [-0.25, 0.25] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.65, 0.65], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.65, 0.65], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.65, 0.65], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.65, 0.65], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
});

const DOX_TORSO = anatomicalProfile([
  { z: -50, cy: 66.0, rx: 16.0, ryTop: 15.0, ryBot: 14.0, station: ANATOMY_STATIONS.muscular_croup, croupGroove: 0.20 },
  { z: -34, cy: 67.2, rx: 24.5, ryTop: 20.5, ryBot: 21.5, station: ANATOMY_STATIONS.muscular_croup, flankFlat: 0.38 },
  { z: -6, cy: 68.0, rx: 27.2, ryTop: 22.8, ryBot: 26.5, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 18, cy: 69.2, rx: 27.8, ryTop: 25.5, ryBot: 26.0, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.26 },
  { z: 34, cy: 69.5, rx: 25.0, ryTop: 24.8, ryBot: 24.2, station: ANATOMY_STATIONS.withers_crest, ventralKeel: 0.32 },
  { z: 44, cy: 68.5, rx: 18.6, ryTop: 18.0, ryBot: 18.6, station: ANATOMY_STATIONS.chest_keel },
]);

const DOX_HEAD = anatomicalProfile([
  { z: 47, cy: 73.0, rx: 13.5, ryTop: 12.0, ryBot: 11.0, station: ANATOMY_STATIONS.head_cranium },
  { z: 60, cy: 72.8, rx: 12.5, ryTop: 10.6, ryBot: 9.4, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.44 },
  { z: 70, cy: 68.5, rx: 10.0, ryTop: 8.2, ryBot: 7.4, station: ANATOMY_STATIONS.head_muzzle },
  { z: 78, cy: 66.0, rx: 8.8, ryTop: 6.4, ryBot: 5.8, station: ANATOMY_STATIONS.head_muzzle },
]);

const doxRelief = (x, y, z) => coatFlowRelief(x, y, z, 0.72, 0.14, 521);

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 64, 54];
  const mouth = oralSculpt(
    (z) => {
      const s = DOX_HEAD(Math.max(47, Math.min(78, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 64.8, tip: 76, baleen: false, skin: () => DOX.muzzlePink, gum: 0x8f625c, palate: 0x9c5a60, tongue: 0xcc7a80 }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2, oral: mouth.meta, limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT, motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 66, -30], [-33, 34, -58], [33, 98, -2], ({ loft }) => {
    loft(DOX_TORSO, -50, -6, shadeDraftOx, { relief: doxRelief, maxReliefPad: 1.8 });
  });

  part('torso', 'pelvis', [0, 68, -6], [-34, 36, -20], [34, 100, 48], ({ loft, plug, sweep }) => {
    plug(DOX_TORSO, -6, -1, 0.30, DOX.creamBelly, 2);
    loft(DOX_TORSO, -6, 44, shadeDraftOx, { relief: doxRelief, maxReliefPad: 1.8 });
    sweep(
      [
        { x: 0, y: 51, z: 32, rx: 4.8, ry: 6.5 },
        { x: 0, y: 48, z: 42, rx: 3.8, ry: 6.2 },
      ],
      () => ({ color: DOX.creamBelly, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  part('neck_0', 'torso', [0, 69, 36], [-21, 44, 26], [21, 92, 56], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 69, z: 34, rx: 17.6, ry: 18.4 },
        { x: 0, y: 71, z: 43, rx: 15.2, ry: 16.0 },
        { x: 0, y: 72, z: 50, rx: 13.0, ry: 13.6 },
      ],
      (x, y, z) => shadeDraftOx(x, y, z, 0.1),
      { startCollar: { length: 6, bendRad: 0.30 }, endCollar: { length: 4, bendRad: 0.28 }, relief: doxRelief }
    );
  });

  part('tail_0', 'pelvis', [0, 68, -48], [-8, 24, -66], [8, 74, -44], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 68, z: -47, rx: 3.4, ry: 3.2 },
        { x: 0, y: 56, z: -56, rx: 2.2, ry: 2.2 },
        { x: 0, y: 40, z: -59, rx: 1.9, ry: 1.9 },
        { x: 0, y: 29, z: -58, rx: 3.1, ry: 3.3 },
      ],
      (_x, y) => ({ color: y <= 34 ? DOX.fawnDark : DOX.fawnMain, mat: y <= 34 ? 'fur' : 'hide' }),
      { capEnd: true, startCollar: { length: 4, bendRad: 0.34 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-17, 56, 44], [17, 90, 84], ({ point, clear, loft, sweep }) => {
    loft(DOX_HEAD, 47, 78, (x, y, z) => {
      if (z >= 73) return { color: DOX.muzzlePink, mat: 'hide' };
      if (Math.abs(x) <= 4 && y >= 74) return { color: DOX.fawnLight, mat: 'hide' };
      return { color: DOX.fawnMain, mat: 'hide' };
    });
    sweep(
      [
        { x: 0, y: 67.2, z: 75, rx: 7.6, ry: 4.9 },
        { x: 0, y: 66.2, z: 79.4, rx: 6.4, ry: 4.1 },
      ],
      () => ({ color: DOX.muzzlePink, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VS,
      eyeXAbs: Math.round(EYE_X), eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: DOX.irisDark, irisBrightHex: DOX.irisBright,
      pupilHex: DOX.pupil, scleraHex: DOX.sclera, catchlightHex: DOX.catchlight,
      eyelidHex: DOX.eyelid, browHex: DOX.fawnDark, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-11, 56, 50], [11, 68, 78], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 64, z: 53, rx: 7.0, ry: 3.7 },
        { x: 0, y: 63.4, z: 64, rx: 6.0, ry: 3.0 },
        { x: 0, y: 63.0, z: 74, rx: 4.8, ry: 2.3 },
      ],
      () => ({ color: DOX.creamBelly, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`horn_${side}`, 'head', [s * 8, 82, 52], [s < 0 ? -24 : 4, 78, 46], [s < 0 ? -4 : 24, 98, 66], ({ sweep }) => {
      sweep(
        [
          { x: s * 8, y: 82, z: 52, rx: 2.9, ry: 2.7 },
          { x: s * 15, y: 84, z: 55, rx: 2.3, ry: 2.2 },
          { x: s * 19, y: 89, z: 59, rx: 1.5, ry: 1.5 },
        ],
        (_x, y) => ({ color: y >= 86 ? DOX.hornCream : DOX.hornBase, mat: 'horn' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 11;
    part(`ear_${side}`, 'head', [ex, 77, 51], [Math.min(ex, ex + s * 13) - 3, 69, 44], [Math.max(ex, ex + s * 13) + 3, 83, 58], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 77, z: 51, rx: 2.9, ry: 3.1 },
          { x: ex + s * 6, y: 75.5, z: 51, rx: 2.5, ry: 2.6 },
          { x: ex + s * 10, y: 73, z: 52, rx: 1.6, ry: 1.7 },
        ],
        () => ({ color: DOX.fawnDark, mat: 'hide' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 26, midZ: 21, kneeZ: 22, footZ: 23, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 26, midZ: 21, kneeZ: 22, footZ: 23, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -34, midZ: -42, kneeZ: -39, footZ: -34, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -34, midZ: -42, kneeZ: -39, footZ: -34, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 16;
    part(`leg_${id}_upper`, parent, [x, 54, topZ], [x - 13, 28, Math.min(topZ, midZ) - 13], [x + 13, 66, Math.max(topZ, midZ) + 13], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 60, z: topZ, rxLat: 8.8, rxMed: 8.0, rFront: 9.0, rBack: 9.2 },
            { x, y: 44, z: midZ + 1, rxLat: 6.8, rxMed: 6.2, rFront: 7.0, rBack: 7.2 },
            { x, y: 31, z: kneeZ, rxLat: 5.5, rxMed: 5.1, rFront: 5.6, rBack: 5.6 },
          ]
          : [
            { x, y: 59, z: topZ, rxLat: 9.4, rxMed: 8.4, rFront: 9.6, rBack: 9.4 },
            { x, y: 44, z: midZ + 2, rxLat: 7.1, rxMed: 6.4, rFront: 7.3, rBack: 7.7 },
            { x, y: 31, z: kneeZ, rxLat: 5.7, rxMed: 5.2, rFront: 5.8, rBack: 6.2 },
          ],
        (lx, ly, lz) => shadeDraftOx(lx, ly, lz, 0),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 31, kneeZ], [x - 10, 6, Math.min(kneeZ, footZ) - 10], [x + 10, 35, Math.max(kneeZ, footZ) + 10], ({ limb }) => {
      limb(
        [
          { x, y: 32, z: kneeZ, rxLat: 5.3, rxMed: 5.0, rFront: 5.5, rBack: 5.7 },
          { x, y: 20, z: (kneeZ + footZ) * 0.5, rxLat: 4.9, rxMed: 4.6, rFront: 5.0, rBack: 5.3 },
          { x, y: 10, z: footZ, rxLat: 5.0, rxMed: 4.8, rFront: 5.2, rBack: 5.4 },
        ],
        (_lx, ly) => ({ color: ly > 20 ? DOX.fawnMain : DOX.fawnDark, mat: 'hide' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 12, 0, footZ - 12], [x + 12, 14, footZ + 12], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: front ? 5.2 : 5.6, hoofRadiusX: front ? 6.6 : 7.4,
        hoofLenBack: 5.8, hoofLenFront: 6.8, hoofHeight: 5, pasternFwd: 0.9,
        cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: { color: DOX.fawnDark, mat: 'hide' },
          coronet: { color: DOX.hoofEdge, mat: 'hoof' },
          hoofWall: { color: DOX.hoofDark, mat: 'hoof' },
          hoofEdge: { color: DOX.hoofEdge, mat: 'hoof' },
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
  id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, name: '温顺挽耕牛', nameEn: 'Gentle Plow Draft Ox',
  category: 'fauna', rigCategory: 'quadruped', contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS, speciesTaxonomy: SPECIES_TAXONOMY, expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS, motionProfile: MOTION_PROFILE, availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT, createInstance, build, buildVisual,
});
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
