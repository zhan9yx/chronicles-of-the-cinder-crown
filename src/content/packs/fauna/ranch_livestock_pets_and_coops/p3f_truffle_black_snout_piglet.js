/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_truffle_black_snout_piglet.js
 * Wave-10A W10A-05 | Seat session2 | Quadruped Anatomy V2
 * Asset: `c8_rnch_truffle_black_snout_piglet` (黑鼻松露小猪 / Truffle Black-Snout Piglet)
 * Cute compact cream-pink truffle piglet at 0.011m/v: velvety charcoal-black snout
 * & ear tips, rounded plump baby belly, tiny curly tail, short cloven trotters flush at y=0,
 * and bright Option B lateral dark eyes.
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

export const ASSET_ID = 'c8_rnch_truffle_black_snout_piglet';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.011;
const VS = VOXEL_SIZE;

const PGL = Object.freeze({
  creamHi: 0xf2dcd4,
  creamMid: 0xe3c2ba,
  creamShade: 0xc9a098,
  snoutBlack: 0x262428,
  earDark: 0x363034,
  irisDark: 0x302116,
  irisBright: 0x6b482e,
  pupil: 0x0d0d10,
  sclera: 0xeee8e2,
  catchlight: 0xffffff,
  eyelid: 0xc29890,
  hoofDark: 0x222024,
  hoofEdge: 0x454046,
});

function hashPg(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function shadePiglet(x, y, z, v = 0) {
  const n = hashPg(x, y, z);
  if (v < -0.4) return { color: PGL.creamShade, mat: 'hide' };
  return { color: n > 0.5 ? PGL.creamHi : PGL.creamMid, mat: 'hide' };
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine', archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low', dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect', nocturnalDilate: 0.18, nightGlow: 0.04,
  moodTint: 'bright_dark', nearLodMode: 'option_2', farLodMode: 'option_1',
  corneaMaterialId: 30, eyelidMaterialId: 31,
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#262428', eyelidHex: '#c29890' },
    mouth: { bone: 'jaw', lipHex: '#363034', backingHex: '#1f1618' },
    overlays: { eyeGlow01: 0.04, eyeGlowHex: '#6b482e' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = [0, 32, 22];
const EYE_X = 9;
const EYE_Y = 35;
const EYE_Z = 29;

function pglEyeSock(side, s) {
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
    voxelSize: VS, pupilShape: 'HorizontalRect', irisHex: '#6b482e', eyelidHex: '#c29890',
    nocturnal: false, lod0Style: 'option2_flush_rpg', lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([pglEyeSock('L', -1), pglEyeSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const AVAILABLE_ACTIONS = Object.freeze(['idle', 'walk', 'run', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death']);
export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped', idle: 'forage', strideHz: 1.85, sway: 0.05, lateral: 0.032,
  counter: 0.022, tailLag: 0.78, breathHz: 0.45, breath: 0.018,
  anatomicalPreset: 'ungulate', eyeProfile: EYE_PROFILE, eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1, preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.07, 0.02]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.07, 0.02]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.07, 0.02]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.07, 0.02]), ...UP }),
  ]),
  anchors: Object.freeze([Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.01, 0.14]), ...UP })]),
});

const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.08, 0.08], ry: [-0.10, 0.10], rz: [-0.06, 0.06], bend: 0.10 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.20, 0.30], ry: [-0.28, 0.28], rz: [-0.12, 0.12], bend: 0.24 }),
  head: jointLimits('head', false, { rx: [-0.18, 0.26], ry: [-0.30, 0.30], rz: [-0.12, 0.12], bend: 0.22 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.38, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.32 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.56], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.36 }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.26, 0.26], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.24 }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.38, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.32 }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.56], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.36 }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.26, 0.26], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.24 }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.36, 0.40], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.32 }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.52, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.36 }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.26, 0.26], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.24 }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.36, 0.40], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.32 }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.52, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.36 }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.26, 0.26], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.24 }),
});

const PGL_TORSO = anatomicalProfile([
  { z: -30.5, cy: 31.2, rx: 2.0, ryTop: 1.9, ryBot: 1.9, station: ANATOMY_STATIONS.muscular_croup },
  { z: -28.5, cy: 30.8, rx: 8.2, ryTop: 7.8, ryBot: 7.4, station: ANATOMY_STATIONS.muscular_croup },
  { z: -25.5, cy: 30.4, rx: 13.0, ryTop: 12.4, ryBot: 11.8, station: ANATOMY_STATIONS.muscular_croup },
  { z: -12, cy: 31.0, rx: 17.5, ryTop: 15.8, ryBot: 16.5, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 4, cy: 31.5, rx: 18.2, ryTop: 16.5, ryBot: 17.2, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 18, cy: 32.0, rx: 16.2, ryTop: 15.2, ryBot: 15.5, station: ANATOMY_STATIONS.chest_keel },
]);

const PGL_HEAD = anatomicalProfile([
  { z: 18, cy: 33.0, rx: 11.8, ryTop: 11.2, ryBot: 10.2, station: ANATOMY_STATIONS.head_cranium },
  { z: 28, cy: 32.6, rx: 10.8, ryTop: 10.0, ryBot: 8.8, station: ANATOMY_STATIONS.head_cranium },
  { z: 36, cy: 30.2, rx: 6.4, ryTop: 5.4, ryBot: 4.9, station: ANATOMY_STATIONS.head_muzzle },
  { z: 41, cy: 29.5, rx: 5.4, ryTop: 4.5, ryBot: 4.2, station: ANATOMY_STATIONS.head_muzzle },
]);

const pglRelief = (x, y, z) => coatFlowRelief(x, y, z, 0.48, 0.18, 1511);

export function buildTruffleBlackSnoutPigletRig(ctx = {}) {
  const jawPivot = [0, 27, 23];
  const mouth = oralSculpt(
    (z) => {
      const s = PGL_HEAD(Math.max(18, Math.min(41, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 27.8, tip: 39, baleen: false, skin: () => PGL.snoutBlack, gum: 0x423036, palate: 0x733a42, tongue: 0xb56c78 }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2, oral: mouth.meta, limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT, motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 30, -12], [-22, 13, -32], [22, 52, 6], ({ loft }) => {
    loft(PGL_TORSO, -30, 4, shadePiglet, { relief: pglRelief, maxReliefPad: 1.3 });
  });

  part('torso', 'pelvis', [0, 31, 4], [-22, 13, -8], [22, 52, 24], ({ loft, plug }) => {
    plug(PGL_TORSO, 4, -1, 0.28, PGL.creamShade, 2);
    loft(PGL_TORSO, 4, 18, shadePiglet, { relief: pglRelief, maxReliefPad: 1.3 });
  });

  part('neck_0', 'torso', [0, 32, 18], [-15, 19, 10], [15, 48, 28], ({ sweep, point }) => {
    sweep(
      [
        { x: 0, y: 32, z: 16, rx: 13.0, ry: 12.8 },
        { x: 0, y: 32.5, z: 22, rx: 11.8, ry: 11.6 },
      ],
      (x, y, z) => shadePiglet(x, y, z),
      { capStart: true, capEnd: true, startCollar: { length: 4, bendRad: 0.25 }, endCollar: { length: 3, bendRad: 0.24 }, relief: pglRelief }
    );
    const addCap = (zEdge, dir, cy, rx0, ry0) => {
      for (let i = 1; i <= 3; i++) {
        const z = zEdge + dir * i;
        const scale = Math.sqrt(Math.max(0.08, 1 - (i / 3.25) ** 2));
        const rx = rx0 * scale;
        const ry = ry0 * scale;
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
          for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
            if (Math.hypot(x / rx, (y - cy) / ry) <= 1.0) {
              point(x, y, z, shadePiglet(x, y, z));
            }
          }
        }
      }
    };
    addCap(13, -1, 32, 11.5, 11.3);
    addCap(23, 1, 32.5, 10.6, 10.4);
  });

  part('tail_0', 'pelvis', [0, 34, -25], [-6, 28, -36], [6, 44, -22], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 34, z: -24, rx: 1.8, ry: 1.8 },
        { x: 2.0, y: 37, z: -28, rx: 1.4, ry: 1.4 },
        { x: 0, y: 39, z: -30, rx: 1.2, ry: 1.2 },
        { x: -1.8, y: 36, z: -29, rx: 1.0, ry: 1.0 },
      ],
      () => ({ color: PGL.creamShade, mat: 'hide' }),
      { capEnd: true }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-14, 20, 14], [14, 46, 46], ({ point, clear, loft, sweep }) => {
    loft(PGL_HEAD, 18, 41, (_x, _y, z) => {
      if (z >= 35) return { color: PGL.snoutBlack, mat: 'hide' };
      return { color: PGL.creamHi, mat: 'hide' };
    });
    sweep(
      [
        { x: 0, y: 30.2, z: 39, rx: 5.5, ry: 4.3 },
        { x: 0, y: 29.8, z: 42.6, rx: 4.8, ry: 3.8 },
      ],
      () => ({ color: PGL.snoutBlack, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VS,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: PGL.irisDark, irisBrightHex: PGL.irisBright,
      pupilHex: PGL.pupil, scleraHex: PGL.sclera, catchlightHex: PGL.catchlight,
      eyelidHex: PGL.eyelid, browHex: PGL.creamShade, nocturnal: false,
    });
    // Mirror-symmetric 2x2 eye blocks aligned to lo=[-14,20,14] lodStep:2 bins
    // Clear stray sclera/catchlight voxels from sculptOptionBLateralEyes on both sides
    // so both eyes read identically in +Z front closeup.
    for (const s of [-1, 1]) {
      for (let by = 34; by <= 36; by++) {
        for (let bz = 27; bz <= 32; bz++) {
          clear(s * 9, by, bz);
          clear(s * 8, by, bz);
        }
      }
      for (const bx of [8, 9]) {
        for (const bz of [28, 29, 30, 31]) {
          point(s * bx, 34, bz, PGL.pupil, 'eye_cornea');
          point(s * bx, 35, bz, PGL.irisDark, 'eye_cornea');
          point(s * bx, 36, bz, PGL.eyelid, 'eyelid_skin');
        }
      }
    }
  });

  part('jaw', 'head', jawPivot, [-8, 22, 21], [8, 32, 41], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 27, z: 23, rx: 5.2, ry: 2.6 },
        { x: 0, y: 26.8, z: 31, rx: 4.4, ry: 2.1 },
        { x: 0, y: 26.6, z: 38, rx: 3.4, ry: 1.7 },
      ],
      () => ({ color: PGL.creamMid, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 8;
    part(`ear_${side}`, 'head', [ex, 40, 22], [Math.min(ex, ex + s * 8) - 3, 34, 18], [Math.max(ex, ex + s * 8) + 3, 49, 32], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 40, z: 22, rx: 2.3, ry: 2.4 },
          { x: ex + s * 3.8, y: 42, z: 25, rx: 2.0, ry: 2.1 },
          { x: ex + s * 5.2, y: 40, z: 29, rx: 1.3, ry: 1.4 },
        ],
        (_lx, _ly, lz) => ({ color: lz >= 24 ? PGL.earDark : PGL.creamMid, mat: 'hide' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 12, midZ: 10, kneeZ: 11, footZ: 12, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 12, midZ: 10, kneeZ: 11, footZ: 12, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -16, midZ: -20, kneeZ: -18, footZ: -16, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -16, midZ: -20, kneeZ: -18, footZ: -16, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 10.5;
    part(`leg_${id}_upper`, parent, [x, 22, topZ], [x - 9, 12, Math.min(topZ, midZ) - 9], [x + 9, 32, Math.max(topZ, midZ) + 9], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 26, z: topZ, rxLat: 5.8, rxMed: 5.4, rFront: 6.0, rBack: 6.2 },
            { x, y: 20, z: midZ + 1, rxLat: 4.8, rxMed: 4.5, rFront: 5.0, rBack: 5.1 },
            { x, y: 15, z: kneeZ, rxLat: 4.2, rxMed: 4.0, rFront: 4.4, rBack: 4.4 },
          ]
          : [
            { x, y: 26, z: topZ, rxLat: 6.2, rxMed: 5.6, rFront: 6.4, rBack: 6.4 },
            { x, y: 20, z: midZ + 1, rxLat: 5.0, rxMed: 4.6, rFront: 5.2, rBack: 5.4 },
            { x, y: 15, z: kneeZ, rxLat: 4.3, rxMed: 4.1, rFront: 4.5, rBack: 4.6 },
          ],
        (lx, ly, lz) => shadePiglet(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 15, kneeZ], [x - 7, 10, Math.min(kneeZ, footZ) - 7], [x + 7, 19, Math.max(kneeZ, footZ) + 7], ({ limb }) => {
      limb(
        [
          { x, y: 16, z: kneeZ, rxLat: 4.0, rxMed: 3.9, rFront: 4.2, rBack: 4.3 },
          { x, y: 13, z: (kneeZ + footZ) * 0.5, rxLat: 3.8, rxMed: 3.7, rFront: 4.0, rBack: 4.1 },
          { x, y: 10.5, z: footZ, rxLat: 3.7, rxMed: 3.6, rFront: 3.9, rBack: 4.0 },
        ],
        () => ({ color: PGL.creamMid, mat: 'hide' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 8, footZ], [x - 7, 0, footZ - 7], [x + 7, 11, footZ + 7], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 9, pasternR: 3.8, hoofRadiusX: 4.4,
        hoofLenBack: 4.0, hoofLenFront: 4.8, hoofHeight: 4, pasternFwd: 0.8,
        cloven: true, dewclaws: false, horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: { color: 0x2c282c, mat: 'hide' },
          coronet: { color: 0x2a262a, mat: 'hoof' },
          hoofWall: { color: PGL.hoofDark, mat: 'hoof' },
          hoofEdge: { color: 0x332e33, mat: 'hoof' },
        },
      });
    });
  }

  const h = rigH.complete();
  h.eyeSockets = sockets;
  h.expressionSpec = EXPRESSION_SPEC;
  return h;
}

export function buildVisual(ctx = {}) { return buildTruffleBlackSnoutPigletRig(ctx); }
export function build(idOrCtx, maybeCtx) {
  return buildVisual(typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {}));
}
export function createInstance(overrides = {}) {
  return { id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, contractVersion: CONTRACT_VERSION, voxelSizeMeters: VS, ...overrides };
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, name: '黑鼻松露小猪', nameEn: 'Truffle Black-Snout Piglet',
  category: 'fauna', rigCategory: 'quadruped', contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS, speciesTaxonomy: SPECIES_TAXONOMY, expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS, motionProfile: MOTION_PROFILE, availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT, createInstance, build, buildVisual,
});
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
