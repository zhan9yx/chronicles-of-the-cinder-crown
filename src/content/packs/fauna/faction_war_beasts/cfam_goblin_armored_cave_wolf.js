/**
 * @file src/content/packs/fauna/faction_war_beasts/cfam_goblin_armored_cave_wolf.js
 * Goblin raider armored dire-wolf (`cfam_goblin_armored_cave_wolf`).
 * Target silhouette: ~1.95m long x ~1.15m tall, lean scrappy lupine predator wearing
 * a lashed scrap-iron brow-plate, skull-charm leather collar, tattered saddle-pad,
 * and an integral arched iron scout-lantern hook with hanging lantern cage.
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

const ASSET_ID = 'cfam_goblin_armored_cave_wolf';
const ASSET_NAME_ZH = '地精铁额穴狼';
const ASSET_NAME_EN = 'Goblin Armored Cave-Wolf';
const ASSET_LORE_ZH =
  '地精二三阶哨营饲养的瘦骨穴狼骑兽，额头绑缚拼凑碎铁护板，颈挂串着兽骨颅饰的铆钉皮项圈，背覆破烂补丁鞍垫与弯曲铁制探路灯钩。';

const VOXEL_SIZE_METERS = 0.020;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'wolf_canid',
  archetype: 'digitigrade_predator',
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
      lashHex: '#1b1a1c',
      eyelidHex: '#2f2928',
    },
    mouth: {
      bone: 'head',
      lipHex: '#282120',
      backingHex: '#181110',
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: '#d8e838',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0.08, 0.16]),
      max: Object.freeze([-0.08, 0.14, 0.22]),
    }),
    center: Object.freeze([-0.11, 0.11, 0.19]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'VerticalSlit',
    irisHex: '#d8e838',
    eyelidHex: '#201c1c',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.08, 0.08, 0.16]),
      max: Object.freeze([0.14, 0.14, 0.22]),
    }),
    center: Object.freeze([0.11, 0.11, 0.19]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'VerticalSlit',
    irisHex: '#d8e838',
    eyelidHex: '#201c1c',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.68,
  moodTint: Object.freeze([0.82, 0.90, 0.22]),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canid',
  bendSign: -1,
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'prowl',
  strideHz: 1.94,
  sway: 0.076,
  lateral: 0.014,
  counter: 0.056,
  tailLag: 1.08,
  crestLag: 0.30,
  breathHz: 0.72,
  breath: 0.008,
  curiosity: 0.14,
  windup: 0.38,
  strike: 0.16,
  recovery: 0.44,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower']),
      at: Object.freeze([0, Number((-16 * VOXEL_SIZE_METERS).toFixed(5)), Number((3 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower']),
      at: Object.freeze([0, Number((-16 * VOXEL_SIZE_METERS).toFixed(5)), Number((3 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower']),
      at: Object.freeze([0, Number((-17 * VOXEL_SIZE_METERS).toFixed(5)), Number((-1 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower']),
      at: Object.freeze([0, Number((-17 * VOXEL_SIZE_METERS).toFixed(5)), Number((-1 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0, Number((18 * VOXEL_SIZE_METERS).toFixed(5))]),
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
      at: Object.freeze([0, Number((12 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

const WOLF_LIMITS = Object.freeze({
  hips: jointLimits('hips', true, { rx: [-0.44, 0.44], ry: [-0.55, 0.55], rz: [-0.28, 0.28], bend: 0.68 }),
  spine: jointLimits('spine', false, { rx: [-0.34, 0.34], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.56 }),
  chest: jointLimits('chest', false, { rx: [-0.34, 0.34], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.54 }),
  neck: jointLimits('neck', false, { rx: [-0.58, 0.56], ry: [-0.50, 0.50], rz: [-0.22, 0.22], bend: 0.92 }),
  head: jointLimits('head', false, { rx: [-0.54, 0.54], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.92 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.54, 0.54], ry: [-0.66, 0.66], rz: [-0.28, 0.28], bend: 0.82 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.54, 0.54], ry: [-0.66, 0.66], rz: [-0.28, 0.28], bend: 0.82 }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'goblin_cave_wolf_moss_scrap',
    look: Object.freeze({ rank: 'raider', form: 'moss_pad', faction: 'goblin' }),
    summaryZh: '苔斑破鞍穴狼：碎铁铆钉护额、颅饰铆钉皮项圈、苔绿补丁破鞍垫与挂铁探路灯钩',
  }),
  Object.freeze({
    id: 'goblin_cave_wolf_rust_scout',
    look: Object.freeze({ rank: 'scout', form: 'rust_pad', faction: 'goblin' }),
    summaryZh: '锈布斥候穴狼：焦褐穴狼毛皮、锈红缝补鞍垫与缺口歪刺碎铁额甲',
  }),
]);

const P_MOSS = Object.freeze({
  furDark: paint('fur', 0x262428),
  furSlate: paint('fur', 0x413d3f),
  furMange: paint('fur', 0x62564a),
  furBelly: paint('fur', 0x8b7e6d),
  furHackle: paint('fur', 0x1b191d),
  padMain: paint('silk', 0x475933),
  padPatch: paint('silk', 0x7a4228),
  padStitch: 0xc2b28a,
  padEdge: paint('silk', 0x2c3621),
  leatherDark: paint('fur', 0x3f281b),
  leatherMid: paint('fur', 0x664129),
  ironDark: paint('metal', 0x30333a),
  ironScrap: paint('metal', 0x525761),
  ironRust: paint('metal', 0x6b402c),
  ironBright: paint('metal', 0x87909e),
  boneIvory: 0xe8dcc2,
  boneShade: 0xb7a688,
  noseBlack: 0x17181c,
  fangIvory: 0xf4ebd2,
  scarPink: 0x94625c,
  eyeGlow: 0xd8f038,
  eyeCore: 0xf6ff9e,
  eyePupil: 0x121410,
  lanternFlame: 0xffc646,
  lanternCore: 0xfff09e,
  clawDark: 0x272322,
  padLeather: 0x1d1b1e,
  innerEar: paint('fur', 0x998778),
});

const P_RUST = Object.freeze({
  ...P_MOSS,
  furDark: paint('fur', 0x2f2521),
  furSlate: paint('fur', 0x4e3c33),
  furMange: paint('fur', 0x755946),
  padMain: paint('silk', 0x763726),
  padPatch: paint('silk', 0x4c5439),
  padEdge: paint('silk', 0x401d15),
  eyeGlow: 0xffaa24,
});

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);

function buildWolfProfile() {
  return anatomicalProfile([
    { z: -26, cy: 33.5, rx: 4.0, ryTop: 4.0, ryBot: 4.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -16, cy: 34.0, rx: 8.8, ryTop: 7.8, ryBot: 8.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -4, cy: 34.4, rx: 7.4, ryTop: 7.2, ryBot: 6.2, station: ANATOMY_STATIONS.canid_tuck },
    { z: 9, cy: 33.4, rx: 9.2, ryTop: 9.2, ryBot: 10.2, station: ANATOMY_STATIONS.canid_chest },
    { z: 18, cy: 33.2, rx: 9.8, ryTop: 9.8, ryBot: 10.8, station: ANATOMY_STATIONS.canid_chest },
    { z: 25, cy: 36.2, rx: 8.6, ryTop: 8.6, ryBot: 8.8, station: ANATOMY_STATIONS.arched_neck },
    { z: 31, cy: 39.2, rx: 8.2, ryTop: 7.8, ryBot: 7.6, station: ANATOMY_STATIONS.arched_neck },
    { z: 36, cy: 40.8, rx: 7.8, ryTop: 7.4, ryBot: 6.8, station: ANATOMY_STATIONS.head_cranium },
    { z: 41, cy: 40.6, rx: 5.6, ryTop: 5.0, ryBot: 4.2, station: ANATOMY_STATIONS.head_muzzle },
    { z: 46, cy: 40.0, rx: 3.4, ryTop: 2.9, ryBot: 2.5, station: ANATOMY_STATIONS.head_muzzle },
  ]);
}

function makeFurShader(pal) {
  return (x, y, z, v, u) => {
    const ax = Math.abs(u);
    if (v > 0.56) return { color: pal.furHackle(x, y, z), mat: 'fur' };
    if (v > 0.24) return { color: pal.furDark(x, y, z), mat: 'fur' };
    if (v < -0.34) return { color: pal.furBelly(x, y, z), mat: 'fur' };
    if (z >= 10 && z <= 26 && ax > 0.55) return { color: pal.furMange(x, y, z), mat: 'fur' };
    return { color: pal.furSlate(x, y, z), mat: 'fur' };
  };
}

function drawSkullCharm(point, cx, cy, cz, pal) {
  // Compact 3x3 dangling goblin trophy skull charm fused straight upward into collar strap!
  for (let dy = 0; dy <= 2; dy += 1) {
    point(cx, cy + dy, cz - 1, pal.ironBright(cx, cy + dy, cz - 1), 'iron');
    point(cx, cy + dy, cz, pal.leatherMid(cx, cy + dy, cz), 'fur');
  }
  for (let dx = -1; dx <= 1; dx += 1) {
    point(cx + dx, cy, cz - 1, pal.boneShade, 'fur');
    point(cx + dx, cy, cz, pal.boneIvory, 'fur');
    point(cx + dx, cy - 1, cz, dx === 0 ? pal.eyePupil : pal.boneIvory, 'fur');
    point(cx + dx, cy - 2, cz, dx === 0 ? pal.boneShade : pal.boneIvory, 'fur');
  }
  point(cx, cy - 3, cz, pal.boneIvory, 'fur');
  point(cx - 1, cy - 1, cz + 1, pal.eyePupil, 'fur');
  point(cx + 1, cy - 1, cz + 1, pal.eyePupil, 'fur');
  point(cx, cy, cz + 1, pal.boneIvory, 'fur');
}

function drawWolfStrapRing(point, sec, z, rAdd, mat, colorFn) {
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

function sculptWolfLeg(part, s, side, front, pal, profile) {
  const tag = (front ? 'F' : 'B') + side;
  const zBase = front ? 18 : -15;
  const xHip = s * 7;
  const xLimb = s * 8;
  const bodyCy = profile(zBase).cy;
  const hip = [xHip, Math.round(bodyCy - 2), zBase];
  const mid = front ? [xLimb, 16, zBase - 3] : [xLimb, 17, zBase + 4];
  const hock = front ? [xHip, 9, zBase - 1] : [xHip, 10, zBase - 3];
  const ankle = front ? [xHip, 4, zBase + 2] : [xHip, 4, zBase - 1];
  const xLo = evenLo(s < 0 ? -16 : 0);
  const xHi = s < 0 ? 0 : 16;

  // Upper muscular shoulder/thigh ('fur', 1 draw)
  part(
    `leg_${tag}_upper`,
    front ? 'chest' : 'hips',
    hip,
    [xLo, evenLo(12), evenLo(zBase - 10)],
    [xHi, 42, zBase + 10],
    ({ limb, sweep, point }) => {
      const rTop = front ? 4.4 : 5.1;
      const rMid = front ? 2.9 : 3.2;
      limb(
        [
          { x: hip[0], y: hip[1], z: hip[2], rxLat: rTop, rxMed: rTop * 0.85, rFront: rTop, rBack: rTop * 1.08 },
          {
            x: (hip[0] + mid[0]) * 0.5,
            y: (hip[1] + mid[1]) * 0.5,
            z: zBase + (front ? -1.5 : 2),
            rxLat: (rTop + rMid) * 0.5,
            rxMed: (rTop + rMid) * 0.44,
            rFront: (rTop + rMid) * 0.52,
            rBack: (rTop + rMid) * 0.52,
          },
          { x: mid[0], y: mid[1], z: mid[2], rxLat: rMid, rxMed: rMid * 0.88, rFront: rMid, rBack: rMid },
        ],
        (x, y, z) => ({
          color: Math.abs(x) < Math.abs(xHip) ? pal.furBelly(x, y, z) : pal.furSlate(x, y, z),
          mat: 'fur',
        }),
        { sideSign: s, capStart: true, capEnd: true }
      );
      if (!front) {
        sweep(
          [
            { x: hip[0], y: hip[1] - 2, z: hip[2] - 2.6, rx: 3.6, ry: 3.6 },
            { x: mid[0], y: mid[1] + 2, z: mid[2] - 2.6, rx: 2.3, ry: 2.3 },
          ],
          (x, y, z) => ({ color: pal.furMange(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }
      point(hip[0], hip[1], hip[2], pal.furDark(hip[0], hip[1], hip[2]), 'fur');
    }
  );

  // Lower digitigrade leg + asymmetrical scrap shin-guard on FL + 4-toed canine paw flush at y = 0..1 ('fur', 1 draw)
  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    mid,
    [xLo, 0, evenLo(zBase - 10)],
    [xHi, 22, zBase + 12],
    ({ limb, sweep, point }) => {
      limb(
        [
          { x: mid[0], y: mid[1], z: mid[2], rxLat: 2.8, rxMed: 2.5, rFront: 2.8, rBack: 2.8 },
          { x: hock[0], y: hock[1], z: hock[2], rxLat: 2.1, rxMed: 2.0, rFront: 2.2, rBack: front ? 2.2 : 2.6 },
          { x: ankle[0], y: ankle[1], z: ankle[2], rxLat: 2.0, rxMed: 1.9, rFront: 2.0, rBack: 2.1 },
        ],
        (x, y, z) => {
          // Goblin lashed scrap-iron shin splint on left foreleg (RGB metallic contrast)
          if (front && s < 0 && y >= 7 && y <= 13 && z >= zBase - 1) {
            return { color: y === 8 || y === 12 ? 0x6b402c : 0x525761, mat: 'fur' };
          }
          return { color: y <= 12 ? pal.furDark(x, y, z) : pal.furMange(x, y, z), mat: 'fur' };
        },
        { sideSign: s, capStart: true, capEnd: true }
      );
      if (!front) {
        sweep(
          [
            { x: hock[0], y: hock[1], z: hock[2], rx: 1.7, ry: 1.7 },
            { x: hock[0], y: hock[1] + 2.0, z: hock[2] - 1.8, rx: 1.2, ry: 1.2 },
          ],
          (x, y, z) => ({ color: pal.furHackle(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }

      // Sculpted 4-toed digitigrade paw (wider than slender ankle, 2 voxels thick at y = 0..1!)
      const footZ = ankle[2];
      sweep(
        [
          { x: ankle[0], y: ankle[1], z: footZ, rx: 2.1, ry: 2.1 },
          { x: xHip, y: 2.2, z: footZ + 1.4, rx: 2.8, ry: 1.8 },
        ],
        (x, y, z) => ({ color: pal.furDark(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
      // Metacarpal/heel pad flush at y = 0..1
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -1; dz <= 2; dz += 1) {
          point(xHip + dx, 0, footZ + dz, pal.padLeather, 'fur');
          point(xHip + dx, 1, footZ + dz, pal.furDark(xHip + dx, 1, footZ + dz), 'fur');
        }
      }
      // 4 articulated canine toes & dark keratin claws projecting forward
      const toeOffsets = [
        [-3, 1],
        [-1, 3],
        [1, 3],
        [3, 1],
      ];
      for (const [dx, len] of toeOffsets) {
        for (let dz = 1; dz <= len; dz += 1) {
          const tz = footZ + 1 + dz;
          point(xHip + dx, 0, tz, pal.padLeather, 'fur');
          point(xHip + dx, 1, tz, pal.furSlate(xHip + dx, 1, tz), 'fur');
        }
        const cz = footZ + 2 + len;
        point(xHip + dx, 0, cz, pal.clawDark, 'fur');
        point(xHip + dx, 1, cz, pal.boneShade, 'fur');
      }
    }
  );
}

export function buildGoblinArmoredCaveWolfVisual(ctx = {}) {
  const form = ctx.look?.form || 'moss_pad';
  const pal = form === 'rust_pad' ? P_RUST : P_MOSS;
  const profile = buildWolfProfile();
  const furShade = makeFurShader(pal);

  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: WOLF_LIMITS,
  });
  const part = createAnatomicalSculptor(r);

  // 1. Hips (lean cave-wolf haunches + tattered crupper leather strap, 'fur' -> 1 draw)
  part(
    'hips',
    'root',
    [0, 34, -14],
    [evenLo(-14), evenLo(22), evenLo(-30)],
    [14, 46, 0],
    ({ loft, plug, point }) => {
      plug(profile, -6, 1, 0.56, () => ({ color: pal.furDark(0, 34, -6), mat: 'fur' }), 2);
      loft(profile, -26, -6, furShade, { capStart: true, capEnd: false });

      // Dorsal spiky cave-wolf hackles & tattered rump leather strap
      for (let z = -22; z <= -7; z += 1) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop);
        point(0, topY + 1, z, pal.furHackle(0, topY + 1, z), 'fur');
        if (z % 3 === 0) point(0, topY + 2, z, pal.furHackle(0, topY + 2, z), 'fur');
        if (z === -14) {
          for (let y = 30; y <= topY + 1; y += 1) {
            const xEdge = Math.round(sec.rx * 0.9);
            point(-xEdge - 1, y, z, pal.leatherMid(-xEdge, y, z), 'fur');
            point(xEdge + 1, y, z, pal.leatherMid(xEdge, y, z), 'fur');
          }
        }
      }
    }
  );

  // 2. Spine (tucked canine loin + tattered goblin patchwork saddle-pad!) -> 'fur' + 'fabric' (2 draws)
  part(
    'spine',
    'hips',
    [0, 35, -2],
    [evenLo(-16), evenLo(20), evenLo(-10)],
    [16, 50, 16],
    ({ loft, plug, point }) => {
      plug(profile, -6, -1, 0.56, () => ({ color: pal.furDark(0, 34, -6), mat: 'fur' }), 2);
      plug(profile, 10, 1, 0.56, () => ({ color: pal.furDark(0, 34, 10), mat: 'fur' }), 2);
      loft(profile, -8, 10, furShade, { capStart: false, capEnd: false });

      // Belly girth leather cinch strap wrapping solidly around waist (6-connected & fused inward!)
      for (const gz of [-1, 6]) {
        const sec = profile(gz);
        drawWolfStrapRing(point, sec, gz, 0.35, 'fur', (sx, sy, z) => pal.leatherDark(sx, sy, z));
      }

      // Tattered goblin saddle-pad (`fabric`) fused across spine back with ragged uneven hem & stitched patches!
      for (let z = -7; z <= 10; z += 1) {
        const sec = profile(z);
        for (let x = -11; x <= 11; x += 1) {
          const u = x / (sec.rx + 1.2);
          if (Math.abs(u) > 1.05) continue;
          const archY = Math.round(sec.cy + (sec.ryTop + 1.1) * Math.sqrt(Math.max(0.08, 1 - u * u * 0.80)));
          const isPatch = x >= -8 && x <= -3 && z >= -4 && z <= 2;
          const isStitch = (x === -3 || x === -8) && z >= -4 && z <= 2 && z % 2 === 0;
          const col = isStitch
            ? pal.padStitch
            : isPatch
              ? pal.padPatch(x, archY, z)
              : (z === -7 || z === 10 ? pal.padEdge(x, archY, z) : pal.padMain(x, archY, z));
          point(x, archY, z, col, 'fabric');
          point(x, archY - 1, z, pal.padEdge(x, archY - 1, z), 'fabric');
        }
        // Ragged frayed side flaps draping unevenly down each ribcage
        const ragDrop = 29 + ((Math.abs(z * 5 + 3) % 5));
        for (const s of [-1, 1]) {
          for (let y = ragDrop; y <= Math.round(sec.cy + 4); y += 1) {
            const yNorm = (y - sec.cy) / (sec.ryTop + 1.2);
            const wx = s * Math.round((sec.rx + 1.1) * Math.sqrt(Math.max(0.14, 1 - yNorm * yNorm * 0.72)));
            const isTatter = y === ragDrop;
            const isPatchR = s > 0 && z >= 1 && z <= 6 && y >= 33 && y <= 36;
            const col = isTatter
              ? pal.padEdge(wx, y, z)
              : isPatchR
                ? pal.padPatch(wx, y, z)
                : pal.padMain(wx, y, z);
            point(wx, y, z, col, 'fabric');
          }
        }
      }
      // Tied bedroll bundle strapped squarely across rear cantle edge of saddle-pad (`z = -7..-4`, 'fabric')
      for (let x = -7; x <= 7; x += 1) {
        for (let y = 43; y <= 45; y += 1) {
          for (let z = -7; z <= -4; z += 1) {
            const isTie = Math.abs(x) === 4;
            point(x, y, z, isTie ? pal.padStitch : pal.padPatch(x, y, z), 'fabric');
          }
        }
      }
    }
  );

  // 3. Chest (deep ribcage + skull-charm leather collar + integral wrought-iron scout-lantern hook & hanging cage lantern!) -> 'fur' + 'iron' (2 draws)
  part(
    'chest',
    'spine',
    [0, 34, 14],
    [evenLo(-22), evenLo(16), evenLo(4)],
    [22, 60, 30],
    ({ loft, plug, sweep, point }) => {
      plug(profile, 9, -1, 0.56, () => ({ color: pal.furDark(0, 33, 9), mat: 'fur' }), 2);
      plug(profile, 24, 1, 0.56, () => ({ color: pal.furDark(0, 36, 24), mat: 'fur' }), 2);
      loft(profile, 8, 25, furShade, { capStart: false, capEnd: false });

      // Jagged dorsal cave-wolf hackle mane spikes along shoulder crest
      for (let z = 10; z <= 24; z += 1) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop);
        const h = z % 3 === 0 ? 5 : 3;
        for (let dy = 0; dy <= h; dy += 1) {
          point(0, topY + dy, z, pal.furHackle(0, topY + dy, z), 'fur');
        }
      }

      // Thick studded leather collar encircling front chest/neck junction (`z = 21..24`, 6-connected!)
      for (let z = 21; z <= 24; z += 1) {
        const sec = profile(z);
        drawWolfStrapRing(point, sec, z, 0.45, 'fur', (sx, sy, zz) => pal.leatherDark(sx, sy, zz));
        if (z === 23) {
          for (let a = -Math.PI; a <= Math.PI; a += 0.38) {
            const sx = Math.round(Math.sin(a) * (sec.rx + 0.6));
            const sy = Math.round(sec.cy + Math.cos(a) * (sec.ryTop + 0.5));
            point(sx, sy, z, pal.ironBright(sx, sy, z), 'iron');
          }
        }
      }
      // 3 trophy skull charms fused solidly onto front & flanking leather collar!
      drawSkullCharm(point, 0, 26, 25, pal);
      drawSkullCharm(point, -7, 29, 24, pal);
      drawSkullCharm(point, 7, 29, 24, pal);

      // Integral lashed iron saddle-frame yoke across front shoulders (`z = 11..14`, rooted straight into fur!)
      for (let x = -11; x <= 11; x += 1) {
        const sec = profile(12);
        const yArch = Math.round(sec.cy + sec.ryTop * Math.sqrt(Math.max(0.12, 1 - (x / 12.2) ** 2)));
        point(x, yArch + 1, 12, pal.ironScrap(x, yArch + 1, 12), 'iron');
        point(x, yArch + 1, 13, pal.ironDark(x, yArch + 1, 13), 'iron');
        point(x, yArch, 12, pal.ironDark(x, yArch, 12), 'iron');
        point(x, yArch - 1, 12, pal.ironDark(x, yArch - 1, 12), 'iron');
      }

      // Iconic arched **iron scout-lantern hook** rising from right shoulder yoke (`x = +8 -> +18`, `y = 38 -> 53 -> 45`)!
      sweep(
        [
          { x: 8.0, y: 38.0, z: 12.5, rx: 1.8, ry: 1.8 },
          { x: 11.2, y: 46.5, z: 13.5, rx: 1.3, ry: 1.3 },
          { x: 14.5, y: 52.8, z: 15.5, rx: 1.2, ry: 1.2 },
          { x: 18.0, y: 51.0, z: 17.0, rx: 1.2, ry: 1.2 },
          { x: 18.0, y: 45.2, z: 17.0, rx: 1.1, ry: 1.1 },
        ],
        (x, y, z) => ({ color: y > 51 ? pal.ironBright(x, y, z) : pal.ironRust(x, y, z), mat: 'iron' }),
        { capStart: true, capEnd: true }
      );
      // Solid shoulder bracket gusset anchoring lantern arm straight into chest yoke!
      for (let y = 37; y <= 41; y += 1) {
        for (let x = 8; x <= 11; x += 1) {
          point(x, y, 12, pal.ironDark(x, y, 12), 'iron');
          point(x, y, 13, pal.ironScrap(x, y, 13), 'iron');
        }
      }
      // Hanging wrought-iron scout lantern cage (6-connected directly onto hook tip `[18, 46, 17]`)
      for (let x = 16; x <= 20; x += 1) {
        for (let z = 15; z <= 19; z += 1) {
          const isCorner = (x === 16 || x === 20) && (z === 15 || z === 19);
          point(x, 45, z, pal.ironDark(x, 45, z), 'iron'); // top cap
          point(x, 38, z, pal.ironDark(x, 38, z), 'iron'); // bottom pan
          if (isCorner) {
            for (let y = 39; y <= 44; y += 1) point(x, y, z, pal.ironScrap(x, y, z), 'iron');
          }
        }
      }
      // Glowing warm candle flame core inside the hanging iron lantern cage
      for (let x = 17; x <= 19; x += 1) {
        for (let z = 16; z <= 18; z += 1) {
          for (let y = 39; y <= 43; y += 1) {
            const isCore = x === 18 && z === 17 && y >= 40 && y <= 42;
            point(x, y, z, isCore ? pal.lanternCore : pal.lanternFlame, 'iron');
          }
        }
      }
      // Little rust scrap shoulder guard strapped onto left chest side (`x = -11..-10`)
      for (let z = 12; z <= 19; z += 1) {
        for (let y = 30; y <= 38; y += 1) {
          const isEdge = z === 12 || z === 19 || y === 30 || y === 38;
          point(-11, y, z, isEdge ? pal.ironBright(-11, y, z) : pal.ironRust(-11, y, z), 'iron');
        }
      }
    }
  );

  // 4. Neck (shaggy ruffed cave-wolf neck + spiked leather throat strap, 'fur' -> 1 draw)
  part(
    'neck',
    'chest',
    [0, 38, 24],
    [evenLo(-14), evenLo(24), evenLo(16)],
    [14, 52, 36],
    ({ loft, plug, point }) => {
      plug(profile, 24, -1, 0.56, () => ({ color: pal.furDark(0, 36, 24), mat: 'fur' }), 2);
      plug(profile, 32, 1, 0.56, () => ({ color: pal.furDark(0, 38, 32), mat: 'fur' }), 2);
      loft(profile, 23, 33, furShade, { capStart: false, capEnd: false });
      for (let z = 25; z <= 32; z += 1) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop);
        point(0, topY + 2, z, pal.furHackle(0, topY + 2, z), 'fur');
        point(0, topY + 1, z, pal.furHackle(0, topY + 1, z), 'fur');
      }
    }
  );

  // 5. Head (snarling wolf skull, tapered snout, fangs, ragged notched ears, lashed scrap-iron brow-plate!) -> 'fur' + 'iron' (2 draws)
  part(
    'head',
    'neck',
    [0, 41, 30],
    [evenLo(-14), evenLo(28), evenLo(24)],
    [14, 58, 50],
    ({ loft, plug, sweep, point, clear }) => {
      plug(profile, 31, -1, 0.58, () => ({ color: pal.furDark(0, 40, 31), mat: 'fur' }), 2);
      loft(profile, 31, 46, (x, y, z, v, u) => {
        if (z >= 45 && y >= 40 && Math.abs(x) <= 2) return { color: pal.noseBlack, mat: 'fur' };
        if (v < -0.18) return { color: pal.furBelly(x, y, z), mat: 'fur' };
        return furShade(x, y, z, v, u);
      }, { capStart: false, capEnd: true });

      // Wet black canine rhinarium nose + snarling exposed fangs
      for (let x = -2; x <= 2; x += 1) {
        for (let y = 39; y <= 42; y += 1) {
          if (Math.abs(x) === 2 && (y === 39 || y === 42)) continue;
          point(x, y, 47, pal.noseBlack, 'fur');
        }
      }
      for (const s of [-1, 1]) {
        point(s * 2, 38, 44, pal.fangIvory, 'fur');
        point(s * 2, 37, 44, pal.fangIvory, 'fur');
        point(s * 3, 38, 42, pal.fangIvory, 'fur');
      }

      // **Lashed scrap-iron brow-plate** asymmetrically riveted across wolf forehead & muzzle bridge (solid inward fill!)
      for (let z = 33; z <= 43; z += 1) {
        const sec = profile(z);
        const w = z <= 39 ? Math.round(sec.rx * 0.90) : Math.max(3, Math.round(sec.rx * 0.72));
        for (let x = -w; x <= w; x += 1) {
          if (x > 5 && z < 35) continue;
          const u = x / Math.max(1, sec.rx);
          const py = Math.round(sec.cy + sec.ryTop * Math.sqrt(Math.max(0.12, 1 - u * u * 0.78)));
          const isEdge = Math.abs(x) === w || z === 33 || z === 43 || z === 38;
          const isRivet = (x === -3 || x === 3) && (z === 35 || z === 41);
          const col = isRivet
            ? pal.boneIvory
            : isEdge
              ? pal.ironBright(x, py + 1, z)
              : (x > 0 && z < 38 ? pal.ironRust(x, py + 1, z) : pal.ironScrap(x, py + 1, z));
          point(x, py + 1, z, col, 'iron');
          point(x, py, z, col, 'iron');
        }
      }
      // Bent iron forehead spike hammered onto scrap brow-plate (6-connected!)
      for (let i = 0; i <= 4; i += 1) {
        const sz = 37 - Math.round(i * 0.4);
        point(-2, 48 + i, sz, i === 4 ? pal.ironBright(-2, 48 + i, sz) : pal.ironDark(-2, 48 + i, sz), 'iron');
        point(-2, 47 + i, sz, pal.ironDark(-2, 47 + i, sz), 'iron');
        point(-2, 48 + i, 37, pal.ironDark(-2, 48 + i, 37), 'iron');
        if (i < 3) point(-1, 48 + i, 37, pal.ironRust(-1, 48 + i, 37), 'iron');
      }
      // Diagonal leather lashings gripping brow-plate around jaw cheeks (fused inward!)
      for (const s of [-1, 1]) {
        for (let y = 37; y <= 46; y += 1) {
          point(s * 8, y, 36, pal.leatherMid(s * 8, y, 36), 'fur');
          point(s * 7, y, 36, pal.leatherDark(s * 7, y, 36), 'fur');
        }
      }

      // Fierce glowing nocturnal chartreuse-amber eyes (`y = 43..44, z = 40..41`)
      for (const s of [-1, 1]) {
        const xs = s < 0 ? [-6, -5] : [5, 6];
        for (let y = 43; y <= 44; y += 1) clear(s * 7, y, 41);
        for (const x of xs) {
          point(x, 43, 40, pal.eyeGlow, 'eye_cornea');
          point(x, 44, 40, Math.abs(x) === 6 ? pal.eyeCore : pal.eyeGlow, 'eye_cornea');
          point(x, 43, 41, Math.abs(x) === 5 ? pal.eyePupil : pal.eyeGlow, 'eye_cornea');
          point(x, 44, 41, pal.eyeGlow, 'eye_cornea');
        }
      }

      // Alert upright cupped wolf ears (left ear battle-notched!)
      for (const s of [-1, 1]) {
        const tipY = s < 0 ? 55.0 : 57.0;
        sweep(
          [
            { x: s * 4.8, y: 46.5, z: 34.5, rx: 2.8, ry: 2.4 },
            { x: s * 7.2, y: 51.5, z: 33.8, rx: 2.2, ry: 1.8 },
            { x: s * 8.0, y: tipY, z: 33.5, rx: 1.1, ry: 1.0 },
          ],
          (x, y, z) => ({ color: y >= 53 ? pal.furHackle(x, y, z) : pal.furDark(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
        for (let y = 47; y <= Math.floor(tipY) - 2; y += 1) {
          const cx = s * Math.round(5.4 + (y - 47) * 0.35);
          point(cx, y, 35, pal.innerEar(cx, y, 35), 'fur');
          point(cx, y, 36, pal.innerEar(cx, y, 36), 'fur');
        }
      }
      // Battle scar notch & pink tissue on left ear (avoiding disconnecting ear tip!)
      clear(-9, 52, 33);
      clear(-9, 52, 34);
      point(-7, 51, 34, pal.scarPink, 'fur');
      point(-7, 52, 33, pal.furDark(-7, 52, 33), 'fur');
      point(-7, 52, 34, pal.furDark(-7, 52, 34), 'fur');
    }
  );

  // 6. Tail (scrappy plumed wolf tail brush sweeping backward & slightly down, 'fur' -> 2 draws)
  part(
    'tail_0',
    'hips',
    [0, 33, -24],
    [evenLo(-8), evenLo(22), evenLo(-38)],
    [8, 40, -18],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 33.5, z: -22.5, rx: 3.1, ry: 3.1 },
          { x: 0, y: 30.8, z: -29.5, rx: 3.3, ry: 3.6 },
          { x: 0, y: 27.6, z: -36.5, rx: 3.2, ry: 3.8 },
        ],
        (x, y, z) => ({ color: y >= 31 ? pal.furHackle(x, y, z) : pal.furSlate(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
  );

  part(
    'tail_1',
    'tail_0',
    [0, 27, -36],
    [evenLo(-8), evenLo(16), evenLo(-52)],
    [8, 34, -30],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 27.8, z: -35.0, rx: 3.2, ry: 3.8 },
          { x: 0, y: 24.4, z: -42.5, rx: 2.9, ry: 3.4 },
          { x: 0, y: 22.8, z: -49.2, rx: 1.5, ry: 1.8 },
        ],
        (x, y, z) => ({ color: z <= -45 ? pal.furHackle(x, y, z) : pal.furDark(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
  );

  // 7. Four digitigrade 4-toed wolf legs (8 draws total)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    sculptWolfLeg(part, s, side, true, pal, profile);
    sculptWolfLeg(part, s, side, false, pal, profile);
  }

  const handle = r.complete();
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.33, y: 0, z: -0.99 }),
  max: Object.freeze({ x: 0.33, y: 1.16, z: 0.99 }),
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
      min: Object.freeze({ x: -0.26, y: 0, z: -0.84 }),
      max: Object.freeze({ x: 0.28, y: 1.08, z: 0.88 }),
    }),
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.14 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'mount.seat', parentBoneId: 'spine', position: Object.freeze({ x: 0, y: 0.22, z: 0.04 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'lantern.hook', parentBoneId: 'chest', position: Object.freeze({ x: 0.36, y: 0.24, z: 0.06 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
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
  sharedMaterialKeys: Object.freeze(['fur', 'fabric', 'iron', 'eye_cornea']),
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
  primaryMaterialIds: Object.freeze(['fur']),
  secondaryMaterialIds: Object.freeze(['fabric']),
  fixedMaterialIds: Object.freeze(['iron']),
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
      level: 4,
      maxHp: 56,
      ac: 14,
      speed: 12.0,
      abilities: { STR: 15, DEX: 15, CON: 14, INT: 4, WIS: 13, CHA: 6 },
      actions: ['snarl_bite', 'pounce_rake', 'pack_howl'],
      xpReward: 290,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildGoblinArmoredCaveWolfVisual({ look: variant.look });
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
  factionId: 'goblin',
  tier: 2,
  campTemplates: Object.freeze(['goblin_watchtower_camp']),
  subBiomes: Object.freeze(['whispering_forest', 'wildflower_meadow', 'windward_meadows', 'eastmere_lowlands', 'silverwoods', 'eastmere_woods', 'alluvial']),
  tags: Object.freeze(['fauna', 'war_beast', 'mount', 'quadruped', 'goblin', 'cave_wolf', 'raider_camp', 't2', 't3']),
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
    sizeTier: 'medium_war_beast',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    shoulderHeightMeters: 0.88,
    bodyLengthMeters: 1.95,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Medium',
    factionId: 'goblin',
    tier: 2,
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
  buildVisual: buildGoblinArmoredCaveWolfVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
