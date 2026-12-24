/**
 * @file src/content/packs/fauna/b6_p2_frost_woolly_mammoth.js
 * Wave-10A W10A-05 | Seat session2 | Quadruped Anatomy V2
 * Asset: `c2_fauna_frost_woolly_mammoth` (霜毛猛犸象 / Frost Woolly Mammoth)
 * Colossal shaggy mammoth at 0.028m/v: towering domed wool cranium, sweeping
 * curved ivory tusks, long curled articulated trunk, heavy frosted woolLockField coat
 * skirt, massive pillar legs with toenail pads flush at y=0, Option B lateral eyes.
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
import { createDefaultHumanoidExpressionSpec, validateExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_fauna_frost_woolly_mammoth';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VS = 0.028;

const MAM = Object.freeze({
  coatDeep: 0x423026,
  coatMid: 0x5c4234,
  coatFrost: 0x8f8278,
  frostTip: 0xc2bdbc,
  tuskBase: 0xc7b494,
  tuskIvory: 0xf0e7d4,
  irisDark: 0x3b2616,
  irisBright: 0x8c5e34,
  pupil: 0x0e0e10,
  sclera: 0xe3dcd0,
  catchlight: 0xffffff,
  eyelid: 0x36271e,
  nailDark: 0x574c44,
  footPad: 0x2c2420,
});

function hashM(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function shadeMammoth(x, y, z) {
  const n = hashM(x, y, z);
  if (y > 90 && n > 0.55) return { color: MAM.frostTip, mat: 'fur' };
  if (y < 48) return { color: n > 0.45 ? MAM.coatDeep : MAM.coatMid, mat: 'fur' };
  return { color: n > 0.72 ? MAM.coatFrost : (n > 0.3 ? MAM.coatMid : MAM.coatDeep), mat: 'fur' };
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'megafauna_proboscidean', archetype: 'ungulate_quadruped',
  intelligenceTier: 'Medium', dignityTier: 'TerritorialGiant',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect', nocturnalDilate: 0.2, nightGlow: 0.08,
  moodTint: 'calm_amber', nearLodMode: 'option_2', farLodMode: 'option_1',
  corneaMaterialId: 30, eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#241914', eyelidHex: '#36271e' },
    mouth: { bone: 'jaw', lipHex: '#3b2c24', backingHex: '#1c1212' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#8c5e34' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('FrostWoollyMammoth invalid EXPRESSION_SPEC');
}

const HEAD_PIVOT = [0, 82, 46];
const EYE_X = 16;
const EYE_Y = 86;
const EYE_Z = 56;

function mamEyeSock(side, s) {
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
    voxelSize: VS, pupilShape: 'HorizontalRect', irisHex: '#8c5e34', eyelidHex: '#36271e',
    nocturnal: false, lod0Style: 'option2_flush_rpg', lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([mamEyeSock('L', -1), mamEyeSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'graze', 'attack', 'attack_charge', 'hit_flinch', 'stagger', 'sleep', 'death',
]);
export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped', idle: 'forage', strideHz: 0.92, sway: 0.052, lateral: 0.032,
  counter: 0.022, tailLag: 0.65, breathHz: 0.22, breath: 0.018,
  anatomicalPreset: 'heavy', eyeProfile: EYE_PROFILE, eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1, preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.18, 0.04]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.18, 0.04]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.18, 0.04]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.18, 0.04]), ...UP }),
  ]),
  anchors: Object.freeze([Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.15, 0.65]), ...UP })]),
});

const JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.25, 0.35], ry: [-0.28, 0.28], rz: [-0.10, 0.10] }),
  head: jointLimits('head', false, { rx: [-0.22, 0.34], ry: [-0.30, 0.30], rz: [-0.10, 0.10] }),
});

const MAM_TORSO = anatomicalProfile([
  { z: -50, cy: 62.0, rx: 19.0, ryTop: 18.0, ryBot: 20.0, station: ANATOMY_STATIONS.wool_fleece },
  { z: -32, cy: 66.0, rx: 28.0, ryTop: 24.0, ryBot: 27.0, station: ANATOMY_STATIONS.wool_fleece },
  { z: -4, cy: 71.0, rx: 32.0, ryTop: 29.0, ryBot: 32.0, station: ANATOMY_STATIONS.wool_fleece },
  { z: 20, cy: 76.0, rx: 33.0, ryTop: 34.0, ryBot: 32.0, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.25 },
  { z: 38, cy: 75.0, rx: 26.0, ryTop: 27.0, ryBot: 26.0, station: ANATOMY_STATIONS.chest_keel },
]);

const MAM_HEAD = anatomicalProfile([
  { z: 38, cy: 84.0, rx: 19.0, ryTop: 24.0, ryBot: 17.0, station: ANATOMY_STATIONS.head_cranium },
  { z: 54, cy: 84.0, rx: 17.5, ryTop: 21.0, ryBot: 15.0, station: ANATOMY_STATIONS.head_cranium },
  { z: 64, cy: 78.0, rx: 12.5, ryTop: 13.0, ryBot: 11.0, station: ANATOMY_STATIONS.head_muzzle },
]);

const mamRelief = (x, y, z) => woolLockField(x, y, z, { amp: 1.6, lockSize: 5.5, droop: 0.6, seed: 1607 });

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 68, 48];
  const mouth = oralSculpt(
    (z) => {
      const s = MAM_HEAD(Math.max(38, Math.min(64, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 69.0, tip: 62, baleen: false, skin: () => MAM.coatDeep, gum: 0x472e2c, palate: 0x73383e, tongue: 0xa6626a }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2, oral: mouth.meta, limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT, motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 64, -30], [-38, 30, -58], [38, 106, 2], ({ loft }) => {
    loft(MAM_TORSO, -50, -4, shadeMammoth, { relief: mamRelief, maxReliefPad: 2.3 });
  });

  part('torso', 'pelvis', [0, 72, -4], [-40, 30, -18], [40, 118, 46], ({ loft, plug }) => {
    plug(MAM_TORSO, -4, -1, 0.25, MAM.coatDeep, 2);
    loft(MAM_TORSO, -4, 38, shadeMammoth, { relief: mamRelief, maxReliefPad: 2.3 });
  });

  part('neck_0', 'torso', [0, 76, 36], [-26, 48, 28], [26, 106, 46], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 76, z: 29, rx: 4.0, ry: 4.0 },
        { x: 0, y: 76, z: 31, rx: 14.0, ry: 14.5 },
        { x: 0, y: 76, z: 34, rx: 21.5, ry: 22.0 },
        { x: 0, y: 79, z: 40, rx: 19.5, ry: 20.5 },
        { x: 0, y: 80, z: 43, rx: 13.0, ry: 13.5 },
        { x: 0, y: 80, z: 45, rx: 4.0, ry: 4.0 },
      ],
      (x, y, z) => shadeMammoth(x, y, z),
      { capStart: true, capEnd: true, relief: mamRelief }
    );
  });

  part('tail_0', 'pelvis', [0, 62, -48], [-8, 30, -64], [8, 68, -44], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 62, z: -47, rx: 3.6, ry: 3.6 },
        { x: 0, y: 48, z: -55, rx: 2.6, ry: 2.6 },
        { x: 0, y: 36, z: -57, rx: 3.6, ry: 3.6 },
      ],
      () => ({ color: MAM.coatDeep, mat: 'fur' }),
      { capEnd: true, startCollar: { length: 4, bendRad: 0.3 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-22, 16, 34], [22, 114, 88], ({ point, clear, loft, sweep }) => {
    loft(MAM_HEAD, 38, 64, (x, y, z) => shadeMammoth(x, y, z), { relief: (x, y, z) => mamRelief(x, y, z).disp * 0.5, maxReliefPad: 1.4 });
    // Long curved mammoth trunk
    sweep(
      [
        { x: 0, y: 76, z: 62, rx: 9.0, ry: 8.5 },
        { x: 0, y: 62, z: 72, rx: 7.4, ry: 7.0 },
        { x: 0, y: 46, z: 77, rx: 6.2, ry: 6.0 },
        { x: 0, y: 30, z: 75, rx: 5.0, ry: 4.8 },
        { x: 0, y: 21, z: 69, rx: 4.2, ry: 4.0 },
        { x: 0, y: 23, z: 63, rx: 3.6, ry: 3.4 },
      ],
      (tx, ty, tz) => shadeMammoth(tx, ty, tz),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VS,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: MAM.irisDark, irisBrightHex: MAM.irisBright,
      pupilHex: MAM.pupil, scleraHex: MAM.sclera, catchlightHex: MAM.catchlight,
      eyelidHex: MAM.eyelid, browHex: MAM.coatDeep, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-10, 58, 44], [10, 72, 66], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 67, z: 48, rx: 7.5, ry: 4.0 },
        { x: 0, y: 66, z: 58, rx: 6.0, ry: 3.2 },
      ],
      () => ({ color: MAM.coatDeep, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  // Giant sweeping curved mammoth ivory tusks
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`horn_${side}`, 'head', [s * 11, 70, 58], [s < 0 ? -36 : 4, 34, 52], [s < 0 ? -4 : 36, 92, 114], ({ sweep }) => {
      sweep(
        [
          { x: s * 10, y: 70, z: 58, rx: 4.5, ry: 4.5 },
          { x: s * 15, y: 56, z: 72, rx: 4.0, ry: 4.0 },
          { x: s * 22, y: 46, z: 88, rx: 3.4, ry: 3.4 },
          { x: s * 26, y: 50, z: 102, rx: 2.6, ry: 2.6 },
          { x: s * 22, y: 62, z: 108, rx: 1.8, ry: 1.8 },
          { x: s * 16, y: 76, z: 104, rx: 1.2, ry: 1.2 },
        ],
        (_tx, _ty, tz) => ({ color: tz > 74 ? MAM.tuskIvory : MAM.tuskBase, mat: 'horn' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 18;
    part(`ear_${side}`, 'head', [ex, 84, 48], [Math.min(ex, ex + s * 10) - 4, 70, 40], [Math.max(ex, ex + s * 10) + 4, 96, 56], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 84, z: 48, rx: 3.0, ry: 6.5 },
          { x: ex + s * 5, y: 82, z: 47, rx: 2.2, ry: 7.5 },
          { x: ex + s * 7, y: 80, z: 46, rx: 1.4, ry: 5.0 },
        ],
        () => ({ color: MAM.coatDeep, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 24, midZ: 22, kneeZ: 23, footZ: 24, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 24, midZ: 22, kneeZ: 23, footZ: 24, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -34, midZ: -38, kneeZ: -36, footZ: -34, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -34, midZ: -38, kneeZ: -36, footZ: -34, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 19;
    part(`leg_${id}_upper`, parent, [x, 54, topZ], [x - 16, 26, Math.min(topZ, midZ) - 16], [x + 16, 70, Math.max(topZ, midZ) + 16], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 62, z: topZ, rxLat: 11.5, rxMed: 10.5, rFront: 11.8, rBack: 11.8 },
            { x, y: 44, z: midZ, rxLat: 9.8, rxMed: 9.2, rFront: 10.0, rBack: 10.2 },
            { x, y: 29, z: kneeZ, rxLat: 8.6, rxMed: 8.2, rFront: 8.8, rBack: 8.8 },
          ]
          : [
            { x, y: 60, z: topZ, rxLat: 11.8, rxMed: 10.8, rFront: 12.0, rBack: 12.0 },
            { x, y: 44, z: midZ, rxLat: 10.0, rxMed: 9.4, rFront: 10.2, rBack: 10.4 },
            { x, y: 29, z: kneeZ, rxLat: 8.8, rxMed: 8.4, rFront: 9.0, rBack: 9.0 },
          ],
        (lx, ly, lz) => shadeMammoth(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 29, kneeZ], [x - 12, 5, Math.min(kneeZ, footZ) - 12], [x + 12, 33, Math.max(kneeZ, footZ) + 12], ({ limb }) => {
      limb(
        [
          { x, y: 30, z: kneeZ, rxLat: 8.5, rxMed: 8.2, rFront: 8.7, rBack: 8.7 },
          { x, y: 18, z: (kneeZ + footZ) * 0.5, rxLat: 8.2, rxMed: 8.0, rFront: 8.4, rBack: 8.4 },
          { x, y: 8, z: footZ, rxLat: 8.6, rxMed: 8.4, rFront: 8.8, rBack: 8.8 },
        ],
        (lx, ly, lz) => shadeMammoth(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 8, footZ], [x - 12, 0, footZ - 12], [x + 12, 12, footZ + 12], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 9, pasternR: 8.2, hoofRadiusX: 9.2,
        hoofLenBack: 8.6, hoofLenFront: 9.6, hoofHeight: 5, pasternFwd: 0.4,
        cloven: false, dewclaws: false, horseshoe: false, fetlockTuft: true, sideSign: s,
        colors: {
          pastern: { color: MAM.coatDeep, mat: 'fur' },
          coronet: { color: MAM.nailDark, mat: 'hoof' },
          hoofWall: { color: MAM.footPad, mat: 'hide' },
          hoofEdge: { color: MAM.nailDark, mat: 'hoof' },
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
  id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, name: '霜毛猛犸象', nameEn: 'Frost Woolly Mammoth',
  category: 'fauna', rigCategory: 'quadruped', contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS, speciesTaxonomy: SPECIES_TAXONOMY, expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS, motionProfile: MOTION_PROFILE, availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT, createInstance, build, buildVisual,
});
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
