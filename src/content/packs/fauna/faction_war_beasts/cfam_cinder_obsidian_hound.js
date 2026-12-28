/**
 * @file src/content/packs/fauna/faction_war_beasts/cfam_cinder_obsidian_hound.js
 * Cinder Abyss Cult volcanic mastiff guardian (`cfam_cinder_obsidian_hound`).
 * Target silhouette: ~1.90m long x ~1.20m tall, massive furnace-chested mastiff
 * sculpted from cracked dark-basalt & obsidian armor plates parting to reveal
 * glowing molten-amber rib fissures (`emissive_rune`), jagged volcanic dorsal
 * spine shards, barbed obsidian tail, and blazing fiery amber-white eyes.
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

const ASSET_ID = 'cfam_cinder_obsidian_hound';
const ASSET_NAME_ZH = '烬岩黑曜熔犬';
const ASSET_NAME_EN = 'Cinder Obsidian Mastiff Hound';
const ASSET_LORE_ZH =
  '烬渊教团镇守焦林黑曜祭坛的火山獒犬，通体由裂纹玄武岩与黑曜石甲片构成，胸肋缝隙间流淌炽亮熔珀岩浆，背耸参差黑曜棘脊，双目燃着不熄余烬。';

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
      lashHex: '#151218',
      eyelidHex: '#26202b',
    },
    mouth: {
      bone: 'head',
      lipHex: '#1e1618',
      backingHex: '#ff6614',
    },
    overlays: {
      eyeGlow01: 0.95,
      eyeGlowHex: '#ffaa22',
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
    pupilShape: 'GlowingCore',
    irisHex: '#ffaa22',
    eyelidHex: '#1a151e',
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
    pupilShape: 'GlowingCore',
    irisHex: '#ffaa22',
    eyelidHex: '#1a151e',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: true,
  nightGlow: 0.96,
  moodTint: Object.freeze([1.0, 0.56, 0.12]),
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
  idle: 'guard',
  strideHz: 1.76,
  sway: 0.062,
  lateral: 0.016,
  counter: 0.052,
  tailLag: 0.95,
  crestLag: 0.20,
  breathHz: 0.62,
  breath: 0.010,
  curiosity: 0.09,
  windup: 0.42,
  strike: 0.18,
  recovery: 0.46,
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
      at: Object.freeze([0, Number((-15 * VOXEL_SIZE_METERS).toFixed(5)), Number((2 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower']),
      at: Object.freeze([0, Number((-15 * VOXEL_SIZE_METERS).toFixed(5)), Number((2 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower']),
      at: Object.freeze([0, Number((-16 * VOXEL_SIZE_METERS).toFixed(5)), Number((-1 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower']),
      at: Object.freeze([0, Number((-16 * VOXEL_SIZE_METERS).toFixed(5)), Number((-1 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((1 * VOXEL_SIZE_METERS).toFixed(5)), Number((15 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'back',
      bone: 'chest',
      at: Object.freeze([0, Number((16 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

const HOUND_LIMITS = Object.freeze({
  hips: jointLimits('hips', true, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.66 }),
  spine: jointLimits('spine', false, { rx: [-0.30, 0.30], ry: [-0.38, 0.38], rz: [-0.20, 0.20], bend: 0.50 }),
  chest: jointLimits('chest', false, { rx: [-0.30, 0.30], ry: [-0.36, 0.36], rz: [-0.20, 0.20], bend: 0.50 }),
  neck: jointLimits('neck', false, { rx: [-0.52, 0.52], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.88 }),
  head: jointLimits('head', false, { rx: [-0.50, 0.52], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.88 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.52, 0.52], ry: [-0.62, 0.62], rz: [-0.28, 0.28], bend: 0.80 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.52, 0.52], ry: [-0.62, 0.62], rz: [-0.28, 0.28], bend: 0.80 }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'cinder_obsidian_hound_amber_core',
    look: Object.freeze({ rank: 'altar_guardian', form: 'amber_core', faction: 'cinder_crown_cult' }),
    summaryZh: '熔珀黑曜獒：裂纹玄武岩与黑曜甲片、炽亮琥珀熔岩肋隙、参差火山棘脊与赤焰双瞳',
  }),
  Object.freeze({
    id: 'cinder_obsidian_hound_crimson_pyre',
    look: Object.freeze({ rank: 'cult_alpha', form: 'crimson_pyre', faction: 'cinder_crown_cult' }),
    summaryZh: '赤焰黑曜獒：赤橙裂岩熔核、加高黑曜背棘与炙白炽热颚缝',
  }),
]);

const P_AMBER = Object.freeze({
  obsidianDeep: paint('ashlar', 0x131117, { courseH: 4, blockW: 6, mortar: false }),
  obsidianEdge: paint('ashlar', 0x2c2638, { courseH: 4, blockW: 6, mortar: false }),
  basaltDark: paint('ashlar', 0x242024, { courseH: 5, blockW: 8, mortar: false }),
  basaltMid: paint('ashlar', 0x3b3335, { courseH: 5, blockW: 8, mortar: false }),
  basaltAsh: paint('ashlar', 0x524542, { courseH: 4, blockW: 7, mortar: false }),
  crustChar: 0x6e321d,
  emberRim: 0xc94112,
  magmaOrange: 0xff7718,
  magmaAmber: 0xffb62e,
  magmaWhite: 0xfff0a2,
  clawObsidian: 0x1f1926,
  fangGlow: 0xff9b24,
});

const P_CRIMSON = Object.freeze({
  ...P_AMBER,
  obsidianEdge: paint('ashlar', 0x33202e, { courseH: 4, blockW: 6, mortar: false }),
  emberRim: 0xb52414,
  magmaOrange: 0xff4c18,
  magmaAmber: 0xff9422,
  fangGlow: 0xffc638,
});

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);

function buildHoundProfile() {
  return anatomicalProfile([
    { z: -26, cy: 32.5, rx: 4.5, ryTop: 4.5, ryBot: 4.6, station: ANATOMY_STATIONS.muscular_croup },
    { z: -15, cy: 33.4, rx: 10.2, ryTop: 9.2, ryBot: 9.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -3, cy: 34.0, rx: 8.8, ryTop: 8.6, ryBot: 7.4, station: ANATOMY_STATIONS.canid_tuck },
    { z: 9, cy: 34.4, rx: 11.4, ryTop: 11.4, ryBot: 11.8, station: ANATOMY_STATIONS.canid_chest },
    { z: 19, cy: 34.8, rx: 12.6, ryTop: 12.6, ryBot: 12.6, station: ANATOMY_STATIONS.canid_chest },
    { z: 26, cy: 36.8, rx: 10.4, ryTop: 10.2, ryBot: 9.8, station: ANATOMY_STATIONS.arched_neck },
    { z: 32, cy: 39.2, rx: 9.4, ryTop: 9.0, ryBot: 8.4, station: ANATOMY_STATIONS.arched_neck },
    { z: 38, cy: 40.6, rx: 9.0, ryTop: 8.4, ryBot: 7.8, station: ANATOMY_STATIONS.head_cranium },
    { z: 43, cy: 39.8, rx: 6.4, ryTop: 5.4, ryBot: 5.0, station: ANATOMY_STATIONS.head_muzzle },
    { z: 47, cy: 39.2, rx: 4.8, ryTop: 4.2, ryBot: 3.8, station: ANATOMY_STATIONS.head_muzzle },
  ]);
}

function makeBasaltShader(pal) {
  return (x, y, z, v) => {
    const crack = Math.abs(Math.sin(z * 0.48 + y * 0.32) + Math.cos(x * 0.62 - z * 0.35));
    if (crack < 0.24 && z > -20 && z < 36) return { color: pal.crustChar, mat: 'stone' };
    if (v > 0.56) return { color: pal.obsidianDeep(x, y, z), mat: 'stone' };
    if (v > 0.22) return { color: pal.obsidianEdge(x, y, z), mat: 'stone' };
    if (v < -0.38) return { color: pal.basaltAsh(x, y, z), mat: 'stone' };
    return (Math.floor((y + z) / 5) % 2 === 0)
      ? { color: pal.basaltDark(x, y, z), mat: 'stone' }
      : { color: pal.basaltMid(x, y, z), mat: 'stone' };
  };
}

function drawObsidianShard(point, bx, by, bz, dx, dy, dz, len, pal, hotBase = true) {
  let px = Math.round(bx);
  let py = Math.round(by);
  let pz = Math.round(bz);
  const steps = Math.max(2, len * 2);
  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const tx = Math.round(bx + dx * len * t);
    const ty = Math.round(by + dy * len * t);
    const tz = Math.round(bz + dz * len * t);
    // Strict 6-connected staircase stepping for razor-sharp continuous volcanic spikes!
    while (px !== tx || py !== ty || pz !== tz) {
      if (px !== tx) px += Math.sign(tx - px);
      else if (py !== ty) py += Math.sign(ty - py);
      else pz += Math.sign(tz - pz);
      const col = (hotBase && s <= 2) ? pal.emberRim : (t > 0.70 ? pal.obsidianEdge(px, py, pz) : pal.obsidianDeep(px, py, pz));
      point(px, py, pz, col, 'stone');
    }
    const col = (hotBase && s === 0) ? pal.emberRim : (t > 0.70 ? pal.obsidianEdge(tx, ty, tz) : pal.obsidianDeep(tx, ty, tz));
    point(tx, ty, tz, col, 'stone');
    if (t < 0.75) {
      point(tx, ty, tz - 1, pal.obsidianDeep(tx, ty, tz - 1), 'stone');
      if (t < 0.35) {
        point(tx - 1, ty, tz, pal.basaltDark(tx - 1, ty, tz), 'stone');
        point(tx + 1, ty, tz, pal.basaltDark(tx + 1, ty, tz), 'stone');
      }
    }
  }
}

function sculptHoundLeg(part, s, side, front, pal, profile) {
  const tag = (front ? 'F' : 'B') + side;
  const zBase = front ? 17 : -15;
  const xHip = s * 8;
  const xLimb = s * 9;
  const bodyCy = profile(zBase).cy;
  const hip = [xHip, Math.round(bodyCy - 3), zBase];
  const mid = front ? [xLimb, 15, zBase - 2] : [xLimb, 16, zBase + 3];
  const hock = front ? [xHip, 9, zBase - 1] : [xHip, 10, zBase - 3];
  const ankle = front ? [xHip, 4, zBase + 1] : [xHip, 4, zBase - 1];
  const xLo = evenLo(s < 0 ? -16 : 0);
  const xHi = s < 0 ? 0 : 16;

  // Heavy cracked basalt upper pillar leg ('stone', 1 draw)
  part(
    `leg_${tag}_upper`,
    front ? 'chest' : 'hips',
    hip,
    [xLo, evenLo(12), evenLo(zBase - 10)],
    [xHi, 42, zBase + 10],
    ({ limb, sweep, point }) => {
      const rTop = front ? 5.2 : 5.8;
      const rMid = front ? 3.5 : 3.8;
      limb(
        [
          { x: hip[0], y: hip[1], z: hip[2], rxLat: rTop, rxMed: rTop * 0.86, rFront: rTop, rBack: rTop * 1.06 },
          {
            x: (hip[0] + mid[0]) * 0.5,
            y: (hip[1] + mid[1]) * 0.5,
            z: zBase + (front ? -1 : 1.5),
            rxLat: (rTop + rMid) * 0.52,
            rxMed: (rTop + rMid) * 0.45,
            rFront: (rTop + rMid) * 0.52,
            rBack: (rTop + rMid) * 0.52,
          },
          { x: mid[0], y: mid[1], z: mid[2], rxLat: rMid, rxMed: rMid * 0.9, rFront: rMid, rBack: rMid },
        ],
        (x, y, z) => {
          // Glowing magma fissure seam winding down basalt thigh/shoulder
          if (Math.abs(x - (xHip + s * 3)) <= 1 && Math.abs((y * 0.6 + z) % 7) < 1.1) {
            return { color: pal.magmaOrange, mat: 'stone' };
          }
          return { color: y >= 24 ? pal.obsidianEdge(x, y, z) : pal.basaltDark(x, y, z), mat: 'stone' };
        },
        { sideSign: s, capStart: true, capEnd: true }
      );
      if (!front) {
        sweep(
          [
            { x: hip[0], y: hip[1] - 2, z: hip[2] - 2.8, rx: 4.1, ry: 4.1 },
            { x: mid[0], y: mid[1] + 2, z: mid[2] - 2.8, rx: 2.6, ry: 2.6 },
          ],
          (x, y, z) => ({ color: pal.basaltMid(x, y, z), mat: 'stone' }),
          { capStart: true, capEnd: true }
        );
      }
      point(hip[0], hip[1], hip[2], pal.obsidianDeep(hip[0], hip[1], hip[2]), 'stone');
    }
  );

  // Cracked obsidian lower leg + heavy 4-toed obsidian-clawed mastiff paw flush at y = 0..1 ('stone', 1 draw)
  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    mid,
    [xLo, 0, evenLo(zBase - 10)],
    [xHi, 20, zBase + 10],
    ({ limb, sweep, point }) => {
      limb(
        [
          { x: mid[0], y: mid[1], z: mid[2], rxLat: 3.3, rxMed: 3.0, rFront: 3.3, rBack: 3.3 },
          { x: hock[0], y: hock[1], z: hock[2], rxLat: 2.6, rxMed: 2.5, rFront: 2.6, rBack: front ? 2.6 : 3.0 },
          { x: ankle[0], y: ankle[1], z: ankle[2], rxLat: 2.5, rxMed: 2.4, rFront: 2.5, rBack: 2.6 },
        ],
        (x, y, z) => {
          if (y === 11 || y === 12) return { color: Math.abs(x - xHip) <= 1 ? pal.magmaAmber : pal.emberRim, mat: 'stone' };
          return { color: y <= 7 ? pal.obsidianDeep(x, y, z) : pal.basaltDark(x, y, z), mat: 'stone' };
        },
        { sideSign: s, capStart: true, capEnd: true }
      );
      if (!front) {
        sweep(
          [
            { x: hock[0], y: hock[1], z: hock[2], rx: 1.9, ry: 1.9 },
            { x: hock[0], y: hock[1] + 2.2, z: hock[2] - 2.0, rx: 1.2, ry: 1.3 },
          ],
          (x, y, z) => ({ color: pal.obsidianEdge(x, y, z), mat: 'stone' }),
          { capStart: true, capEnd: true }
        );
      }

      const footZ = ankle[2];
      sweep(
        [
          { x: ankle[0], y: ankle[1], z: footZ, rx: 2.6, ry: 2.4 },
          { x: xHip, y: 2.3, z: footZ + 1.2, rx: 3.3, ry: 1.9 },
        ],
        (x, y, z) => ({ color: pal.obsidianDeep(x, y, z), mat: 'stone' }),
        { capStart: true, capEnd: true }
      );
      for (let dx = -3; dx <= 3; dx += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          point(xHip + dx, 0, footZ + dz, pal.obsidianDeep(xHip + dx, 0, footZ + dz), 'stone');
          point(xHip + dx, 1, footZ + dz, pal.basaltDark(xHip + dx, 1, footZ + dz), 'stone');
        }
      }
      // Heavy 4-toed obsidian claws glowing subtly orange at paw knuckles
      for (const [dx, len] of [[-3, 1], [-1, 3], [1, 3], [3, 1]]) {
        for (let dz = 1; dz <= len; dz += 1) {
          const tz = footZ + 1 + dz;
          point(xHip + dx, 0, tz, pal.clawObsidian, 'stone');
          point(xHip + dx, 1, tz, dz === 1 ? pal.emberRim : pal.obsidianEdge(xHip + dx, 1, tz), 'stone');
        }
        const cz = footZ + 2 + len;
        point(xHip + dx, 0, cz, pal.clawObsidian, 'stone');
        point(xHip + dx, 1, cz, pal.magmaOrange, 'stone');
      }
    }
  );
}

export function buildCinderObsidianHoundVisual(ctx = {}) {
  const form = ctx.look?.form || 'amber_core';
  const pal = form === 'crimson_pyre' ? P_CRIMSON : P_AMBER;
  const profile = buildHoundProfile();
  const basaltShade = makeBasaltShader(pal);

  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: HOUND_LIMITS,
  });
  const part = createAnatomicalSculptor(r);

  // 1. Hips (cracked basalt & obsidian haunches + dorsal magma seam shards, 'stone' -> 1 draw)
  part(
    'hips',
    'root',
    [0, 33, -14],
    [evenLo(-16), evenLo(20), evenLo(-30)],
    [16, 52, 0],
    ({ loft, plug, point }) => {
      plug(profile, -6, 1, 0.56, () => ({ color: pal.obsidianDeep(0, 33, -6), mat: 'stone' }), 2);
      loft(profile, -26, -6, basaltShade, { capStart: true, capEnd: false });

      // Dorsal obsidian plate armor & rear spine shards
      for (const sz of [-21, -15, -9]) {
        const sec = profile(sz);
        drawObsidianShard(point, 0, Math.round(sec.cy + sec.ryTop) - 1, sz, 0, 1.0, -0.45, sz === -9 ? 6 : 5, pal);
      }
      // Subtle glowing crack seams painted on basalt hips
      for (let z = -22; z <= -8; z += 4) {
        const sec = profile(z);
        for (const s of [-1, 1]) {
          for (let y = 30; y <= 37; y += 1) {
            const wx = s * Math.round(sec.rx * Math.sqrt(Math.max(0.18, 1 - ((y - sec.cy) / sec.ryTop) ** 2 * 0.72)));
            point(wx, y, z, y === 34 ? pal.magmaOrange : pal.emberRim, 'stone');
          }
        }
      }
    }
  );

  // 2. Spine (overlapping cracked obsidian ribs parted open over **glowing molten-amber rib fissures** (`emissive_rune`) + dorsal volcanic spines!) -> 'stone' + 'emissive_rune' (2 draws)
  part(
    'spine',
    'hips',
    [0, 34, -2],
    [evenLo(-18), evenLo(18), evenLo(-10)],
    [18, 56, 16],
    ({ loft, plug, point }) => {
      plug(profile, -6, -1, 0.56, () => ({ color: pal.obsidianDeep(0, 34, -6), mat: 'stone' }), 2);
      plug(profile, 10, 1, 0.56, () => ({ color: pal.obsidianDeep(0, 34, 10), mat: 'stone' }), 2);
      loft(profile, -8, 10, (x, y, z, v) => {
        // Recessed glowing molten rib core inside fissure channels (`z = -4, 0, 4, 8`)!
        const isFissure = Math.abs(z + 4) <= 1 || Math.abs(z) <= 0.6 || Math.abs(z - 4) <= 0.6 || Math.abs(z - 8) <= 0.6;
        if (isFissure && Math.abs(x) >= 6 && v > -0.30 && v < 0.52) {
          return {
            color: v > 0.05 && v < 0.30 ? pal.magmaWhite : (Math.abs(z) % 2 === 0 ? pal.magmaAmber : pal.magmaOrange),
            mat: 'emissive_rune',
          };
        }
        return basaltShade(x, y, z, v);
      }, { capStart: false, capEnd: false });

      // Thick raised obsidian armor plates fused tightly onto loft flanking each glowing molten rib fissure!
      for (const s of [-1, 1]) {
        for (const pz of [-6, -2, 2, 6]) {
          const sec = profile(pz);
          for (let y = 29; y <= 41; y += 1) {
            const yNorm = Math.max(-0.96, Math.min(0.96, (y - sec.cy) / (sec.ryTop + 0.6)));
            if (Math.abs(yNorm) > 0.86) continue;
            const bodyX = Math.round(sec.rx * Math.sqrt(Math.max(0.20, 1 - yNorm * yNorm * 0.72)));
            const wx = s * (bodyX + 1);
            point(wx, y, pz, y === 29 || y === 41 ? pal.obsidianEdge(wx, y, pz) : pal.obsidianDeep(wx, y, pz), 'stone');
            point(wx - s, y, pz, pal.obsidianDeep(wx - s, y, pz), 'stone');
            point(wx, y, pz + 1, pal.basaltDark(wx, y, pz + 1), 'stone');
            point(wx - s, y, pz + 1, pal.basaltDark(wx - s, y, pz + 1), 'stone');
          }
        }
      }
      // Jagged volcanic dorsal spine peaks rising sharply down the spine
      drawObsidianShard(point, 0, 42, -3, 0, 1.0, -0.35, 8, pal);
      drawObsidianShard(point, 0, 43, 3, 0, 1.0, -0.30, 9, pal);
      drawObsidianShard(point, 0, 44, 8, 0, 1.0, -0.25, 10, pal);
    }
  );

  // 3. Chest (massive furnace ribcage, wide diagonal molten-amber rib fissures, towering obsidian dorsal ridge!) -> 'stone' + 'emissive_rune' (2 draws)
  part(
    'chest',
    'spine',
    [0, 35, 14],
    [evenLo(-20), evenLo(16), evenLo(4)],
    [20, 62, 32],
    ({ loft, plug, point }) => {
      plug(profile, 9, -1, 0.56, () => ({ color: pal.obsidianDeep(0, 34, 9), mat: 'stone' }), 2);
      plug(profile, 26, 1, 0.56, () => ({ color: pal.obsidianDeep(0, 37, 26), mat: 'stone' }), 2);
      loft(profile, 8, 27, (x, y, z, v) => {
        // Wide diagonal glowing molten-amber furnace rib fissures (`emissive_rune`)!
        const ribPhase = ((z + (y - 35) * 0.72) % 5 + 5) % 5;
        if (ribPhase < 1.35 && Math.abs(x) >= 7 && v > -0.45 && v < 0.50) {
          return {
            color: ribPhase < 0.65 && Math.abs(v) < 0.25 ? pal.magmaWhite : pal.magmaAmber,
            mat: 'emissive_rune',
          };
        }
        return basaltShade(x, y, z, v);
      }, { capStart: false, capEnd: false });

      // Faceted overlapping dark-obsidian armor plates fused tightly against the molten furnace chest!
      for (const s of [-1, 1]) {
        for (let z = 11; z <= 25; z += 1) {
          const sec = profile(z);
          if (((z + 1) % 5) < 2) continue; // leave open windows showing molten fissures beneath!
          for (let y = 26; y <= 45; y += 1) {
            const yNorm = Math.max(-0.96, Math.min(0.96, (y - sec.cy) / (sec.ryTop + 0.6)));
            if (Math.abs(yNorm) > 0.86) continue;
            const bodyX = Math.round(sec.rx * Math.sqrt(Math.max(0.20, 1 - yNorm * yNorm * 0.72)));
            const wx = s * (bodyX + 1);
            point(wx, y, z, y % 4 === 0 ? pal.obsidianEdge(wx, y, z) : pal.obsidianDeep(wx, y, z), 'stone');
            point(wx - s, y, z, pal.obsidianDeep(wx - s, y, z), 'stone');
            point(wx - s * 2, y, z, pal.basaltDark(wx - s * 2, y, z), 'stone');
          }
        }
        // Angled volcanic obsidian shoulder pauldrons/fins rooted straight into solid shoulder!
        drawObsidianShard(point, s * 11, 41, 18, s * 0.50, 0.90, -0.35, 8, pal);
      }

      // Glowing molten furnace sternum core between pectoral obsidian plates!
      for (let y = 27; y <= 38; y += 1) {
        for (let x = -4; x <= 4; x += 1) {
          if (Math.abs(x) + Math.abs(y - 32.5) > 5.2) continue;
          const isCore = Math.abs(x) <= 1 && Math.abs(y - 32.5) <= 2;
          point(x, y, 27, isCore ? pal.magmaWhite : pal.magmaAmber, 'emissive_rune');
          point(x, y, 26, pal.magmaOrange, 'emissive_rune');
        }
      }
      // Jagged dorsal obsidian crown spikes cresting at y = 59..60 (~1.20m!)
      drawObsidianShard(point, 0, 46, 14, 0, 1.0, -0.25, 13, pal);
      drawObsidianShard(point, 0, 47, 21, 0, 1.0, -0.20, 12, pal);
    }
  );

  // 4. Neck (heavy armored mastiff bull-neck with glowing throat seam & dorsal shards, 'stone' -> 1 draw)
  part(
    'neck',
    'chest',
    [0, 38, 25],
    [evenLo(-16), evenLo(22), evenLo(16)],
    [16, 56, 36],
    ({ loft, plug, point }) => {
      plug(profile, 24, -1, 0.56, () => ({ color: pal.obsidianDeep(0, 36, 24), mat: 'stone' }), 2);
      plug(profile, 32, 1, 0.56, () => ({ color: pal.obsidianDeep(0, 39, 32), mat: 'stone' }), 2);
      loft(profile, 23, 33, (x, y, z, v) => {
        if (v < -0.58 && Math.abs(x) <= 2) return { color: pal.magmaOrange, mat: 'stone' };
        return basaltShade(x, y, z, v);
      }, { capStart: false, capEnd: false });
      drawObsidianShard(point, 0, 46, 27, 0, 1.0, -0.25, 9, pal);
      drawObsidianShard(point, 0, 47, 32, 0, 1.0, -0.25, 7, pal);
    }
  );

  // 5. Head (blunt heavy volcanic mastiff skull, obsidian horn brow-shards, glowing jaw fissure, fiery eyes!) -> 'stone' + 'emissive_rune' (2 draws)
  part(
    'head',
    'neck',
    [0, 40, 32],
    [evenLo(-16), evenLo(26), evenLo(24)],
    [16, 62, 50],
    ({ loft, plug, sweep, point, clear }) => {
      plug(profile, 32, -1, 0.58, () => ({ color: pal.obsidianDeep(0, 40, 32), mat: 'stone' }), 2);
      loft(profile, 32, 47, basaltShade, { capStart: false, capEnd: true });

      // Heavy squared mastiff snout & incandescent furnace mouth crack + volcanic fangs!
      for (let x = -3; x <= 3; x += 1) {
        point(x, 37, 46, Math.abs(x) <= 1 ? pal.magmaWhite : pal.magmaAmber, 'emissive_rune');
        point(x, 37, 45, pal.magmaOrange, 'emissive_rune');
      }
      for (const s of [-1, 1]) {
        point(s * 2, 41, 47, pal.magmaOrange, 'emissive_rune'); // glowing nostril vents
        point(s * 3, 36, 44, pal.fangGlow, 'emissive_rune');
        point(s * 3, 35, 44, pal.magmaAmber, 'emissive_rune');
        point(s * 4, 37, 41, pal.fangGlow, 'emissive_rune');
      }
      // Snout obsidian nose ridge armor crest (fused directly to cranium!)
      for (let z = 36; z <= 46; z += 1) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop);
        point(0, topY, z, z % 3 === 0 ? pal.emberRim : pal.obsidianDeep(0, topY, z), 'stone');
        point(0, topY + 1, z, pal.obsidianDeep(0, topY + 1, z), 'stone');
      }

      // **Blazing fiery amber-white eyes** (`emissive_rune`, wider, symmetric & clearly exposed!)
      for (const s of [-1, 1]) {
        const xs = s < 0 ? [-7, -6, -5] : [5, 6, 7];
        for (let y = 42; y <= 43; y += 1) clear(s * 8, y, 42);
        for (const x of xs) {
          point(x, 42, 41, pal.magmaOrange, 'eye_luminous');
          point(x, 43, 41, Math.abs(x) >= 6 ? pal.magmaWhite : pal.magmaAmber, 'eye_luminous');
          point(x, 42, 42, pal.magmaAmber, 'eye_luminous');
          point(x, 43, 42, Math.abs(x) >= 6 ? pal.magmaWhite : pal.magmaAmber, 'eye_luminous');
        }
      }
      // Angled heavy volcanic obsidian horn-shards flaring above eyes (rooted cleanly inside brow!)
      for (const s of [-1, 1]) {
        sweep(
          [
            { x: s * 5.0, y: 45.5, z: 39.5, rx: 2.0, ry: 2.0 },
            { x: s * 9.0, y: 49.5, z: 36.0, rx: 1.4, ry: 1.4 },
            { x: s * 11.2, y: 53.0, z: 32.8, rx: 0.9, ry: 0.9 },
          ],
          (x, y, z) => ({ color: y >= 50 ? pal.obsidianEdge(x, y, z) : pal.obsidianDeep(x, y, z), mat: 'stone' }),
          { capStart: true, capEnd: true }
        );
      }

      // Swept jagged obsidian ears cresting at y = 58..59 (~1.20m!)
      for (const s of [-1, 1]) {
        sweep(
          [
            { x: s * 5.2, y: 46.8, z: 34.0, rx: 2.8, ry: 2.5 },
            { x: s * 7.6, y: 52.8, z: 32.5, rx: 2.0, ry: 1.7 },
            { x: s * 8.4, y: 57.6, z: 30.8, rx: 1.0, ry: 0.9 },
          ],
          (x, y, z) => ({ color: y >= 54 ? pal.obsidianEdge(x, y, z) : pal.basaltDark(x, y, z), mat: 'stone' }),
          { capStart: true, capEnd: true }
        );
        // Ember-veined inner ear edge (fused directly into ear body!)
        for (let y = 48; y <= 52; y += 2) {
          point(s * 7, y, 33, pal.emberRim, 'stone');
          point(s * 7, y, 34, pal.emberRim, 'stone');
        }
      }
    }
  );

  // 6. Tail (segmented basalt scorpion-hound tail tapering to jagged barbed obsidian spade tip!) -> 'stone' (2 draws)
  part(
    'tail_0',
    'hips',
    [0, 33, -24],
    [evenLo(-8), evenLo(22), evenLo(-38)],
    [8, 44, -18],
    ({ sweep, point }) => {
      sweep(
        [
          { x: 0, y: 32.5, z: -23.0, rx: 3.4, ry: 3.4 },
          { x: 0, y: 33.0, z: -30.0, rx: 2.8, ry: 2.8 },
          { x: 0, y: 34.0, z: -36.5, rx: 2.3, ry: 2.3 },
        ],
        (x, y, z) => ({ color: Math.abs(Math.round(z)) % 4 === 0 ? pal.emberRim : pal.obsidianDeep(x, y, z), mat: 'stone' }),
        { capStart: true, capEnd: true }
      );
      point(0, 36, -30, pal.obsidianEdge(0, 36, -30), 'stone');
    }
  );

  part(
    'tail_1',
    'tail_0',
    [0, 34, -36],
    [evenLo(-8), evenLo(26), evenLo(-50)],
    [8, 48, -30],
    ({ sweep, point }) => {
      sweep(
        [
          { x: 0, y: 34.0, z: -35.5, rx: 2.2, ry: 2.2 },
          { x: 0, y: 38.0, z: -42.0, rx: 1.8, ry: 1.9 },
          { x: 0, y: 42.5, z: -47.0, rx: 1.2, ry: 1.2 },
        ],
        (x, y, z) => ({ color: z <= -44 ? pal.magmaOrange : pal.obsidianDeep(x, y, z), mat: 'stone' }),
        { capStart: true, capEnd: true }
      );
      // Obsidian barbed spade tip glowing hot at center edge (6-connected!)
      for (let dx = -2; dx <= 2; dx += 1) {
        point(dx, 41, -46, Math.abs(dx) === 2 ? pal.magmaAmber : pal.obsidianDeep(dx, 41, -46), 'stone');
        if (Math.abs(dx) <= 1) point(dx, 43, -47, pal.obsidianEdge(dx, 43, -47), 'stone');
      }
      point(0, 43, -48, pal.obsidianEdge(0, 43, -48), 'stone');
      point(0, 44, -48, pal.magmaWhite, 'stone');
    }
  );

  // 7. Four heavy basalt clawed mastiff legs (8 draws total)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    sculptHoundLeg(part, s, side, true, pal, profile);
    sculptHoundLeg(part, s, side, false, pal, profile);
  }

  const handle = r.complete();
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.31, y: 0, z: -0.99 }),
  max: Object.freeze({ x: 0.31, y: 1.20, z: 0.99 }),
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
      min: Object.freeze({ x: -0.29, y: 0, z: -0.82 }),
      max: Object.freeze({ x: 0.29, y: 1.12, z: 0.88 }),
    }),
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.16 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'chest', position: Object.freeze({ x: 0, y: 0.30, z: 0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
]);

const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 140,
  declaredPrimitives: 120,
  maxVertices: 90000,
  declaredVertices: 66000,
  maxDrawCalls: 18,
  declaredDrawCalls: 18,
  sharedMaterialKeys: Object.freeze(['stone', 'emissive_rune', 'eye_luminous']),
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
  primaryMaterialIds: Object.freeze(['stone']),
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
      maxHp: 72,
      ac: 16,
      speed: 11.5,
      abilities: { STR: 17, DEX: 14, CON: 16, INT: 3, WIS: 12, CHA: 7 },
      actions: ['molten_jaw_bite', 'slag_pounce', 'cinder_howl'],
      xpReward: 360,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildCinderObsidianHoundVisual({ look: variant.look });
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
  factionId: 'cinder_crown_cult',
  tier: 3,
  campTemplates: Object.freeze(['obsidian_altar_camp']),
  subBiomes: Object.freeze(['cinder_charred_thicket', 'obsidian_altar_camp']),
  tags: Object.freeze(['fauna', 'war_beast', 'quadruped', 'cinder_crown_cult', 'obsidian_hound', 'cinder_charred_thicket', 'stronghold_guardian', 't3']),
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
    shoulderHeightMeters: 0.96,
    bodyLengthMeters: 1.90,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Medium',
    factionId: 'cinder_crown_cult',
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
  buildVisual: buildCinderObsidianHoundVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
