/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_curved_horn_goat.js
 * Wave-9B W9B-02 | Seat session2 | Quadruped Anatomy V2
 *
 * Asset: `c8_rnch_curved_horn_goat`
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`
 * Name: 弯角牧羊 / Curved-Horn Ranch Goat
 *
 * Domestic silver-and-espresso farm billy goat at 0.011m/v (withers ~0.77m,
 * bellyRatio ~0.46, cannon >= 7v): deep backward-arcing curved horns, long
 * brindled chin goatee, hemp rope neck halter, cloven hooves at y=0, and
 * recessed Option B lateral amber eyes.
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

export const ASSET_ID = 'c8_rnch_curved_horn_goat';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.011;

function hashBilly(x, y, z) {
  let v = (Math.imul(x, 2654435761) + Math.imul(y, 1597334677) + Math.imul(z, 3812015801)) | 0;
  v = Math.imul(v ^ (v >>> 14), 1274126177);
  return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
}

const BILLY = Object.freeze({
  silverGrey: 0xa49e96,
  ashCoat: 0x7a736b,
  espresso: 0x45352b,
  soot: 0x2c221d,
  creamBeard: 0xcabfae,
  ropeTan: 0xa88a56,
  hornDark: 0x3b3128,
  hornLight: 0x786550,
  irisDark: 0x906c20,
  irisBright: 0xdca93c,
  pupil: 0x101114,
  sclera: 0xdad2c4,
  catchlight: 0xf7fbff,
  eyelid: 0x27201c,
  hoofDark: 0x1c191a,
  hoofRim: 0x3e3735,
});

function shadeBillyCoat(x, y, z, v = 0) {
  const n = hashBilly(x, y, z);
  if (z < -12 || v < -0.45) return { color: n > 0.5 ? BILLY.espresso : BILLY.soot, mat: 'fur' };
  if (Math.abs(x) <= 2 && v > 0.5) return { color: BILLY.soot, mat: 'fur' };
  return { color: n > 0.52 ? BILLY.silverGrey : BILLY.ashCoat, mat: 'fur' };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.34,
  nightGlow: 0.1,
  moodTint: 'amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

const B_HEAD_PIVOT = [0, 60, 40];
const B_EYE_X = 8;
const B_EYE_Y = 64;
const B_EYE_Z = 49;

function bSock(side, s) {
  const m = (v, p) => Math.round((v - p) * VOXEL_SIZE * 10000) / 10000;
  const cx = s * (B_EYE_X - 1);
  const ox = s * B_EYE_X;
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([m(Math.min(cx, ox), B_HEAD_PIVOT[0]), m(B_EYE_Y - 1, B_HEAD_PIVOT[1]), m(B_EYE_Z - 2, B_HEAD_PIVOT[2])]),
      max: Object.freeze([m(Math.max(cx, ox) + 1, B_HEAD_PIVOT[0]), m(B_EYE_Y + 2, B_HEAD_PIVOT[1]), m(B_EYE_Z + 3, B_HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([m(cx + 0.5, B_HEAD_PIVOT[0]), m(B_EYE_Y + 0.5, B_HEAD_PIVOT[1]), m(B_EYE_Z + 0.5, B_HEAD_PIVOT[2])]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'HorizontalRect',
    irisHex: '#dca93c',
    eyelidHex: '#27201c',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([bSock('L', -1), bSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'attack_charge', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.88,
  sway: 0.038,
  lateral: 0.026,
  counter: 0.038,
  tailLag: 0.36,
  breathHz: 0.46,
  breath: 0.011,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.72], ry: [-0.55, 0.55], rz: [-0.25, 0.25] }),
  head: jointLimits('head', false, { rx: [-0.35, 0.62], ry: [-0.5, 0.5], rz: [-0.22, 0.22] }),
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.088, 0.02]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.088, 0.02]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.088, 0.02]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.088, 0.02]), ...UP }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.025, 0.25]), ...UP }),
  ]),
});

const BILLY_TORSO = anatomicalProfile([
  { z: -40, cy: 50.0, rx: 9.5, ryTop: 8.8, ryBot: 8.5, station: ANATOMY_STATIONS.muscular_croup, croupGroove: 0.22 },
  { z: -26, cy: 51.0, rx: 15.6, ryTop: 13.8, ryBot: 13.2, station: ANATOMY_STATIONS.tucked_flank, flankFlat: 0.5 },
  { z: -6, cy: 51.4, rx: 17.2, ryTop: 14.8, ryBot: 15.8, station: ANATOMY_STATIONS.deep_ribcage, dorsalKeel: 0.24, flankFlat: 0.52 },
  { z: 14, cy: 52.0, rx: 17.4, ryTop: 16.8, ryBot: 16.6, station: ANATOMY_STATIONS.withers_crest, ventralKeel: 0.22 },
  { z: 28, cy: 52.8, rx: 13.0, ryTop: 12.8, ryBot: 13.0, station: ANATOMY_STATIONS.chest_keel },
]);

const BILLY_HEAD = anatomicalProfile([
  { z: 38, cy: 60.5, rx: 9.2, ryTop: 8.5, ryBot: 7.8, station: ANATOMY_STATIONS.head_cranium },
  { z: 48, cy: 60.8, rx: 8.5, ryTop: 7.8, ryBot: 6.6, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.42 },
  { z: 57, cy: 58.2, rx: 6.2, ryTop: 5.2, ryBot: 4.8, station: ANATOMY_STATIONS.head_muzzle },
  { z: 64, cy: 56.6, rx: 4.4, ryTop: 3.8, ryBot: 3.6, station: ANATOMY_STATIONS.head_muzzle },
]);

const billyRelief = (x, y, z) => coatFlowRelief(x, y, z, 0.9, 0.17, 117);

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 54, 45];
  const mouth = oralSculpt(
    (z) => {
      const s = BILLY_HEAD(Math.max(38, Math.min(64, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 54.5, tip: 62, baleen: false, skin: () => BILLY.espresso, gum: BILLY.espresso, palate: 0x703642, tongue: 0xbd6e78 }
  );

  const rigH = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 50, -22], [-22, 32, -44], [22, 70, -4], ({ loft }) => {
    loft(BILLY_TORSO, -40, -6, shadeBillyCoat, { relief: billyRelief, maxReliefPad: 1.6 });
  });

  part('torso', 'pelvis', [0, 51, -6], [-23, 32, -18], [23, 74, 32], ({ loft, plug }) => {
    plug(BILLY_TORSO, -6, -1, 0.34, BILLY.soot, 2);
    loft(BILLY_TORSO, -6, 28, shadeBillyCoat, { relief: billyRelief, maxReliefPad: 1.6 });
  });

  part('neck_0', 'torso', [0, 53, 24], [-15, 40, 18], [15, 72, 45], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 53, z: 23, rx: 11.4, ry: 11.8 },
        { x: 0, y: 56, z: 30, rx: 10.0, ry: 10.4 },
        { x: 0, y: 59, z: 37, rx: 8.8, ry: 9.2 },
        { x: 0, y: 61, z: 41, rx: 7.8, ry: 8.2 },
      ],
      shadeBillyCoat,
      { startCollar: { length: 5, bendRad: 0.36 }, endCollar: { length: 4, bendRad: 0.34 }, relief: billyRelief }
    );
    // Hemp rope ranch halter band
    sweep(
      [
        { x: 0, y: 57, z: 34, rx: 9.4, ry: 9.6 },
        { x: 0, y: 57.6, z: 36, rx: 9.4, ry: 9.6 },
      ],
      () => ({ color: BILLY.ropeTan, mat: 'fabric' }),
      { capStart: false, capEnd: false }
    );
  });

  part('tail_0', 'pelvis', [0, 51, -38], [-6, 46, -50], [6, 66, -32], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 51, z: -36, rx: 3.6, ry: 3.4 },
        { x: 0, y: 56, z: -42, rx: 3.0, ry: 3.2 },
        { x: 0, y: 60, z: -44, rx: 2.0, ry: 2.2 },
      ],
      () => ({ color: BILLY.soot, mat: 'fur' }),
      { capEnd: true, startCollar: { length: 3, bendRad: 0.38 } }
    );
  });

  part('head', 'neck_0', B_HEAD_PIVOT, [-13, 48, 34], [13, 73, 67], ({ point, clear, loft, sweep }) => {
    loft(BILLY_HEAD, 39, 64, (x, y, z) => ({
      color: Math.abs(x) <= 2 ? BILLY.creamBeard : (z > 53 ? BILLY.soot : BILLY.espresso),
      mat: 'fur',
    }));
    sweep(
      [
        { x: 0, y: 60, z: 37, rx: 6.8, ry: 6.4 },
        { x: 0, y: 60.5, z: 44, rx: 6.2, ry: 5.8 },
      ],
      () => ({ color: BILLY.soot, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: B_HEAD_PIVOT,
      voxelSize: VOXEL_SIZE,
      eyeXAbs: B_EYE_X,
      eyeY: B_EYE_Y,
      eyeZ: B_EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: BILLY.irisDark,
      irisBrightHex: BILLY.irisBright,
      pupilHex: BILLY.pupil,
      scleraHex: BILLY.sclera,
      catchlightHex: BILLY.catchlight,
      eyelidHex: BILLY.eyelid,
      browHex: BILLY.soot,
      nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-8, 41, 41], [8, 58, 65], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 54, z: 44, rx: 5.0, ry: 2.8 },
        { x: 0, y: 53.4, z: 51, rx: 4.1, ry: 2.2 },
        { x: 0, y: 53.0, z: 59, rx: 3.1, ry: 1.7 },
        { x: 0, y: 53.2, z: 62.5, rx: 2.3, ry: 1.3 },
      ],
      () => ({ color: BILLY.espresso, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
    // Long billy-goat beard
    sweep(
      [
        { x: 0, y: 52, z: 59, rx: 2.2, ry: 2.2 },
        { x: 0, y: 47, z: 60.5, rx: 2.0, ry: 2.0 },
        { x: 0, y: 43, z: 59.5, rx: 1.2, ry: 1.3 },
      ],
      () => ({ color: BILLY.creamBeard, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  // Wide backward-arcing curved ranch horns
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`horn_${side}`, 'head', [s * 4, 68, 45], [s < 0 ? -24 : 1, 60, 14], [s < 0 ? -1 : 24, 88, 51], ({ sweep }) => {
      sweep(
        [
          { x: s * 4, y: 68, z: 44, rx: 2.6, ry: 2.9 },
          { x: s * 9, y: 76, z: 37, rx: 2.3, ry: 2.5 },
          { x: s * 15, y: 79, z: 27, rx: 1.9, ry: 2.1 },
          { x: s * 19, y: 73, z: 19, rx: 1.3, ry: 1.4 },
          { x: s * 18, y: 65, z: 17, rx: 0.9, ry: 1.0 },
        ],
        (x, y, z) => ({
          color: ((Math.abs(x) + y + z) & 2) === 0 ? BILLY.hornLight : BILLY.hornDark,
          mat: 'horn',
        }),
        { capStart: true, capEnd: true }
      );
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 7.5;
    part(`ear_${side}`, 'head', [ex, 64, 43], [Math.min(ex, ex + s * 10) - 2, 57, 37], [Math.max(ex, ex + s * 10) + 2, 68, 49], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 64, z: 43, rx: 1.9, ry: 2.2 },
          { x: ex + s * 4.5, y: 62, z: 43, rx: 1.8, ry: 1.8 },
          { x: ex + s * 8, y: 60, z: 43.5, rx: 1.2, ry: 1.1 },
        ],
        () => ({ color: BILLY.soot, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 18, midZ: 15, kneeZ: 16, footZ: 17, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 18, midZ: 15, kneeZ: 16, footZ: 17, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -25, midZ: -31, kneeZ: -29, footZ: -24, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -25, midZ: -31, kneeZ: -29, footZ: -24, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 10;
    part(`leg_${id}_upper`, parent, [x, 43, topZ], [x - 8, 22, Math.min(topZ, midZ) - 8], [x + 8, 52, Math.max(topZ, midZ) + 8], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 47, z: topZ, rxLat: 5.4, rxMed: 5.0, rFront: 5.6, rBack: 5.8 },
            { x, y: 36, z: midZ + 1, rxLat: 4.5, rxMed: 4.1, rFront: 4.5, rBack: 4.8 },
            { x, y: 26, z: kneeZ, rxLat: 3.9, rxMed: 3.6, rFront: 3.9, rBack: 4.0 },
          ]
          : [
            { x, y: 46, z: topZ, rxLat: 6.2, rxMed: 5.4, rFront: 6.8, rBack: 6.6 },
            { x, y: 36, z: midZ + 2, rxLat: 4.8, rxMed: 4.2, rFront: 5.0, rBack: 5.4 },
            { x, y: 26, z: kneeZ, rxLat: 4.0, rxMed: 3.7, rFront: 4.1, rBack: 4.4 },
          ],
        (lx, ly, lz) => (ly >= 34 ? shadeBillyCoat(lx, ly, lz, 0) : { color: BILLY.soot, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 26, kneeZ], [x - 7, 5, Math.min(kneeZ, footZ) - 7], [x + 7, 30, Math.max(kneeZ, footZ) + 7], ({ limb }) => {
      limb(
        [
          { x, y: 27, z: kneeZ, rxLat: 3.9, rxMed: 3.6, rFront: 3.9, rBack: 4.1 },
          { x, y: 17, z: (kneeZ + footZ) * 0.5, rxLat: 3.6, rxMed: 3.4, rFront: 3.6, rBack: 3.9 },
          { x, y: 8, z: footZ, rxLat: 3.8, rxMed: 3.5, rFront: 3.8, rBack: 4.0 },
        ],
        () => ({ color: BILLY.soot, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 8, footZ], [x - 7, 0, footZ - 7], [x + 7, 11, footZ + 7], ({ hoof }) => {
      hoof({
        cx: x,
        cz: footZ,
        fetlockY: 9,
        pasternR: 3.5,
        hoofRadiusX: 4.1,
        hoofLenBack: 3.9,
        hoofLenFront: 4.7,
        hoofHeight: 4,
        pasternFwd: 0.7,
        cloven: true,
        dewclaws: true,
        horseshoe: false,
        fetlockTuft: false,
        sideSign: s,
        colors: {
          pastern: { color: BILLY.soot, mat: 'fur' },
          coronet: { color: BILLY.hoofRim, mat: 'hoof' },
          hoofWall: { color: BILLY.hoofDark, mat: 'hoof' },
          hoofEdge: { color: BILLY.hoofRim, mat: 'hoof' },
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
  return { id: ASSET_ID, packId: PACK_ID, contractVersion: CONTRACT_VERSION, voxelSizeMeters: VOXEL_SIZE, ...overrides };
}

export const SPECIES_TAXONOMY = Object.freeze({
  class: 'mammal',
  family: 'bovidae',
  species: 'curved_horn_goat',
  clade: 'ungulate',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#2c221d',
  lipHex: '#45352b',
  backingHex: '#181414',
});
export const expressionSpec = EXPRESSION_SPEC;

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '弯角牧羊',
  nameEn: 'Curved-Horn Ranch Goat',
  category: 'fauna',
  rigCategory: 'quadruped',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  build,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
