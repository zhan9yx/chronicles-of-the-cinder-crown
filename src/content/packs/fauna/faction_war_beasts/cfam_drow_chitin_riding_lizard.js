/**
 * @file src/content/packs/fauna/faction_war_beasts/cfam_drow_chitin_riding_lizard.js
 * Drow Underdark wall-striding cave-drake mount (`cfam_drow_chitin_riding_lizard`).
 * Target silhouette: ~2.35m long x ~1.05m tall, sleek splayed reptilian stance,
 * glossy dark-violet chitin scales, bioluminescent cyan flank stripes (`emissive_rune`),
 * silver-filigree saddle harness, and dramatic fanned occipital crest frill.
 *
 * Pure JS (zero `three` imports), zero `matte_voxel`, exact `drawCalls <= 18`.
 */

import {
  createDefaultHumanoidExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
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

const ASSET_ID = 'cfam_drow_chitin_riding_lizard';
const ASSET_NAME_ZH = '卓尔几丁壁蜥骑兽';
const ASSET_NAME_EN = 'Drow Chitin Riding-Lizard';
const ASSET_LORE_ZH =
  '幽暗地域卓尔巡哨营驯育的攀壁蜥龙坐骑，披覆暗紫虹泽几丁鳞甲与幽蓝生物荧光侧纹，背配银丝镂纹鞍具，颈后舒展扇形骨脊颈褶。';

const VOXEL_SIZE_METERS = 0.020;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'reptile_drake',
  archetype: 'sprawling_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'WarBeast',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE_METERS,
  channels: {
    eyelids: {
      eyeWidthV: 3,
      eyeHeightV: 2,
      lashHex: '#181024',
      eyelidHex: '#2f1b47',
    },
    mouth: {
      bone: 'head',
      lipHex: '#211330',
      backingHex: '#11091a',
    },
    overlays: {
      eyeGlow01: 0.85,
      eyeGlowHex: '#28f0ff',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0.04, 0.14]),
      max: Object.freeze([-0.08, 0.10, 0.20]),
    }),
    center: Object.freeze([-0.11, 0.07, 0.17]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'VerticalSlit',
    irisHex: '#28f0ff',
    eyelidHex: '#1e122e',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.08, 0.04, 0.14]),
      max: Object.freeze([0.14, 0.10, 0.20]),
    }),
    center: Object.freeze([0.11, 0.07, 0.17]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'VerticalSlit',
    irisHex: '#28f0ff',
    eyelidHex: '#1e122e',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.88,
  moodTint: Object.freeze([0.16, 0.92, 1.0]),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_charge',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'amphibian',
  bendSign: -1,
  attackStyle: 'tail_whip',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'prowl',
  strideHz: 1.62,
  sway: 0.115,
  lateral: 0.032,
  counter: 0.072,
  tailLag: 1.24,
  crestLag: 0.34,
  breathHz: 0.56,
  breath: 0.008,
  curiosity: 0.16,
  windup: 0.40,
  strike: 0.16,
  recovery: 0.44,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'amphibian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower']),
      at: Object.freeze([Number((-1 * VOXEL_SIZE_METERS).toFixed(5)), Number((-13 * VOXEL_SIZE_METERS).toFixed(5)), Number((2 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower']),
      at: Object.freeze([Number((1 * VOXEL_SIZE_METERS).toFixed(5)), Number((-13 * VOXEL_SIZE_METERS).toFixed(5)), Number((2 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower']),
      at: Object.freeze([Number((-1 * VOXEL_SIZE_METERS).toFixed(5)), Number((-13 * VOXEL_SIZE_METERS).toFixed(5)), Number((2 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower']),
      at: Object.freeze([Number((1 * VOXEL_SIZE_METERS).toFixed(5)), Number((-13 * VOXEL_SIZE_METERS).toFixed(5)), Number((2 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-2 * VOXEL_SIZE_METERS).toFixed(5)), Number((18 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'spine',
      at: Object.freeze([0, Number((10 * VOXEL_SIZE_METERS).toFixed(5)), Number((2 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'back',
      bone: 'chest',
      at: Object.freeze([0, Number((11 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

const LIZARD_LIMITS = Object.freeze({
  hips: jointLimits('hips', true, { rx: [-0.36, 0.36], ry: [-0.62, 0.62], rz: [-0.28, 0.28], bend: 0.72 }),
  spine: jointLimits('spine', false, { rx: [-0.28, 0.28], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.62 }),
  chest: jointLimits('chest', false, { rx: [-0.28, 0.28], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.58 }),
  neck: jointLimits('neck', false, { rx: [-0.48, 0.52], ry: [-0.56, 0.56], rz: [-0.26, 0.26], bend: 0.88 }),
  head: jointLimits('head', false, { rx: [-0.46, 0.52], ry: [-0.58, 0.58], rz: [-0.26, 0.26], bend: 0.88 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.38, 0.38], ry: [-0.72, 0.72], rz: [-0.24, 0.24], bend: 0.86 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.38], ry: [-0.76, 0.76], rz: [-0.24, 0.24], bend: 0.90 }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'drow_riding_lizard_violet_cyan',
    look: Object.freeze({ rank: 'watch_mount', form: 'violet_cyan', faction: 'drow_underdark_raiders' }),
    summaryZh: '暗紫幽蓝壁蜥：虹彩暗紫几丁背甲、幽蓝荧光侧纹、银丝镂纹马鞍与扇形骨褶颈冠',
  }),
  Object.freeze({
    id: 'drow_riding_lizard_obsidian_indigo',
    look: Object.freeze({ rank: 'noble_mount', form: 'indigo_silver', faction: 'drow_underdark_raiders' }),
    summaryZh: '黑曜靛青壁蜥：深靛几丁厚鳞、亮青双线荧光纹与秘银高背贵族鞍具',
  }),
]);

const P_VIOLET = Object.freeze({
  chitinDeep: paint('scale', 0x1c1229),
  chitinDark: paint('scale', 0x2f1c45),
  chitinMid: paint('scale', 0x4b2b6e),
  chitinRidge: paint('scale', 0x694094),
  bellySlate: paint('scale', 0x3b354a),
  frillWeb: paint('scale', 0x2a4d66),
  frillRib: paint('scale', 0x4c2970),
  cyanGlow: 0x22ebff,
  cyanDeep: 0x0099c4,
  cyanBright: 0x9cfaff,
  silverBright: paint('metal', 0xd6deeb),
  silverMid: paint('metal', 0x96a3ba),
  silverDark: paint('metal', 0x5c667a),
  silkCushion: paint('silk', 0x4e1e6b),
  silkTrim: 0x7c39a6,
  clawPearl: 0xcbd5e8,
  toePad: 0x20354a,
  fangWhite: 0xeaf2ff,
  eyePupil: 0x08131f,
});

const P_INDIGO = Object.freeze({
  ...P_VIOLET,
  chitinDeep: paint('scale', 0x111526),
  chitinDark: paint('scale', 0x1d2647),
  chitinMid: paint('scale', 0x2e3c6b),
  chitinRidge: paint('scale', 0x4b5f9e),
  frillWeb: paint('scale', 0x1f5973),
  silkCushion: paint('silk', 0x2b2069),
  cyanGlow: 0x42fff2,
});

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);

function buildLizardProfile() {
  return anatomicalProfile([
    { z: -28, cy: 23.0, rx: 4.8, ryTop: 4.6, ryBot: 4.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -15, cy: 23.8, rx: 10.6, ryTop: 7.4, ryBot: 6.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -2, cy: 24.4, rx: 11.4, ryTop: 8.2, ryBot: 6.8, station: ANATOMY_STATIONS.barrel_torso },
    { z: 10, cy: 25.2, rx: 11.8, ryTop: 8.6, ryBot: 7.2, station: ANATOMY_STATIONS.barrel_torso },
    { z: 20, cy: 26.0, rx: 11.2, ryTop: 8.4, ryBot: 7.4, station: ANATOMY_STATIONS.barrel_torso },
    { z: 28, cy: 29.0, rx: 7.4, ryTop: 6.6, ryBot: 6.0, station: ANATOMY_STATIONS.arched_neck },
    { z: 36, cy: 32.8, rx: 6.6, ryTop: 5.8, ryBot: 5.0, station: ANATOMY_STATIONS.arched_neck },
    { z: 42, cy: 34.4, rx: 7.2, ryTop: 5.8, ryBot: 4.6, station: ANATOMY_STATIONS.head_cranium },
    { z: 48, cy: 33.8, rx: 5.2, ryTop: 4.2, ryBot: 3.4, station: ANATOMY_STATIONS.head_muzzle },
    { z: 54, cy: 33.0, rx: 3.0, ryTop: 2.6, ryBot: 2.0, station: ANATOMY_STATIONS.head_muzzle },
  ]);
}

function makeScaleShader(pal) {
  return (x, y, z, v) => {
    const plate = Math.floor(z / 4) % 2;
    if (v > 0.62) return { color: plate ? pal.chitinRidge(x, y, z) : pal.chitinMid(x, y, z), mat: 'scale' };
    if (v < -0.42) return { color: pal.bellySlate(x, y, z), mat: 'scale' };
    if (v > 0.16) return { color: plate ? pal.chitinDark(x, y, z) : pal.chitinDeep(x, y, z), mat: 'scale' };
    return { color: pal.chitinMid(x, y, z), mat: 'scale' };
  };
}

function drawLizardRing(point, sec, z, rAdd, mat, colorFn) {
  let prev = null;
  for (let a = -Math.PI; a <= Math.PI + 0.04; a += 0.04) {
    const rx = sec.rx + rAdd;
    const ry = (Math.cos(a) >= 0 ? sec.ryTop : sec.ryBot) + rAdd;
    const x = Math.round(Math.sin(a) * rx);
    const y = Math.round(sec.cy + Math.cos(a) * ry);
    if (prev && (prev[0] !== x || prev[1] !== y)) {
      let cx = prev[0];
      let cy = prev[1];
      while (cx !== x || cy !== y) {
        if (cx !== x) cx += Math.sign(x - cx);
        else cy += Math.sign(y - cy);
        point(cx, cy, z, colorFn(cx, cy, z), mat);
        point(cx - Math.sign(cx), cy, z, colorFn(cx, cy, z), mat);
      }
    }
    point(x, y, z, colorFn(x, y, z), mat);
    point(x - Math.sign(x), y, z, colorFn(x, y, z), mat);
    prev = [x, y];
  }
}

function sculptLizardLeg(part, s, side, front, pal, profile) {
  const tag = (front ? 'F' : 'B') + side;
  const zBase = front ? 19 : -16;
  const bodyCy = profile(zBase).cy;
  const hip = [s * 9, Math.round(bodyCy - 2), zBase];
  // Wide sprawling wall-striding lizard knees/elbows jutting laterally outward!
  const elbow = front ? [s * 17, 15, zBase + 1] : [s * 17, 15, zBase - 1];
  const wrist = front ? [s * 17, 3, zBase + 3] : [s * 18, 3, zBase + 1];
  const xLo = evenLo(s < 0 ? -24 : 2);
  const xHi = s < 0 ? -2 : 24;

  // Muscular splayed humerus/femur ('scale', 1 draw)
  part(
    `leg_${tag}_upper`,
    front ? 'chest' : 'hips',
    hip,
    [xLo, evenLo(10), evenLo(zBase - 8)],
    [xHi, 30, zBase + 10],
    ({ sweep, point }) => {
      sweep(
        [
          { x: hip[0], y: hip[1], z: hip[2], rx: 4.8, ry: 4.5 },
          { x: (hip[0] + elbow[0]) * 0.5, y: 19.5, z: zBase, rx: 4.3, ry: 3.9 },
          { x: elbow[0], y: elbow[1], z: elbow[2], rx: 3.6, ry: 3.6 },
        ],
        (x, y, z) => ({
          color: Math.abs(x) >= 15 && y >= 15 ? pal.chitinRidge(x, y, z) : (y <= 17 ? pal.bellySlate(x, y, z) : pal.chitinDark(x, y, z)),
          mat: 'scale',
        }),
        { capStart: true, capEnd: true }
      );
      // Bioluminescent stripe dot painted along outer knee ridge & silver tendon band
      point(s * 18, 17, zBase + 1, pal.cyanGlow, 'scale');
      point(s * 18, 16, zBase + 1, pal.cyanDeep, 'scale');
      point(s * 13, 21, zBase + 2, pal.silverMid(s * 13, 21, zBase), 'scale');
    }
  );

  // Tapered forearm/shin + broad 4-toed sticky gecko-drake climbing claws flush at y = 0..1 ('scale', 1 draw)
  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    elbow,
    [xLo, 0, evenLo(zBase - 8)],
    [xHi, 20, zBase + 12],
    ({ sweep, point }) => {
      sweep(
        [
          { x: elbow[0], y: elbow[1], z: elbow[2], rx: 3.3, ry: 3.2 },
          { x: wrist[0], y: 8.5, z: wrist[2] - 1, rx: 2.5, ry: 2.5 },
          { x: wrist[0], y: wrist[1], z: wrist[2], rx: 2.4, ry: 2.0 },
        ],
        (x, y, z) => ({
          color: Math.abs(x) >= Math.abs(wrist[0]) + 1 ? pal.chitinMid(x, y, z) : pal.chitinDark(x, y, z),
          mat: 'scale',
        }),
        { capStart: true, capEnd: true }
      );
      // Silver filigree fetlock band around lower ankle
      for (let dz = -2; dz <= 2; dz += 1) {
        point(wrist[0] + s * 2, 6, wrist[2] + dz, pal.silverBright(wrist[0], 6, wrist[2] + dz), 'scale');
      }
      // Broad splayed 4-toed climbing palm & pale talons strictly flush at y = 0..1!
      const fx = wrist[0];
      const fz = wrist[2];
      for (let dx = -3; dx <= 3; dx += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          point(fx + dx, 0, fz + dz, pal.toePad, 'scale');
          point(fx + dx, 1, fz + dz, pal.chitinDark(fx + dx, 1, fz + dz), 'scale');
        }
      }
      // 4 radiating wall-grip lizard toes (strict 6-connected staircase stepping!)
      const toes = [
        [s * 4, 2],
        [s * 2, 4],
        [0, 5],
        [-s * 2, 4],
      ];
      for (const [tdx, tdz] of toes) {
        let px = fx;
        let pz = fz;
        for (let step = 1; step <= 4; step += 1) {
          const t = step / 4;
          const tx = Math.round(fx + tdx * t);
          const tz = Math.round(fz + tdz * t);
          while (px !== tx || pz !== tz) {
            if (px !== tx) px += Math.sign(tx - px);
            else pz += Math.sign(tz - pz);
            point(px, 0, pz, step === 4 ? pal.clawPearl : pal.toePad, 'scale');
            point(px, 1, pz, step === 4 ? pal.clawPearl : pal.chitinMid(px, 1, pz), 'scale');
          }
          const col = step === 4 ? pal.clawPearl : pal.chitinMid(tx, 1, tz);
          point(tx, 0, tz, step === 4 ? pal.clawPearl : pal.toePad, 'scale');
          point(tx, 1, tz, col, 'scale');
        }
      }
    }
  );
}

export function buildDrowChitinRidingLizardVisual(ctx = {}) {
  const form = ctx.look?.form || 'violet_cyan';
  const pal = form === 'indigo_silver' ? P_INDIGO : P_VIOLET;
  const profile = buildLizardProfile();
  const scaleShade = makeScaleShader(pal);

  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: LIZARD_LIMITS,
  });
  const part = createAnatomicalSculptor(r);

  // 1. Hips (glossy dark-violet chitin pelvic plates + dorsal spine crest, 'scale' -> 1 draw)
  part(
    'hips',
    'root',
    [0, 24, -14],
    [evenLo(-14), evenLo(12), evenLo(-30)],
    [14, 38, 0],
    ({ loft, plug, point }) => {
      plug(profile, -6, 1, 0.56, () => ({ color: pal.chitinDeep(0, 24, -6), mat: 'scale' }), 2);
      loft(profile, -28, -6, scaleShade, { capStart: true, capEnd: false });

      // Armored dorsal chitin ridge keel
      for (let z = -26; z <= -7; z += 1) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop);
        const h = z % 4 === 0 ? 4 : 2;
        for (let dy = 0; dy <= h; dy += 1) {
          point(0, topY + dy, z, dy >= h - 1 ? pal.chitinRidge(0, topY + dy, z) : pal.chitinDark(0, topY + dy, z), 'scale');
        }
        // Subtle cyan flank seam line painted on chitin
        if (z % 2 === 0) {
          for (const s of [-1, 1]) {
            const wx = s * Math.round(sec.rx * 0.94);
            point(wx, Math.round(sec.cy + 1), z, pal.cyanGlow, 'scale');
          }
        }
      }
    }
  );

  // 2. Spine (sleek torso + glowing bioluminescent cyan flank stripes (`emissive_rune`) + silver-filigree saddle harness!) -> 'scale' + 'emissive_rune' (2 draws)
  part(
    'spine',
    'hips',
    [0, 25, -2],
    [evenLo(-18), evenLo(14), evenLo(-10)],
    [18, 48, 16],
    ({ loft, plug, point }) => {
      plug(profile, -6, -1, 0.56, () => ({ color: pal.chitinDeep(0, 24, -6), mat: 'scale' }), 2);
      plug(profile, 12, 1, 0.56, () => ({ color: pal.chitinDeep(0, 25, 12), mat: 'scale' }), 2);
      loft(profile, -8, 12, scaleShade, { capStart: false, capEnd: false });

      // Bioluminescent cyan flank stripes (`emissive_rune`) fused flush into chitin walls!
      for (const s of [-1, 1]) {
        for (let z = -6; z <= 11; z += 1) {
          const sec = profile(z);
          const waveY = Math.round(sec.cy + Math.sin(z * 0.45) * 1.1);
          const wx = s * Math.round(sec.rx * 0.96);
          point(wx, waveY, z, z % 3 === 0 ? pal.cyanBright : pal.cyanGlow, 'emissive_rune');
          point(wx - s, waveY, z, pal.cyanDeep, 'emissive_rune');
          if (z % 4 === 0) {
            point(wx, waveY - 1, z, pal.cyanGlow, 'emissive_rune');
            point(wx, waveY + 1, z, pal.cyanDeep, 'emissive_rune');
          }
        }
      }

      // **Silver-filigree saddle harness** with royal-violet silk seat, ornate pierced cantle & pommel, & tightly hugged belly cinch!
      for (let z = -6; z <= 11; z += 1) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop);
        if (z === -1 || z === 7) {
          drawLizardRing(point, sec, z, 0.25, 'scale', (sx, sy, zz) => pal.silverDark(sx, sy, zz));
        }
        // Ornate silver-bordered saddle blanket across flanks
        for (let x = -11; x <= 11; x += 1) {
          const u = x / (sec.rx + 1.0);
          if (Math.abs(u) > 1.02) continue;
          const archY = Math.round(sec.cy + (sec.ryTop + 1.0) * Math.sqrt(Math.max(0.08, 1 - u * u * 0.78)));
          const isFiligree = z === -6 || z === 11 || Math.abs(x) >= 9 || (Math.abs(x) === 5 && z % 2 === 0);
          point(x, archY, z, isFiligree ? pal.silverBright(x, archY, z) : pal.silkCushion(x, archY, z), 'scale');
          point(x, archY - 1, z, isFiligree ? pal.silverMid(x, archY - 1, z) : pal.chitinDeep(x, archY - 1, z), 'scale');
        }
        // Graceful curved silver-filigree rear cantle (`z = -6..-4`)
        if (z >= -6 && z <= -4) {
          const ch = z === -6 ? 9 : z === -5 ? 8 : 5;
          for (let x = -7; x <= 7; x += 1) {
            const cTop = topY + ch - Math.round((x * x) / 14);
            for (let y = topY; y <= cTop; y += 1) {
              const isFil = y >= cTop - 1 || Math.abs(x) === 7 || (Math.abs(x) === 3 && y === cTop - 3);
              point(x, y, z, isFil ? pal.silverBright(x, y, z) : pal.silkCushion(x, y, z), 'scale');
            }
          }
        } else if (z >= 8 && z <= 11) {
          // Graceful swept silver-filigree front pommel (`z = 8..11`) with glowing cyan gem!
          const ph = z === 10 ? 8 : z === 9 ? 7 : 5;
          for (let x = -6; x <= 6; x += 1) {
            const pTop = topY + ph - Math.round((x * x) / 12);
            for (let y = topY; y <= pTop; y += 1) {
              const isGem = z === 11 && Math.abs(x) <= 1 && y === pTop - 2;
              const isFil = y >= pTop - 1 || Math.abs(x) === 6;
              if (isGem) point(x, y, z, pal.cyanBright, 'emissive_rune');
              else point(x, y, z, isFil ? pal.silverBright(x, y, z) : pal.silkCushion(x, y, z), 'scale');
            }
          }
        }
      }
      // Subtle filigree side saddle stirrup rails fused flush onto outer skirts
      for (const s of [-1, 1]) {
        for (let z = -3; z <= 8; z += 1) {
          const sec = profile(z);
          const wx = s * Math.round(sec.rx * 0.96);
          point(wx + s, Math.round(sec.cy + 4), z, z % 2 === 0 ? pal.silverBright(wx, 29, z) : pal.silverMid(wx, 29, z), 'scale');
          point(wx, Math.round(sec.cy + 4), z, pal.silverDark(wx, 29, z), 'scale');
        }
      }
    }
  );

  // 3. Chest (broad drake keel, bioluminescent cyan flank gill-stripes, silver-filigree martingale collar!) -> 'scale' + 'emissive_rune' (2 draws)
  part(
    'chest',
    'spine',
    [0, 26, 16],
    [evenLo(-18), evenLo(12), evenLo(8)],
    [18, 44, 34],
    ({ loft, plug, point }) => {
      plug(profile, 11, -1, 0.56, () => ({ color: pal.chitinDeep(0, 25, 11), mat: 'scale' }), 2);
      plug(profile, 26, 1, 0.56, () => ({ color: pal.chitinDeep(0, 28, 26), mat: 'scale' }), 2);
      loft(profile, 10, 27, scaleShade, { capStart: false, capEnd: false });

      // Dorsal armored scutes curving forward toward neck
      for (let z = 12; z <= 26; z += 1) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop);
        const h = z % 4 === 0 ? 4 : 2;
        for (let dy = 0; dy <= h; dy += 1) {
          point(0, topY + dy, z, dy >= h - 1 ? pal.chitinRidge(0, topY + dy, z) : pal.chitinDark(0, topY + dy, z), 'scale');
        }
      }

      // Bioluminescent cyan gill-stripes along chest flanks (`emissive_rune`)
      for (const s of [-1, 1]) {
        for (const gz of [14, 18, 22]) {
          const sec = profile(gz);
          for (let y = Math.round(sec.cy - 2); y <= Math.round(sec.cy + 4); y += 1) {
            const wx = s * Math.round(sec.rx * 0.96);
            point(wx, y, gz, y === Math.round(sec.cy + 1) ? pal.cyanBright : pal.cyanGlow, 'emissive_rune');
          }
        }
      }

      // Ornate silver-filigree chest martingale breast-collar & diamond house pendant (tightly hugged!)
      drawLizardRing(point, profile(23), 23, 0.25, 'scale', (sx, sy, zz) => pal.silverBright(sx, sy, zz));
      for (let dy = -3; dy <= 3; dy += 1) {
        const hw = 3 - Math.abs(dy);
        for (let dx = -hw; dx <= hw; dx += 1) {
          if (dx === 0 && dy === 0) point(dx, 24 + dy, 28, pal.cyanBright, 'emissive_rune');
          else point(dx, 24 + dy, 28, pal.silverBright(dx, 24 + dy, 28), 'scale');
          point(dx, 24 + dy, 27, pal.silverDark(dx, 24 + dy, 27), 'scale');
          point(dx, 24 + dy, 26, pal.silverDark(dx, 24 + dy, 26), 'scale');
        }
      }
    }
  );

  // 4. Neck (sinuous armored serpent-drake neck + silver choker collar, 'scale' -> 1 draw)
  part(
    'neck',
    'chest',
    [0, 30, 28],
    [evenLo(-12), evenLo(18), evenLo(22)],
    [12, 46, 42],
    ({ loft, plug, point }) => {
      plug(profile, 26, -1, 0.56, () => ({ color: pal.chitinDeep(0, 28, 26), mat: 'scale' }), 2);
      plug(profile, 38, 1, 0.56, () => ({ color: pal.chitinDeep(0, 33, 38), mat: 'scale' }), 2);
      loft(profile, 25, 39, scaleShade, { capStart: false, capEnd: false });
      for (let z = 27; z <= 38; z += 1) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop);
        if (z % 3 === 0) {
          point(0, topY + 2, z, pal.silverBright(0, topY + 2, z), 'scale');
          point(0, topY + 1, z, pal.chitinRidge(0, topY + 1, z), 'scale');
        } else {
          point(0, topY + 1, z, pal.chitinDark(0, topY + 1, z), 'scale');
        }
      }
      // Silver collar ring tightly hugging neck
      drawLizardRing(point, profile(32), 32, 0.15, 'scale', (sx, sy, zz) => pal.silverBright(sx, sy, zz));
    }
  );

  // 5. Head (sleek ridged drake skull, glowing cyan eyes, fangs, dramatic **fanned occipital crest frill**!) -> 'scale' + 'emissive_rune' (2 draws)
  part(
    'head',
    'neck',
    [0, 34, 38],
    [evenLo(-18), evenLo(20), evenLo(28)],
    [18, 54, 58],
    ({ loft, plug, sweep, point, clear }) => {
      plug(profile, 38, -1, 0.56, () => ({ color: pal.chitinDeep(0, 33, 38), mat: 'scale' }), 2);
      loft(profile, 38, 54, scaleShade, { capStart: false, capEnd: true });

      // Ridged angular snout & glowing cyan nostrils/fangs (fused downward onto skull!)
      for (let z = 44; z <= 54; z += 1) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop);
        const col = z % 3 === 0 ? pal.silverBright(0, topY, z) : pal.chitinRidge(0, topY, z);
        point(0, topY, z, col, 'scale');
        point(0, topY + 1, z, col, 'scale');
      }
      for (const s of [-1, 1]) {
        point(s * 2, 34, 53, pal.cyanGlow, 'emissive_rune'); // bioluminescent nostril pits
        point(s * 2, 31, 50, pal.fangWhite, 'scale');
        point(s * 3, 31, 47, pal.fangWhite, 'scale');
        point(s * 3, 30, 47, pal.fangWhite, 'scale');
      }

      // Dramatic **glowing cyan cave-drake eyes** (`emissive_rune`, symmetric & unobstructed!)
      for (const s of [-1, 1]) {
        const xs = s < 0 ? [-6, -5] : [5, 6];
        for (let y = 36; y <= 37; y += 1) clear(s * 7, y, 45);
        for (const x of xs) {
          point(x, 36, 44, pal.cyanGlow, 'eye_luminous');
          point(x, 37, 44, Math.abs(x) === 6 ? pal.cyanBright : pal.cyanGlow, 'eye_luminous');
          point(x, 36, 45, Math.abs(x) === 5 ? pal.eyePupil : pal.cyanGlow, 'eye_luminous');
          point(x, 37, 45, pal.cyanBright, 'eye_luminous');
        }
        // Chitin brow ridge swept above eye
        for (let z = 42; z <= 46; z += 1) {
          point(s * 6, 38, z, pal.chitinRidge(s * 6, 38, z), 'scale');
        }
      }

      // Ornate silver headstall bridle strap tightly hugging cranium & upper snout (zero floating chin loops!)
      drawLizardRing(point, profile(43), 43, 0.12, 'scale', (sx, sy, zz) => pal.silverBright(sx, sy, zz));
      drawLizardRing(point, profile(47), 47, 0.10, 'scale', (sx, sy, zz) => pal.silverBright(sx, sy, zz));

      // **Dramatic Fanned Occipital Crest Frill** (5 ribbed chitin struts + dense 6-connected glowing cyan membrane web!)
      const fanAngles = [-1.12, -0.58, 0.0, 0.58, 1.12];
      for (const ang of fanAngles) {
        const len = Math.abs(ang) === 0 ? 15 : (Math.abs(ang) < 0.7 ? 14 : 12);
        const endX = Math.sin(ang) * len;
        const endY = 39.0 + Math.cos(ang) * len;
        const endZ = 33.0 - Math.abs(ang) * 2.5;
        sweep(
          [
            { x: Math.sin(ang) * 3.0, y: 37.5 + Math.cos(ang) * 2.0, z: 39.5, rx: 1.6, ry: 1.6 },
            { x: endX * 0.6, y: 38.5 + Math.cos(ang) * len * 0.6, z: 36.2, rx: 1.2, ry: 1.2 },
            { x: endX, y: endY, z: endZ, rx: 0.85, ry: 0.85 },
          ],
          (x, y, z) => ({ color: y >= endY - 2 ? pal.silverBright(x, y, z) : pal.frillRib(x, y, z), mat: 'scale' }),
          { capStart: true, capEnd: true }
        );
      }
      // Solid dense chitin webbing bridging adjacent struts (0 floating pixels!)
      for (let i = 0; i < fanAngles.length - 1; i += 1) {
        const a0 = fanAngles[i];
        const a1 = fanAngles[i + 1];
        for (let t = 0.05; t <= 0.96; t += 0.04) {
          for (let rStep = 0.18; rStep <= 0.86; rStep += 0.04) {
            const ang = a0 + (a1 - a0) * t;
            const len = 11.5 + 2.5 * Math.cos(ang);
            const wx = Math.round(Math.sin(ang) * len * rStep);
            const wy = Math.round(38.0 + Math.cos(ang) * len * rStep);
            const wz = Math.round(39.0 - rStep * 5.0 - Math.abs(ang) * 1.3);
            if (rStep > 0.70) {
              point(wx, wy, wz, pal.cyanGlow, 'emissive_rune');
              point(wx, wy, wz + 1, pal.cyanGlow, 'emissive_rune');
            } else {
              point(wx, wy, wz, pal.frillWeb(wx, wy, wz), 'scale');
              point(wx, wy, wz + 1, pal.frillWeb(wx, wy, wz), 'scale');
            }
          }
        }
      }
    }
  );

  // 6. Tail (long whip-like counter-balance drake tail: tail_0 -> tail_1, total Z to -62 -> 2.36m!) -> 'scale' (2 draws)
  part(
    'tail_0',
    'hips',
    [0, 23, -26],
    [evenLo(-10), evenLo(14), evenLo(-46)],
    [10, 34, -18],
    ({ sweep, point }) => {
      sweep(
        [
          { x: 0, y: 23.2, z: -25.0, rx: 4.8, ry: 4.4 },
          { x: 0, y: 21.8, z: -34.5, rx: 3.6, ry: 3.4 },
          { x: 0, y: 20.5, z: -44.0, rx: 2.5, ry: 2.4 },
        ],
        (x, y, z) => ({ color: pal.chitinDark(x, y, z), mat: 'scale' }),
        { capStart: true, capEnd: true }
      );
      for (let z = -43; z <= -27; z += 3) {
        const dy = Math.round(24.5 + (z + 27) * 0.14);
        point(0, dy + 2, z, pal.cyanGlow, 'scale');
        point(0, dy + 1, z, pal.chitinRidge(0, dy + 1, z), 'scale');
      }
    }
  );

  part(
    'tail_1',
    'tail_0',
    [0, 20, -44],
    [evenLo(-10), evenLo(10), evenLo(-64)],
    [10, 30, -38],
    ({ sweep, point }) => {
      sweep(
        [
          { x: 0, y: 20.5, z: -43.0, rx: 2.5, ry: 2.4 },
          { x: 0, y: 19.2, z: -53.0, rx: 1.7, ry: 1.6 },
          { x: 0, y: 21.0, z: -61.5, rx: 1.0, ry: 1.2 },
        ],
        (x, y, z) => ({ color: z <= -56 ? pal.cyanBright : pal.chitinMid(x, y, z), mat: 'scale' }),
        { capStart: true, capEnd: true }
      );
      // Leaf-shaped diamond stabilizer fin at tail tip
      for (let z = -61; z <= -54; z += 1) {
        const hw = Math.max(0, 3 - Math.abs(z + 57.5));
        for (let dx = -Math.floor(hw); dx <= Math.floor(hw); dx += 1) {
          point(dx, 20, z, Math.abs(dx) === Math.floor(hw) ? pal.cyanGlow : pal.chitinRidge(dx, 20, z), 'scale');
        }
      }
    }
  );

  // 7. Four wide splayed wall-striding legs (8 draws total)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    sculptLizardLeg(part, s, side, true, pal, profile);
    sculptLizardLeg(part, s, side, false, pal, profile);
  }

  const handle = r.complete();
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.45, y: 0, z: -1.18 }),
  max: Object.freeze({ x: 0.45, y: 1.10, z: 1.18 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}_body`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'war_beast_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.40, y: 0, z: -1.10 }),
      max: Object.freeze({ x: 0.40, y: 1.00, z: 1.02 }),
    }),
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.08, z: 0.16 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'mount.seat', parentBoneId: 'spine', position: Object.freeze({ x: 0, y: 0.24, z: 0.04 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'chest', position: Object.freeze({ x: 0, y: 0.22, z: 0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
]);

const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 140,
  declaredPrimitives: 118,
  maxVertices: 90000,
  declaredVertices: 60000,
  maxDrawCalls: 18,
  declaredDrawCalls: 18,
  sharedMaterialKeys: Object.freeze(['scale', 'emissive_rune', 'eye_luminous']),
  instanced: false,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  usesSmoothPrimitives: false,
  geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
});

const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  assetId: ASSET_ID,
  track: 'atlas',
  projection: 'orthographic',
  geometryId: `geo_${ASSET_ID}`,
  azimuthDeg: 38,
  elevationDeg: 22,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.84,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['scale']),
  secondaryMaterialIds: Object.freeze(['emissive_rune']),
  fixedMaterialIds: Object.freeze(['emissive_rune']),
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
      level: 5,
      maxHp: 68,
      ac: 15,
      speed: 13.5,
      abilities: { STR: 16, DEX: 16, CON: 14, INT: 4, WIS: 14, CHA: 8 },
      actions: ['venom_snap', 'wall_stride_leap', 'whip_tail_sweep'],
      xpReward: 340,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildDrowChitinRidingLizardVisual({ look: variant.look });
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
  factionId: 'drow_underdark_raiders',
  tier: 3,
  campTemplates: Object.freeze(['drow_underdark_watch_camp']),
  subBiomes: Object.freeze(['underdark_mycelium_cavern', 'drow_underdark_watch_camp', 'deepwell', 'deepwell_subterranean']),
  tags: Object.freeze(['fauna', 'war_beast', 'mount', 'quadruped', 'drow', 'underdark', 'riding_lizard', 'drow_underdark_watch_camp', 't3']),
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
    sizeTier: 'large_war_beast',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    shoulderHeightMeters: 0.72,
    bodyLengthMeters: 2.35,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Medium',
    factionId: 'drow_underdark_raiders',
    tier: 3,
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
  buildVisual: buildDrowChitinRidingLizardVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
