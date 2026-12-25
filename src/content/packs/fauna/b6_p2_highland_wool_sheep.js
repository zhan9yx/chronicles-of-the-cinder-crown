/**
 * @file src/content/packs/fauna/b6_p2_highland_wool_sheep.js
 * Wave-9B W9B-01 | Seat session2 | Quadruped Anatomy V2
 *
 * Asset: `c2_fauna_highland_wool_sheep`
 * Pack: `pack_c2_fauna_natural_wildlife`
 * Name: 高地长毛绵羊 / Highland Wool Sheep
 *
 * V2 Highland Ungulate Craft:
 * - Non-elliptical anatomical torso & croup lofted at 0.011m micro-voxel scale with
 *   `anatomicalProfile` + `loftAnatomical` + `woolLockField` drooping fleece locks,
 *   flat ribcage flanks, raised withers ridge, and twin-gluteal croup midline.
 * - Parallel-transport (`sweepTransportTube`) rising neck, spiraled ridged amber-keratin
 *   highland horns, drooping charcoal-black ears, and short woolly tail.
 * - Articulated multi-segment ungulate limbs (`sculptQuadrupedLimb`) with >= 7v cannon,
 *   wool-cuffed upper thighs/shoulders, and cloven black hooves (`sculptQuadrupedHoof`)
 *   grounded flush at y = 0.
 * - Recessed Option B lateral amber eyes (`sculptOptionBLateralEyes`, `eye_cornea` +
 *   `eyelid_skin`) and sealed charcoal-black grazing muzzle.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
  woolLockField,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { createDefaultHumanoidExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_fauna_highland_wool_sheep';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE = 0.011;
const VOXEL_SIZE_M = VOXEL_SIZE;

function hashHighland(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const PAL = Object.freeze({
  fleeceBright: 0xf4eee0,
  fleeceCream: 0xe6dcc4,
  fleeceOat: 0xd4c6a8,
  fleeceShade: 0xbcae90,
  fleeceHeather: 0x998b73,
  fleeceBelly: 0x7b6d5a,
  underWool: 0xb5a68a,
  faceDark: 0x202126,
  faceSlate: 0x30323a,
  faceSheen: 0x454852,
  muzzlePad: 0x17181c,
  hornBase: 0x594632,
  hornMid: 0x866d4e,
  hornCrest: 0xb29870,
  hornTip: 0x382d22,
  throat: 0x331b27,
  palate: 0x7d3644,
  gum: 0xa4525f,
  tongue: 0xc56b78,
  irisDark: 0x9a6d24,
  irisBright: 0xd8a638,
  pupil: 0x101114,
  sclera: 0xdcd4c6,
  catchlight: 0xf5f9ff,
  eyelid: 0x2c2b30,
  hoofDark: 0x18171b,
  hoofRim: 0x35333a,
  coronet: 0x47454d,
});

function shadeHighlandWool(x, y, z, vNorm = 0, _uNorm = 0, info = null) {
  const n = hashHighland(x >> 1, y >> 1, z >> 1);
  const tuft = info?.tuftVal ?? 0;
  let color = PAL.fleeceCream;
  if (vNorm < -0.52) {
    color = n > 0.45 ? PAL.fleeceHeather : PAL.fleeceBelly;
  } else if (z < -26 && vNorm < 0.08) {
    color = n > 0.5 ? PAL.fleeceShade : PAL.fleeceHeather;
  } else if (tuft > 0.35 || (vNorm > 0.58 && n > 0.48)) {
    color = PAL.fleeceBright;
  } else if (tuft < -0.35 || n < 0.24) {
    color = PAL.fleeceShade;
  } else if (n < 0.55) {
    color = PAL.fleeceOat;
  }
  return { color, mat: 'wool' };
}

function shadeBlackfaceHide(x, y, z) {
  const n = hashHighland(x, y, z);
  const color = n > 0.8 ? PAL.faceSheen : (n > 0.36 ? PAL.faceSlate : PAL.faceDark);
  return { color, mat: 'fur' };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.35,
  nightGlow: 0.12,
  moodTint: 'warm_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = [0, 62, 41];
const EYE_X_ABS = 9;
const EYE_Y = 66;
const EYE_Z = 51;

function buildEyeSocketMeta(side, s) {
  const toM = (v, p) => Math.round((v - p) * VOXEL_SIZE_M * 10000) / 10000;
  const exCornea = s * (EYE_X_ABS - 1);
  const exOut = s * EYE_X_ABS;
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([toM(Math.min(exCornea, exOut), HEAD_PIVOT[0]), toM(EYE_Y - 1, HEAD_PIVOT[1]), toM(EYE_Z - 2, HEAD_PIVOT[2])]),
      max: Object.freeze([toM(Math.max(exCornea, exOut) + 1, HEAD_PIVOT[0]), toM(EYE_Y + 2, HEAD_PIVOT[1]), toM(EYE_Z + 3, HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([toM(exCornea + 0.5, HEAD_PIVOT[0]), toM(EYE_Y + 0.5, HEAD_PIVOT[1]), toM(EYE_Z + 0.5, HEAD_PIVOT[2])]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VOXEL_SIZE_M,
    pupilShape: 'HorizontalRect',
    irisHex: '#d8a638',
    eyelidHex: '#2c2b30',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([
  buildEyeSocketMeta('L', -1),
  buildEyeSocketMeta('R', 1),
]);
export const eyeSockets = EYE_SOCKETS;

export const SHEEP_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.76,
  sway: 0.042,
  lateral: 0.03,
  counter: 0.04,
  tailLag: 0.45,
  crestLag: 0.24,
  breathHz: 0.44,
  breath: 0.012,
  curiosity: 0.3,
  windup: 0.32,
  strike: 0.14,
  recovery: 0.38,
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'horn_butt',
  emergentActions: Object.freeze(['ruminate_cud', 'hoof_paw_ground', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
});

export const SHEEP_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'graze',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const SHEEP_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.08, 0.04], ry: [-0.14, 0.14], rz: [-1.58, 1.58], bend: 0.14 }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.14, 0.14], rz: [-1.58, 1.58], bend: 0.14 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.32], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.3, 0.36], ry: [-0.46, 0.46], rz: [-0.18, 0.18], bend: 0.42 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  horn_L: jointLimits('horn_L', false, { rx: [-0.04, 0.04], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  horn_R: jointLimits('horn_R', false, { rx: [-0.04, 0.04], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.52, 0.56], ry: [-0.12, 0.12], rz: [-0.14, 0.14], bend: 0.48 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.55 }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.36 }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.52, 0.56], ry: [-0.12, 0.12], rz: [-0.14, 0.14], bend: 0.48 }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.55 }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.36 }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.52, 0.56], ry: [-0.12, 0.12], rz: [-0.14, 0.14], bend: 0.48 }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.55 }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.36 }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.52, 0.56], ry: [-0.12, 0.12], rz: [-0.14, 0.14], bend: 0.48 }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.55 }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.36 }),
});

// Highland sheep torso at 0.011m/v: withers ~72v (0.792m), belly ~31v (bellyRatio ~0.43)
const HIGHLAND_TORSO_PROFILE = anatomicalProfile([
  { z: -42, cy: 50.5, rx: 10.5, ryTop: 9.5, ryBot: 10.0, station: ANATOMY_STATIONS.muscular_croup, croupGroove: 0.22 },
  { z: -30, cy: 51.5, rx: 19.5, ryTop: 15.5, ryBot: 16.5, station: ANATOMY_STATIONS.wool_fleece, croupGroove: 0.2, flankFlat: 0.32 },
  { z: -12, cy: 52.0, rx: 22.8, ryTop: 17.5, ryBot: 19.5, station: ANATOMY_STATIONS.wool_fleece, flankFlat: 0.42 },
  { z: 6, cy: 52.8, rx: 23.6, ryTop: 18.8, ryBot: 20.6, station: ANATOMY_STATIONS.deep_ribcage, dorsalKeel: 0.14, flankFlat: 0.45 },
  { z: 22, cy: 53.4, rx: 20.2, ryTop: 18.2, ryBot: 18.4, station: ANATOMY_STATIONS.withers_crest, ventralKeel: 0.18, flankFlat: 0.35 },
  { z: 32, cy: 54.0, rx: 14.5, ryTop: 14.0, ryBot: 14.2, station: ANATOMY_STATIONS.chest_keel },
]);

const HIGHLAND_HEAD_PROFILE = anatomicalProfile([
  { z: 39, cy: 62.5, rx: 10.8, ryTop: 10.0, ryBot: 9.0, station: ANATOMY_STATIONS.head_cranium },
  { z: 50, cy: 63.0, rx: 9.8, ryTop: 8.8, ryBot: 7.4, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.36 },
  { z: 58, cy: 60.5, rx: 7.2, ryTop: 6.2, ryBot: 5.8, station: ANATOMY_STATIONS.head_muzzle },
  { z: 66, cy: 58.6, rx: 5.2, ryTop: 4.8, ryBot: 4.4, station: ANATOMY_STATIONS.head_muzzle },
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const SHEEP_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.09, 0.02]), ...FIT_FRAME }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.09, 0.02]), ...FIT_FRAME }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.09, 0.02]), ...FIT_FRAME }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.09, 0.02]), ...FIT_FRAME }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.035, 0.27]), ...FIT_FRAME }),
  ]),
});
export const MOTION_FIT = SHEEP_MOTION_FIT;
export const motionFit = SHEEP_MOTION_FIT;

const highlandRelief = (x, y, z) => woolLockField(x, y, z, { amp: 2.1, lockSize: 5.2, droop: 0.72, seed: 11 });

export function buildVisual(ctx = {}) {
  const jawHinge = [0, 56, 46];
  const mouth = oralSculpt(
    (z) => {
      const s = HIGHLAND_HEAD_PROFILE(Math.max(39, Math.min(66, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    {
      hinge: jawHinge,
      lip: () => 56.5,
      tip: 64,
      baleen: false,
      skin: (x, y, z) => shadeBlackfaceHide(x, y, z).color,
      gum: PAL.faceDark,
      palate: PAL.palate,
      tongue: PAL.tongue,
    }
  );

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: SHEEP_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? SHEEP_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? SHEEP_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? SHEEP_AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigHandle);
  let liveEyeSockets = EYE_SOCKETS;

  // 1. Pelvis (anchored root)
  part('pelvis', 'root', [0, 51, -24], [-28, 26, -46], [28, 76, -4], ({ loft }) => {
    loft(HIGHLAND_TORSO_PROFILE, -42, -8, shadeHighlandWool, {
      relief: highlandRelief,
      maxReliefPad: 3.2,
      landmarks: [{ x: 13, y: 56, z: -28, rx: 6, ry: 5, rz: 7, weight: 1.5, mirror: true }],
    });
  });

  // 2. Torso with drooping fleece lock relief and raised withers
  part('torso', 'pelvis', [0, 52, -8], [-30, 26, -20], [30, 78, 34], ({ loft, plug }) => {
    plug(HIGHLAND_TORSO_PROFILE, -8, -1, 0.34, PAL.underWool, 2);
    loft(HIGHLAND_TORSO_PROFILE, -8, 31, shadeHighlandWool, {
      relief: highlandRelief,
      maxReliefPad: 3.4,
      landmarks: [{ x: 14, y: 55, z: 18, rx: 6, ry: 7, rz: 8, weight: 1.8, mirror: true }],
    });
  });

  // 3. Parallel-transport rising woolly neck with ruff collar
  part('neck_0', 'torso', [0, 54, 24], [-20, 38, 16], [20, 78, 48], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 54, z: 22, rx: 14.5, ry: 13.8, p: 2.3 },
        { x: 0, y: 57, z: 30, rx: 13.2, ry: 12.6, p: 2.2 },
        { x: 0, y: 61, z: 38, rx: 11.4, ry: 11.2, p: 2.1 },
        { x: 0, y: 63, z: 44, rx: 9.8, ry: 9.6, p: 2.0 },
      ],
      (x, y, z) => shadeHighlandWool(x, y, z, (y - 54) / 14),
      {
        startCollar: { length: 5, bendRad: 0.38 },
        endCollar: { length: 4, bendRad: 0.36 },
        relief: highlandRelief,
        maxReliefPad: 2.8,
      }
    );
  });

  // 4. Fluffy drooping wool tail
  part('tail_0', 'pelvis', [0, 50, -39], [-10, 34, -52], [10, 58, -32], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 51, z: -36, rx: 5.5, ry: 5.0 },
        { x: 0, y: 47, z: -43, rx: 6.2, ry: 5.8 },
        { x: 0, y: 41, z: -46, rx: 5.0, ry: 5.4 },
      ],
      (x, y, z) => shadeHighlandWool(x, y, z, -0.15),
      { capEnd: true, startCollar: { length: 4, bendRad: 0.4 }, relief: highlandRelief, maxReliefPad: 2.0 }
    );
  });

  // 5. Head: charcoal-black highland face, cream forelock, sealed muzzle & Option B lateral amber eyes
  part('head', 'neck_0', HEAD_PIVOT, [-14, 48, 34], [14, 79, 69], ({ point, clear, loft, sweep }) => {
    loft(
      HIGHLAND_HEAD_PROFILE,
      40,
      66,
      (x, y, z, vNorm) => {
        if (z <= 47 && y >= 65) return shadeHighlandWool(x, y, z, vNorm);
        return shadeBlackfaceHide(x, y, z);
      },
      { maxReliefPad: 1.5 }
    );
    // Solid neck-to-skull anchor plug
    sweep(
      [
        { x: 0, y: 61, z: 37, rx: 8.5, ry: 8.0 },
        { x: 0, y: 62, z: 45, rx: 7.5, ry: 7.0 },
      ],
      () => ({ color: PAL.faceDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
    // Soft wool crown tuft between horns
    sweep(
      [
        { x: 0, y: 71, z: 42, rx: 6.2, ry: 3.6 },
        { x: 0, y: 72, z: 47, rx: 5.6, ry: 3.4 },
        { x: 0, y: 70, z: 51, rx: 4.0, ry: 2.4 },
      ],
      (x, y, z) => shadeHighlandWool(x, y, z, 0.8),
      { capStart: true, capEnd: true, relief: highlandRelief, maxReliefPad: 1.5 }
    );
    // Muzzle nose leather pad
    sweep(
      [
        { x: 0, y: 59.5, z: 63.5, rx: 4.6, ry: 3.2 },
        { x: 0, y: 59.0, z: 66.2, rx: 3.4, ry: 2.4 },
      ],
      () => ({ color: PAL.muzzlePad, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );

    liveEyeSockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: HEAD_PIVOT,
      voxelSize: VOXEL_SIZE_M,
      eyeXAbs: EYE_X_ABS,
      eyeY: EYE_Y,
      eyeZ: EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: PAL.irisDark,
      irisBrightHex: PAL.irisBright,
      pupilHex: PAL.pupil,
      scleraHex: PAL.sclera,
      catchlightHex: PAL.catchlight,
      eyelidHex: PAL.eyelid,
      browHex: PAL.faceSlate,
      nocturnal: false,
    });
  });

  // 6. Seated mandible jaw (zero gap, zero pink bleed)
  part('jaw', 'head', jawHinge, [-10, 50, 42], [10, 60, 66], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 56, z: 45, rx: 6.2, ry: 3.4 },
        { x: 0, y: 55.2, z: 53, rx: 5.0, ry: 2.6 },
        { x: 0, y: 54.8, z: 61, rx: 3.8, ry: 2.0 },
        { x: 0, y: 55.0, z: 64.5, rx: 2.8, ry: 1.5 },
      ],
      (x, y, z) => shadeBlackfaceHide(x, y, z),
      { capStart: true, capEnd: true }
    );
  });

  // 7. Spiraled ridged highland ram horns via parallel-transport tube
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -30 : 4;
    const hiX = s < 0 ? -4 : 30;
    part(`horn_${side}`, 'head', [s * 7, 70, 46], [loX, 50, 26], [hiX, 78, 56], ({ sweep }) => {
      sweep(
        [
          { x: s * 6, y: 70, z: 45, rx: 3.9, ry: 3.8 },
          { x: s * 13, y: 72, z: 40, rx: 3.5, ry: 3.4 },
          { x: s * 20, y: 67, z: 33, rx: 3.1, ry: 3.0 },
          { x: s * 22, y: 59, z: 36, rx: 2.5, ry: 2.4 },
          { x: s * 19, y: 55, z: 44, rx: 1.9, ry: 1.9 },
          { x: s * 24, y: 58, z: 51, rx: 1.2, ry: 1.2 },
        ],
        (x, y, z) => {
          const ridge = ((Math.abs(x) + y + z) & 2) === 0;
          const color = z >= 48 ? PAL.hornTip : (ridge ? PAL.hornCrest : (y > 62 ? PAL.hornMid : PAL.hornBase));
          return { color, mat: 'horn' };
        },
        { capStart: true, capEnd: true }
      );
    });
  }

  // 8. Soft drooping charcoal-black ears
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 9;
    part(
      `ear_${side}`,
      'head',
      [ex, 66, 44],
      [Math.min(ex, ex + s * 11) - 3, 56, 38],
      [Math.max(ex, ex + s * 11) + 3, 70, 50],
      ({ sweep }) => {
        sweep(
          [
            { x: ex, y: 66, z: 44, rx: 2.4, ry: 2.6 },
            { x: ex + s * 5, y: 63, z: 44, rx: 2.3, ry: 2.2 },
            { x: ex + s * 9, y: 60, z: 45, rx: 1.6, ry: 1.5 },
          ],
          shadeBlackfaceHide,
          { capStart: true, capEnd: true }
        );
      }
    );
  }

  // 9. Four articulated ungulate limbs (cannon >= 7v, wool cuffs above knee/hock, cloven hooves at y=0)
  const limbConfigs = [
    { id: 'FL', s: -1, parent: 'torso', shoulderZ: 19, elbowZ: 15, carpusZ: 16, hoofZ: 17, front: true },
    { id: 'FR', s: 1, parent: 'torso', shoulderZ: 19, elbowZ: 15, carpusZ: 16, hoofZ: 17, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', shoulderZ: -26, elbowZ: -31, carpusZ: -30, hoofZ: -26, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', shoulderZ: -26, elbowZ: -31, carpusZ: -30, hoofZ: -26, front: false },
  ];

  for (const cfg of limbConfigs) {
    const { id, s, parent, shoulderZ, elbowZ, carpusZ, hoofZ, front } = cfg;
    const xPos = s * 12;

    part(
      `leg_${id}_upper`,
      parent,
      [xPos, 43, shoulderZ],
      [xPos - 10, 22, Math.min(shoulderZ, elbowZ) - 10],
      [xPos + 10, 52, Math.max(shoulderZ, elbowZ) + 10],
      ({ limb }) => {
        limb(
          front
            ? [
              { x: xPos, y: 47, z: shoulderZ - 1, rxLat: 6.5, rxMed: 6.0, rFront: 6.8, rBack: 7.0, frontKeel: 0.1, backKeel: 0.08 },
              { x: xPos, y: 36, z: elbowZ + 1, rxLat: 5.2, rxMed: 4.8, rFront: 5.2, rBack: 5.4, frontKeel: 0.12, backKeel: 0.15 },
              { x: xPos, y: 26, z: carpusZ, rxLat: 4.2, rxMed: 4.0, rFront: 4.2, rBack: 4.2, frontKeel: 0.1, backKeel: 0.1 },
            ]
            : [
              { x: xPos, y: 46, z: shoulderZ, rxLat: 7.2, rxMed: 6.4, rFront: 7.8, rBack: 7.6, frontKeel: 0.08, backKeel: 0.16 },
              { x: xPos, y: 35, z: elbowZ + 2, rxLat: 5.4, rxMed: 4.8, rFront: 5.8, rBack: 6.2, frontKeel: 0.12, backKeel: 0.2 },
              { x: xPos, y: 26, z: carpusZ, rxLat: 4.3, rxMed: 4.0, rFront: 4.4, rBack: 4.8, frontKeel: 0.1, backKeel: 0.18 },
            ],
          (x, y, z) => (y >= 34 ? shadeHighlandWool(x, y, z, -0.3) : shadeBlackfaceHide(x, y, z)),
          { sideSign: s, capStart: true, capEnd: true }
        );
      }
    );

    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [xPos, 26, carpusZ],
      [xPos - 8, 6, Math.min(carpusZ, hoofZ) - 8],
      [xPos + 8, 30, Math.max(carpusZ, hoofZ) + 8],
      ({ limb }) => {
        limb(
          [
            { x: xPos, y: 27, z: carpusZ, rxLat: 4.2, rxMed: 4.0, rFront: 4.2, rBack: 4.4, frontKeel: 0.12, backKeel: 0.12 },
            { x: xPos, y: 18, z: (carpusZ + hoofZ) * 0.5, rxLat: 3.9, rxMed: 3.7, rFront: 3.9, rBack: 4.1, frontKeel: 0.1, backKeel: 0.14 },
            { x: xPos, y: 9, z: hoofZ, rxLat: 4.0, rxMed: 3.8, rFront: 4.1, rBack: 4.3, frontKeel: 0.08, backKeel: 0.12 },
          ],
          shadeBlackfaceHide,
          { sideSign: s, capStart: true, capEnd: true }
        );
      }
    );

    part(
      `hoof_${id}`,
      `leg_${id}_lower`,
      [xPos, 9, hoofZ],
      [xPos - 8, 0, hoofZ - 8],
      [xPos + 8, 12, hoofZ + 8],
      ({ hoof }) => {
        hoof({
          cx: xPos,
          cz: hoofZ,
          fetlockY: 10,
          pasternR: 3.8,
          hoofRadiusX: 4.5,
          hoofLenBack: 4.4,
          hoofLenFront: 5.2,
          hoofHeight: 5,
          pasternFwd: 0.8,
          cloven: true,
          dewclaws: true,
          horseshoe: false,
          fetlockTuft: false,
          sideSign: s,
          colors: {
            pastern: { color: PAL.faceDark, mat: 'fur' },
            coronet: { color: PAL.coronet, mat: 'hoof' },
            hoofWall: { color: PAL.hoofDark, mat: 'hoof' },
            hoofEdge: { color: PAL.hoofRim, mat: 'hoof' },
          },
        });
      }
    );
  }

  const handle = rigHandle.complete();
  handle.eyeSockets = liveEyeSockets;
  handle.expressionSpec = EXPRESSION_SPEC;
  return handle;
}

export function build(idOrCtx, maybeCtx) {
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  return buildVisual(ctx);
}

export function createInstance(overrides = {}) {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    packId: PACK_ID,
    contractVersion: CONTRACT_VERSION,
    voxelSizeMeters: VOXEL_SIZE_M,
    motionProfile: SHEEP_MOTION_PROFILE,
    availableActions: SHEEP_AVAILABLE_ACTIONS,
    ...overrides,
  });
}

export const SPECIES_TAXONOMY = Object.freeze({
  class: 'mammal',
  family: 'bovidae',
  species: 'highland_wool_sheep',
  clade: 'ungulate',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#30323a',
  lipHex: '#202126',
  backingHex: '#181418',
});
export const expressionSpec = EXPRESSION_SPEC;

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '高地长毛绵羊',
  nameEn: 'Highland Wool Sheep',
  category: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'medium_fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['fauna', 'wildlife', 'sheep', 'highland', 'ungulate', 'grazer']),
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS,
  motionProfile: SHEEP_MOTION_PROFILE,
  availableActions: SHEEP_AVAILABLE_ACTIONS,
  createInstance,
  build,
  buildVisual(ctx = {}) {
    const handle = buildVisual(ctx);
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
