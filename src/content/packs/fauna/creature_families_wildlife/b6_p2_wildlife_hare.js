/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_hare.js
 * Wave-9B W9B-07 | Quadruped Anatomy V2 (Hillside Woodland Hare Rebuild)
 *
 * Asset: `c4_wildlife_hare`
 * Pack: `pack_fauna_creature_families_wildlife`
 * Name: 草坡野兔 / Wild Hillside Hare
 *
 * Distinct warm-tawny woodland hare in alert high-chest poised posture at 0.0062m/v:
 * - Steeper raised forechest, leaner high-arched haunch, wider V-splayed upright black-tipped ears
 * - Golden-amber Option B lateral eyes, rounded cleft rabbit muzzle with creamy chin
 * - Full solid thigh-haunch volume + long plantigrade furry hind feet (zero hooves, zero gaps)
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
  valueNoise3D,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c4_wildlife_hare';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE = 0.0062;

export const RANKS = Object.freeze(['adult', 'young']);
export const FORMS = Object.freeze(['base', 'long_ear']);
export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const SPECIES_TAXONOMY = Object.freeze({
  class: 'mammal',
  family: 'leporid',
  species: 'wildlife_hare',
  archetype: 'quadruped',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'attack_charge', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

const WOODLAND_COLORS = Object.freeze({
  tawnyFur: 0xa87646,
  chestnutBack: 0x784a26,
  goldenBuff: 0xcfa46e,
  underCream: 0xeee3cc,
  muzzleCream: 0xdfc6a4,
  noseRose: 0xb8756a,
  lipCrease: 0x623b35,
  earBlack: 0x1e1610,
  earPink: 0xd4a08e,
  tailDark: 0x4f351e,
  tailWhite: 0xf7f2e8,
  pawBrown: 0x89603a,
  toeDark: 0x5c3e24,
  padDark: 0x422d1a,
  irisDeep: 0x995b14,
  irisGlow: 0xd9922c,
  pupilInk: 0x0b0705,
  scleraIvory: 0xefe7d6,
  sparkle: 0xfffff8,
  lidBrown: 0x66462b,
  browDark: 0x4a311c,
});

export const EYE_PROFILE = Object.freeze({
  scheme: 'option_b_lateral',
  pupilShape: 'Round',
  irisHex: '#995b14',
  irisBrightHex: '#d9922c',
  pupilHex: '#0b0705',
  scleraHex: '#efe7d6',
  catchlightHex: '#fffff8',
  eyelidHex: '#66462b',
  browHex: '#4a311c',
  nocturnal: false,
});
export const eyeProfile = EYE_PROFILE;

const WILD_HEAD_PIVOT = [0, 34, 20];
const WILD_EYE_COORD = Object.freeze({ x: 8, y: 37, z: 28 });

export const EYE_SOCKETS = Object.freeze(['L', 'R'].map((side, idx) => {
  const dir = idx === 0 ? -1 : 1;
  const toM = (v, p) => Math.round((v - p) * VOXEL_SIZE * 10000) / 10000;
  const cx = dir * (WILD_EYE_COORD.x - 1);
  const ox = dir * WILD_EYE_COORD.x;
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([toM(Math.min(cx, ox), 0), toM(WILD_EYE_COORD.y - 1, WILD_HEAD_PIVOT[1]), toM(WILD_EYE_COORD.z - 2, WILD_HEAD_PIVOT[2])]),
      max: Object.freeze([toM(Math.max(cx, ox) + 1, 0), toM(WILD_EYE_COORD.y + 2, WILD_HEAD_PIVOT[1]), toM(WILD_EYE_COORD.z + 3, WILD_HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([toM(cx + 0.5, 0), toM(WILD_EYE_COORD.y + 0.5, WILD_HEAD_PIVOT[1]), toM(WILD_EYE_COORD.z + 0.5, WILD_HEAD_PIVOT[2])]),
    facing: Object.freeze([dir, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#d9922c',
    eyelidHex: '#66462b',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  });
}));
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#4a311c',
  lipHex: '#b8756a',
  backingHex: '#1f1510',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('WildlifeHare invalid EXPRESSION_SPEC');
}

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 2.65,
  sway: 0.022,
  lateral: 0.016,
  counter: 0.026,
  tailLag: 0.045,
  breathHz: 1.12,
  breath: 0.013,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.42, 0.58], ry: [-0.48, 0.48], rz: [-0.2, 0.2] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.54], ry: [-0.48, 0.48], rz: [-0.2, 0.2] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.34], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.44, 0.44], ry: [-0.38, 0.38], rz: [-0.38, 0.38] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.44, 0.44], ry: [-0.38, 0.38], rz: [-0.38, 0.38] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.3, 0.3], ry: [-0.32, 0.32], rz: [-0.22, 0.22] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

const DIR_FRAME = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']), at: Object.freeze([0, -4 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...DIR_FRAME }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']), at: Object.freeze([0, -4 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...DIR_FRAME }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']), at: Object.freeze([0, -5 * VOXEL_SIZE, 5 * VOXEL_SIZE]), ...DIR_FRAME }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']), at: Object.freeze([0, -5 * VOXEL_SIZE, 5 * VOXEL_SIZE]), ...DIR_FRAME }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -2 * VOXEL_SIZE, 17 * VOXEL_SIZE]), ...DIR_FRAME }),
  ]),
});

// Alert high-chest woodland hare spine: leaner waist, raised alert withers & poised haunch
const HILLSIDE_SPINE = anatomicalProfile([
  { z: -32, cy: 22.0, rx: 4.0, ryTop: 4.2, ryBot: 3.6, station: ANATOMY_STATIONS.muscular_croup },
  { z: -26, cy: 25.0, rx: 10.2, ryTop: 10.4, ryBot: 8.8, station: ANATOMY_STATIONS.muscular_croup },
  { z: -15, cy: 28.5, rx: 13.4, ryTop: 13.2, ryBot: 11.0, station: ANATOMY_STATIONS.muscular_croup, croupGroove: 0.16 },
  { z: -2, cy: 29.0, rx: 11.4, ryTop: 11.8, ryBot: 10.2, station: ANATOMY_STATIONS.tucked_flank },
  { z: 11, cy: 29.8, rx: 10.8, ryTop: 11.2, ryBot: 10.0, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 20, cy: 30.8, rx: 8.2, ryTop: 8.2, ryBot: 7.6, station: ANATOMY_STATIONS.chest_keel },
]);

const HILLSIDE_CRANIUM = anatomicalProfile([
  { z: 20, cy: 35.0, rx: 8.0, ryTop: 7.6, ryBot: 6.4, station: ANATOMY_STATIONS.head_cranium },
  { z: 28, cy: 35.4, rx: 8.0, ryTop: 7.4, ryBot: 6.0, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.25 },
  { z: 34, cy: 33.0, rx: 6.0, ryTop: 5.0, ryBot: 4.4, station: ANATOMY_STATIONS.head_muzzle },
  { z: 37.5, cy: 32.2, rx: 3.8, ryTop: 3.1, ryBot: 2.8, station: ANATOMY_STATIONS.head_muzzle },
  { z: 39, cy: 32.0, rx: 2.0, ryTop: 1.7, ryBot: 1.5, station: ANATOMY_STATIONS.head_muzzle },
]);

function woodlandFurColor(x, y, z, vNorm = 0) {
  const n = valueNoise3D(x * 0.24, y * 0.24, z * 0.2, 43);
  if (vNorm < -0.52 || (y < 19.5 + Math.abs(x) * 0.15 && z > -24 && z < 21)) {
    return { color: WOODLAND_COLORS.underCream, mat: 'fur' };
  }
  const ridgeWeight = (1 - Math.min(1, Math.abs(x) / 9)) * Math.max(0, (y - 29) / 12);
  if (ridgeWeight + n * 0.28 > 0.56) return { color: WOODLAND_COLORS.chestnutBack, mat: 'fur' };
  if (n > 0.26) return { color: WOODLAND_COLORS.goldenBuff, mat: 'fur' };
  return { color: WOODLAND_COLORS.tawnyFur, mat: 'fur' };
}

function woodlandHeadColor(x, y, z) {
  if (z > 36 && Math.abs(x) <= 2 && y >= 31 && y <= 34) {
    return { color: WOODLAND_COLORS.noseRose, mat: 'skin' };
  }
  if (y < 30.2) return { color: WOODLAND_COLORS.underCream, mat: 'fur' };
  if (z > 32 && y < 33.5) return { color: WOODLAND_COLORS.muzzleCream, mat: 'fur' };
  const n = valueNoise3D(x * 0.28, y * 0.28, z * 0.28, 71);
  if (y > 39 && Math.abs(x) < 4) return { color: WOODLAND_COLORS.chestnutBack, mat: 'fur' };
  return { color: n > 0.2 ? WOODLAND_COLORS.goldenBuff : WOODLAND_COLORS.tawnyFur, mat: 'fur' };
}

function carvePlantigradeFoot(sweep, point, xPos, zHeel, zToe, halfW, isHind) {
  // Grounded tapered flat-bottom pad swept cleanly along y = 0..3.5
  sweep(
    [
      { x: xPos, y: 2.0, z: zHeel, rx: halfW * 0.85, ry: 2.0 },
      { x: xPos, y: 1.9, z: (zHeel + zToe) * 0.5, rx: halfW, ry: 1.9 },
      { x: xPos, y: 1.6, z: zToe, rx: halfW * 1.05, ry: 1.6 },
    ],
    (_x, y, z) => ({
      color: y <= 0 ? WOODLAND_COLORS.padDark : (z > zToe - 2 ? WOODLAND_COLORS.toeDark : WOODLAND_COLORS.pawBrown),
      mat: 'fur',
    }),
    { capStart: true, capEnd: 'dome' }
  );
  // Ensure flat solid footpad contact at y = 0 for both LOD0 and LOD1
  for (let z = Math.round(zHeel); z <= Math.round(zToe); z++) {
    for (let dx = -Math.floor(halfW * 0.85); dx <= Math.floor(halfW * 0.85); dx++) {
      point(Math.round(xPos) + dx, 0, z, WOODLAND_COLORS.padDark, 'fur');
      point(Math.round(xPos) + dx, 1, z, WOODLAND_COLORS.pawBrown, 'fur');
    }
  }
  const numToes = isHind ? 4 : 3;
  for (let i = 0; i < numToes; i++) {
    const t = numToes === 1 ? 0 : (i / (numToes - 1)) * 2 - 1;
    const tx = Math.round(xPos + t * halfW * 0.78);
    const tz = Math.round(zToe + (Math.abs(t) < 0.4 ? 1 : 0));
    point(tx, 0, tz, WOODLAND_COLORS.padDark, 'fur');
    point(tx, 1, tz, WOODLAND_COLORS.toeDark, 'fur');
    point(tx, 2, tz, WOODLAND_COLORS.pawBrown, 'fur');
  }
}

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 30, 28];
  const mouth = oralSculpt(
    (z) => {
      const s = HILLSIDE_CRANIUM(Math.max(20, Math.min(39, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 30.4, tip: 38, baleen: false, skin: () => WOODLAND_COLORS.noseRose, gum: WOODLAND_COLORS.noseRose, palate: 0x76453c, tongue: 0xad625e }
  );

  const rigH = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const sculpt = createAnatomicalSculptor(rigH);
  const furBump = (x, y, z) => coatFlowRelief(x, y, z, 0.52, 0.19, 57);
  let sockets = EYE_SOCKETS;

  sculpt('pelvis', 'root', [0, 26, -15], [-17, 11, -36], [17, 45, 0], ({ loft, sweep }) => {
    loft(HILLSIDE_SPINE, -32, -2, woodlandFurColor, { relief: furBump, maxReliefPad: 1.4 });
    sweep(
      [
        { x: 0, y: 23.0, z: -29, rx: 7.4, ry: 7.0 },
        { x: 0, y: 22.0, z: -33, rx: 3.6, ry: 3.4 },
      ],
      (x, y, z) => woodlandFurColor(x, y, z, 0),
      { capStart: true, capEnd: 'dome' }
    );
  });

  sculpt('torso', 'pelvis', [0, 29, -2], [-16, 15, -10], [16, 46, 25], ({ loft, plug }) => {
    plug(HILLSIDE_SPINE, -2, -1, 0.34, WOODLAND_COLORS.underCream, 2);
    loft(HILLSIDE_SPINE, -2, 20, woodlandFurColor, { relief: furBump, maxReliefPad: 1.4 });
  });

  sculpt('neck_0', 'torso', [0, 31, 17], [-12, 22, 13], [12, 43, 27], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 30.8, z: 16, rx: 8.0, ry: 7.6 },
        { x: 0, y: 33.2, z: 20, rx: 7.4, ry: 7.0 },
        { x: 0, y: 34.8, z: 23, rx: 6.8, ry: 6.4 },
      ],
      (x, y, z) => woodlandFurColor(x, y, z, (y - 32) / 8),
      { startCollar: { length: 4, bendRad: 0.34 }, endCollar: { length: 3, bendRad: 0.32 } }
    );
  });

  sculpt('tail_0', 'pelvis', [0, 25, -31], [-7, 19, -42], [7, 38, -27], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 25.0, z: -30, rx: 3.8, ry: 3.6 },
        { x: 0, y: 29.0, z: -35, rx: 4.0, ry: 3.6 },
        { x: 0, y: 33.5, z: -37, rx: 2.8, ry: 2.6 },
      ],
      (_x, y) => ({ color: y > 30 ? WOODLAND_COLORS.tailDark : WOODLAND_COLORS.tailWhite, mat: 'fur' }),
      { capStart: true, capEnd: 'dome', startCollar: { length: 3, bendRad: 0.36 } }
    );
  });

  sculpt('head', 'neck_0', WILD_HEAD_PIVOT, [-12, 26, 17], [12, 46, 42], ({ point, clear, loft, sweep }) => {
    loft(HILLSIDE_CRANIUM, 20, 39, woodlandHeadColor, { maxReliefPad: 1.0 });
    // Soft cheek muzzle pads & pink cleft rabbit nose
    for (const side of [-1, 1]) {
      sweep(
        [
          { x: side * 2.4, y: 31.4, z: 34.5, rx: 2.2, ry: 1.9 },
          { x: side * 2.6, y: 31.2, z: 36.8, rx: 1.8, ry: 1.6 },
        ],
        () => ({ color: WOODLAND_COLORS.muzzleCream, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
      point(side * 5, 31, 36, WOODLAND_COLORS.underCream, 'fur');
    }
    for (let dx = -1; dx <= 1; dx++) {
      point(dx, 33, 39, WOODLAND_COLORS.noseRose, 'skin');
      point(dx, 32, 39, WOODLAND_COLORS.noseRose, 'skin');
    }
    point(0, 31, 39, WOODLAND_COLORS.lipCrease, 'skin');
    point(0, 30, 38, WOODLAND_COLORS.lipCrease, 'skin');

    sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: WILD_HEAD_PIVOT,
      voxelSize: VOXEL_SIZE,
      eyeXAbs: WILD_EYE_COORD.x,
      eyeY: WILD_EYE_COORD.y,
      eyeZ: WILD_EYE_COORD.z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'Round',
      irisHex: WOODLAND_COLORS.irisDeep,
      irisBrightHex: WOODLAND_COLORS.irisGlow,
      pupilHex: WOODLAND_COLORS.pupilInk,
      scleraHex: WOODLAND_COLORS.scleraIvory,
      catchlightHex: WOODLAND_COLORS.sparkle,
      eyelidHex: WOODLAND_COLORS.lidBrown,
      browHex: WOODLAND_COLORS.browDark,
      nocturnal: false,
    });
  });

  sculpt('jaw', 'head', jawPivot, [-7, 26, 26], [7, 33, 39], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 30.0, z: 28, rx: 4.2, ry: 2.0 },
        { x: 0, y: 29.6, z: 34, rx: 3.1, ry: 1.6 },
        { x: 0, y: 29.8, z: 37, rx: 2.1, ry: 1.3 },
      ],
      () => ({ color: WOODLAND_COLORS.underCream, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  // Tall V-splayed upright alert ears angled slightly forward/outward (distinct silhouette from grey hare!)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    sculpt(`ear_${tag}`, 'head', [s * 4, 41, 24], [s < 0 ? -16 : 0, 38, 16], [s < 0 ? 0 : 16, 72, 31], ({ sweep }) => {
      sweep(
        [
          { x: s * 3.8, y: 41.0, z: 24.5, rx: 2.6, ry: 2.2 },
          { x: s * 6.4, y: 50.5, z: 24.2, rx: 2.4, ry: 1.8 },
          { x: s * 9.0, y: 60.5, z: 23.8, rx: 1.9, ry: 1.4 },
          { x: s * 10.6, y: 68.5, z: 23.4, rx: 1.1, ry: 0.9 },
        ],
        (x, y, z) => {
          if (y > 62) return { color: WOODLAND_COLORS.earBlack, mat: 'fur' };
          if (z > 24.0 && Math.abs(x) < 9.2 && y > 44) return { color: WOODLAND_COLORS.earPink, mat: 'skin' };
          return { color: WOODLAND_COLORS.tawnyFur, mat: 'fur' };
        },
        { capStart: true, capEnd: 'dome' }
      );
    });
  }

  // Slender alert upright forelegs + soft forepaws
  for (const [id, s] of [['FL', -1], ['FR', 1]]) {
    const fx = s * 6.6;
    sculpt(`leg_${id}_upper`, 'torso', [fx, 23, 14], [fx - 6, 10, 6], [fx + 6, 30, 22], ({ limb }) => {
      limb(
        [
          { x: fx, y: 26.5, z: 14.5, rxLat: 3.9, rxMed: 3.5, rFront: 4.2, rBack: 4.2 },
          { x: fx, y: 18.5, z: 13.0, rxLat: 3.2, rxMed: 2.8, rFront: 3.4, rBack: 3.5 },
          { x: fx, y: 12.0, z: 13.5, rxLat: 2.7, rxMed: 2.5, rFront: 2.8, rBack: 2.9 },
        ],
        (x, y, z) => woodlandFurColor(x, y, z, 0),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    sculpt(`leg_${id}_lower`, `leg_${id}_upper`, [fx, 12, 13], [fx - 5, 3, 8], [fx + 5, 15, 20], ({ limb }) => {
      limb(
        [
          { x: fx, y: 12.8, z: 13.5, rxLat: 2.6, rxMed: 2.4, rFront: 2.7, rBack: 2.8 },
          { x: fx, y: 8.0, z: 14.8, rxLat: 2.4, rxMed: 2.2, rFront: 2.5, rBack: 2.6 },
          { x: fx, y: 4.0, z: 16.0, rxLat: 2.3, rxMed: 2.2, rFront: 2.4, rBack: 2.4 },
        ],
        (_x, y) => ({ color: y < 6 ? WOODLAND_COLORS.pawBrown : WOODLAND_COLORS.tawnyFur, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    sculpt(`paw_${id}`, `leg_${id}_lower`, [fx, 4, 16], [fx - 5, 0, 11], [fx + 5, 6, 23], ({ sweep, point }) => {
      carvePlantigradeFoot(sweep, point, fx, 14.0, 19.8, 2.5, false);
    });
  }

  // Deep powerful poised hillside haunches + long plantigrade furry hind feet
  for (const [id, s] of [['BL', -1], ['BR', 1]]) {
    const bx = s * 9.8;
    sculpt(`leg_${id}_upper`, 'pelvis', [bx, 22, -14], [bx - 8, 9, -28], [bx + 8, 33, -2], ({ sweep, limb }) => {
      // Solid rounded gluteal-thigh teardrop seamlessly filling pelvis-to-stifle contour
      sweep(
        [
          { x: bx - s * 1.4, y: 23.5, z: -13.0, rx: 5.4, ry: 8.2 },
          { x: bx - s * 0.6, y: 19.5, z: -15.5, rx: 5.2, ry: 7.6 },
          { x: bx, y: 14.5, z: -17.5, rx: 4.2, ry: 5.2 },
        ],
        (x, y, z) => woodlandFurColor(x, y, z, 0),
        { capStart: true, capEnd: true }
      );
      limb(
        [
          { x: bx, y: 23.5, z: -16.0, rxLat: 5.0, rxMed: 4.6, rFront: 7.2, rBack: 6.2 },
          { x: bx, y: 17.0, z: -14.8, rxLat: 4.5, rxMed: 4.2, rFront: 6.8, rBack: 5.5 },
          { x: bx, y: 12.2, z: -19.2, rxLat: 3.6, rxMed: 3.3, rFront: 4.4, rBack: 4.0 },
        ],
        (x, y, z) => woodlandFurColor(x, y, z, 0),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    sculpt(`leg_${id}_lower`, `leg_${id}_upper`, [bx, 13, -19], [bx - 6, 3, -26], [bx + 6, 16, -11], ({ limb }) => {
      limb(
        [
          { x: bx, y: 13.6, z: -19.0, rxLat: 3.4, rxMed: 3.2, rFront: 4.0, rBack: 3.6 },
          { x: bx, y: 8.5, z: -21.5, rxLat: 3.0, rxMed: 2.8, rFront: 3.5, rBack: 3.2 },
          { x: bx, y: 4.5, z: -19.5, rxLat: 2.8, rxMed: 2.7, rFront: 3.3, rBack: 3.0 },
        ],
        (_x, y) => ({ color: y < 7 ? WOODLAND_COLORS.pawBrown : WOODLAND_COLORS.chestnutBack, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    sculpt(`paw_${id}`, `leg_${id}_lower`, [bx, 5, -19], [bx - 6, 0, -26], [bx + 6, 7, -3], ({ sweep, point }) => {
      carvePlantigradeFoot(sweep, point, bx, -23.0, -7.2, 2.9, true);
    });
  }

  const built = rigH.complete();
  built.speciesTaxonomy = SPECIES_TAXONOMY;
  built.expressionSpec = EXPRESSION_SPEC;
  built.eyeProfile = EYE_PROFILE;
  built.eyeSockets = sockets;
  built.availableActions = AVAILABLE_ACTIONS;
  built.motionProfile = MOTION_PROFILE;
  built.motionFit = MOTION_FIT;
  return built;
}

export function build(ctx = {}) { return buildVisual(ctx); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '草坡野兔',
  nameEn: 'Wild Hillside Hare',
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
  ranks: RANKS,
  forms: FORMS,
  intelligenceTier,
  emergentActions,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
