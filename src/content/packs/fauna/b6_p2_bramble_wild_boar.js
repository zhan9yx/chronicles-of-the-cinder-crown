/**
 * @file src/content/packs/fauna/b6_p2_bramble_wild_boar.js
 * Wave-10A W10A-04 | Seat session2 | Quadruped Anatomy V2
 * Asset: `c2_fauna_bramble_wild_boar` (荆棘野猪 / Bramble Wild Boar)
 * Stocky fierce bristled wild boar at 0.0135m/v: arched spiked dorsal mane crest,
 * wedge-shaped snout with pink flat nose disc, curving ivory lower tusks, short
 * sturdy legs, cloven hooves flush at y=0, and recessed amber Option B lateral eyes.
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

export const ASSET_ID = 'c2_fauna_bramble_wild_boar';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VS = 0.0135;

const BOAR = Object.freeze({
  coatDark: 0x3b2c22,
  coatMid: 0x543f30,
  coatBristle: 0x6e5440,
  crestDark: 0x241c17,
  snoutPink: 0xb88480,
  tuskIvory: 0xebe0c8,
  tuskBase: 0xbda886,
  irisDark: 0x6b3a16,
  irisBright: 0xd98a38,
  pupil: 0x0e0e10,
  sclera: 0xe3dcd0,
  catchlight: 0xffffff,
  eyelid: 0x2e221b,
  hoofDark: 0x1c1918,
  hoofEdge: 0x3e3732,
});

function hashB(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function shadeBoar(x, y, z) {
  const n = hashB(x, y, z);
  if (y > 58 && Math.abs(x) <= 4) return { color: BOAR.crestDark, mat: 'fur' };
  return { color: n > 0.55 ? BOAR.coatBristle : (n > 0.22 ? BOAR.coatMid : BOAR.coatDark), mat: 'fur' };
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine', archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low', dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect', nocturnalDilate: 0.24, nightGlow: 0.10,
  moodTint: 'fierce_amber', nearLodMode: 'option_2', farLodMode: 'option_1',
  corneaMaterialId: 30, eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#1f1712', eyelidHex: '#2e221b' },
    mouth: { bone: 'jaw', lipHex: '#3b2c22', backingHex: '#1c1212' },
    overlays: { eyeGlow01: 0.10, eyeGlowHex: '#d98a38' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = [0, 44, 34];
const EYE_X = 10;
const EYE_Y = 48;
const EYE_Z = 42;

function boarEyeSock(side, s) {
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
    voxelSize: VS, pupilShape: 'HorizontalRect', irisHex: '#d98a38', eyelidHex: '#2e221b',
    nocturnal: false, lod0Style: 'option2_flush_rpg', lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([boarEyeSock('L', -1), boarEyeSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const BOAR_AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'graze', 'attack', 'attack_charge', 'hit_flinch', 'stagger', 'sleep', 'death',
]);
export const BOAR_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped', idle: 'forage', strideHz: 1.56, sway: 0.044, lateral: 0.028,
  counter: 0.026, tailLag: 0.55, breathHz: 0.38, breath: 0.016,
  anatomicalPreset: 'ungulate', eyeProfile: EYE_PROFILE, eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const BOAR_MOTION_FIT = Object.freeze({
  version: 1, preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.09, 0.03]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.09, 0.03]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.09, 0.03]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.09, 0.03]), ...UP }),
  ]),
  anchors: Object.freeze([Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.04, 0.28]), ...UP })]),
});
export const MOTION_FIT = BOAR_MOTION_FIT;
export const motionFit = BOAR_MOTION_FIT;

const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.22, 0.22], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.30, 0.48], ry: [-0.34, 0.34], rz: [-0.14, 0.14] }),
  head: jointLimits('head', false, { rx: [-0.26, 0.42], ry: [-0.36, 0.36], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.05], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.05], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-1.05, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-1.05, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.45, 0.45], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.45, 0.45], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.45, 0.45], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.45, 0.45], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
});

const BOAR_TORSO = anatomicalProfile([
  { z: -38, cy: 40.0, rx: 12.8, ryTop: 12.2, ryBot: 11.8, station: ANATOMY_STATIONS.muscular_croup },
  { z: -22, cy: 42.0, rx: 19.2, ryTop: 17.5, ryBot: 17.0, station: ANATOMY_STATIONS.muscular_croup },
  { z: 0, cy: 44.0, rx: 22.0, ryTop: 21.5, ryBot: 19.8, station: ANATOMY_STATIONS.deep_ribcage, dorsalKeel: 0.35 },
  { z: 18, cy: 46.0, rx: 22.8, ryTop: 24.5, ryBot: 20.0, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.44 },
  { z: 32, cy: 45.0, rx: 18.2, ryTop: 19.0, ryBot: 17.8, station: ANATOMY_STATIONS.chest_keel },
]);

const BOAR_HEAD = anatomicalProfile([
  { z: 30, cy: 45.0, rx: 13.8, ryTop: 12.8, ryBot: 11.2, station: ANATOMY_STATIONS.head_cranium },
  { z: 42, cy: 44.0, rx: 12.2, ryTop: 11.0, ryBot: 9.2, station: ANATOMY_STATIONS.head_cranium },
  { z: 54, cy: 41.0, rx: 7.4, ryTop: 6.4, ryBot: 5.8, station: ANATOMY_STATIONS.head_muzzle },
  { z: 62, cy: 39.5, rx: 6.2, ryTop: 5.2, ryBot: 4.8, station: ANATOMY_STATIONS.head_muzzle },
]);

const boarRelief = (x, y, z) => coatFlowRelief(x, y, z, 0.95, 0.14, 1307);

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 38, 36];
  const mouth = oralSculpt(
    (z) => {
      const s = BOAR_HEAD(Math.max(30, Math.min(62, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 39.0, tip: 60, baleen: false, skin: () => BOAR.snoutPink, gum: 0x5c3634, palate: 0x7d3a40, tongue: 0xb56c72 }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2, oral: mouth.meta, limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? BOAR_MOTION_FIT, motionProfile: ctx.motionProfile ?? BOAR_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? BOAR_AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 40, -22], [-26, 20, -46], [26, 68, 4], ({ loft, plug }) => {
    loft(BOAR_TORSO, -38, 0, shadeBoar, { relief: boarRelief, maxReliefPad: 2.0 });
    plug(BOAR_TORSO, 0, 1, 0.28, BOAR.coatDark, 2);
  });

  part('torso', 'pelvis', [0, 44, 0], [-28, 20, -14], [28, 76, 38], ({ loft, plug, sweep }) => {
    plug(BOAR_TORSO, 0, -1, 0.36, BOAR.coatDark, 3);
    loft(BOAR_TORSO, 0, 32, shadeBoar, { relief: boarRelief, maxReliefPad: 2.0 });
    // Spiked dorsal bristle mane crest
    sweep(
      [
        { x: 0, y: 63, z: -12, rx: 3.4, ry: 3.5 },
        { x: 0, y: 68, z: 6, rx: 3.8, ry: 4.5 },
        { x: 0, y: 71, z: 22, rx: 3.6, ry: 4.8 },
      ],
      () => ({ color: BOAR.crestDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  part('neck_0', 'torso', [0, 45, 28], [-18, 28, 20], [18, 66, 40], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 45, z: 26, rx: 16.5, ry: 17.0 },
        { x: 0, y: 45, z: 34, rx: 14.5, ry: 14.5 },
      ],
      (x, y, z) => shadeBoar(x, y, z),
      { startCollar: { length: 5, bendRad: 0.28 }, endCollar: { length: 4, bendRad: 0.26 }, relief: boarRelief }
    );
  });

  part('tail_0', 'pelvis', [0, 44, -36], [-6, 26, -52], [6, 52, -32], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 44, z: -35, rx: 2.4, ry: 2.4 },
        { x: 0, y: 37, z: -43, rx: 1.8, ry: 1.8 },
        { x: 0, y: 31, z: -45, rx: 2.4, ry: 2.4 },
      ],
      () => ({ color: BOAR.crestDark, mat: 'fur' }),
      { capEnd: true, startCollar: { length: 3, bendRad: 0.30 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-18, 30, 26], [18, 60, 68], ({ point, clear, loft, sweep }) => {
    loft(BOAR_HEAD, 30, 62, (_x, _y, z) => {
      if (z >= 58) return { color: BOAR.snoutPink, mat: 'hide' };
      return { color: BOAR.coatMid, mat: 'fur' };
    });
    // Flat disc boar snout
    sweep(
      [
        { x: 0, y: 40.5, z: 60, rx: 6.2, ry: 4.8 },
        { x: 0, y: 40.0, z: 64.2, rx: 5.4, ry: 4.2 },
      ],
      () => ({ color: BOAR.snoutPink, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VS,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: BOAR.irisDark, irisBrightHex: BOAR.irisBright,
      pupilHex: BOAR.pupil, scleraHex: BOAR.sclera, catchlightHex: BOAR.catchlight,
      eyelidHex: BOAR.eyelid, browHex: BOAR.crestDark, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-10, 32, 34], [10, 44, 62], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 38, z: 36, rx: 6.8, ry: 3.4 },
        { x: 0, y: 37.5, z: 48, rx: 5.6, ry: 2.8 },
        { x: 0, y: 37.0, z: 58, rx: 4.4, ry: 2.2 },
      ],
      () => ({ color: BOAR.coatDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
    // Iconic upward-curving ivory lower tusks
    for (const s of [-1, 1]) {
      sweep(
        [
          { x: s * 5.2, y: 38.5, z: 53, rx: 1.8, ry: 1.8 },
          { x: s * 8.5, y: 42.5, z: 55, rx: 1.4, ry: 1.4 },
          { x: s * 9.5, y: 48.0, z: 54, rx: 0.9, ry: 0.9 },
        ],
        (_tx, ty) => ({ color: ty >= 43 ? BOAR.tuskIvory : BOAR.tuskBase, mat: 'horn' }),
        { capStart: true, capEnd: true }
      );
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 9;
    part(`ear_${side}`, 'head', [ex, 52, 35], [Math.min(ex, ex + s * 8) - 3, 48, 28], [Math.max(ex, ex + s * 8) + 3, 62, 40], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 52, z: 35, rx: 2.4, ry: 2.6 },
          { x: ex + s * 3.5, y: 56, z: 34, rx: 2.0, ry: 2.2 },
          { x: ex + s * 5.5, y: 59, z: 33, rx: 1.2, ry: 1.3 },
        ],
        () => ({ color: BOAR.coatDark, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 18, midZ: 15, kneeZ: 16, footZ: 17, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 18, midZ: 15, kneeZ: 16, footZ: 17, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -24, midZ: -30, kneeZ: -28, footZ: -24, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -24, midZ: -30, kneeZ: -28, footZ: -24, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 13;
    part(`leg_${id}_upper`, parent, [x, 32, topZ], [x - 11, 18, Math.min(topZ, midZ) - 11], [x + 11, 44, Math.max(topZ, midZ) + 11], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 38, z: topZ, rxLat: 7.4, rxMed: 6.8, rFront: 7.6, rBack: 7.8 },
            { x, y: 28, z: midZ + 1, rxLat: 5.8, rxMed: 5.4, rFront: 6.0, rBack: 6.2 },
            { x, y: 20, z: kneeZ, rxLat: 4.9, rxMed: 4.6, rFront: 5.1, rBack: 5.1 },
          ]
          : [
            { x, y: 37, z: topZ, rxLat: 7.8, rxMed: 7.0, rFront: 8.0, rBack: 8.0 },
            { x, y: 28, z: midZ + 1, rxLat: 6.0, rxMed: 5.5, rFront: 6.2, rBack: 6.5 },
            { x, y: 20, z: kneeZ, rxLat: 5.0, rxMed: 4.7, rFront: 5.2, rBack: 5.4 },
          ],
        (lx, ly, lz) => shadeBoar(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 20, kneeZ], [x - 8, 5, Math.min(kneeZ, footZ) - 8], [x + 8, 24, Math.max(kneeZ, footZ) + 8], ({ limb }) => {
      limb(
        [
          { x, y: 21, z: kneeZ, rxLat: 4.7, rxMed: 4.5, rFront: 4.9, rBack: 5.1 },
          { x, y: 14, z: (kneeZ + footZ) * 0.5, rxLat: 4.3, rxMed: 4.2, rFront: 4.5, rBack: 4.7 },
          { x, y: 9, z: footZ, rxLat: 4.4, rxMed: 4.3, rFront: 4.6, rBack: 4.8 },
        ],
        () => ({ color: BOAR.coatDark, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 9, footZ], [x - 8, 0, footZ - 8], [x + 8, 12, footZ + 8], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 10, pasternR: 4.2, hoofRadiusX: 4.9,
        hoofLenBack: 4.5, hoofLenFront: 5.5, hoofHeight: 4, pasternFwd: 0.9,
        cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: { color: BOAR.crestDark, mat: 'fur' },
          coronet: { color: BOAR.hoofEdge, mat: 'hoof' },
          hoofWall: { color: BOAR.hoofDark, mat: 'hoof' },
          hoofEdge: { color: BOAR.hoofEdge, mat: 'hoof' },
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
  id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, name: '荆棘野猪', nameEn: 'Bramble Wild Boar',
  category: 'fauna', rigCategory: 'quadruped', contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS, speciesTaxonomy: SPECIES_TAXONOMY, expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS, motionProfile: BOAR_MOTION_PROFILE, availableActions: BOAR_AVAILABLE_ACTIONS,
  motionFit: BOAR_MOTION_FIT, createInstance, build, buildVisual,
});
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
