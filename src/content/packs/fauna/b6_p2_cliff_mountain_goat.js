/**
 * @file src/content/packs/fauna/b6_p2_cliff_mountain_goat.js
 * Wave-10A W10A-03 | Seat session2 | Quadruped Anatomy V2
 * Asset: `c5_fau_cliff_mountain_goat` (绝壁雪山羊 / Cliff Mountain Goat)
 * Snow-white shaggy alpine mountain goat at 0.014m/v: thick woolLockField coat with
 * shoulder hump, chin goatee beard, short sleek swept-back black horns, black nose pad,
 * agile cloven rock-climbing hooves flush at y=0, and Option B lateral amber eyes.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  woolLockField,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { createDefaultHumanoidExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c5_fau_cliff_mountain_goat';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE_M = 0.014;
const VS = VOXEL_SIZE_M;

const GOAT = Object.freeze({
  woolHi: 0xf4f2ec,
  woolMid: 0xe3dfd6,
  woolShade: 0xc9c3b8,
  hornBlack: 0x242429,
  hornRidge: 0x3b3b42,
  noseBlack: 0x201f22,
  irisDark: 0x73521c,
  irisBright: 0xd9a844,
  pupil: 0x0e0f12,
  sclera: 0xeae5dc,
  catchlight: 0xffffff,
  eyelid: 0x323030,
  hoofDark: 0x1a191c,
  hoofEdge: 0x3a383c,
});

function hashG(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function shadeGoat(x, y, z, v = 0) {
  const n = hashG(x, y, z);
  if (v < -0.45 || y < 38) return { color: GOAT.woolShade, mat: 'fur' };
  return { color: n > 0.45 ? GOAT.woolHi : GOAT.woolMid, mat: 'fur' };
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect', nocturnalDilate: 0.2, nightGlow: 0.08,
  moodTint: 'amber_goat', nearLodMode: 'option_2', farLodMode: 'option_1',
  corneaMaterialId: 30, eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#201f22', eyelidHex: '#323030' },
    mouth: { bone: 'jaw', lipHex: '#2a282c', backingHex: '#181414' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#d9a844' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = [0, 62, 34];
const EYE_X = 8;
const EYE_Y = 66;
const EYE_Z = 42;

function goatEyeSock(side, s) {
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
    voxelSize: VS, pupilShape: 'HorizontalRect', irisHex: '#d9a844', eyelidHex: '#323030',
    nocturnal: false, lod0Style: 'option2_flush_rpg', lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([goatEyeSock('L', -1), goatEyeSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const availableActions = Object.freeze(['idle', 'walk', 'run', 'graze', 'attack', 'hit_flinch', 'stagger', 'sleep', 'death']);
export const motionProfile = Object.freeze({
  archetype: 'quadruped', idle: 'forage', strideHz: 1.52, sway: 0.032, lateral: 0.022,
  counter: 0.028, tailLag: 0.45, breathHz: 0.36, breath: 0.014,
  anatomicalPreset: 'ungulate', eyeProfile: EYE_PROFILE, eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const motionFit = Object.freeze({
  version: 1, preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.10, 0.03]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.10, 0.03]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.10, 0.03]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.10, 0.03]), ...UP }),
  ]),
  anchors: Object.freeze([Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.04, 0.28]), ...UP })]),
});

const JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.40, 0.60], ry: [-0.44, 0.44], rz: [-0.18, 0.18] }),
  head: jointLimits('head', false, { rx: [-0.30, 0.48], ry: [-0.44, 0.44], rz: [-0.18, 0.18] }),
});

const GOAT_TORSO = anatomicalProfile([
  { z: -36, cy: 52.0, rx: 11.8, ryTop: 11.5, ryBot: 13.0, station: ANATOMY_STATIONS.wool_fleece },
  { z: -22, cy: 53.0, rx: 16.5, ryTop: 15.0, ryBot: 17.5, station: ANATOMY_STATIONS.wool_fleece },
  { z: -2, cy: 54.0, rx: 17.5, ryTop: 16.8, ryBot: 18.8, station: ANATOMY_STATIONS.wool_fleece },
  { z: 16, cy: 56.0, rx: 18.2, ryTop: 20.5, ryBot: 19.5, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.30 },
  { z: 28, cy: 55.0, rx: 15.0, ryTop: 16.2, ryBot: 16.8, station: ANATOMY_STATIONS.chest_keel },
]);

const GOAT_HEAD = anatomicalProfile([
  { z: 32, cy: 64.0, rx: 9.2, ryTop: 9.0, ryBot: 8.2, station: ANATOMY_STATIONS.head_cranium },
  { z: 42, cy: 63.5, rx: 8.5, ryTop: 8.0, ryBot: 7.2, station: ANATOMY_STATIONS.head_cranium },
  { z: 51, cy: 60.0, rx: 6.0, ryTop: 5.2, ryBot: 4.8, station: ANATOMY_STATIONS.head_muzzle },
  { z: 57, cy: 58.2, rx: 4.8, ryTop: 4.2, ryBot: 3.8, station: ANATOMY_STATIONS.head_muzzle },
]);

const goatRelief = (x, y, z) => woolLockField(x, y, z, { amp: 1.2, lockSize: 4.4, droop: 0.45, seed: 809 });

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 57, 38];
  const mouth = oralSculpt(
    (z) => {
      const s = GOAT_HEAD(Math.max(32, Math.min(57, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 57.5, tip: 55, baleen: false, skin: () => GOAT.noseBlack, gum: 0x3a2e30, palate: 0x733a40, tongue: 0xa8646c }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2, oral: mouth.meta, limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? motionFit, motionProfile: ctx.motionProfile ?? motionProfile,
    availableActions: ctx.availableActions ?? availableActions,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 52, -20], [-22, 26, -42], [22, 76, 2], ({ loft }) => {
    loft(GOAT_TORSO, -36, -2, shadeGoat, { relief: goatRelief, maxReliefPad: 1.8 });
  });

  part('torso', 'pelvis', [0, 54, -2], [-23, 28, -14], [23, 82, 34], ({ loft, plug }) => {
    plug(GOAT_TORSO, -2, -1, 0.28, GOAT.woolMid, 2);
    loft(GOAT_TORSO, -2, 28, shadeGoat, { relief: goatRelief, maxReliefPad: 1.8 });
  });

  part('neck_0', 'torso', [0, 56, 24], [-14, 42, 16], [14, 74, 40], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 55, z: 22, rx: 12.2, ry: 13.5 },
        { x: 0, y: 59, z: 29, rx: 10.6, ry: 11.8 },
        { x: 0, y: 62, z: 35, rx: 9.2, ry: 10.0 },
      ],
      (x, y, z) => shadeGoat(x, y, z),
      { startCollar: { length: 5, bendRad: 0.34 }, endCollar: { length: 4, bendRad: 0.30 }, relief: goatRelief }
    );
  });

  part('tail_0', 'pelvis', [0, 55, -34], [-6, 48, -46], [6, 68, -30], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 55, z: -33, rx: 3.0, ry: 3.2 },
        { x: 0, y: 60, z: -39, rx: 2.5, ry: 2.8 },
        { x: 0, y: 64, z: -42, rx: 1.6, ry: 1.8 },
      ],
      () => ({ color: GOAT.woolHi, mat: 'fur' }),
      { capEnd: true, startCollar: { length: 3, bendRad: 0.30 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-12, 46, 28], [12, 76, 62], ({ point, clear, loft }) => {
    loft(GOAT_HEAD, 32, 57, (_x, _y, z) => {
      if (z >= 54) return { color: GOAT.noseBlack, mat: 'hide' };
      return { color: GOAT.woolHi, mat: 'fur' };
    });
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VS,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: GOAT.irisDark, irisBrightHex: GOAT.irisBright,
      pupilHex: GOAT.pupil, scleraHex: GOAT.sclera, catchlightHex: GOAT.catchlight,
      eyelidHex: GOAT.eyelid, browHex: GOAT.woolShade, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-7, 42, 34], [7, 60, 56], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 57, z: 37, rx: 4.8, ry: 2.5 },
        { x: 0, y: 56.2, z: 46, rx: 4.0, ry: 2.1 },
        { x: 0, y: 55.8, z: 53, rx: 3.0, ry: 1.7 },
      ],
      () => ({ color: GOAT.woolMid, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
    // Iconic shaggy chin goatee beard
    sweep(
      [
        { x: 0, y: 54.5, z: 47, rx: 2.8, ry: 2.8 },
        { x: 0, y: 49, z: 47.5, rx: 2.2, ry: 2.4 },
        { x: 0, y: 44, z: 48, rx: 1.2, ry: 1.4 },
      ],
      () => ({ color: GOAT.woolHi, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  // Short sleek swept-back black dagger horns
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`horn_${side}`, 'head', [s * 4, 71, 36], [s < 0 ? -14 : 1, 68, 16], [s < 0 ? -1 : 14, 90, 42], ({ sweep }) => {
      sweep(
        [
          { x: s * 4, y: 71, z: 36, rx: 2.2, ry: 2.4 },
          { x: s * 6, y: 78, z: 30, rx: 1.8, ry: 1.9 },
          { x: s * 8, y: 84, z: 23, rx: 1.3, ry: 1.4 },
          { x: s * 9, y: 86, z: 18, rx: 0.9, ry: 0.9 },
        ],
        (_hx, hy) => ({ color: Math.floor(hy) % 3 === 0 ? GOAT.hornRidge : GOAT.hornBlack, mat: 'horn' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 8;
    part(`ear_${side}`, 'head', [ex, 67, 34], [Math.min(ex, ex + s * 9) - 3, 62, 28], [Math.max(ex, ex + s * 9) + 3, 73, 40], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 67, z: 34, rx: 2.0, ry: 2.2 },
          { x: ex + s * 4.5, y: 67.5, z: 33, rx: 1.7, ry: 1.9 },
          { x: ex + s * 7.5, y: 68, z: 32, rx: 1.1, ry: 1.2 },
        ],
        () => ({ color: GOAT.woolMid, mat: 'fur' }),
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
    const x = s * 11;
    part(`leg_${id}_upper`, parent, [x, 42, topZ], [x - 10, 22, Math.min(topZ, midZ) - 10], [x + 10, 54, Math.max(topZ, midZ) + 10], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 48, z: topZ, rxLat: 6.8, rxMed: 6.2, rFront: 7.0, rBack: 7.2 },
            { x, y: 36, z: midZ + 1, rxLat: 5.4, rxMed: 5.0, rFront: 5.6, rBack: 5.8 },
            { x, y: 25, z: kneeZ, rxLat: 4.5, rxMed: 4.2, rFront: 4.7, rBack: 4.7 },
          ]
          : [
            { x, y: 47, z: topZ, rxLat: 7.2, rxMed: 6.6, rFront: 7.4, rBack: 7.4 },
            { x, y: 36, z: midZ + 1, rxLat: 5.6, rxMed: 5.1, rFront: 5.8, rBack: 6.2 },
            { x, y: 25, z: kneeZ, rxLat: 4.6, rxMed: 4.3, rFront: 4.8, rBack: 5.1 },
          ],
        (lx, ly, lz) => shadeGoat(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 25, kneeZ], [x - 8, 6, Math.min(kneeZ, footZ) - 8], [x + 8, 29, Math.max(kneeZ, footZ) + 8], ({ limb }) => {
      limb(
        [
          { x, y: 26, z: kneeZ, rxLat: 4.4, rxMed: 4.2, rFront: 4.6, rBack: 4.8 },
          { x, y: 17, z: (kneeZ + footZ) * 0.5, rxLat: 4.0, rxMed: 3.9, rFront: 4.2, rBack: 4.4 },
          { x, y: 10, z: footZ, rxLat: 4.1, rxMed: 4.0, rFront: 4.3, rBack: 4.5 },
        ],
        () => ({ color: GOAT.woolMid, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 8, 0, footZ - 8], [x + 8, 13, footZ + 8], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 4.0, hoofRadiusX: 4.8,
        hoofLenBack: 4.5, hoofLenFront: 5.5, hoofHeight: 5, pasternFwd: 0.9,
        cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: true, sideSign: s,
        colors: {
          pastern: { color: GOAT.woolShade, mat: 'fur' },
          coronet: { color: GOAT.hoofEdge, mat: 'hoof' },
          hoofWall: { color: GOAT.hoofDark, mat: 'hoof' },
          hoofEdge: { color: GOAT.hoofEdge, mat: 'hoof' },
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
  id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, name: '绝壁雪山羊', nameEn: 'Cliff Mountain Goat',
  category: 'fauna', rigCategory: 'quadruped', contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS, speciesTaxonomy: SPECIES_TAXONOMY, expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS, motionProfile, availableActions, motionFit,
  createInstance, build, buildVisual,
});
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
