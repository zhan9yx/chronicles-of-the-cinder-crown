/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_goldstripe_dune_camel.js
 * Wave-10A W10A-04 | Seat session2 | Quadruped Anatomy V2
 * Asset: `c9_pet_goldstripe_dune_camel` (金纹沙丘骆驼 / Goldstripe Dune Camel)
 * Tall desert dromedary camel at 0.017m/v: iconic sweeping S-curved neck, prominent
 * golden-ochre dorsal hump with striped saddle blanket accent, long slender legs,
 * wide padded desert feet flush at y=0, and Option B lateral amber eyes.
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

export const ASSET_ID = 'c9_pet_goldstripe_dune_camel';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.017;
const VS = VOXEL_SIZE;

const CML = Object.freeze({
  sandMain: 0xd4aa72,
  sandDark: 0xb0844c,
  sandLight: 0xe6c89a,
  goldStripe: 0xebbb4e,
  creamBelly: 0xeee0c4,
  padDark: 0x5c4734,
  noseDark: 0x47382c,
  irisDark: 0x4f3518,
  irisBright: 0xc28a38,
  pupil: 0x0e0f12,
  sclera: 0xe8e2d5,
  catchlight: 0xffffff,
  eyelid: 0x6b4e2e,
});

function hashC(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function shadeCamel(x, y, z) {
  const n = hashC(x, y, z);
  if (y > 86 && Math.abs(x) < 10 && Math.abs(z) % 6 < 2) return { color: CML.goldStripe, mat: 'fur' };
  if (y < 60 && Math.abs(x) < 12) return { color: CML.creamBelly, mat: 'fur' };
  return { color: n > 0.5 ? CML.sandLight : (n > 0.2 ? CML.sandMain : CML.sandDark), mat: 'fur' };
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine', archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low', dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect', nocturnalDilate: 0.2, nightGlow: 0.08,
  moodTint: 'dune_amber', nearLodMode: 'option_2', farLodMode: 'option_1',
  corneaMaterialId: 30, eyelidMaterialId: 31,
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#2e2214', eyelidHex: '#6b4e2e' },
    mouth: { bone: 'jaw', lipHex: '#47382c', backingHex: '#1f1712' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#c28a38' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = [0, 108, 60];
const EYE_X = 8;
const EYE_Y = 112;
const EYE_Z = 68;

function cmlEyeSock(side, s) {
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
    voxelSize: VS, pupilShape: 'HorizontalRect', irisHex: '#c28a38', eyelidHex: '#6b4e2e',
    nocturnal: false, lod0Style: 'option2_flush_rpg', lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([cmlEyeSock('L', -1), cmlEyeSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

const AVAILABLE_ACTIONS = Object.freeze(['idle', 'walk', 'run', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death']);
const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped', idle: 'forage', strideHz: 1.24, sway: 0.042, lateral: 0.026,
  counter: 0.032, tailLag: 0.55, breathHz: 0.28, breath: 0.015,
  anatomicalPreset: 'ungulate', eyeProfile: EYE_PROFILE, eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1, preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.17, 0.03]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.17, 0.03]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.17, 0.03]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.17, 0.03]), ...UP }),
  ]),
  anchors: Object.freeze([Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.04, 0.34]), ...UP })]),
});

const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.14, 0.14], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.24], ry: [-0.36, 0.36], rz: [-0.16, 0.16] }),
  head: jointLimits('head', false, { rx: [-0.22, 0.22], ry: [-0.36, 0.36], rz: [-0.16, 0.16] }),
  jaw: jointLimits('jaw', false, { rx: [-0.05, 0.32], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.28], ry: [-0.24, 0.24], rz: [-0.28, 0.28] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.28], ry: [-0.24, 0.24], rz: [-0.28, 0.28] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.35], ry: [-0.40, 0.40], rz: [-0.35, 0.35] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.52, 0.52], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.52, 0.52], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.52, 0.52], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.52, 0.52], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.90], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.90], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.90, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.90, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.38, 0.38], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.38, 0.38], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.38, 0.38], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.38, 0.38], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

const CML_TORSO = anatomicalProfile([
  { z: -42, cy: 76.0, rx: 12.0, ryTop: 11.5, ryBot: 11.0, station: ANATOMY_STATIONS.muscular_croup },
  { z: -26, cy: 77.5, rx: 17.8, ryTop: 16.5, ryBot: 16.0, station: ANATOMY_STATIONS.tucked_flank, flankFlat: 0.42 },
  { z: -4, cy: 80.0, rx: 20.5, ryTop: 32.0, ryBot: 20.0, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.20 },
  { z: 16, cy: 79.0, rx: 19.6, ryTop: 22.0, ryBot: 21.5, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 32, cy: 77.0, rx: 15.0, ryTop: 15.5, ryBot: 16.0, station: ANATOMY_STATIONS.chest_keel },
]);

const CML_HEAD = anatomicalProfile([
  { z: 56, cy: 109.5, rx: 8.8, ryTop: 8.6, ryBot: 7.8, station: ANATOMY_STATIONS.head_cranium },
  { z: 68, cy: 109.0, rx: 8.2, ryTop: 7.8, ryBot: 7.0, station: ANATOMY_STATIONS.head_cranium },
  { z: 78, cy: 106.0, rx: 6.2, ryTop: 5.5, ryBot: 4.8, station: ANATOMY_STATIONS.head_muzzle },
  { z: 85, cy: 104.5, rx: 5.4, ryTop: 4.6, ryBot: 4.2, station: ANATOMY_STATIONS.head_muzzle },
]);

const cmlRelief = (x, y, z) => coatFlowRelief(x, y, z, 0.72, 0.14, 1103);

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 102, 64];
  const mouth = oralSculpt(
    (z) => {
      const s = CML_HEAD(Math.max(56, Math.min(85, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 102.5, tip: 83, baleen: false, skin: () => CML.noseDark, gum: 0x4f382e, palate: 0x7a4248, tongue: 0xb06c74 }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2, oral: mouth.meta, limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT, motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 76, -26], [-24, 52, -48], [24, 114, 0], ({ loft }) => {
    loft(CML_TORSO, -42, -4, shadeCamel, { relief: cmlRelief, maxReliefPad: 1.7 });
  });

  part('torso', 'pelvis', [0, 79, -4], [-26, 52, -16], [26, 116, 38], ({ loft, plug }) => {
    plug(CML_TORSO, -4, -1, 0.28, CML.sandDark, 2);
    loft(CML_TORSO, -4, 32, shadeCamel, { relief: cmlRelief, maxReliefPad: 1.7 });
  });

  // Sweeping S-curved camel neck
  part('neck_0', 'torso', [0, 78, 28], [-14, 56, 22], [14, 118, 66], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 74, z: 26, rx: 11.8, ry: 12.6 },
        { x: 0, y: 69, z: 38, rx: 9.8, ry: 10.6 },
        { x: 0, y: 78, z: 48, rx: 8.8, ry: 9.6 },
        { x: 0, y: 94, z: 54, rx: 8.2, ry: 9.0 },
        { x: 0, y: 106, z: 59, rx: 7.8, ry: 8.4 },
      ],
      (nx, ny, nz) => shadeCamel(nx, ny, nz),
      { startCollar: { length: 5, bendRad: 0.35 }, endCollar: { length: 4, bendRad: 0.32 }, relief: cmlRelief }
    );
  });

  part('tail_0', 'pelvis', [0, 78, -40], [-6, 42, -56], [6, 84, -36], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 78, z: -39, rx: 2.8, ry: 2.8 },
        { x: 0, y: 64, z: -47, rx: 2.0, ry: 2.0 },
        { x: 0, y: 50, z: -49, rx: 1.8, ry: 1.8 },
        { x: 0, y: 44, z: -48, rx: 2.8, ry: 3.0 },
      ],
      (_x, y) => ({ color: y < 50 ? CML.sandDark : CML.sandMain, mat: 'fur' }),
      { capEnd: true, startCollar: { length: 3, bendRad: 0.3 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-12, 94, 52], [12, 122, 90], ({ point, clear, loft }) => {
    loft(CML_HEAD, 56, 85, (_x, _y, z) => {
      if (z >= 81) return { color: CML.noseDark, mat: 'hide' };
      return { color: CML.sandMain, mat: 'fur' };
    });
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VS,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: CML.irisDark, irisBrightHex: CML.irisBright,
      pupilHex: CML.pupil, scleraHex: CML.sclera, catchlightHex: CML.catchlight,
      eyelidHex: CML.eyelid, browHex: CML.sandDark, nocturnal: false,
    });
    // Mirror-symmetric lodStep:2-aligned eye read in +Z and 3/4 views
    for (const [x0, x1] of [[-10, -9], [8, 9]]) {
      for (let x = x0; x <= x1; x++) {
        for (let z = 68; z <= 71; z++) {
          point(x, 111, z, CML.pupil, 'cornea');
          point(x, 112, z, CML.pupil, 'cornea');
          point(x, 113, z, CML.eyelid, 'eyelid');
        }
      }
    }
  });

  part('jaw', 'head', jawPivot, [-6, 95, 60], [6, 105, 84], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 102, z: 63, rx: 4.5, ry: 2.4 },
        { x: 0, y: 101.5, z: 73, rx: 3.9, ry: 2.0 },
        { x: 0, y: 101, z: 81, rx: 3.2, ry: 1.7 },
      ],
      () => ({ color: CML.sandLight, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 6;
    part(`ear_${side}`, 'head', [ex, 114, 59], [Math.min(ex, ex + s * 6) - 3, 110, 54], [Math.max(ex, ex + s * 6) + 3, 121, 64], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 114, z: 59, rx: 1.8, ry: 2.0 },
          { x: ex + s * 3, y: 117, z: 58, rx: 1.5, ry: 1.7 },
        ],
        () => ({ color: CML.sandDark, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 20, midZ: 17, kneeZ: 18, footZ: 19, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 20, midZ: 17, kneeZ: 18, footZ: 19, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -28, midZ: -35, kneeZ: -32, footZ: -28, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -28, midZ: -35, kneeZ: -32, footZ: -28, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 12;
    part(`leg_${id}_upper`, parent, [x, 66, topZ], [x - 10, 34, Math.min(topZ, midZ) - 10], [x + 10, 78, Math.max(topZ, midZ) + 10], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 72, z: topZ, rxLat: 6.5, rxMed: 6.0, rFront: 6.7, rBack: 6.9 },
            { x, y: 54, z: midZ + 1, rxLat: 5.0, rxMed: 4.6, rFront: 5.2, rBack: 5.4 },
            { x, y: 38, z: kneeZ, rxLat: 4.2, rxMed: 4.0, rFront: 4.4, rBack: 4.4 },
          ]
          : [
            { x, y: 71, z: topZ, rxLat: 7.0, rxMed: 6.4, rFront: 7.2, rBack: 7.2 },
            { x, y: 54, z: midZ + 2, rxLat: 5.2, rxMed: 4.8, rFront: 5.4, rBack: 5.8 },
            { x, y: 38, z: kneeZ, rxLat: 4.4, rxMed: 4.1, rFront: 4.6, rBack: 4.8 },
          ],
        (lx, ly, lz) => shadeCamel(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 38, kneeZ], [x - 8, 6, Math.min(kneeZ, footZ) - 8], [x + 8, 42, Math.max(kneeZ, footZ) + 8], ({ limb }) => {
      limb(
        [
          { x, y: 39, z: kneeZ, rxLat: 4.2, rxMed: 4.0, rFront: 4.4, rBack: 4.6 },
          { x, y: 24, z: (kneeZ + footZ) * 0.5, rxLat: 3.9, rxMed: 3.8, rFront: 4.1, rBack: 4.3 },
          { x, y: 10, z: footZ, rxLat: 4.4, rxMed: 4.2, rFront: 4.6, rBack: 4.6 },
        ],
        () => ({ color: CML.sandMain, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 9, 0, footZ - 9], [x + 9, 13, footZ + 9], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 4.4, hoofRadiusX: 5.8,
        hoofLenBack: 5.4, hoofLenFront: 6.4, hoofHeight: 4, pasternFwd: 0.8,
        cloven: true, dewclaws: false, horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: { color: CML.sandDark, mat: 'fur' },
          coronet: { color: CML.padDark, mat: 'hide' },
          hoofWall: { color: CML.padDark, mat: 'hide' },
          hoofEdge: { color: CML.sandDark, mat: 'hide' },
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
  id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, name: '金纹沙丘骆驼', nameEn: 'Goldstripe Dune Camel',
  category: 'pet', rigCategory: 'quadruped', contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS, speciesTaxonomy: SPECIES_TAXONOMY, expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS, motionProfile: MOTION_PROFILE, availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT, createInstance, build, buildVisual,
});
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
