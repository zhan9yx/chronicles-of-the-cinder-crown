/**
 * @file src/content/packs/fauna/faction_war_beasts/cfam_orc_war_direboar.js
 * Redfang Orc iron-barded battle-boar (`cfam_orc_war_direboar`).
 * Target silhouette: ~2.10m long x ~1.35m tall, hulking armored forequarters,
 * riveted forged-iron snout-plate (chamfron), curved steel tusk-extenders,
 * crimson-lacquered war-saddle, and spiked iron flank barding skirts.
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

const ASSET_ID = 'cfam_orc_war_direboar';
const ASSET_NAME_ZH = '红牙披甲战猪';
const ASSET_NAME_EN = 'Redfang Armored War-Direboar';
const ASSET_LORE_ZH =
  '红牙氏族三阶铁骨要塞驯养的重甲冲阵战猪，吻部铆接锻铁面甲，獠牙套着弯弧钢刃延长套，背负猩红漆面战鞍与尖刺铁裙甲，冲锋时足以撞裂盾墙。';

const VOXEL_SIZE_METERS = 0.020;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'WarBeast',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE_METERS,
  channels: {
    eyelids: {
      eyeWidthV: 3,
      eyeHeightV: 2,
      lashHex: '#1e1918',
      eyelidHex: '#3f2f26',
    },
    mouth: {
      bone: 'head',
      lipHex: '#362620',
      backingHex: '#1b1210',
    },
    overlays: {
      eyeGlow01: 0.45,
      eyeGlowHex: '#ff8a1f',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.22, 0.08, 0.14]),
      max: Object.freeze([-0.16, 0.12, 0.18]),
    }),
    center: Object.freeze([-0.19, 0.10, 0.16]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'HorizontalRect',
    irisHex: '#ff8a1f',
    eyelidHex: '#221c1a',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.16, 0.08, 0.14]),
      max: Object.freeze([0.22, 0.12, 0.18]),
    }),
    center: Object.freeze([0.19, 0.10, 0.16]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'HorizontalRect',
    irisHex: '#ff8a1f',
    eyelidHex: '#221c1a',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.42,
  moodTint: Object.freeze([0.92, 0.36, 0.12]),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'tusk_gore',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.72,
  sway: 0.048,
  lateral: 0.015,
  counter: 0.044,
  tailLag: 0.78,
  crestLag: 0.18,
  breathHz: 0.64,
  breath: 0.008,
  curiosity: 0.08,
  windup: 0.44,
  strike: 0.18,
  recovery: 0.48,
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
      at: Object.freeze([0, Number((-14 * VOXEL_SIZE_METERS).toFixed(5)), Number((1 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower']),
      at: Object.freeze([0, Number((-14 * VOXEL_SIZE_METERS).toFixed(5)), Number((1 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower']),
      at: Object.freeze([0, Number((-14 * VOXEL_SIZE_METERS).toFixed(5)), Number((-1 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower']),
      at: Object.freeze([0, Number((-14 * VOXEL_SIZE_METERS).toFixed(5)), Number((-1 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0, Number((20 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'spine',
      at: Object.freeze([0, Number((18 * VOXEL_SIZE_METERS).toFixed(5)), Number((6 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'back',
      bone: 'chest',
      at: Object.freeze([0, Number((19 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

const BOAR_LIMITS = Object.freeze({
  hips: jointLimits('hips', true, { rx: [-0.42, 0.42], ry: [-0.50, 0.50], rz: [-0.26, 0.26], bend: 0.64 }),
  spine: jointLimits('spine', false, { rx: [-0.26, 0.26], ry: [-0.32, 0.32], rz: [-0.18, 0.18], bend: 0.44 }),
  chest: jointLimits('chest', false, { rx: [-0.28, 0.28], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.46 }),
  neck: jointLimits('neck', false, { rx: [-0.46, 0.54], ry: [-0.40, 0.40], rz: [-0.18, 0.18], bend: 0.84 }),
  head: jointLimits('head', false, { rx: [-0.48, 0.52], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.84 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.48, 0.48], ry: [-0.56, 0.56], rz: [-0.26, 0.26], bend: 0.72 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.48, 0.48], ry: [-0.56, 0.56], rz: [-0.26, 0.26], bend: 0.72 }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'orc_war_direboar_redfang_iron',
    look: Object.freeze({ rank: 'alpha', form: 'iron_barded', faction: 'orc_redfang' }),
    summaryZh: '红牙重甲战猪：锻铁面甲与护颈鳞板、钢刃弯弧獠牙延长套、猩红漆面战鞍及尖刺铁裙甲',
  }),
  Object.freeze({
    id: 'orc_war_direboar_crimson_siege',
    look: Object.freeze({ rank: 'siege', form: 'crimson_barded', faction: 'orc_redfang' }),
    summaryZh: '红牙攻城獠猪：暗红战漆胸甲、加长锻钢獠牙套与熏黑重铁尖刺侧甲',
  }),
]);

const P_BASE = Object.freeze({
  bristleBlack: paint('fur', 0x1e1918, { variance: 0.02 }),
  hideDark: paint('fur', 0x352822, { variance: 0.02 }),
  hideMid: paint('fur', 0x4c372c, { variance: 0.02 }),
  hideGrizzle: paint('fur', 0x6f5948, { variance: 0.02 }),
  bellyAsh: paint('fur', 0x2b221e, { variance: 0.02 }),
  crimsonLacquer: paint('fur', 0x991f1c, { variance: 0.02 }),
  crimsonLit: paint('fur', 0xc22e27, { variance: 0.02 }),
  crimsonDark: paint('fur', 0x5c1110, { variance: 0.02 }),
  leatherStrap: paint('fur', 0x482c1d, { variance: 0.02 }),
  leatherTrim: paint('fur', 0x6e472d, { variance: 0.02 }),
  ironDark: () => 0x323740,
  ironMid: () => 0x525a66,
  ironBright: () => 0x8792a1,
  steelEdge: 0xb8c4d4,
  brassRivet: 0xc99a3e,
  snoutDisc: 0x7e534d,
  snoutRim: 0x533330,
  nostrilDeep: 0x150f10,
  tuskIvory: 0xefe0ba,
  tuskBase: 0xb79968,
  hoofWall: 0x221e1f,
  hoofRim: 0x443b38,
  hoofShoe: 0x67717e,
  eyeAmber: 0xff8a1f,
  eyeBright: 0xffd268,
  eyePupil: 0x140d0c,
  innerEar: paint('fur', 0x8c6d5c),
  scarPink: 0x8f5b52,
  boneCharm: 0xe3d6b8,
});

const P_SIEGE = Object.freeze({
  ...P_BASE,
  hideDark: paint('fur', 0x292120),
  hideMid: paint('fur', 0x3c2e28),
  crimsonLacquer: paint('fur', 0x7e1415),
  crimsonLit: paint('fur', 0xa82220),
  ironDark: paint('metal', 0x252830),
  ironMid: paint('metal', 0x414752),
  ironBright: paint('metal', 0x76808f),
  brassRivet: 0xd69334,
  eyeAmber: 0xff5a18,
});

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);

function buildDireboarProfile() {
  return anatomicalProfile([
    { z: -34, cy: 31.5, rx: 4.5, ryTop: 4.8, ryBot: 5.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -27, cy: 32.2, rx: 10.2, ryTop: 10.2, ryBot: 10.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -17, cy: 32.6, rx: 13.0, ryTop: 12.6, ryBot: 12.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -5, cy: 33.4, rx: 14.5, ryTop: 14.2, ryBot: 13.8, station: ANATOMY_STATIONS.barrel_torso },
    { z: 8, cy: 34.4, rx: 15.8, ryTop: 16.0, ryBot: 15.2, station: ANATOMY_STATIONS.barrel_torso },
    { z: 20, cy: 35.4, rx: 16.4, ryTop: 17.6, ryBot: 16.0, station: ANATOMY_STATIONS.barrel_torso },
    { z: 27, cy: 35.8, rx: 14.8, ryTop: 16.0, ryBot: 14.6, station: ANATOMY_STATIONS.arched_neck },
    { z: 33, cy: 36.2, rx: 12.8, ryTop: 13.4, ryBot: 12.4, station: ANATOMY_STATIONS.arched_neck },
    { z: 39, cy: 36.0, rx: 11.4, ryTop: 11.6, ryBot: 10.6, station: ANATOMY_STATIONS.head_cranium },
    { z: 45, cy: 35.4, rx: 9.8, ryTop: 9.2, ryBot: 8.4, station: ANATOMY_STATIONS.head_cranium },
    { z: 50, cy: 34.8, rx: 7.4, ryTop: 6.4, ryBot: 6.0, station: ANATOMY_STATIONS.head_muzzle },
    { z: 55, cy: 34.4, rx: 5.8, ryTop: 4.9, ryBot: 4.6, station: ANATOMY_STATIONS.head_muzzle },
  ]);
}

function makeHideShader(pal) {
  return (x, y, z, v, u) => {
    const qx = x & ~1;
    const qy = y & ~1;
    const qz = z & ~1;
    const ax = Math.abs(u);
    if (v > 0.62) return { color: pal.bristleBlack(qx, qy, qz), mat: 'fur' };
    if (v < -0.42) return { color: pal.bellyAsh(qx, qy, qz), mat: 'fur' };
    if (z >= 10 && z <= 32 && ax > 0.62 && v > -0.15 && v < 0.35) {
      return { color: pal.hideGrizzle(qx, qy, qz), mat: 'fur' };
    }
    if (v > 0.16) return { color: pal.hideDark(qx, qy, qz), mat: 'fur' };
    return { color: pal.hideMid(qx, qy, qz), mat: 'fur' };
  };
}

function drawBoarSpike(point, bx, by, bz, dx, dy, dz, len, pal) {
  let px = Math.round(bx);
  let py = Math.round(by);
  let pz = Math.round(bz);
  const steps = Math.max(2, len * 2);
  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const tx = Math.round(bx + dx * len * t);
    const ty = Math.round(by + dy * len * t);
    const tz = Math.round(bz + dz * len * t);
    // Strict 6-connected staircase bridge so zero tip voxels ever detach!
    while (px !== tx || py !== ty || pz !== tz) {
      if (px !== tx) px += Math.sign(tx - px);
      else if (py !== ty) py += Math.sign(ty - py);
      else pz += Math.sign(tz - pz);
      const col = t > 0.68 ? pal.steelEdge : t > 0.28 ? pal.ironBright(px, py, pz) : pal.ironDark(px, py, pz);
      point(px, py, pz, col, 'forged_metal');
    }
    const col = t > 0.68 ? pal.steelEdge : t > 0.28 ? pal.ironBright(tx, ty, tz) : pal.ironDark(tx, ty, tz);
    point(tx, ty, tz, col, 'forged_metal');
    if (t < 0.72) {
      point(tx, ty - 1, tz, pal.ironDark(tx, ty - 1, tz), 'forged_metal');
      if (t < 0.35) {
        point(tx, ty, tz + 1, pal.ironMid(tx, ty, tz + 1), 'forged_metal');
        point(tx, ty, tz - 1, pal.ironMid(tx, ty, tz - 1), 'forged_metal');
      }
    }
  }
}

function drawFusedRing(point, sec, z, rAdd, mat, colorFn) {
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

function sculptBoarLeg(part, s, side, front, pal, profile) {
  const tag = (front ? 'F' : 'B') + side;
  const zBase = front ? 20 : -18;
  const xHip = s * (front ? 11 : 10);
  const xFoot = s * (front ? 10 : 10);
  const bodyCy = profile(zBase).cy;
  const hip = [xHip, Math.round(bodyCy - (front ? 6 : 3)), zBase];
  const mid = front ? [xHip, 15, zBase - 2] : [xHip, 15, zBase + 3];
  const xLo = evenLo(s < 0 ? -18 : 2);
  const xHi = s < 0 ? -2 : 18;

  // Upper muscular shoulder/ham ('fur', 1 draw)
  part(
    `leg_${tag}_upper`,
    front ? 'chest' : 'hips',
    hip,
    [xLo, evenLo(10), evenLo(zBase - 10)],
    [xHi, 42, zBase + 10],
    ({ limb, sweep, point }) => {
      const rTop = front ? 5.6 : 6.0;
      const rMid = front ? 3.8 : 4.0;
      limb(
        [
          { x: hip[0], y: hip[1], z: hip[2], rxLat: rTop, rxMed: rTop * 0.85, rFront: rTop, rBack: rTop * 1.08 },
          {
            x: (hip[0] + mid[0]) * 0.5,
            y: (hip[1] + mid[1]) * 0.5,
            z: zBase + (front ? -1 : 1.5),
            rxLat: (rTop + rMid) * 0.52,
            rxMed: (rTop + rMid) * 0.44,
            rFront: (rTop + rMid) * 0.52,
            rBack: (rTop + rMid) * 0.54,
          },
          { x: mid[0], y: mid[1], z: mid[2], rxLat: rMid, rxMed: rMid * 0.86, rFront: rMid, rBack: rMid },
        ],
        (x, y, z) => ({
          color: y < 20 ? pal.bellyAsh(x, y, z) : pal.hideDark(x, y, z),
          mat: 'fur',
        }),
        { sideSign: s, capStart: true, capEnd: true }
      );
      // Heavy leather/iron cuff strap around upper foreleg/thigh
      for (let dz = -4; dz <= 4; dz += 1) {
        const yBand = front ? 21 : 22;
        // Keep leg upper strictly 'fur' (1 draw call) with metallic-shaded iron band RGB
        if (Math.abs(dz) === 2) point(xHip + s * 4, yBand, zBase + dz, pal.brassRivet, 'fur');
        else point(xHip + s * 4, yBand, zBase + dz, 0x3b424d, 'fur');
        point(xHip + s * 4, yBand - 1, zBase + dz, 0x2a2f38, 'fur');
      }
      if (!front) {
        sweep(
          [
            { x: hip[0], y: hip[1] - 2, z: hip[2] - 3, rx: 4.5, ry: 4.5 },
            { x: mid[0], y: mid[1] + 2, z: mid[2] - 3, rx: 3.0, ry: 3.0 },
          ],
          (x, y, z) => ({ color: pal.hideMid(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }
      point(hip[0], hip[1], hip[2], pal.bellyAsh(hip[0], hip[1], hip[2]), 'fur');
    }
  );

  // Lower cannon bone + shin strap + wide flared cloven 2-toe hooves flush at y = 0..1 ('fur', 1 draw)
  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    mid,
    [xLo, 0, evenLo(zBase - 10)],
    [xHi, 22, zBase + 10],
    ({ limb, sweep, point }) => {
      const hock = front ? [xFoot, 9, zBase - 1] : [xFoot, 9, zBase - 3];
      const ankle = front ? [xFoot, 4, zBase + 1] : [xFoot, 4, zBase - 1];
      limb(
        [
          { x: mid[0], y: mid[1], z: mid[2], rxLat: 3.6, rxMed: 3.2, rFront: 3.5, rBack: 3.6 },
          { x: hock[0], y: hock[1], z: hock[2], rxLat: 2.8, rxMed: 2.6, rFront: 2.8, rBack: front ? 2.8 : 3.2 },
          { x: ankle[0], y: ankle[1], z: ankle[2], rxLat: 2.6, rxMed: 2.5, rFront: 2.6, rBack: 2.7 },
        ],
        (x, y, z) => {
          // Iron-rimmed shin greave accent painted on anterior face in RGB
          if (front && z >= zBase && y >= 7 && y <= 14 && Math.abs(x - xFoot) <= 2) {
            return { color: y === 7 || y === 14 ? 0x7e8a9a : 0x3b414c, mat: 'fur' };
          }
          return { color: y <= 10 ? pal.bristleBlack(x, y, z) : pal.bellyAsh(x, y, z), mat: 'fur' };
        },
        { sideSign: s, capStart: true, capEnd: true }
      );
      if (!front) {
        sweep(
          [
            { x: hock[0], y: hock[1], z: hock[2], rx: 2.1, ry: 2.1 },
            { x: hock[0], y: hock[1] + 2.4, z: hock[2] - 1.6, rx: 1.4, ry: 1.5 },
          ],
          (x, y, z) => ({ color: pal.hideDark(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }

      // Ground-flush sloped pastern & heel pad (y = 0..4, 2 voxels thick at sole!)
      const footZ = ankle[2];
      sweep(
        [
          { x: ankle[0], y: ankle[1], z: footZ, rx: 2.7, ry: 2.6 },
          { x: xFoot, y: 2.5, z: footZ + 1.0, rx: 3.3, ry: 2.2 },
        ],
        () => ({ color: pal.hoofRim, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
      for (let dz = -2; dz <= 1; dz += 1) {
        const hw = dz === -2 ? 2 : 3;
        for (let dx = -hw; dx <= hw; dx += 1) {
          point(xFoot + dx, 0, footZ + dz, pal.hoofShoe, 'fur');
          point(xFoot + dx, 1, footZ + dz, pal.hoofWall, 'fur');
        }
      }
      // Flared cloven 2-toe battle-boar hooves with crisp center cleft (`dx = 0`)
      for (const sideToe of [-1, 1]) {
        for (let dz = 0; dz <= 5; dz += 1) {
          const cols = dz >= 1 && dz <= 3 ? [1, 2, 3, 4] : dz === 0 || dz === 4 ? [1, 2, 3] : [1, 2];
          for (const d of cols) {
            const hx = xFoot + sideToe * d;
            const hz = footZ + dz;
            point(hx, 0, hz, dz >= 4 || d >= 3 ? pal.hoofShoe : pal.hoofWall, 'fur');
            point(hx, 1, hz, dz >= 4 || d === 4 ? pal.hoofRim : pal.hoofWall, 'fur');
            if (dz <= 3 && d <= 3) point(hx, 2, hz, pal.hoofWall, 'fur');
          }
        }
      }
      // Paired posterior dewclaws (y = 1..3)
      for (const dewDx of [-3, 3]) {
        point(xFoot + dewDx, 2, footZ - 2, pal.hoofRim, 'fur');
        point(xFoot + dewDx, 1, footZ - 2, pal.hoofRim, 'fur');
        point(xFoot + dewDx, 1, footZ - 3, pal.tuskBase, 'fur');
      }
    }
  );
}

export function buildOrcWarDireboarVisual(ctx = {}) {
  const form = ctx.look?.form || 'iron_barded';
  const pal = form === 'crimson_barded' ? P_SIEGE : P_BASE;
  const profile = buildDireboarProfile();
  const hideShade = makeHideShader(pal);

  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: BOAR_LIMITS,
  });
  const part = createAnatomicalSculptor(r);

  // 1. Hips (pelvis / muscular rump + crimson crupper strap + tail root, 'fur' -> 1 draw)
  part(
    'hips',
    'root',
    [0, 32, -16],
    [evenLo(-18), evenLo(16), evenLo(-38)],
    [18, 52, 2],
    ({ loft, plug, point }) => {
      plug(profile, -6, 1, 0.56, () => ({ color: pal.bellyAsh(0, 30, -6), mat: 'fur' }), 2);
      loft(profile, -32, -6, hideShade, { capStart: true, capEnd: false });

      // Dorsal dark bristled rump ridge + crimson crupper & leather flank straps
      for (let z = -30; z <= -7; z += 1) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop);
        const ridgeH = z % 3 === 0 ? 4 : 3;
        for (let dy = 0; dy <= ridgeH; dy += 1) {
          point(0, topY + dy, z, pal.bristleBlack(0, topY + dy, z), 'fur');
          if (dy <= 1) {
            point(-1, topY + dy, z, pal.bristleBlack(-1, topY + dy, z), 'fur');
            point(1, topY + dy, z, pal.bristleBlack(1, topY + dy, z), 'fur');
          }
        }
        // Crimson crupper strap wrapping back over rump down to tail base (solid 6-connected inward fill)
        if (Math.abs(z + 24) <= 1 || (z >= -28 && z <= -8 && Math.abs(z) % 8 === 0)) {
          for (let y = Math.round(sec.cy - 2); y <= topY; y += 1) {
            const dyNorm = Math.max(-0.98, Math.min(0.98, (y - sec.cy) / sec.ryTop));
            const xEdge = Math.max(1, Math.round(sec.rx * Math.sqrt(Math.max(0.05, 1 - dyNorm * dyNorm * 0.86))));
            for (const s of [-1, 1]) {
              const px = s * xEdge;
              const col = y % 4 === 0 ? pal.brassRivet : pal.crimsonLacquer(px, y, z);
              point(px, y, z, col, 'fur');
              point(px - s, y, z, pal.crimsonDark(px, y, z), 'fur');
              point(px + s, y, z, col, 'fur');
            }
          }
        }
      }
      // Broad crupper leather band behind rear saddle cantle
      for (let z = -22; z <= -7; z += 1) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop);
        for (let x = -3; x <= 3; x += 1) {
          point(x, topY + 1, z, Math.abs(x) === 3 ? pal.ironBright(x, topY, z) : pal.crimsonLacquer(x, topY, z), 'fur');
          if (z === -14 && Math.abs(x) === 2) point(x, topY + 2, z, pal.brassRivet, 'fur');
        }
      }
    }
  );

  // 2. Spine (barrel waist + crimson-lacquered war-saddle + riveted spiked iron flank barding skirts!) -> 'fur' + 'forged_metal' (2 draws)
  part(
    'spine',
    'hips',
    [0, 34, -2],
    [evenLo(-24), evenLo(14), evenLo(-12)],
    [24, 70, 18],
    ({ loft, plug, point }) => {
      plug(profile, -6, -1, 0.56, () => ({ color: pal.bellyAsh(0, 32, -6), mat: 'fur' }), 2);
      plug(profile, 12, 1, 0.56, () => ({ color: pal.bellyAsh(0, 34, 12), mat: 'fur' }), 2);
      loft(profile, -8, 12, hideShade, { capStart: false, capEnd: false });

      // Wide leather girth strap wrapping solidly under belly (6-connected & fused inward into hide!)
      for (const gz of [-2, 6]) {
        const sec = profile(gz);
        drawFusedRing(point, sec, gz, 0.4, 'fur', (sx, sy, z) => (Math.abs(sx) <= 2 && sy < sec.cy ? pal.brassRivet : pal.leatherStrap(sx, sy, z)));
        drawFusedRing(point, sec, gz + 1, 0.4, 'fur', (sx, sy, z) => pal.leatherStrap(sx, sy, z));
      }

      // Crimson-lacquered war-saddle blanket & sculpted armored saddle shell (`z = -7..11`, fused solidly!)
      for (let z = -7; z <= 11; z += 1) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop);
        const blanketDrop = Math.round(sec.cy - 1);
        for (let x = -15; x <= 15; x += 1) {
          const u = x / (sec.rx + 0.8);
          if (Math.abs(u) > 0.98) continue;
          const archY = Math.round(sec.cy + (sec.ryTop + 0.8) * Math.sqrt(Math.max(0.08, 1 - u * u * 0.78)));
          const isBorder = z === -7 || z === 11 || Math.abs(x) >= Math.round(sec.rx - 1);
          const padCol = isBorder
            ? (Math.abs(x + z) % 3 === 0 ? pal.brassRivet : pal.crimsonDark(x, archY, z))
            : pal.crimsonLacquer(x, archY, z);
          point(x, archY, z, padCol, 'fur');
          point(x, archY - 1, z, pal.crimsonDark(x, archY - 1, z), 'fur');
          point(x, archY - 2, z, pal.crimsonDark(x, archY - 2, z), 'fur');
          if (Math.abs(u) > 0.76 && z >= -6 && z <= 10) {
            for (let y = blanketDrop; y <= archY; y += 1) {
              const s = x < 0 ? -1 : 1;
              const yNorm = Math.max(-0.96, Math.min(0.96, (y - sec.cy) / (sec.ryTop + 0.8)));
              const px = s * Math.round(sec.rx * Math.sqrt(Math.max(0.14, 1 - yNorm * yNorm * 0.72)));
              point(px + s, y, z, y === blanketDrop ? pal.brassRivet : pal.crimsonLacquer(px, y, z), 'fur');
              point(px, y, z, pal.crimsonDark(px, y, z), 'fur');
              point(px - s, y, z, pal.crimsonDark(px, y, z), 'fur');
            }
          }
        }
        // Sculpted crimson seat cushion with raised iron-rimmed high cantle (`z = -7..-4`) and horned pommel (`z = 9..12`)
        if (z >= -7 && z <= -4) {
          const cantleH = z === -7 ? 9 : z === -6 ? 10 : 6;
          for (let x = -9; x <= 9; x += 1) {
            const cTop = topY + cantleH - Math.round((x * x) / 28);
            for (let y = topY - 1; y <= cTop; y += 1) {
              const isRim = y === cTop || Math.abs(x) === 9;
              point(x, y, z, isRim ? pal.ironBright(x, y, z) : (y >= cTop - 2 ? pal.crimsonLit(x, y, z) : pal.crimsonLacquer(x, y, z)), isRim ? 'forged_metal' : 'fur');
            }
          }
        } else if (z >= 9 && z <= 12) {
          const pommelH = z === 11 ? 8 : z === 10 ? 7 : 5;
          for (let x = -8; x <= 8; x += 1) {
            const pTop = topY + pommelH - Math.round((x * x) / 26);
            for (let y = topY - 1; y <= pTop; y += 1) {
              const isRim = y === pTop || Math.abs(x) === 8;
              point(x, y, z, isRim ? pal.ironBright(x, y, z) : pal.crimsonLit(x, y, z), isRim ? 'forged_metal' : 'fur');
            }
          }
          // Twin iron war-saddle pommel horn studs (grounded straight onto pommel top!)
          if (z === 11) {
            for (const s of [-1, 1]) {
              drawBoarSpike(point, s * 6, topY + 6, 11, s * 0.35, 1.0, 0.15, 7, pal);
            }
          }
        } else {
          // Deep contoured red-leather riding seat fused straight across topY
          for (let x = -7; x <= 7; x += 1) {
            const seatY = topY + 2 + Math.round((x * x) / 36);
            point(x, seatY, z, pal.crimsonLit(x, seatY, z), 'fur');
            point(x, seatY - 1, z, pal.crimsonLacquer(x, seatY - 1, z), 'fur');
            point(x, seatY - 2, z, pal.crimsonDark(x, seatY - 2, z), 'fur');
          }
        }
      }

      // Riveted forged-iron flank barding skirts (`forged_metal`) solidly fused inward into ribs + 6-connected spikes!
      for (const s of [-1, 1]) {
        for (let z = -6; z <= 11; z += 1) {
          const sec = profile(z);
          const seam = z === -1 || z === 5;
          for (let y = 24; y <= 38; y += 1) {
            const yNorm = Math.max(-0.98, Math.min(0.98, (y - sec.cy) / (sec.ryTop + 0.8)));
            const bodyX = Math.round(sec.rx * Math.sqrt(Math.max(0.18, 1 - yNorm * yNorm * 0.72)));
            const wx = s * (bodyX + 1);
            const isRim = y === 24 || y === 38 || z === -6 || z === 11 || seam;
            const rivet = (y === 26 || y === 36) && (z % 4 === 0);
            const col = rivet ? pal.steelEdge : isRim ? pal.ironBright(wx, y, z) : (y % 5 === 0 ? pal.ironMid(wx, y, z) : pal.ironDark(wx, y, z));
            point(wx, y, z, col, 'forged_metal');
            point(wx - s, y, z, pal.ironDark(wx - s, y, z), 'forged_metal');
            point(wx - s * 2, y, z, pal.ironDark(wx - s * 2, y, z), 'forged_metal');
          }
        }
        // Hanging iron saddle stirrup bar fused cleanly down from skirt bottom (`y = 18..24`, `z = 2..4`)
        const stSec = profile(3);
        const stX = s * (Math.round(stSec.rx * 0.90) + 1);
        for (let y = 18; y <= 24; y += 1) {
          point(stX, y, 2, pal.ironMid(stX, y, 2), 'forged_metal');
          point(stX, y, 4, pal.ironMid(stX, y, 4), 'forged_metal');
          if (y === 24) {
            point(stX - s, y, 2, pal.ironDark(stX - s, y, 2), 'forged_metal');
            point(stX - s, y, 3, pal.ironDark(stX - s, y, 3), 'forged_metal');
            point(stX - s, y, 4, pal.ironDark(stX - s, y, 4), 'forged_metal');
          }
        }
        point(stX, 18, 3, pal.ironBright(stX, 18, 3), 'forged_metal');
        point(stX - s, 18, 3, pal.ironDark(stX - s, 18, 3), 'forged_metal');

        // 3 heavy angled forged-iron flank spikes per side (rooted straight inside solid skirt!)
        drawBoarSpike(point, s * 15, 33, -3, s * 1.0, 0.30, -0.45, 5, pal);
        drawBoarSpike(point, s * 16, 34, 3, s * 1.0, 0.28, -0.35, 6, pal);
        drawBoarSpike(point, s * 16, 32, 9, s * 1.0, 0.24, -0.35, 6, pal);
      }

      // Rear dorsal ridge spine spikes protruding along saddle cantle center (target ~1.34-1.36m!)
      drawBoarSpike(point, 0, 56, -6, 0, 1.0, -0.25, 11, pal);
    }
  );

  // 3. Chest (massive war-boar shoulders + forged-iron breastplate barding + spiked pauldrons!) -> 'fur' + 'forged_metal' (2 draws)
  part(
    'chest',
    'spine',
    [0, 36, 16],
    [evenLo(-24), evenLo(14), evenLo(6)],
    [24, 68, 34],
    ({ loft, plug, point }) => {
      plug(profile, 10, -1, 0.56, () => ({ color: pal.bellyAsh(0, 34, 10), mat: 'fur' }), 2);
      plug(profile, 28, 1, 0.56, () => ({ color: pal.bellyAsh(0, 36, 28), mat: 'fur' }), 2);
      loft(profile, 10, 29, hideShade, { capStart: false, capEnd: false });

      // Thick jagged bristled dorsal mane ridge rising over massive shoulders
      for (let z = 12; z <= 29; z += 1) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop);
        const h = (z % 4 === 0 ? 7 : z % 2 === 0 ? 5 : 4);
        for (let dy = 0; dy <= h; dy += 1) {
          point(0, topY + dy, z, pal.bristleBlack(0, topY + dy, z), 'fur');
          if (dy <= 3) {
            point(-1, topY + dy, z, pal.bristleBlack(-1, topY + dy, z), 'fur');
            point(1, topY + dy, z, pal.bristleBlack(1, topY + dy, z), 'fur');
          }
        }
      }

      // Forged-iron dorsal crest collar & center iron spikes fused into shoulder mane (~1.34m!)
      for (let z = 14; z <= 27; z += 1) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop);
        for (let x = -7; x <= 7; x += 1) {
          const yC = topY + 2 - Math.round((x * x) / 22);
          point(x, yC, z, Math.abs(x) === 7 || z === 14 || z === 27 ? pal.ironBright(x, yC, z) : pal.ironDark(x, yC, z), 'forged_metal');
          point(x, yC - 1, z, pal.ironDark(x, yC - 1, z), 'forged_metal');
          point(x, yC - 2, z, pal.ironDark(x, yC - 2, z), 'forged_metal');
        }
      }
      drawBoarSpike(point, 0, 54, 17, 0, 1.0, -0.25, 13, pal);
      drawBoarSpike(point, 0, 53, 24, 0, 1.0, -0.20, 12, pal);

      // Wrap-around forged-iron chest breastplate & flared shoulder pauldrons (solid inward bridge!)
      for (const s of [-1, 1]) {
        for (let z = 14; z <= 28; z += 1) {
          const sec = profile(z);
          for (let y = 26; y <= 48; y += 1) {
            const yNorm = (y - sec.cy) / (sec.ryTop + 0.8);
            if (Math.abs(yNorm) > 0.90) continue;
            const bodyX = Math.round(sec.rx * Math.sqrt(Math.max(0.18, 1 - yNorm * yNorm * 0.72)));
            const wx = s * (bodyX + 1);
            const isTrim = y === 26 || y === 48 || z === 14 || z === 28 || z === 21;
            const isRivet = (z === 16 || z === 26) && (y % 4 === 0);
            const col = isRivet
              ? pal.steelEdge
              : isTrim
                ? pal.ironBright(wx, y, z)
                : (Math.abs(y - 37) <= 2 ? pal.crimsonLacquer(wx, y, z) : pal.ironMid(wx, y, z));
            point(wx, y, z, col, 'forged_metal');
            point(wx - s, y, z, pal.ironDark(wx - s, y, z), 'forged_metal');
            point(wx - s * 2, y, z, pal.ironDark(wx - s * 2, y, z), 'forged_metal');
          }
        }
        // Flared pauldron ridge spikes rooted solidly inside iron shoulder plates
        drawBoarSpike(point, s * 16, 41, 20, s * 1.0, 0.45, -0.25, 6, pal);
        drawBoarSpike(point, s * 16, 34, 24, s * 1.0, 0.25, 0.25, 5, pal);
      }

      // Armored pectoral front shield plate (`z = 29..32`) with crimson Redfang crest stripe
      for (let y = 24; y <= 38; y += 1) {
        for (let x = -9; x <= 9; x += 1) {
          if (Math.abs(x) + Math.abs(y - 31) > 13) continue;
          const isCross = Math.abs(x) <= 1 || Math.abs(y - 32) <= 1;
          const isRim = Math.abs(x) === 9 || y === 24 || y === 38;
          const col = isRim ? pal.ironBright(x, y, 30) : isCross ? pal.crimsonLit(x, y, 31) : pal.ironDark(x, y, 30);
          point(x, y, 30, col, 'forged_metal');
          point(x, y, 29, pal.ironDark(x, y, 29), 'forged_metal');
          if (Math.abs(x) <= 5 && Math.abs(y - 31) <= 4) {
            point(x, y, 31, isCross ? pal.brassRivet : pal.ironMid(x, y, 31), 'forged_metal');
          }
        }
      }
    }
  );

  // 4. Neck (thick charging boar neck encased in overlapping riveted forged-iron crinet plates!) -> 'forged_metal' (1 draw)
  part(
    'neck',
    'chest',
    [0, 38, 28],
    [evenLo(-18), evenLo(20), evenLo(20)],
    [18, 56, 40],
    ({ loft, plug, point }) => {
      plug(profile, 28, -1, 0.52, () => ({ color: pal.ironDark(0, 36, 28), mat: 'forged_metal' }), 2);
      plug(profile, 36, 1, 0.52, () => ({ color: pal.ironDark(0, 36, 36), mat: 'forged_metal' }), 2);
      loft(profile, 27, 36, (x, y, z, v) => {
        const band = Math.floor(z / 3) % 2;
        if (v > 0.62 && Math.abs(x) <= 2) return { color: pal.bristleBlack(x, y, z), mat: 'forged_metal' };
        if (z % 3 === 0) return { color: pal.ironBright(x, y, z), mat: 'forged_metal' };
        if (Math.abs(x) >= 10 && z % 3 === 1 && Math.abs(y - 36) % 4 === 0) {
          return { color: pal.brassRivet, mat: 'forged_metal' };
        }
        return { color: band ? pal.ironMid(x, y, z) : pal.ironDark(x, y, z), mat: 'forged_metal' };
      }, { capStart: false, capEnd: false });

      // Ventral segmented iron throat gorget plates + dorsal iron crest flange
      for (let z = 28; z <= 36; z += 1) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop);
        point(0, topY + 2, z, pal.steelEdge, 'forged_metal');
        point(0, topY + 1, z, pal.ironBright(0, topY + 1, z), 'forged_metal');
        const botY = Math.round(sec.cy - sec.ryBot);
        for (let x = -5; x <= 5; x += 1) {
          point(x, botY - 1, z, Math.abs(x) === 5 ? pal.ironBright(x, botY, z) : pal.crimsonDark(x, botY, z), 'forged_metal');
        }
      }
    }
  );

  // 5. Head (wedge boar skull, rooting disc, riveted forged-iron chamfron snout-plate, steel tusk-extenders, fiery eyes, ears!) -> 'fur' + 'forged_metal' (2 draws)
  part(
    'head',
    'neck',
    [0, 36, 36],
    [evenLo(-20), evenLo(20), evenLo(28)],
    [20, 58, 60],
    ({ loft, plug, sweep, point, clear }) => {
      plug(profile, 36, -1, 0.56, () => ({ color: pal.hideDark(0, 36, 36), mat: 'fur' }), 2);
      loft(profile, 36, 55, (x, y, z, v, u) => {
        if (z >= 54 && y >= 33) return { color: pal.snoutDisc, mat: 'fur' };
        if (z >= 46 && v > 0.48 && Math.abs(x) <= 3) return { color: pal.bristleBlack(x, y, z), mat: 'fur' };
        if (v < -0.35) return { color: pal.bellyAsh(x, y, z), mat: 'fur' };
        return hideShade(x, y, z, v, u);
      }, { capStart: false, capEnd: true });

      // Flat oblique cartilaginous rooting-disc snout (`z = 55..57`) + nostrils
      for (let x = -5; x <= 5; x += 1) {
        for (let y = 32; y <= 38; y += 1) {
          const norm = (x / 5.4) ** 2 + ((y - 35) / 3.6) ** 2;
          if (norm > 1.05) continue;
          const col = norm > 0.72 || y === 38 ? pal.snoutRim : pal.snoutDisc;
          point(x, y, 56, col, 'fur');
          point(x, y, 55, col, 'fur');
        }
      }
      for (const s of [-1, 1]) {
        point(s * 2, 34, 56, pal.nostrilDeep, 'fur');
        point(s * 2, 35, 56, pal.nostrilDeep, 'fur');
      }

      // Riveted forged-iron snout-plate / chamfron visor covering bridge of skull & muzzle (`z = 38..54`)
      for (let z = 38; z <= 54; z += 1) {
        const sec = profile(z);
        const w = Math.max(4, Math.round(sec.rx * 0.86));
        for (let x = -w; x <= w; x += 1) {
          const u = x / Math.max(1, sec.rx);
          const cy = sec.cy + sec.ryTop * Math.sqrt(Math.max(0.08, 1 - u * u * 0.76));
          const py = Math.round(cy) + 1;
          const isCrest = Math.abs(x) <= 1;
          const isEdge = Math.abs(x) === w || z === 38 || z === 54 || z === 46;
          const isRivet = (z === 41 || z === 51) && Math.abs(x) === Math.max(2, w - 1);
          const col = isRivet
            ? pal.brassRivet
            : isCrest
              ? (z % 2 === 0 ? pal.steelEdge : pal.ironBright(x, py, z))
              : isEdge
                ? pal.ironBright(x, py, z)
                : pal.ironDark(x, py, z);
          point(x, py, z, col, 'forged_metal');
          point(x, py - 1, z, pal.ironDark(x, py - 1, z), 'forged_metal');
        }
      }
      // Iron nasal snout-band strap wrapping down onto jaw flanks (`z = 52..53`)
      for (const s of [-1, 1]) {
        for (let y = 31; y <= 38; y += 1) {
          point(s * 6, y, 52, y % 3 === 0 ? pal.brassRivet : pal.ironMid(s * 6, y, 52), 'forged_metal');
          point(s * 6, y, 53, pal.ironDark(s * 6, y, 53), 'forged_metal');
        }
      }
      // Swept brow spikes over cranium
      for (const s of [-1, 1]) {
        drawBoarSpike(point, s * 6, 46, 41, s * 0.7, 0.9, -0.5, 4, pal);
      }

      // Fierce glowing amber lateral eyes (bolder forward visibility, unobstructed!)
      for (const s of [-1, 1]) {
        const xs = s < 0 ? [-10, -9, -8] : [8, 9, 10];
        const outerX = s * 11;
        for (let y = 40; y <= 41; y += 1) {
          for (let z = 43; z <= 45; z += 1) clear(outerX, y, z);
        }
        for (const x of xs) {
          point(x, 40, 43, pal.eyeAmber, 'eye_cornea');
          point(x, 41, 43, Math.abs(x) >= 9 ? pal.eyeBright : pal.eyeAmber, 'eye_cornea');
          point(x, 40, 44, Math.abs(x) === 8 ? pal.eyePupil : pal.eyeAmber, 'eye_cornea');
          point(x, 41, 44, Math.abs(x) >= 9 ? pal.eyeBright : pal.eyeAmber, 'eye_cornea');
        }
        // Iron brow flange directly above eye (not blocking lateral face!)
        for (let z = 42; z <= 45; z += 1) {
          point(s * 9, 42, z, pal.ironBright(s * 9, 42, z), 'forged_metal');
          point(s * 10, 42, z, pal.ironBright(s * 10, 42, z), 'forged_metal');
        }
      }

      // Thick hairy upright-cupped boar ears (`y = 44..52`, tucked cleanly inside shoulder width)
      for (const s of [-1, 1]) {
        sweep(
          [
            { x: s * 7.2, y: 43.0, z: 38.5, rx: 2.8, ry: 2.6 },
            { x: s * 10.6, y: 48.0, z: 39.2, rx: 2.2, ry: 1.9 },
            { x: s * 12.6, y: 52.2, z: 40.2, rx: 1.1, ry: 1.0 },
          ],
          (x, y, z) => ({ color: y >= 50 ? pal.bristleBlack(x, y, z) : pal.hideDark(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
        for (let y = 44; y <= 50; y += 1) {
          const cx = s * Math.round(8.0 + (y - 44) * 0.65);
          point(cx, y, 41, pal.innerEar(cx, y, 41), 'fur');
        }
      }

      // Heavy ivory boar tusks bolted into **curved forged-steel tusk-extenders**!
      for (const s of [-1, 1]) {
        // Ivory tusk root exiting jaw flank (`z = 49..52`)
        sweep(
          [
            { x: s * 5.0, y: 31.5, z: 50.0, rx: 2.2, ry: 2.1 },
            { x: s * 10.2, y: 34.5, z: 50.6, rx: 1.9, ry: 1.8 },
          ],
          (x, y) => ({ color: y <= 33 ? pal.tuskBase : pal.tuskIvory, mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
        // Riveted iron collar cuff clamping the ivory tusk
        sweep(
          [
            { x: s * 9.8, y: 34.2, z: 50.6, rx: 2.3, ry: 2.2 },
            { x: s * 11.4, y: 36.2, z: 51.0, rx: 2.2, ry: 2.1 },
          ],
          (x, y, z) => ({ color: Math.abs(Math.round(y)) === 35 ? pal.brassRivet : pal.ironBright(x, y, z), mat: 'forged_metal' }),
          { capStart: true, capEnd: true }
        );
        // Dramatic sweeping curved steel tusk-extender blade arcing forward & up (`x -> ±16.5, y -> 46, z -> 56`)
        sweep(
          [
            { x: s * 11.2, y: 36.0, z: 51.0, rx: 1.8, ry: 1.6 },
            { x: s * 14.8, y: 41.0, z: 53.5, rx: 1.3, ry: 1.2 },
            { x: s * 16.4, y: 46.8, z: 55.6, rx: 0.7, ry: 0.7 },
          ],
          (x, y, z) => ({ color: y >= 42 ? pal.steelEdge : pal.ironBright(x, y, z), mat: 'forged_metal' }),
          { capStart: true, capEnd: true }
        );
      }
      // Redfang blood-painted lower jaw edge
      for (let x = -4; x <= 4; x += 1) {
        point(x, 31, 53, pal.crimsonLacquer(x, 31, 53), 'fur');
        point(x, 31, 52, pal.bellyAsh(x, 31, 52), 'fur');
      }
    }
  );

  // 6. Tail (curled tufted war-boar tail: tail_0 -> tail_1, 'fur', 2 draws)
  part(
    'tail_0',
    'hips',
    [0, 35, -30],
    [evenLo(-8), evenLo(26), evenLo(-42)],
    [8, 46, -24],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 34.0, z: -28.0, rx: 3.0, ry: 3.0 },
          { x: 0, y: 37.5, z: -34.0, rx: 2.3, ry: 2.3 },
          { x: 0, y: 39.2, z: -39.0, rx: 1.9, ry: 1.9 },
        ],
        (x, y, z) => ({ color: pal.hideDark(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
  );

  part(
    'tail_1',
    'tail_0',
    [0, 39, -39],
    [evenLo(-8), evenLo(26), evenLo(-50)],
    [8, 48, -34],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 39.0, z: -38.0, rx: 1.9, ry: 1.9 },
          { x: 0, y: 36.2, z: -43.5, rx: 2.1, ry: 2.2 },
          { x: 0, y: 31.4, z: -46.8, rx: 2.6, ry: 2.8 },
        ],
        (x, y, z) => ({ color: z <= -43 ? pal.crimsonDark(x, y, z) : pal.bristleBlack(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
  );

  // 7. Four heavy cloven-hooved legs (8 draws total)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    sculptBoarLeg(part, s, side, true, pal, profile);
    sculptBoarLeg(part, s, side, false, pal, profile);
  }

  const handle = r.complete();
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.45, y: 0, z: -1.09 }),
  max: Object.freeze({ x: 0.45, y: 1.36, z: 1.09 }),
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
      min: Object.freeze({ x: -0.36, y: 0, z: -0.82 }),
      max: Object.freeze({ x: 0.36, y: 1.24, z: 0.98 }),
    }),
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.18 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'mount.seat', parentBoneId: 'spine', position: Object.freeze({ x: 0, y: 0.36, z: 0.08 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'chest', position: Object.freeze({ x: 0, y: 0.38, z: 0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
]);

const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 140,
  declaredPrimitives: 120,
  maxVertices: 100000,
  declaredVertices: 95000,
  maxDrawCalls: 18,
  declaredDrawCalls: 18,
  sharedMaterialKeys: Object.freeze(['fur', 'forged_metal', 'eye_cornea']),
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
  secondaryMaterialIds: Object.freeze(['forged_metal']),
  fixedMaterialIds: Object.freeze(['forged_metal']),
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
      maxHp: 78,
      ac: 16,
      speed: 10.5,
      abilities: { STR: 18, DEX: 11, CON: 17, INT: 3, WIS: 11, CHA: 6 },
      actions: ['tusk_gore', 'iron_barding_charge', 'trample_stomp'],
      xpReward: 390,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildOrcWarDireboarVisual({ look: variant.look });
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
  factionId: 'orc_redfang',
  tier: 3,
  campTemplates: Object.freeze(['orc_rib_palisade_warcamp']),
  subBiomes: Object.freeze(['highland_steppe', 'wind_grassland', 'windscar_prairie', 'white_horn_foothills']),
  tags: Object.freeze(['fauna', 'war_beast', 'mount', 'quadruped', 'orc_redfang', 'direboar', 'stronghold_guardian', 't3']),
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
    shoulderHeightMeters: 1.08,
    bodyLengthMeters: 2.10,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Low',
    factionId: 'orc_redfang',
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
  buildVisual: buildOrcWarDireboarVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
