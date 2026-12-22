/**
 * @file src/content/packs/fauna/b6_p2_meadow_grey_hare.js
 * Wave-9B W9B-07 | Quadruped Anatomy V2 (Lagomorph Surgical Rebuild)
 *
 * Asset: `c2_fauna_meadow_grey_hare`
 * Pack: `pack_c2_fauna_natural_wildlife`
 * Name: 草甸灰野兔 / Meadow Grey Hare
 *
 * Authentic crouched lagomorph anatomy at 0.006m/v (~0.46m length, ~0.26m hunched withers):
 * - High arched dorsal spine, solid muscular teardrop haunches fused seamlessly to flanks
 * - Long flat plantigrade furry hind feet and soft padded forepaws grounded at y = 0 (zero hooves)
 * - Short blunt rounded rabbit muzzle with plump whisker pads and pink Y-cleft nose/lip
 * - Tall black-tipped ears swept gracefully rearward and Option B lateral warm-brown eyes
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
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_fauna_meadow_grey_hare';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE = 0.006;

const HARE_PAL = Object.freeze({
  agoutiMid: 0x7e7a72,
  agoutiDark: 0x545049,
  agoutiLight: 0xa29c92,
  saddleTick: 0x625d54,
  bellyCream: 0xe2dcd0,
  cheekPale: 0xc8c2b6,
  earTipBlack: 0x201e1c,
  earPinnaPink: 0xc29e96,
  nosePink: 0xb57c7a,
  cleftShadow: 0x5c3c3c,
  whiskerLight: 0xd6d1c7,
  scutTop: 0x3f3c37,
  scutCotton: 0xf4f1ea,
  pawFur: 0x756f66,
  toeTip: 0x57524a,
  solePad: 0x45403a,
  irisDark: 0x59371c,
  irisBright: 0x946134,
  pupil: 0x0d0907,
  sclera: 0xe6dfd3,
  catchlight: 0xfffef8,
  eyelid: 0x58534c,
  brow: 0x423e38,
});

const HARE_HEAD_PIVOT = [0, 30, 20];
const HARE_EYE_X = 8;
const HARE_EYE_Y = 33;
const HARE_EYE_Z = 28;

function grainHash(x, y, z) {
  let k = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647)) | 0;
  k = Math.imul(k ^ (k >>> 13), 1274126177);
  return ((k ^ (k >>> 16)) >>> 0) / 4294967296;
}

function paintHarePelt(x, y, z, vNorm = 0) {
  if (vNorm < -0.58 || (y < 18 + Math.abs(x) * 0.2 && z > -24 && z < 19)) {
    return { color: HARE_PAL.bellyCream, mat: 'fur' };
  }
  const g = grainHash(x, y, z);
  const dorsalBand = Math.abs(x) < 6 && y > 34;
  if (dorsalBand && g > 0.36) return { color: HARE_PAL.agoutiDark, mat: 'fur' };
  if (g > 0.72) return { color: HARE_PAL.agoutiLight, mat: 'fur' };
  if (g < 0.24) return { color: HARE_PAL.saddleTick, mat: 'fur' };
  return { color: HARE_PAL.agoutiMid, mat: 'fur' };
}

function paintHareFace(x, y, z) {
  if (z >= 36 && Math.abs(x) <= 2 && y >= 27 && y <= 30) {
    return { color: HARE_PAL.nosePink, mat: 'skin' };
  }
  if (y < 26) return { color: HARE_PAL.bellyCream, mat: 'fur' };
  if (z >= 31 && Math.abs(x) >= 2 && y <= 29) {
    return { color: HARE_PAL.cheekPale, mat: 'fur' };
  }
  const g = grainHash(x, y, z);
  if (y > 35 && Math.abs(x) < 4) return { color: HARE_PAL.agoutiDark, mat: 'fur' };
  return { color: g > 0.56 ? HARE_PAL.agoutiLight : HARE_PAL.agoutiMid, mat: 'fur' };
}

function stampSoftBlob(point, cx, cy, cz, rx, ry, rz, shadeFn) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  for (let z = z0; z <= z1; z++) {
    const dz = (z - cz) / rz;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1.0) {
          const out = shadeFn(x, y, z);
          if (out) point(x, y, z, out.color, out.mat);
        }
      }
    }
  }
}

function sculptLeporidFoot(point, cx, zBack, zFront, halfW, heightY, sideSign, longFoot) {
  const zMid = (zBack + zFront) * 0.5;
  const halfLen = (zFront - zBack) * 0.5;
  for (let y = 0; y <= heightY; y++) {
    const yFrac = y / Math.max(1, heightY);
    const wShrink = y === heightY ? 0.78 : (y === 0 ? 0.94 : 1.0);
    for (let z = Math.floor(zBack); z <= Math.ceil(zFront); z++) {
      const nz = (z - zMid) / Math.max(1, halfLen);
      const fwdWidening = nz > 0 ? 1 + 0.14 * nz : 1 - 0.16 * (-nz);
      const effW = halfW * wShrink * fwdWidening;
      for (let x = Math.floor(cx - effW - 1); x <= Math.ceil(cx + effW + 1); x++) {
        const nx = (x - cx) / Math.max(0.8, effW);
        const oval = Math.pow(Math.abs(nx), 2.2) + Math.pow(Math.abs(nz), 2.6);
        if (oval <= 1.0 && yFrac <= 1.05 - 0.35 * oval) {
          const col = y === 0 ? HARE_PAL.solePad : (nz > 0.65 ? HARE_PAL.toeTip : HARE_PAL.pawFur);
          point(x, y, z, col, 'fur');
        }
      }
    }
  }
  // Distinct rounded furry toes along front edge of paw
  const toeCount = longFoot ? 4 : 3;
  for (let ti = 0; ti < toeCount; ti++) {
    const frac = toeCount === 1 ? 0 : (ti / (toeCount - 1)) * 2 - 1;
    const tx = cx + frac * (halfW * 0.72) + sideSign * 0.15;
    const tz = zFront + (Math.abs(frac) < 0.45 ? 1.0 : 0.3);
    stampSoftBlob(point, tx, 1.3, tz, 1.0, 1.35, 1.4, (_x, y) => ({
      color: y === 0 ? HARE_PAL.solePad : HARE_PAL.toeTip,
      mat: 'fur',
    }));
  }
}

export const SPECIES_TAXONOMY = Object.freeze({
  class: 'mammal',
  family: 'leporid',
  species: 'meadow_grey_hare',
  archetype: 'quadruped',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'attack_charge', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

export const EYE_PROFILE = Object.freeze({
  scheme: 'option_b_lateral',
  pupilShape: 'Round',
  irisHex: '#59371c',
  irisBrightHex: '#946134',
  pupilHex: '#0d0907',
  scleraHex: '#e6dfd3',
  catchlightHex: '#fffef8',
  eyelidHex: '#58534c',
  browHex: '#423e38',
  nocturnal: false,
});
export const eyeProfile = EYE_PROFILE;

function buildHareSocketMeta(side, s) {
  const m = (v, p) => Math.round((v - p) * VOXEL_SIZE * 10000) / 10000;
  const cx = s * (HARE_EYE_X - 1);
  const ox = s * HARE_EYE_X;
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([m(Math.min(cx, ox), HARE_HEAD_PIVOT[0]), m(HARE_EYE_Y - 1, HARE_HEAD_PIVOT[1]), m(HARE_EYE_Z - 2, HARE_HEAD_PIVOT[2])]),
      max: Object.freeze([m(Math.max(cx, ox) + 1, HARE_HEAD_PIVOT[0]), m(HARE_EYE_Y + 2, HARE_HEAD_PIVOT[1]), m(HARE_EYE_Z + 3, HARE_HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([m(cx + 0.5, HARE_HEAD_PIVOT[0]), m(HARE_EYE_Y + 0.5, HARE_HEAD_PIVOT[1]), m(HARE_EYE_Z + 0.5, HARE_HEAD_PIVOT[2])]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#946134',
    eyelidHex: '#58534c',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([buildHareSocketMeta('L', -1), buildHareSocketMeta('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#423e38',
  lipHex: '#b57c7a',
  backingHex: '#1d1816',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('MeadowGreyHare invalid EXPRESSION_SPEC');
}

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 2.35,
  sway: 0.02,
  lateral: 0.015,
  counter: 0.024,
  tailLag: 0.04,
  breathHz: 1.05,
  breath: 0.012,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

const UP_FWD = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']), at: Object.freeze([0, -4 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...UP_FWD }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']), at: Object.freeze([0, -4 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...UP_FWD }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']), at: Object.freeze([0, -5 * VOXEL_SIZE, 4 * VOXEL_SIZE]), ...UP_FWD }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']), at: Object.freeze([0, -5 * VOXEL_SIZE, 4 * VOXEL_SIZE]), ...UP_FWD }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -2 * VOXEL_SIZE, 18 * VOXEL_SIZE]), ...UP_FWD }),
  ]),
});

export const JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.38, 0.56], ry: [-0.46, 0.46], rz: [-0.2, 0.2] }),
  head: jointLimits('head', false, { rx: [-0.35, 0.52], ry: [-0.46, 0.46], rz: [-0.2, 0.2] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.36], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.4, 0.4], ry: [-0.35, 0.35], rz: [-0.35, 0.35] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.4, 0.4], ry: [-0.35, 0.35], rz: [-0.35, 0.35] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.28], ry: [-0.3, 0.3], rz: [-0.2, 0.2] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

// Hunched arched lagomorph body at 0.006m/v: withers/hunch ~43v (0.258m), body len ~76v (0.456m)
const HARE_BODY_PROFILE = anatomicalProfile([
  { z: -31, cy: 23.5, rx: 4.4, ryTop: 4.5, ryBot: 4.0, station: ANATOMY_STATIONS.muscular_croup },
  { z: -26, cy: 26.2, rx: 10.8, ryTop: 10.6, ryBot: 9.2, station: ANATOMY_STATIONS.muscular_croup },
  { z: -16, cy: 29.5, rx: 14.2, ryTop: 13.8, ryBot: 12.0, station: ANATOMY_STATIONS.muscular_croup, croupGroove: 0.14 },
  { z: -4, cy: 29.2, rx: 12.6, ryTop: 12.8, ryBot: 11.4, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 9, cy: 26.6, rx: 11.2, ryTop: 11.0, ryBot: 10.2, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 19, cy: 26.0, rx: 8.6, ryTop: 8.2, ryBot: 7.8, station: ANATOMY_STATIONS.chest_keel },
]);

// Rounded dome cranium tapering cleanly to a SHORT, BLUNT rabbit muzzle (not a fox snout!)
const HARE_SKULL_PROFILE = anatomicalProfile([
  { z: 19, cy: 30.8, rx: 8.4, ryTop: 8.0, ryBot: 6.6, station: ANATOMY_STATIONS.head_cranium },
  { z: 27, cy: 31.6, rx: 8.4, ryTop: 7.8, ryBot: 6.4, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.22 },
  { z: 33, cy: 29.2, rx: 6.4, ryTop: 5.4, ryBot: 4.6, station: ANATOMY_STATIONS.head_muzzle, flankFlat: 0.12 },
  { z: 37, cy: 28.4, rx: 4.2, ryTop: 3.4, ryBot: 3.0, station: ANATOMY_STATIONS.head_muzzle },
  { z: 38.5, cy: 28.2, rx: 2.2, ryTop: 1.8, ryBot: 1.6, station: ANATOMY_STATIONS.head_muzzle },
]);

const hareFurRelief = (x, y, z) => coatFlowRelief(x, y, z, 0.55, 0.2, 19);

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 26, 27];
  const mouth = oralSculpt(
    (z) => {
      const s = HARE_SKULL_PROFILE(Math.max(19, Math.min(38.5, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 26.5, tip: 37, baleen: false, skin: () => HARE_PAL.nosePink, gum: HARE_PAL.nosePink, palate: 0x734442, tongue: 0xb06262 }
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

  part('pelvis', 'root', [0, 27, -14], [-18, 12, -35], [18, 46, -1], ({ loft, sweep }) => {
    loft(HARE_BODY_PROFILE, -31, -4, paintHarePelt, { relief: hareFurRelief, maxReliefPad: 1.4 });
    // Smooth rounded rear hindquarters dome
    sweep(
      [
        { x: 0, y: 24.5, z: -28, rx: 8.0, ry: 7.4 },
        { x: 0, y: 23.5, z: -32, rx: 4.0, ry: 3.6 },
      ],
      (x, y, z) => paintHarePelt(x, y, z, 0),
      { capStart: true, capEnd: 'dome' }
    );
  });

  part('torso', 'pelvis', [0, 28, -4], [-17, 13, -12], [17, 45, 24], ({ loft, plug }) => {
    plug(HARE_BODY_PROFILE, -4, -1, 0.34, HARE_PAL.bellyCream, 2);
    loft(HARE_BODY_PROFILE, -4, 19, paintHarePelt, { relief: hareFurRelief, maxReliefPad: 1.4 });
  });

  part('neck_0', 'torso', [0, 27, 16], [-12, 18, 12], [12, 39, 26], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 26.2, z: 15, rx: 8.4, ry: 7.8 },
        { x: 0, y: 28.5, z: 19, rx: 7.8, ry: 7.2 },
        { x: 0, y: 30.4, z: 22, rx: 7.2, ry: 6.6 },
      ],
      (x, y, z) => paintHarePelt(x, y, z, (y - 28) / 8),
      { startCollar: { length: 4, bendRad: 0.34 }, endCollar: { length: 3, bendRad: 0.32 } }
    );
  });

  // Short upturned cotton-puff hare scut tail
  part('tail_0', 'pelvis', [0, 26, -30], [-7, 20, -40], [7, 37, -26], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 26.0, z: -29, rx: 4.0, ry: 3.8 },
        { x: 0, y: 29.0, z: -34, rx: 4.2, ry: 4.0 },
        { x: 0, y: 32.2, z: -36.5, rx: 3.0, ry: 2.8 },
      ],
      (_x, y) => ({ color: y > 30 ? HARE_PAL.scutTop : HARE_PAL.scutCotton, mat: 'fur' }),
      { capStart: true, capEnd: 'dome', startCollar: { length: 3, bendRad: 0.36 } }
    );
  });

  // Rounded rabbit head with blunt cleft muzzle, plump cheek pads, and Option B lateral eyes
  part('head', 'neck_0', HARE_HEAD_PIVOT, [-12, 22, 16], [12, 42, 41], ({ point, clear, loft }) => {
    loft(HARE_SKULL_PROFILE, 19, 38, paintHareFace, { maxReliefPad: 1.0 });
    // Soft rounded upper cheek/whisker pads flanking the cleft lip
    for (const s of [-1, 1]) {
      stampSoftBlob(point, s * 2.8, 27.2, 35.5, 2.5, 2.1, 2.4, () => ({ color: HARE_PAL.cheekPale, mat: 'fur' }));
      // Subtle whisker nubs along lateral muzzle
      point(s * 6, 27, 35, HARE_PAL.whiskerLight, 'fur');
      point(s * 6, 28, 34, HARE_PAL.whiskerLight, 'fur');
    }
    // Pink Y-shaped rabbit nose button + vertical philtrum cleft
    stampSoftBlob(point, 0, 29.0, 38.0, 1.9, 1.3, 1.2, () => ({ color: HARE_PAL.nosePink, mat: 'skin' }));
    point(0, 27, 38, HARE_PAL.cleftShadow, 'skin');
    point(0, 26, 37, HARE_PAL.cleftShadow, 'skin');
    point(-1, 26, 37, HARE_PAL.cleftShadow, 'skin');
    point(1, 26, 37, HARE_PAL.cleftShadow, 'skin');

    sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: HARE_HEAD_PIVOT,
      voxelSize: VOXEL_SIZE,
      eyeXAbs: HARE_EYE_X,
      eyeY: HARE_EYE_Y,
      eyeZ: HARE_EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'Round',
      irisHex: HARE_PAL.irisDark,
      irisBrightHex: HARE_PAL.irisBright,
      pupilHex: HARE_PAL.pupil,
      scleraHex: HARE_PAL.sclera,
      catchlightHex: HARE_PAL.catchlight,
      eyelidHex: HARE_PAL.eyelid,
      browHex: HARE_PAL.brow,
      nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-7, 22, 26], [7, 29, 38], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 26.2, z: 27, rx: 4.5, ry: 2.2 },
        { x: 0, y: 25.5, z: 33, rx: 3.4, ry: 1.8 },
        { x: 0, y: 25.6, z: 36.2, rx: 2.3, ry: 1.4 },
      ],
      () => ({ color: HARE_PAL.bellyCream, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  // Tall swept-back black-tipped meadow hare ears (articulated left & right)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 4, 37, 23], [s < 0 ? -12 : 0, 34, 4], [s < 0 ? 0 : 12, 66, 28], ({ sweep }) => {
      sweep(
        [
          { x: s * 4.0, y: 37.0, z: 23.0, rx: 2.8, ry: 2.4 },
          { x: s * 5.2, y: 45.5, z: 18.5, rx: 2.6, ry: 2.0 },
          { x: s * 5.8, y: 54.5, z: 13.5, rx: 2.1, ry: 1.5 },
          { x: s * 5.6, y: 62.5, z: 9.5, rx: 1.2, ry: 1.0 },
        ],
        (x, y, z) => {
          if (y > 57) return { color: HARE_PAL.earTipBlack, mat: 'fur' };
          if (z > 13.5 && Math.abs(x) < 5.6 && y > 40) return { color: HARE_PAL.earPinnaPink, mat: 'skin' };
          return { color: HARE_PAL.agoutiMid, mat: 'fur' };
        },
        { capStart: true, capEnd: 'dome' }
      );
    });
  }

  // Agile crouched forelegs + soft padded forepaws (ZERO hooves!)
  for (const [id, s] of [['FL', -1], ['FR', 1]]) {
    const lx = s * 7.2;
    part(`leg_${id}_upper`, 'torso', [lx, 20, 12], [lx - 6, 9, 4], [lx + 6, 26, 20], ({ limb }) => {
      limb(
        [
          { x: lx, y: 23, z: 13, rxLat: 4.2, rxMed: 3.8, rFront: 4.4, rBack: 4.4 },
          { x: lx, y: 16.5, z: 11.2, rxLat: 3.4, rxMed: 3.0, rFront: 3.6, rBack: 3.8 },
          { x: lx, y: 11.0, z: 11.5, rxLat: 2.9, rxMed: 2.7, rFront: 3.0, rBack: 3.1 },
        ],
        (x, y, z) => paintHarePelt(x, y, z, 0),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [lx, 11, 11], [lx - 5, 3, 6], [lx + 5, 14, 18], ({ limb }) => {
      limb(
        [
          { x: lx, y: 12.0, z: 11.4, rxLat: 2.8, rxMed: 2.6, rFront: 2.9, rBack: 3.0 },
          { x: lx, y: 7.5, z: 12.6, rxLat: 2.5, rxMed: 2.4, rFront: 2.6, rBack: 2.7 },
          { x: lx, y: 4.0, z: 13.6, rxLat: 2.4, rxMed: 2.3, rFront: 2.5, rBack: 2.5 },
        ],
        (_x, y) => ({ color: y < 6 ? HARE_PAL.pawFur : HARE_PAL.agoutiMid, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`paw_${id}`, `leg_${id}_lower`, [lx, 4, 13], [lx - 5, 0, 9], [lx + 5, 6, 21], ({ point }) => {
      sculptLeporidFoot(point, lx, 11.5, 17.5, 2.7, 4, s, false);
    });
  }

  // Solid muscular teardrop hare haunches + flat plantigrade furry hind feet (ZERO boomerang gap!)
  for (const [id, s] of [['BL', -1], ['BR', 1]]) {
    const hx = s * 10.6;
    part(`leg_${id}_upper`, 'pelvis', [hx, 23, -14], [hx - 8, 9, -28], [hx + 8, 34, -2], ({ point, limb }) => {
      // Full teardrop muscular thigh mass fused solidly along the flank
      stampSoftBlob(point, hx - s * 1.0, 21.0, -14.0, 5.4, 9.6, 10.4, (x, y, z) => {
        if (y < 14 && z > -11) return { color: HARE_PAL.bellyCream, mat: 'fur' };
        return paintHarePelt(x, y, z, 0);
      });
      limb(
        [
          { x: hx, y: 24.5, z: -15.5, rxLat: 5.2, rxMed: 4.8, rFront: 7.4, rBack: 6.4 },
          { x: hx, y: 17.5, z: -14.5, rxLat: 4.8, rxMed: 4.4, rFront: 7.0, rBack: 5.8 },
          { x: hx, y: 12.5, z: -18.5, rxLat: 3.8, rxMed: 3.5, rFront: 4.6, rBack: 4.2 },
        ],
        (x, y, z) => paintHarePelt(x, y, z, 0),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [hx, 13, -18], [hx - 6, 3, -25], [hx + 6, 17, -10], ({ limb }) => {
      limb(
        [
          { x: hx, y: 14.0, z: -18.0, rxLat: 3.6, rxMed: 3.4, rFront: 4.2, rBack: 3.8 },
          { x: hx, y: 8.5, z: -20.5, rxLat: 3.1, rxMed: 2.9, rFront: 3.6, rBack: 3.3 },
          { x: hx, y: 4.5, z: -18.5, rxLat: 2.9, rxMed: 2.8, rFront: 3.4, rBack: 3.0 },
        ],
        (_x, y) => ({ color: y < 7 ? HARE_PAL.pawFur : HARE_PAL.agoutiDark, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    // Long flat plantigrade furry hare hind foot resting solidly along y = 0
    part(`paw_${id}`, `leg_${id}_lower`, [hx, 5, -18], [hx - 6, 0, -25], [hx + 6, 7, -3], ({ point }) => {
      sculptLeporidFoot(point, hx, -22.5, -7.5, 3.1, 4, s, true);
    });
  }

  const out = rigH.complete();
  out.speciesTaxonomy = SPECIES_TAXONOMY;
  out.expressionSpec = EXPRESSION_SPEC;
  out.eyeProfile = EYE_PROFILE;
  out.eyeSockets = sockets;
  out.availableActions = AVAILABLE_ACTIONS;
  out.motionProfile = MOTION_PROFILE;
  out.motionFit = MOTION_FIT;
  return out;
}

export function build(ctx = {}) { return buildVisual(ctx); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '草甸灰野兔',
  nameEn: 'Meadow Grey Hare',
  category: 'fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  archetype: 'quadruped',
  buildVisual,
  build,
  createInstance,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  jointLimits: JOINT_LIMITS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
