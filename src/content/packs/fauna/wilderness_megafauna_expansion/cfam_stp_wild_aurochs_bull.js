/**
 * @file src/content/packs/fauna/wilderness_megafauna_expansion/cfam_stp_wild_aurochs_bull.js
 * Wild Steppe Aurochs Bull (`cfam_stp_wild_aurochs_bull`).
 * Biome targets: `steppe_grassland` / `windscar_prairie`.
 * Target silhouette: ~2.50m long x ~1.75m tall massive muscular dark-chestnut
 * wild steppe bull with towering shaggy shoulder hump, hanging dewlap, dorsal
 * ochre eel-stripe, sweeping ivory-and-slate curved lyre horns & fierce amber eyes.
 *
 * Pure JS (zero `three` imports), zero non-canonical materials, 6-connected
 * bones, `minY === 0` at LOD0 & LOD1, exact `drawCalls <= 18`.
 */

import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  createAnatomicalSculptor,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

export const ASSET_ID = 'cfam_stp_wild_aurochs_bull';
export const BIOME_ID = 'steppe_grassland';
export const VOXEL_SIZE_METERS = 0.022;

const ASSET_NAME_ZH = '荒原巨角原牛公';
const ASSET_NAME_EN = 'Wild Steppe Aurochs Bull';
const ASSET_LORE_ZH =
  '驰骋于草原与风痕草海的远古巨角原牛公，肩峰高耸覆着浓密深栗长鬃，宽额双角先外展再前弯如象牙曜石弯钩，琥珀怒目摄人心魄。';

const CANONICAL_MATERIALS = new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'thatch',
  'metal',
  'forged_metal',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'feather',
  'scale',
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'ice',
  'snow',
  'glaze',
  'endgrain',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
]);

function checkMat(matKey, fallback = 'fur') {
  const k = matKey ?? fallback;
  if (!CANONICAL_MATERIALS.has(k)) {
    throw new RangeError(`Non-canonical material "${String(matKey)}" in ${ASSET_ID}`);
  }
  return k;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'WildMegafauna',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: Math.min(0.02, VOXEL_SIZE_METERS),
  channels: {
    eyelids: {
      eyeWidthV: 2,
      eyeHeightV: 2,
      lashHex: '#18100d',
      eyelidHex: '#331d14',
    },
    mouth: {
      bone: 'head',
      lipHex: '#252124',
      backingHex: '#140f0e',
    },
    overlays: {
      eyeGlow01: 0.34,
      eyeGlowHex: '#ffaa28',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.198, 0.0, 0.066]),
      max: Object.freeze([-0.132, 0.066, 0.132]),
    }),
    center: Object.freeze([-0.165, 0.033, 0.099]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'HorizontalRect',
    irisHex: '#ea8d1e',
    eyelidHex: '#2c1911',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.132, 0.0, 0.066]),
      max: Object.freeze([0.198, 0.066, 0.132]),
    }),
    center: Object.freeze([0.165, 0.033, 0.099]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'HorizontalRect',
    irisHex: '#ea8d1e',
    eyelidHex: '#2c1911',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.34,
  moodTint: Object.freeze([1.0, 0.62, 0.16]),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'graze',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'horn_butt',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'graze',
  strideHz: 1.25,
  sway: 0.036,
  lateral: 0.016,
  counter: 0.032,
  tailLag: 0.86,
  crestLag: 0.18,
  breathHz: 0.42,
  breath: 0.009,
  curiosity: 0.12,
  windup: 0.52,
  strike: 0.22,
  recovery: 0.58,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower']),
      at: Object.freeze([0, Number((-18 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower']),
      at: Object.freeze([0, Number((-18 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower']),
      at: Object.freeze([0, Number((-18 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower']),
      at: Object.freeze([0, Number((-18 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-7 * VOXEL_SIZE_METERS).toFixed(5)), Number((16 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'spine',
      at: Object.freeze([0, Number((18 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'back',
      bone: 'chest',
      at: Object.freeze([0, Number((24 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

const AUROCHS_LIMITS = Object.freeze({
  hips: jointLimits('hips', true, { rx: [-0.2, 0.2], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.32 }),
  spine: jointLimits('spine', false, { rx: [-0.12, 0.12], ry: [-0.14, 0.14], rz: [-0.1, 0.1], bend: 0.22 }),
  chest: jointLimits('chest', false, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.24 }),
  neck: jointLimits('neck', false, { rx: [-0.34, 0.44], ry: [-0.34, 0.34], rz: [-0.16, 0.16], bend: 0.56 }),
  head: jointLimits('head', false, { rx: [-0.32, 0.46], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.62 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.4], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.58 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.36, 0.42], ry: [-0.46, 0.46], rz: [-0.24, 0.24], bend: 0.6 }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'aurochs_bull_dark_chestnut',
    look: Object.freeze({ rank: 'bull', form: 'dark_chestnut', biome: BIOME_ID }),
    summaryZh: '深栗背纹原牛公：赭黄背脊鳗线、蓬松肩峰长鬃与象牙曜石弯角',
  }),
  Object.freeze({
    id: 'aurochs_bull_obsidian_khan',
    look: Object.freeze({ rank: 'alpha', form: 'obsidian_khan', biome: 'windscar_prairie' }),
    summaryZh: '玄墨霸主原牛公：暗铁棕黑毛皮、古铜背脊带与苍白锋尖巨角',
  }),
]);

const P_CHESTNUT = Object.freeze({
  coatDeep: paint('fur', 0x26150f, { variance: 0.06 }),
  coatDark: paint('fur', 0x3d2217, { variance: 0.06 }),
  coatMain: paint('fur', 0x563120, { variance: 0.06 }),
  coatHighlight: paint('fur', 0x73462e, { variance: 0.05 }),
  coatBelly: paint('fur', 0x42261a, { variance: 0.05 }),
  stripeOchre: paint('fur', 0xb38b59, { variance: 0.05 }),
  muzzleFrost: paint('fur', 0x9b8c7c, { variance: 0.05 }),
  muzzleGloss: 0x1e1b1f,
  nostril: 0x0f0c0e,
  hoofWall: 0x241f1d,
  hoofSole: 0x181414,
  hoofCoronet: 0x453b34,
  hornBase: paint('ashlar', 0xd6cab0, { courseH: 4, blockW: 6, blockD: 6, variance: 0.05 }),
  hornMid: paint('ashlar', 0xe6dbc0, { courseH: 4, blockW: 6, blockD: 6, variance: 0.04 }),
  hornSlate: paint('glaze', 0x292d36, { variance: 0.06 }),
  hornTip: paint('glaze', 0x171a21, { variance: 0.05 }),
  eyeAmber: 0xf29f24,
  eyeCore: 0xffe066,
  eyePupil: 0x17100c,
});

const P_OBSIDIAN = Object.freeze({
  ...P_CHESTNUT,
  coatDeep: paint('fur', 0x181312, { variance: 0.05 }),
  coatDark: paint('fur', 0x261f1d, { variance: 0.05 }),
  coatMain: paint('fur', 0x382e2a, { variance: 0.06 }),
  coatHighlight: paint('fur', 0x54453d, { variance: 0.05 }),
  stripeOchre: paint('fur', 0x9c7b56, { variance: 0.05 }),
});

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);

function buildAurochsProfile() {
  return anatomicalProfile([
    { z: -38, cy: 46.0, rx: 6.2, ryTop: 7.4, ryBot: 7.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -30, cy: 47.0, rx: 12.8, ryTop: 12.8, ryBot: 12.6, station: ANATOMY_STATIONS.muscular_croup },
    { z: -18, cy: 46.5, rx: 14.5, ryTop: 13.8, ryBot: 13.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -4, cy: 46.0, rx: 14.6, ryTop: 14.4, ryBot: 15.6, station: ANATOMY_STATIONS.tucked_flank },
    { z: 10, cy: 46.5, rx: 16.0, ryTop: 18.6, ryBot: 17.6, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 22, cy: 47.0, rx: 16.5, ryTop: 22.8, ryBot: 18.8, station: ANATOMY_STATIONS.withers_crest },
    { z: 32, cy: 46.5, rx: 14.2, ryTop: 17.5, ryBot: 17.0, station: ANATOMY_STATIONS.chest_keel },
    { z: 39, cy: 45.5, rx: 9.2, ryTop: 11.4, ryBot: 11.8, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function makeBullShader(pal) {
  return (x, y, z, v) => {
    // Iconic prehistoric dorsal pale ochre eel-stripe running from rump up over shoulder hump
    if (v > 0.8 && Math.abs(x) <= 2 && z >= -34 && z <= 28) {
      return { color: pal.stripeOchre(x, y, z), mat: 'fur' };
    }
    // Thick dark shaggy cape across shoulders, hump, and deep brisket
    if (z >= 10 && (y >= 56 || y <= 34)) {
      const lock = Math.sin(x * 0.9) * 0.5 + Math.cos(z * 0.75) * 0.5;
      return { color: lock > 0.45 ? pal.coatDark(x, y, z) : pal.coatDeep(x, y, z), mat: 'fur' };
    }
    if (v < -0.52) return { color: pal.coatBelly(x, y, z), mat: 'fur' };
    if (v > 0.25) return { color: pal.coatHighlight(x, y, z), mat: 'fur' };
    if (v < -0.18) return { color: pal.coatDark(x, y, z), mat: 'fur' };
    return { color: pal.coatMain(x, y, z), mat: 'fur' };
  };
}

function drawBovineHoof(point, cx, cz, pal) {
  // Broad heavy split bovine cloven hooves, 2+ voxels thick at y = 0..1 for LOD1 minY === 0
  for (let y = 0; y <= 5; y += 1) {
    const ht = y / 5;
    const wHalf = 3.5 - 0.6 * ht;
    const rF = 3.8 - 0.85 * ht;
    const rB = 2.9 - 0.25 * ht;
    const cZ = cz + (1 - ht) * 0.7;
    for (let z = Math.floor(cZ - rB - 1); z <= Math.ceil(cZ + rF + 1); z += 1) {
      const dz = z - cZ;
      const rz = dz >= 0 ? rF : rB;
      for (let x = Math.floor(cx - wHalf - 1); x <= Math.ceil(cx + wHalf + 1); x += 1) {
        const dx = x - cx;
        const rho = Math.hypot(dx / wHalf, dz / rz);
        if (rho > 1.02) continue;
        if (y <= 3 && dz > 0.6 && Math.abs(dx) < 0.65) continue;
        const col = y === 5 ? pal.hoofCoronet : y <= 1 ? pal.hoofSole : pal.hoofWall;
        point(x, y, z, col, 'fur');
      }
    }
  }
}

function sculptBullLeg(part, s, side, front, pal, profile) {
  const tag = (front ? 'F' : 'B') + side;
  const zBase = front ? 21 : -26;
  const xHip = s * 10;
  const bodyCy = profile(zBase).cy;
  const hip = [xHip, Math.round(bodyCy - (front ? 8 : 6)), zBase];
  const knee = front ? [xHip, 19, zBase + 1] : [xHip, 19, zBase - 3];
  const xLo = evenLo(s < 0 ? -18 : 2);
  const xHi = s < 0 ? -2 : 18;

  part(
    `leg_${tag}_upper`,
    front ? 'chest' : 'hips',
    hip,
    [xLo, evenLo(14), evenLo(zBase - 11)],
    [xHi, 48, zBase + 11],
    ({ limb, sweep }) => {
      limb(
        [
          { x: hip[0], y: hip[1] + 2, z: hip[2], rxLat: 5.8, rxMed: 5.0, rFront: 6.2, rBack: 6.6 },
          { x: hip[0], y: 28, z: zBase + (front ? 0.5 : -1.5), rxLat: 4.3, rxMed: 3.8, rFront: 4.6, rBack: 4.9 },
          { x: knee[0], y: knee[1] - 1, z: knee[2], rxLat: 3.3, rxMed: 3.0, rFront: 3.4, rBack: 3.5 },
        ],
        (x, y, z) => ({
          color: front && y > 26 ? pal.coatDeep(x, y, z) : y > 28 ? pal.coatMain(x, y, z) : pal.coatDark(x, y, z),
          mat: 'fur',
        }),
        { sideSign: s, capStart: true, capEnd: true }
      );
      if (front) {
        // Thick shaggy foreleg shoulder ruff
        sweep(
          [
            { x: hip[0] + s * 2, y: 36, z: zBase + 1, rx: 3.6, ry: 3.8 },
            { x: hip[0] + s * 2.5, y: 27, z: zBase + 1, rx: 3.2, ry: 3.2 },
          ],
          (x, y, z) => ({ color: pal.coatDeep(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      } else {
        sweep(
          [
            { x: hip[0], y: hip[1] - 2, z: hip[2] - 2.8, rx: 4.5, ry: 4.5 },
            { x: knee[0], y: knee[1] + 1, z: knee[2] - 1.5, rx: 2.8, ry: 2.8 },
          ],
          (x, y, z) => ({ color: pal.coatDark(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }
    }
  );

  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    knee,
    [xLo, 0, evenLo(zBase - 11)],
    [xHi, 24, zBase + 11],
    ({ limb, point }) => {
      limb(
        [
          { x: knee[0], y: knee[1] + 2, z: knee[2], rxLat: 3.2, rxMed: 2.9, rFront: 3.2, rBack: 3.3 },
          { x: knee[0], y: 11, z: zBase + (front ? 0.2 : -1.0), rxLat: 2.7, rxMed: 2.5, rFront: 2.7, rBack: 2.9 },
          { x: xHip, y: 5, z: zBase, rxLat: 2.9, rxMed: 2.7, rFront: 3.0, rBack: 3.0 },
        ],
        (x, y, z) => ({ color: y > 10 ? pal.coatDark(x, y, z) : pal.coatDeep(x, y, z), mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
      drawBovineHoof(point, xHip, zBase, pal);
    }
  );
}

function sculptAurochsHorns(sweep, pal) {
  for (const s of [-1, 1]) {
    // Ivory striated horn shaft sweeping dramatically outward & upward from skull boss
    sweep(
      [
        { x: s * 6.5, y: 59.5, z: 46.5, rx: 3.4, ry: 3.4 },
        { x: s * 13.0, y: 61.0, z: 48.0, rx: 3.1, ry: 3.1 },
        { x: s * 19.5, y: 63.0, z: 50.5, rx: 2.7, ry: 2.7 },
        { x: s * 23.0, y: 65.5, z: 54.0, rx: 2.3, ry: 2.3 },
      ],
      (x, y, z) => ({
        color: Math.abs(x) < 11 ? pal.hornBase(x, y, z) : pal.hornMid(x, y, z),
        mat: 'ashlar',
      }),
      { capStart: true, capEnd: true }
    );
    // Curved slate-obsidian sharpened forward horn tips (`glaze`) overlapping solidly into shaft
    sweep(
      [
        { x: s * 22.8, y: 65.4, z: 53.8, rx: 2.3, ry: 2.3 },
        { x: s * 22.5, y: 68.0, z: 57.5, rx: 1.9, ry: 1.9 },
        { x: s * 19.5, y: 69.5, z: 61.0, rx: 1.4, ry: 1.4 },
      ],
      (x, y, z) => ({
        color: z >= 59 ? pal.hornTip(x, y, z) : pal.hornSlate(x, y, z),
        mat: 'glaze',
      }),
      { capStart: true, capEnd: true }
    );
  }
}

export function buildWildAurochsBullVisual(ctx = {}) {
  const form = ctx.look?.form || 'dark_chestnut';
  const pal = form === 'obsidian_khan' ? P_OBSIDIAN : P_CHESTNUT;
  const profile = buildAurochsProfile();
  const coatShade = makeBullShader(pal);

  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: AUROCHS_LIMITS,
  });
  const part = createAnatomicalSculptor(r);

  // 1. Muscular sloping hips (`fur`, 1 draw)
  part(
    'hips',
    'root',
    [0, 47, -24],
    [evenLo(-18), evenLo(30), evenLo(-40)],
    [18, 66, -10],
    ({ loft, plug }) => {
      plug(profile, -14, 1, 0.48, () => ({ color: pal.coatDark(0, 47, -14), mat: 'fur' }), 2);
      loft(profile, -37, -13, coatShade, { capStart: true, capEnd: false });
    }
  );

  // 2. Massive barreled spine (`fur`, 1 draw)
  part(
    'spine',
    'hips',
    [0, 46, 0],
    [evenLo(-18), evenLo(26), evenLo(-16)],
    [18, 70, 14],
    ({ loft, plug }) => {
      plug(profile, -14, -1, 0.48, () => ({ color: pal.coatDark(0, 46, -14), mat: 'fur' }), 2);
      plug(profile, 12, 1, 0.48, () => ({ color: pal.coatDeep(0, 46, 12), mat: 'fur' }), 2);
      loft(profile, -15, 13, coatShade, { capStart: false, capEnd: false });
    }
  );

  // 3. Towering shaggy shoulder hump chest + deep brisket dewlap (`fur`, 1 draw)
  part(
    'chest',
    'spine',
    [0, 47, 22],
    [evenLo(-20), evenLo(22), evenLo(10)],
    [20, 80, 42],
    ({ loft, plug, sweep }) => {
      plug(profile, 12, -1, 0.48, () => ({ color: pal.coatDeep(0, 47, 12), mat: 'fur' }), 2);
      plug(profile, 34, 1, 0.48, () => ({ color: pal.coatDeep(0, 47, 34), mat: 'fur' }), 2);
      loft(profile, 11, 36, coatShade, { capStart: false, capEnd: true });

      // Towering muscular bison-like shaggy shoulder hump blended smoothly back into dorsal spine
      sweep(
        [
          { x: 0, y: 59.0, z: 6.0, rx: 9.0, ry: 6.2 },
          { x: 0, y: 64.5, z: 13.0, rx: 10.6, ry: 8.6 },
          { x: 0, y: 68.5, z: 21.0, rx: 11.4, ry: 9.8 },
          { x: 0, y: 65.5, z: 29.5, rx: 10.2, ry: 8.8 },
          { x: 0, y: 60.5, z: 34.0, rx: 8.2, ry: 6.8 },
        ],
        (x, y, z) => {
          const lock = Math.sin(x * 0.85) + Math.cos(z * 0.7);
          const col = Math.abs(x) <= 1 && y >= 68 ? pal.stripeOchre(x, y, z) : lock > 0.3 ? pal.coatDark(x, y, z) : pal.coatDeep(x, y, z);
          return { color: col, mat: 'fur' };
        },
        { capStart: true, capEnd: true }
      );
      // Heavy loose hanging brisket dewlap
      sweep(
        [
          { x: 0, y: 40.0, z: 28.0, rx: 4.5, ry: 8.5 },
          { x: 0, y: 34.0, z: 35.0, rx: 3.4, ry: 8.0 },
        ],
        (x, y, z) => ({ color: pal.coatDeep(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
  );

  // 4. Massively thick muscular bull neck + shaggy crest ruff (`fur`, 1 draw)
  part(
    'neck',
    'chest',
    [0, 52, 34],
    [evenLo(-15), evenLo(30), evenLo(26)],
    [15, 74, 48],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 52.0, z: 32.0, rx: 11.5, ry: 12.5 },
          { x: 0, y: 54.0, z: 39.5, rx: 10.2, ry: 11.2 },
          { x: 0, y: 54.5, z: 45.0, rx: 9.0, ry: 9.6 },
        ],
        (x, y, z) => {
          const lock = Math.sin(x * 0.9 + y * 0.25);
          return { color: lock > 0.4 ? pal.coatDark(x, y, z) : pal.coatDeep(x, y, z), mat: 'fur' };
        },
        { capStart: true, capEnd: true }
      );
      // Shaggy throat dewlap connecting head chin down to chest
      sweep(
        [
          { x: 0, y: 42.0, z: 35.0, rx: 3.6, ry: 6.5 },
          { x: 0, y: 41.0, z: 43.0, rx: 2.8, ry: 5.5 },
        ],
        (x, y, z) => ({ color: pal.coatDeep(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
  );

  // 5. Broad heavy horned bull head (`fur` + `ashlar` horn shafts + `glaze` horn tips/wet nose + `eye_cornea` = 4 draws!)
  part(
    'head',
    'neck',
    [0, 54, 44],
    [evenLo(-28), evenLo(36), evenLo(38)],
    [28, 76, 66],
    ({ sweep, point, clear }) => {
      sweep(
        [
          { x: 0, y: 54.0, z: 43.0, rx: 8.6, ry: 8.8 },
          { x: 0, y: 53.5, z: 50.0, rx: 8.0, ry: 8.2 },
          { x: 0, y: 49.5, z: 56.5, rx: 6.4, ry: 6.6 },
          { x: 0, y: 46.5, z: 61.5, rx: 5.4, ry: 5.2 },
        ],
        (x, y, z) => ({
          color: z >= 57 && y <= 50
            ? pal.muzzleFrost(x, y, z)
            : y >= 57 && Math.abs(x) <= 6
              ? pal.coatDeep(x, y, z)
              : pal.coatDark(x, y, z),
          mat: 'fur',
        }),
        { capStart: true, capEnd: true }
      );
      // Curly dense dark-espresso bull forehead poll crest
      sweep(
        [
          { x: -5.5, y: 61.5, z: 47.0, rx: 3.4, ry: 3.2 },
          { x: 0, y: 62.5, z: 48.0, rx: 4.5, ry: 3.8 },
          { x: 5.5, y: 61.5, z: 47.0, rx: 3.4, ry: 3.2 },
        ],
        (x, y, z) => ({ color: pal.coatDeep(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
      // Wide glistening wet slate-black bovine nose pad (`glaze`) & deep nostrils
      for (let x = -4; x <= 4; x += 1) {
        for (let y = 44; y <= 48; y += 1) {
          point(x, y, 64, pal.muzzleGloss, 'glaze');
          point(x, y, 63, pal.muzzleGloss, 'glaze');
        }
      }
      for (const s of [-1, 1]) {
        point(s * 2, 46, 64, pal.nostril, 'glaze');
        point(s * 3, 46, 64, pal.nostril, 'glaze');
        // Sturdy horizontal tufted bull ears beneath horn bosses
        sweep(
          [
            { x: s * 7.8, y: 55.5, z: 44.5, rx: 2.2, ry: 2.0 },
            { x: s * 12.0, y: 54.5, z: 43.5, rx: 2.0, ry: 1.6 },
          ],
          (x, y, z) => ({ color: pal.coatDark(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
        // Heavy muscular lowered brow ridge + symmetric 2x2x2-aligned fierce amber `eye_cornea` eyes
        for (let z = 49; z <= 53; z += 1) {
          point(s * 8, 56, z, pal.coatDeep(s * 8, 56, z), 'fur');
        }
        const outerX = s > 0 ? 7 : -7;
        const innerX = s > 0 ? 6 : -6;
        for (let ey = 54; ey <= 55; ey += 1) {
          for (let ez = 50; ez <= 51; ez += 1) {
            clear(s * 8, ey, ez);
            const col = ey === 55 && ez === 51
              ? pal.eyeCore
              : ey === 54 && ez === 50
                ? pal.eyeAmber
                : pal.eyeAmber;
            point(outerX, ey, ez, col, 'eye_cornea');
            point(innerX, ey, ez, pal.eyeAmber, 'eye_cornea');
          }
        }
        point(innerX, 54, 50, pal.eyePupil, 'eye_cornea');
        point(s * 6, 54, 50, pal.eyeAmber, 'eye_cornea');
        point(s * 7, 54, 50, pal.eyeAmber, 'eye_cornea');
      }

      // Sweeping ivory-and-slate curved aurochs lyre horns
      sculptAurochsHorns(sweep, pal);
    }
  );

  // 6. Heavy muscular bovine whip tail with lush dark brush tassel (`tail_0`, `tail_1`, 2 draws `fur`)
  part(
    'tail_0',
    'hips',
    [0, 52, -37],
    [evenLo(-6), evenLo(32), evenLo(-46)],
    [6, 58, -34],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 52.0, z: -36.5, rx: 2.5, ry: 2.5 },
          { x: 0, y: 44.0, z: -40.5, rx: 2.1, ry: 2.1 },
          { x: 0, y: 34.0, z: -42.5, rx: 1.9, ry: 1.9 },
        ],
        (x, y, z) => ({ color: pal.coatDark(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
  );

  part(
    'tail_1',
    'tail_0',
    [0, 34, -42],
    [evenLo(-7), evenLo(16), evenLo(-48)],
    [7, 36, -38],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 34.0, z: -42.5, rx: 2.2, ry: 2.2 },
          { x: 0, y: 26.0, z: -44.0, rx: 3.4, ry: 3.4 },
          { x: 0, y: 19.0, z: -44.8, rx: 2.4, ry: 2.6 },
        ],
        (x, y, z) => ({ color: y < 27 ? pal.coatDeep(x, y, z) : pal.coatDark(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
  );

  // 7. Four massive thick pillar legs with heavy bovine cloven hooves (8 draws `fur`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    sculptBullLeg(part, s, side, true, pal, profile);
    sculptBullLeg(part, s, side, false, pal, profile);
  }

  const handle = r.complete();
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.58, y: 0, z: -1.06 }),
  max: Object.freeze({ x: 0.58, y: 1.78, z: 1.44 }),
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}_body`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'megafauna_roamer_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.52, y: 0, z: -1.0 }),
      max: Object.freeze({ x: 0.52, y: 1.72, z: 1.38 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.0, z: 0.22 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'back.hump', parentBoneId: 'chest', position: Object.freeze({ x: 0, y: 0.58, z: 0.0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
]);

export const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 114,
  maxVertices: 6000,
  declaredVertices: 5600,
  maxDrawCalls: 3,
  declaredDrawCalls: 3,
  sharedMaterialKeys: Object.freeze(['fur', 'ashlar', 'glaze', 'eye_cornea']),
  instanced: false,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  usesSmoothPrimitives: false,
  geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
});

export const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  assetId: ASSET_ID,
  track: 'atlas',
  projection: 'orthographic',
  geometryId: `geo_${ASSET_ID}`,
  azimuthDeg: 40,
  elevationDeg: 18,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.84,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['fur']),
  secondaryMaterialIds: Object.freeze(['ashlar']),
  fixedMaterialIds: Object.freeze(['glaze']),
});

function createPolymorphicInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: ASSET_NAME_ZH,
    nameEn: ASSET_NAME_EN,
    lore: ASSET_LORE_ZH,
    icon: ICON_RECIPE.recipeId,
    tags: [...ASSET_ENTRY.tags],
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 6,
      maxHp: 138,
      ac: 14,
      speed: 12.0,
      abilities: { STR: 20, DEX: 10, CON: 18, INT: 2, WIS: 11, CHA: 6 },
      actions: ['horn_gore'],
      xpReward: 340,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildWildAurochsBullVisual({ look: variant.look });
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: ASSET_NAME_ZH,
  nameEn: ASSET_NAME_EN,
  lore: ASSET_LORE_ZH,
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  subBiomes: Object.freeze(['steppe_grassland', 'windscar_prairie']),
  tags: Object.freeze(['fauna', 'megafauna', 'aurochs', 'bull', 'quadruped', 'steppe_grassland', 'windscar_prairie', 'wilderness_roamer']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_wild_megafauna',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    heightMeters: 1.78,
    bodyLengthMeters: 2.5,
    liveRigDrawCalls: 18,
    plainNamingVerified: true,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Low',
    biomeId: BIOME_ID,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildWildAurochsBullVisual,
  build: buildWildAurochsBullVisual,
});

export default ASSET_ENTRY;
