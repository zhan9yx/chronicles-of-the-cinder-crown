/**
 * @file src/content/packs/fauna/b6_p2_tundra_antler_elk.js
 * Wave-10A W10A-03 | Seat session2 | Quadruped Anatomy V2
 * Asset: `c2_fauna_tundra_antler_elk` (苔原巨角驼鹿 / Tundra Antler Elk)
 * Noble tall tundra elk at 0.016m/v: slender long legs, arched neck with dark mane ruff,
 * wide branching palmate ivory antlers, warm russet-umber coat with pale buff rump patch,
 * short stubby tail, cloven hooves flush at y=0, Option B lateral eyes.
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

export const ASSET_ID = 'c2_fauna_tundra_antler_elk';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE = 0.016;
const VS = VOXEL_SIZE;

const ELK = Object.freeze({
  bodyTan: 0x8f6b47,
  bodyWarm: 0xa67f56,
  maneDark: 0x3b2a1e,
  maneMid: 0x4f3828,
  rumpBuff: 0xe6d6b8,
  bellyPale: 0xcab494,
  muzzleDark: 0x3a2e26,
  antlerBase: 0xa69474,
  antlerIvory: 0xe0d3ba,
  irisDark: 0x472d16,
  irisBright: 0x996b38,
  pupil: 0x0f0f12,
  sclera: 0xe0d9cc,
  catchlight: 0xffffff,
  eyelid: 0x3b2a1e,
  hoofDark: 0x1e1b18,
  hoofEdge: 0x403830,
});

function hashElk(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function shadeElk(x, y, z) {
  const n = hashElk(x, y, z);
  if (z < -40 && y > 62 && y < 86) return { color: ELK.rumpBuff, mat: 'fur' };
  if (y < 54 && Math.abs(x) < 12) return { color: ELK.bellyPale, mat: 'fur' };
  if (z > 24 && y < 74) return { color: n > 0.5 ? ELK.maneDark : ELK.maneMid, mat: 'fur' };
  return { color: n > 0.5 ? ELK.bodyWarm : ELK.bodyTan, mat: 'fur' };
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'deer_cervid',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect', nocturnalDilate: 0.28, nightGlow: 0.08,
  moodTint: 'alert_amber', nearLodMode: 'option_2', farLodMode: 'option_1',
  corneaMaterialId: 30, eyelidMaterialId: 31,
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#241912', eyelidHex: '#3b2a1e' },
    mouth: { bone: 'jaw', lipHex: '#3a2e26', backingHex: '#1b1412' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#996b38' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = [0, 96, 52];
const EYE_X = 9;
const EYE_Y = 100;
const EYE_Z = 60;

function elkEyeSock(side, s) {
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
    voxelSize: VS, pupilShape: 'HorizontalRect', irisHex: '#996b38', eyelidHex: '#3b2a1e',
    nocturnal: false, lod0Style: 'option2_flush_rpg', lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([elkEyeSock('L', -1), elkEyeSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'graze', 'attack', 'attack_charge', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped', idle: 'forage', strideHz: 1.48, sway: 0.024, lateral: 0.014,
  counter: 0.022, tailLag: 0.45, breathHz: 0.34, breath: 0.013,
  windup: 0.42, strike: 0.24, recovery: 0.50,
  anatomicalPreset: 'ungulate', eyeProfile: EYE_PROFILE, eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1, preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
  ]),
  anchors: Object.freeze([Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.04, 0.32]), ...UP })]),
});

const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.08, 0.02], ry: [-0.22, 0.22], rz: [-1.58, 1.58] }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.02], ry: [-0.22, 0.22], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.46], ry: [-0.46, 0.46], rz: [-0.18, 0.18] }),
  head: jointLimits('head', false, { rx: [-0.28, 0.36], ry: [-0.46, 0.46], rz: [-0.18, 0.18] }),
  jaw: jointLimits('jaw', false, { rx: [-0.12, 0.42], ry: [-0.06, 0.06], rz: [-0.04, 0.04] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.40, 0.40], ry: [-0.30, 0.30], rz: [-0.30, 0.30] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.40, 0.40], ry: [-0.30, 0.30], rz: [-0.30, 0.30] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.40, 0.40], ry: [-0.40, 0.40], rz: [-0.25, 0.25] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.62, 0.62], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.62, 0.62], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.62, 0.62], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.62, 0.62], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

const ELK_TORSO = anatomicalProfile([
  { z: -48, cy: 76.0, rx: 12.5, ryTop: 12.0, ryBot: 11.5, station: ANATOMY_STATIONS.muscular_croup },
  { z: -32, cy: 77.5, rx: 18.8, ryTop: 16.5, ryBot: 17.0, station: ANATOMY_STATIONS.muscular_croup, flankFlat: 0.48 },
  { z: -6, cy: 77.5, rx: 19.6, ryTop: 17.0, ryBot: 19.5, station: ANATOMY_STATIONS.tucked_flank, flankFlat: 0.52 },
  { z: 18, cy: 78.5, rx: 20.5, ryTop: 21.0, ryBot: 21.8, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.28 },
  { z: 34, cy: 78.0, rx: 18.2, ryTop: 19.0, ryBot: 19.5, station: ANATOMY_STATIONS.chest_keel },
  { z: 42, cy: 77.5, rx: 13.5, ryTop: 14.0, ryBot: 15.0, station: ANATOMY_STATIONS.chest_keel },
]);

const ELK_HEAD = anatomicalProfile([
  { z: 48, cy: 97.5, rx: 10.2, ryTop: 9.8, ryBot: 9.0, station: ANATOMY_STATIONS.head_cranium },
  { z: 60, cy: 97.0, rx: 9.5, ryTop: 8.8, ryBot: 7.8, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.45 },
  { z: 72, cy: 93.0, rx: 6.8, ryTop: 5.8, ryBot: 5.2, station: ANATOMY_STATIONS.head_muzzle },
  { z: 80, cy: 91.0, rx: 5.6, ryTop: 4.6, ryBot: 4.2, station: ANATOMY_STATIONS.head_muzzle },
]);

const elkRelief = (x, y, z) => coatFlowRelief(x, y, z, 0.65, 0.15, 709);

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 90, 56];
  const mouth = oralSculpt(
    (z) => {
      const s = ELK_HEAD(Math.max(48, Math.min(80, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 90.5, tip: 78, baleen: false, skin: () => ELK.muzzleDark, gum: 0x422d24, palate: 0x733a40, tongue: 0xa6626a }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2, oral: mouth.meta, limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT, motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 76, -28], [-25, 50, -54], [25, 100, -2], ({ loft }) => {
    loft(ELK_TORSO, -48, -6, shadeElk, { relief: elkRelief, maxReliefPad: 1.6 });
  });

  part('torso', 'pelvis', [0, 78, -6], [-26, 48, -18], [26, 104, 48], ({ loft, plug }) => {
    plug(ELK_TORSO, -6, -1, 0.30, ELK.bellyPale, 2);
    loft(ELK_TORSO, -6, 42, shadeElk, { relief: elkRelief, maxReliefPad: 1.6 });
  });

  // Tall proud arched elk neck deeply socketed into chest/withers with dark shaggy mane
  part('neck_0', 'torso', [0, 81, 32], [-21, 56, 17], [21, 108, 58], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 80, z: 24, rx: 18.0, ryTop: 19.6, ryBot: 18.8, ...ANATOMY_STATIONS.chest_keel },
        { x: 0, y: 83, z: 32, rx: 15.2, ryTop: 16.8, ryBot: 16.4, ...ANATOMY_STATIONS.chest_keel },
        { x: 0, y: 88, z: 40, rx: 12.8, ryTop: 14.2, ryBot: 14.0, ...ANATOMY_STATIONS.head_cranium },
        { x: 0, y: 93, z: 47, rx: 11.2, ryTop: 12.4, ryBot: 12.2, ...ANATOMY_STATIONS.head_cranium },
        { x: 0, y: 96, z: 52, rx: 9.8, ryTop: 10.6, ryBot: 10.4, ...ANATOMY_STATIONS.head_cranium },
      ],
      (nx, ny, nz) => (ny < 87 && nz > 29 ? { color: ELK.maneDark, mat: 'fur' } : shadeElk(nx, ny, nz)),
      { capStart: true, capEnd: true, startCollar: { length: 8, bendRad: 0.48 }, endCollar: { length: 4, bendRad: 0.36 }, relief: elkRelief }
    );
  });

  part('tail_0', 'pelvis', [0, 78, -46], [-7, 62, -58], [7, 84, -42], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 78, z: -45, rx: 3.4, ry: 3.4 },
        { x: 0, y: 71, z: -51, rx: 2.8, ry: 3.0 },
        { x: 0, y: 66, z: -53, rx: 1.8, ry: 1.8 },
      ],
      () => ({ color: ELK.rumpBuff, mat: 'fur' }),
      { capEnd: true, startCollar: { length: 3, bendRad: 0.3 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-14, 80, 44], [14, 112, 84], ({ point, clear, loft }) => {
    loft(ELK_HEAD, 48, 80, (_x, _y, z) => {
      if (z >= 75) return { color: ELK.muzzleDark, mat: 'hide' };
      return { color: z > 66 ? ELK.maneMid : ELK.bodyTan, mat: 'fur' };
    });
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VS,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: ELK.irisDark, irisBrightHex: ELK.irisBright,
      pupilHex: ELK.pupil, scleraHex: ELK.sclera, catchlightHex: ELK.catchlight,
      eyelidHex: ELK.eyelid, browHex: ELK.maneDark, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-8, 82, 52], [8, 92, 79], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 89.5, z: 55, rx: 5.2, ry: 2.8 },
        { x: 0, y: 88.8, z: 66, rx: 4.4, ry: 2.2 },
        { x: 0, y: 88.2, z: 75, rx: 3.4, ry: 1.8 },
      ],
      () => ({ color: ELK.muzzleDark, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  // Grand branching elk antlers (main beam + brow tine + trez tine + crown fork)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`horn_${side}`, 'head', [s * 6, 105, 53], [s < 0 ? -42 : 2, 100, 14], [s < 0 ? -2 : 42, 148, 72], ({ sweep }) => {
      const shadeAnt = (_x, y) => ({ color: y >= 120 ? ELK.antlerIvory : ELK.antlerBase, mat: 'horn' });
      // Main swept-back beam
      sweep(
        [
          { x: s * 6, y: 105, z: 53, rx: 2.3, ry: 2.3 },
          { x: s * 15, y: 112, z: 48, rx: 2.0, ry: 2.0 },
          { x: s * 25, y: 120, z: 38, rx: 1.8, ry: 1.8 },
          { x: s * 32, y: 130, z: 28, rx: 1.5, ry: 1.5 },
          { x: s * 35, y: 140, z: 22, rx: 1.0, ry: 1.0 },
        ],
        shadeAnt, { capStart: true, capEnd: true }
      );
      // Forward brow tine
      sweep(
        [
          { x: s * 10, y: 108, z: 51, rx: 1.5, ry: 1.5 },
          { x: s * 14, y: 115, z: 59, rx: 1.2, ry: 1.2 },
          { x: s * 15, y: 123, z: 65, rx: 0.9, ry: 0.9 },
        ],
        shadeAnt, { capEnd: true }
      );
      // Mid upward tine
      sweep(
        [
          { x: s * 20, y: 116, z: 43, rx: 1.4, ry: 1.4 },
          { x: s * 24, y: 127, z: 46, rx: 1.1, ry: 1.1 },
          { x: s * 25, y: 135, z: 47, rx: 0.8, ry: 0.8 },
        ],
        shadeAnt, { capEnd: true }
      );
      // Back royal tine
      sweep(
        [
          { x: s * 29, y: 125, z: 33, rx: 1.4, ry: 1.4 },
          { x: s * 33, y: 136, z: 35, rx: 1.0, ry: 1.0 },
          { x: s * 34, y: 143, z: 34, rx: 0.8, ry: 0.8 },
        ],
        shadeAnt, { capEnd: true }
      );
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 9;
    part(`ear_${side}`, 'head', [ex, 102, 50], [Math.min(ex, ex + s * 12) - 3, 96, 42], [Math.max(ex, ex + s * 12) + 3, 110, 56], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 102, z: 50, rx: 2.2, ry: 2.6 },
          { x: ex + s * 5, y: 105, z: 48, rx: 2.0, ry: 2.2 },
          { x: ex + s * 9, y: 107, z: 46, rx: 1.2, ry: 1.3 },
        ],
        () => ({ color: ELK.bodyTan, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 25, midZ: 21, kneeZ: 22, footZ: 23, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 25, midZ: 21, kneeZ: 22, footZ: 23, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -33, midZ: -41, kneeZ: -39, footZ: -34, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -33, midZ: -41, kneeZ: -39, footZ: -34, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 13;
    part(`leg_${id}_upper`, parent, [x, 66, topZ], [x - 10, 34, Math.min(topZ, midZ) - 10], [x + 10, 78, Math.max(topZ, midZ) + 10], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 72, z: topZ, rxLat: 6.8, rxMed: 6.2, rFront: 7.0, rBack: 7.2 },
            { x, y: 54, z: midZ + 1, rxLat: 5.2, rxMed: 4.8, rFront: 5.4, rBack: 5.6 },
            { x, y: 38, z: kneeZ, rxLat: 4.2, rxMed: 4.0, rFront: 4.4, rBack: 4.4 },
          ]
          : [
            { x, y: 72, z: topZ, rxLat: 7.6, rxMed: 6.8, rFront: 7.8, rBack: 7.8 },
            { x, y: 54, z: midZ + 2, rxLat: 5.5, rxMed: 5.0, rFront: 5.8, rBack: 6.2 },
            { x, y: 38, z: kneeZ, rxLat: 4.4, rxMed: 4.1, rFront: 4.5, rBack: 4.9 },
          ],
        (lx, ly, lz) => shadeElk(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 38, kneeZ], [x - 8, 6, Math.min(kneeZ, footZ) - 8], [x + 8, 42, Math.max(kneeZ, footZ) + 8], ({ limb }) => {
      limb(
        [
          { x, y: 39, z: kneeZ, rxLat: 4.2, rxMed: 4.0, rFront: 4.4, rBack: 4.6 },
          { x, y: 24, z: (kneeZ + footZ) * 0.5, rxLat: 3.9, rxMed: 3.8, rFront: 4.1, rBack: 4.3 },
          { x, y: 10, z: footZ, rxLat: 4.1, rxMed: 4.0, rFront: 4.3, rBack: 4.4 },
        ],
        (_lx, ly) => ({ color: ly > 24 ? ELK.maneMid : ELK.maneDark, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 8, 0, footZ - 8], [x + 8, 13, footZ + 10], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 4.0, hoofRadiusX: 4.9,
        hoofLenBack: 4.6, hoofLenFront: 5.8, hoofHeight: 6, pasternFwd: 1.3,
        cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: ELK.maneDark,
          coronet: 0x52483e,
          hoofRim: ELK.hoofEdge,
          hoofMid: 0x2c2723,
          hoofDark: ELK.hoofDark,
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
  id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, name: '苔原巨角驼鹿', nameEn: 'Tundra Antler Elk',
  category: 'fauna', rigCategory: 'quadruped', contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS, speciesTaxonomy: SPECIES_TAXONOMY, expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS, motionProfile: MOTION_PROFILE, availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT, createInstance, build, buildVisual,
});
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
