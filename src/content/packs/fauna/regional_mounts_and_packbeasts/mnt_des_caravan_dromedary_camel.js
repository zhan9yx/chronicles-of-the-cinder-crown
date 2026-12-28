/**
 * @file src/content/packs/fauna/regional_mounts_and_packbeasts/mnt_des_caravan_dromedary_camel.js
 * Desert Caravan Dromedary Camel (`mnt_des_caravan_dromedary_camel`).
 * Biome target: `amber_canyon_badlands`.
 * Target silhouette: ~2.30m long x ~2.05m tall single-humped oasis caravan dromedary
 * wearing a crimson-saffron patterned saddle-blanket, twin lashed terracotta spice-amphorae,
 * braided rope bridle, and flared brass neck bell.
 *
 * Pure JS (zero `three` imports), zero `matte` fallbacks, exact `drawCalls <= 18`.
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

export const ASSET_ID = 'mnt_des_caravan_dromedary_camel';
export const BIOME_ID = 'amber_canyon_badlands';
export const VOXEL_SIZE_METERS = 0.022;

const ASSET_NAME_ZH = '商队单峰骆驼';
const ASSET_NAME_EN = 'Oasis Caravan Dromedary Camel';
const ASSET_LORE_ZH =
  '穿行琥珀峡谷荒漠商路的单峰驮驼，身披绯红藏红花纹织毯，鞍侧捆扎双只赤陶香料双耳瓶，颈悬黄铜驼铃，以编绳笼头稳步领航。';

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'DomesticatedMount',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE_METERS,
  channels: {
    eyelids: {
      eyeWidthV: 3,
      eyeHeightV: 2,
      lashHex: '#2e1d11',
      eyelidHex: '#9c7148',
    },
    mouth: {
      bone: 'head',
      lipHex: '#735136',
      backingHex: '#2b1b12',
    },
    overlays: {
      eyeGlow01: 0.08,
      eyeGlowHex: '#d9a14c',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.154, 0.066, 0.11]),
      max: Object.freeze([-0.088, 0.132, 0.198]),
    }),
    center: Object.freeze([-0.121, 0.099, 0.154]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'HorizontalRect',
    irisHex: '#6b3e1e',
    eyelidHex: '#8d633c',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.088, 0.066, 0.11]),
      max: Object.freeze([0.154, 0.132, 0.198]),
    }),
    center: Object.freeze([0.121, 0.099, 0.154]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'HorizontalRect',
    irisHex: '#6b3e1e',
    eyelidHex: '#8d633c',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.1,
  moodTint: Object.freeze([0.76, 0.56, 0.3]),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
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
  attackStyle: 'hoof_kick',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'graze',
  strideHz: 1.35,
  sway: 0.045,
  lateral: 0.018,
  counter: 0.042,
  tailLag: 0.85,
  crestLag: 0.32,
  breathHz: 0.38,
  breath: 0.008,
  curiosity: 0.16,
  windup: 0.45,
  strike: 0.22,
  recovery: 0.52,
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
      at: Object.freeze([0, Number((-22 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower']),
      at: Object.freeze([0, Number((-22 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower']),
      at: Object.freeze([0, Number((-22 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower']),
      at: Object.freeze([0, Number((-22 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((2 * VOXEL_SIZE_METERS).toFixed(5)), Number((21 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'spine',
      at: Object.freeze([0, Number((27 * VOXEL_SIZE_METERS).toFixed(5)), Number((2 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'back',
      bone: 'chest',
      at: Object.freeze([0, Number((14 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

const CAMEL_LIMITS = Object.freeze({
  hips: jointLimits('hips', true, { rx: [-0.22, 0.22], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.36 }),
  spine: jointLimits('spine', false, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.26 }),
  chest: jointLimits('chest', false, { rx: [-0.16, 0.16], ry: [-0.22, 0.22], rz: [-0.14, 0.14], bend: 0.28 }),
  neck: jointLimits('neck', false, { rx: [-0.42, 0.72], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.88 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.56], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.76 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.38, 0.42], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.58 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.42], ry: [-0.46, 0.46], rz: [-0.24, 0.24], bend: 0.62 }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'desert_dromedary_crimson_saffron',
    look: Object.freeze({ rank: 'caravan', form: 'crimson_saffron', biome: BIOME_ID }),
    summaryZh: '绯红藏红商队驼：暖沙驼毛、绯红藏红花纹驼毯、双侧赤陶香料双耳瓶与黄铜颈铃',
  }),
  Object.freeze({
    id: 'desert_dromedary_oasis_royal',
    look: Object.freeze({ rank: 'merchant_lead', form: 'indigo_amber', biome: BIOME_ID }),
    summaryZh: '绿洲领队白驼：淡奶驼毛、靛青琥珀织纹驼毯、釉纹赤陶香瓶与厚重铜铃',
  }),
]);

const P_BASE = Object.freeze({
  coatMain: paint('fur', 0xc99f6b),
  coatLight: paint('fur', 0xdfba88),
  coatDark: paint('fur', 0x9b7042),
  coatBelly: paint('fur', 0xe5cca4),
  humpWool: paint('fur', 0x8a5e34),
  tuftDark: paint('fur', 0x5c3c20),
  padCallus: paint('fur', 0x4d3c2e),
  padSole: paint('fur', 0x2e231a),
  muzzleDark: paint('fur', 0x6c4c32),
  nostril: 0x20150e,
  eyeDark: 0x201208,
  eyeIris: 0x7a4822,
  eyeAmber: 0xc27f32,
  eyeGlint: 0xf4eee4,
  blanketMain: paint('silk', 0x9b2226, { variance: 0.04 }),
  blanketDark: paint('silk', 0x661216, { variance: 0.03 }),
  blanketSaffron: paint('silk', 0xe09f24, { variance: 0.04 }),
  blanketIndigo: paint('silk', 0x214a6b, { variance: 0.03 }),
  blanketCream: paint('silk', 0xe6d3b1, { variance: 0.03 }),
  clayMain: paint('tile', 0xb85834, { variance: 0.04 }),
  clayDark: paint('tile', 0x853920, { variance: 0.03 }),
  clayRim: paint('tile', 0xd67e4f, { variance: 0.03 }),
  clayBandGold: paint('tile', 0xdfa63b, { variance: 0.03 }),
  clayBandBlue: paint('tile', 0x28667d, { variance: 0.03 }),
  corkStop: 0x6e4729,
  ropeMain: 0xb89660,
  ropeDark: 0x7d6034,
  leatherStrap: 0x4a2a18,
  woodTree: 0x6b4226,
  brassBright: paint('metal', 0xe0b248, { variance: 0.03 }),
  brassMid: paint('metal', 0xb88928, { variance: 0.03 }),
  brassDark: paint('metal', 0x7c5814, { variance: 0.03 }),
  bellClapper: 0x3b2a14,
  tasselRed: 0xc42f2a,
});

const P_ROYAL = Object.freeze({
  ...P_BASE,
  coatMain: paint('fur', 0xd8c3a2),
  coatLight: paint('fur', 0xe8d9be),
  coatDark: paint('fur', 0xaa926e),
  coatBelly: paint('fur', 0xefe3ce),
  humpWool: paint('fur', 0x9c825a),
  blanketMain: paint('silk', 0x1e4469, { variance: 0.04 }),
  blanketDark: paint('silk', 0x122b45, { variance: 0.03 }),
  blanketSaffron: paint('silk', 0xe5aa32, { variance: 0.04 }),
  blanketIndigo: paint('silk', 0xa6262a, { variance: 0.03 }),
});

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);

function drawBridge(point, x0, y0, z0, x1, y1, z1, mat, colorFn, thick = 0) {
  let px = Math.round(x0);
  let py = Math.round(y0);
  let pz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);
  const stamp = (cx, cy, cz) => {
    point(cx, cy, cz, colorFn(cx, cy, cz), mat);
    if (thick >= 1) {
      point(cx + 1, cy, cz, colorFn(cx + 1, cy, cz), mat);
      point(cx, cy + 1, cz, colorFn(cx, cy + 1, cz), mat);
    }
  };
  stamp(px, py, pz);
  let guard = 0;
  while ((px !== tx || py !== ty || pz !== tz) && guard < 240) {
    guard += 1;
    const dx = Math.abs(tx - px);
    const dy = Math.abs(ty - py);
    const dz = Math.abs(tz - pz);
    if (dx >= dy && dx >= dz) px += Math.sign(tx - px);
    else if (dy >= dx && dy >= dz) py += Math.sign(ty - py);
    else pz += Math.sign(tz - pz);
    stamp(px, py, pz);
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

function buildCamelProfile() {
  return anatomicalProfile([
    { z: -26, cy: 50.0, rx: 4.0, ryTop: 5.0, ryBot: 5.5, station: ANATOMY_STATIONS.muscular_croup },
    { z: -21, cy: 49.5, rx: 8.6, ryTop: 9.0, ryBot: 9.6, station: ANATOMY_STATIONS.muscular_croup },
    { z: -13, cy: 49.0, rx: 10.6, ryTop: 10.8, ryBot: 11.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -2, cy: 48.0, rx: 11.8, ryTop: 11.6, ryBot: 13.0, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 9, cy: 47.5, rx: 12.2, ryTop: 12.0, ryBot: 13.6, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 18, cy: 48.2, rx: 11.2, ryTop: 12.2, ryBot: 13.2, station: ANATOMY_STATIONS.withers_crest },
    { z: 25, cy: 48.5, rx: 8.8, ryTop: 9.6, ryBot: 10.4, station: ANATOMY_STATIONS.chest_keel },
    { z: 29, cy: 47.5, rx: 5.6, ryTop: 6.4, ryBot: 7.0, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function makeCoatShader(pal) {
  return (x, y, z, v) => {
    if (v < -0.56) return { color: pal.coatBelly(x, y, z), mat: 'fur' };
    if (v > 0.64 && z >= -18 && z <= 20) return { color: pal.humpWool(x, y, z), mat: 'fur' };
    if (z <= -14 && v > 0.2) return { color: pal.coatMain(x, y, z), mat: 'fur' };
    if (v > 0.25) return { color: pal.coatLight(x, y, z), mat: 'fur' };
    if (v < -0.18) return { color: pal.coatDark(x, y, z), mat: 'fur' };
    return { color: pal.coatMain(x, y, z), mat: 'fur' };
  };
}

function drawCamelFoot(point, cx, cz, pal) {
  // Iconic broad two-toed cushioned desert foot pad grounded firmly at y = 0..1 (LOD1 safe!)
  for (let y = 0; y <= 4; y += 1) {
    const t = y / 4;
    const rx = 4.2 - 1.3 * t;
    const rzF = 4.8 - 1.6 * t;
    const rzB = 3.8 - 1.1 * t;
    for (let z = Math.floor(cz - rzB); z <= Math.ceil(cz + rzF); z += 1) {
      const dz = z - cz;
      const rz = dz >= 0 ? rzF : rzB;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
        const dx = x - cx;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.04) continue;
        // Subtle front toe cleft
        if (dz > rzF * 0.52 && Math.abs(dx) < 0.8 && y <= 2) continue;
        const isNail = dz > rzF * 0.66 && y <= 1 && Math.abs(dx) >= 1;
        const col = y === 0
          ? (isNail ? pal.padSole(x, y, z) : pal.padSole(x, y, z))
          : y <= 2
            ? (isNail ? pal.tuftDark(x, y, z) : pal.padCallus(x, y, z))
            : pal.coatDark(x, y, z);
        point(x, y, z, col, 'fur');
      }
    }
  }
}

function sculptCamelLegClean(part, s, side, front, pal, profile) {
  const tag = (front ? 'F' : 'B') + side;
  const zBase = front ? 16 : -17;
  const xHip = s * 8;
  const bodyCy = profile(zBase).cy;
  const hip = [xHip, Math.round(bodyCy - (front ? 6 : 5)), zBase];
  const knee = front ? [xHip, 22, zBase + 1] : [xHip, 22, zBase - 3];
  const xLo = evenLo(s < 0 ? -15 : 1);
  const xHi = s < 0 ? -1 : 15;

  part(
    `leg_${tag}_upper`,
    front ? 'chest' : 'hips',
    hip,
    [xLo, evenLo(16), evenLo(zBase - 9)],
    [xHi, 48, zBase + 9],
    ({ limb, sweep, point }) => {
      limb(
        [
          { x: hip[0], y: hip[1] + 2, z: hip[2], rxLat: 4.5, rxMed: 3.9, rFront: 4.7, rBack: 5.0 },
          { x: hip[0], y: 31, z: zBase + (front ? 0.5 : -1.2), rxLat: 3.3, rxMed: 3.0, rFront: 3.4, rBack: 3.6 },
          { x: knee[0], y: knee[1] - 1, z: knee[2], rxLat: 2.8, rxMed: 2.6, rFront: 3.0, rBack: 3.0 },
        ],
        (x, y, z) => ({
          color: y > 34 ? pal.coatMain(x, y, z) : pal.coatDark(x, y, z),
          mat: 'fur',
        }),
        { sideSign: s, capStart: true, capEnd: true }
      );
      if (front) {
        sweep(
          [
            { x: knee[0], y: knee[1] + 1, z: knee[2] + 2.2, rx: 2.3, ry: 2.4 },
            { x: knee[0], y: knee[1] - 1, z: knee[2] + 2.6, rx: 1.9, ry: 1.9 },
          ],
          (x, y, z) => ({ color: pal.padCallus(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      } else {
        for (let y = 20; y <= 27; y += 1) {
          point(knee[0], y, knee[2] - 2, pal.coatDark(knee[0], y, knee[2] - 2), 'fur');
        }
      }
    }
  );

  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    knee,
    [xLo, 0, evenLo(zBase - 9)],
    [xHi, 26, zBase + 9],
    ({ limb, point }) => {
      limb(
        [
          { x: knee[0], y: knee[1] + 2, z: knee[2], rxLat: 2.7, rxMed: 2.5, rFront: 2.8, rBack: 2.8 },
          { x: knee[0], y: 12, z: zBase + (front ? 0.2 : -1.0), rxLat: 2.2, rxMed: 2.0, rFront: 2.2, rBack: 2.4 },
          { x: xHip, y: 4, z: zBase, rxLat: 2.5, rxMed: 2.3, rFront: 2.6, rBack: 2.5 },
        ],
        (x, y, z) => ({
          color: y <= 7 ? pal.padCallus(x, y, z) : pal.coatDark(x, y, z),
          mat: 'fur',
        }),
        { sideSign: s, capStart: true, capEnd: true }
      );
      drawCamelFoot(point, xHip, zBase, pal);
    }
  );
}

function drawAmphora(point, cx, cy, cz, sideSign, pal) {
  // Plump terracotta spice-amphora tilted slightly outward, fused firmly against saddle pad!
  for (let dy = -9; dy <= 11; dy += 1) {
    const y = cy + dy;
    let r = 2.0;
    if (dy <= -7) r = 2.8 + (dy + 9) * 0.8; // tapered foot base
    else if (dy <= 1) r = 4.4 + Math.sin(((dy + 7) / 8) * Math.PI * 0.65) * 1.3; // swelling amphora belly
    else if (dy <= 5) r = 5.2 - (dy - 1) * 0.85; // shoulder taper
    else if (dy <= 8) r = 1.9; // slender neck
    else if (dy === 9) r = 2.7; // flared ceramic lip rim
    else r = 1.5; // spice cork stopper

    const tiltX = sideSign * (dy * 0.08);
    const acx = cx + tiltX;
    for (let z = Math.floor(cz - r - 0.5); z <= Math.ceil(cz + r + 0.5); z += 1) {
      for (let x = Math.floor(acx - r - 0.5); x <= Math.ceil(acx + r + 0.5); x += 1) {
        const d = Math.hypot(x - acx, z - cz);
        if (d > r + 0.15) continue;
        if (dy >= 10) {
          point(x, y, z, dy === 11 ? pal.tasselRed : pal.corkStop, 'tile');
        } else if (dy === 9) {
          point(x, y, z, pal.clayRim(x, y, z), 'tile');
        } else if (dy === -1 || dy === -2) {
          point(x, y, z, pal.clayBandGold(x, y, z), 'tile');
        } else if (dy === 1 || dy === -4) {
          point(x, y, z, pal.clayBandBlue(x, y, z), 'tile');
        } else if (dy <= -5 || d < r * 0.45) {
          point(x, y, z, pal.clayDark(x, y, z), 'tile');
        } else {
          point(x, y, z, pal.clayMain(x, y, z), 'tile');
        }
      }
    }
  }
  // Twin curved terracotta amphora handles (6-connected on Z front/rear flanks)
  for (const dzSign of [-1, 1]) {
    const hzBase = cz + dzSign * 2;
    const hzOut = cz + dzSign * 4;
    const hx = Math.round(cx + sideSign * 0.55);
    drawBridge(point, hx, cy + 8, hzBase, hx, cy + 7, hzOut, 'tile', (x, y, z) => pal.clayRim(x, y, z));
    drawBridge(point, hx, cy + 7, hzOut, hx, cy + 3, hzOut + dzSign, 'tile', (x, y, z) => pal.clayDark(x, y, z));
    drawBridge(point, hx, cy + 3, hzOut + dzSign, hx, cy + 2, hzBase + dzSign, 'tile', (x, y, z) => pal.clayDark(x, y, z));
  }
}

export function buildCaravanDromedaryCamelVisual(ctx = {}) {
  const form = ctx.look?.form || 'crimson_saffron';
  const pal = form === 'indigo_amber' ? P_ROYAL : P_BASE;
  const profile = buildCamelProfile();
  const coatShade = makeCoatShader(pal);

  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: CAMEL_LIMITS,
  });
  const part = createAnatomicalSculptor(r);

  // 1. Hips (1 draw: 'fur')
  part(
    'hips',
    'root',
    [0, 49, -15],
    [evenLo(-14), evenLo(32), evenLo(-28)],
    [14, 64, -4],
    ({ loft, plug }) => {
      plug(profile, -9, 1, 0.45, () => ({ color: pal.coatDark(0, 49, -9), mat: 'fur' }), 2);
      loft(profile, -25, -8, coatShade, { capStart: true, capEnd: false });
    }
  );

  // 2. Spine + proud single camel hump + crimson-saffron blanket ('fabric') + twin terracotta amphorae ('tile') -> 3 draws
  part(
    'spine',
    'hips',
    [0, 48, 0],
    [evenLo(-28), evenLo(26), evenLo(-16)],
    [28, 82, 18],
    ({ loft, plug, point }) => {
      plug(profile, -9, -1, 0.45, () => ({ color: pal.coatDark(0, 49, -9), mat: 'fur' }), 2);
      plug(profile, 14, 1, 0.45, () => ({ color: pal.coatDark(0, 48, 14), mat: 'fur' }), 2);
      loft(profile, -10, 15, coatShade, { capStart: false, capEnd: false });

      // Proud single dromedary fat hump fused cleanly onto spine (`z = -10..11`, peak y = 76)
      for (let z = -10; z <= 11; z += 1) {
        const nz = (z - 0.5) / 10.5;
        const hProfile = Math.max(0, 1 - nz * nz);
        const hHeight = 16 * Math.pow(hProfile, 0.85);
        const rxH = Math.max(3, 8.8 * Math.pow(hProfile, 0.55));
        const baseY = 58;
        const peakY = Math.round(baseY + hHeight);
        for (let y = baseY - 2; y <= peakY; y += 1) {
          const vH = (y - baseY) / Math.max(1, hHeight);
          const taper = Math.max(0.28, 1 - Math.max(0, vH) * 0.58);
          const w = Math.round(rxH * taper);
          for (let x = -w; x <= w; x += 1) {
            const col = y >= peakY - 2 ? pal.humpWool(x, y, z) : pal.coatMain(x, y, z);
            point(x, y, z, col, 'fur');
          }
        }
      }

      // Belly girth cinch straps wrapping continuously around barrel (`z = -6, +6`)
      for (const gz of [-6, 6]) {
        const sec = profile(gz);
        drawFusedRing(point, sec, gz, 0.7, 'fur', (sx, sy) => (Math.abs(sx) <= 2 && sy < sec.cy ? pal.ropeMain : pal.leatherStrap));
      }

      // Crimson-saffron patterned woven caravan saddle-blanket ('fabric') draping tightly over hump base & flanks
      for (let z = -12; z <= 13; z += 1) {
        const sec = profile(Math.max(-10, Math.min(13, z)));
        const dropY = 39;
        for (let x = -14; x <= 14; x += 1) {
          const u = x / (sec.rx + 1.4);
          if (Math.abs(u) > 1.02) continue;
          const archY = Math.round(sec.cy + (sec.ryTop + 2.2) * Math.sqrt(Math.max(0.08, 1 - u * u * 0.74)));
          const isHem = z === -12 || z === 13;
          const isGoldBand = z === -10 || z === 11 || Math.abs(x) >= 11;
          const isDiamond = Math.abs(((Math.abs(x) + Math.abs(z)) % 6) - 3) === 0;
          const pickColor = (px, py, pz) => {
            if (isHem) return pal.blanketDark(px, py, pz);
            if (isGoldBand) return pal.blanketSaffron(px, py, pz);
            if (Math.abs(z) <= 2) return pal.blanketIndigo(px, py, pz);
            if (isDiamond) return pal.blanketCream(px, py, pz);
            return pal.blanketMain(px, py, pz);
          };
          // Only cover lower/flank saddle skirt around hump so hump wool crowns visibly above!
          if (Math.abs(x) >= 5 || Math.abs(z) >= 8) {
            point(x, archY, z, pickColor(x, archY, z), 'fabric');
            point(x, archY - 1, z, pal.blanketDark(x, archY - 1, z), 'fabric');
          }
          if (Math.abs(u) > 0.76) {
            const s = x < 0 ? -1 : 1;
            for (let y = dropY; y <= archY; y += 1) {
              const yNorm = (y - sec.cy) / (sec.ryTop + 1.6);
              const wx = s * Math.round((sec.rx + 1.3) * Math.sqrt(Math.max(0.18, 1 - yNorm * yNorm * 0.56)));
              const stripe = y === dropY || y === dropY + 2
                ? pal.blanketSaffron(wx, y, z)
                : y === dropY + 1
                  ? pal.blanketIndigo(wx, y, z)
                  : ((Math.abs(y - 48) + Math.abs(z)) % 5 === 0)
                    ? pal.blanketSaffron(wx, y, z)
                    : (z === -12 || z === 13)
                      ? pal.blanketDark(wx, y, z)
                      : pal.blanketMain(wx, y, z);
              point(wx, y, z, stripe, 'fabric');
              point(wx - s, y, z, pal.blanketDark(wx - s, y, z), 'fabric');
            }
            // Decorative hanging fringe tassels anchored flush to lower blanket edge
            if (z % 3 === 0) {
              const dropNorm = (dropY - sec.cy) / (sec.ryTop + 1.6);
              const tx = s * Math.round((sec.rx + 1.3) * Math.sqrt(Math.max(0.18, 1 - dropNorm * dropNorm * 0.56)));
              point(tx, dropY - 1, z, pal.blanketSaffron(tx, dropY - 1, z), 'fabric');
              point(tx, dropY - 2, z, z % 6 === 0 ? pal.blanketMain(tx, dropY - 2, z) : pal.blanketCream(tx, dropY - 2, z), 'fabric');
            }
          }
        }
      }

      // Twin wooden pack-saddle arch bows cradling front & rear of hump ('fur' draw with warm wood tone)
      for (const az of [-8, 9]) {
        for (let x = -11; x <= 11; x += 1) {
          const yBow = Math.round(67 - (x * x) * 0.08);
          point(x, yBow, az, pal.woodTree, 'fur');
          point(x, yBow - 1, az, pal.woodTree, 'fur');
          point(x, yBow + 1, az, Math.abs(x) <= 2 ? pal.brassMid(x, yBow + 1, az) : pal.leatherStrap, 'fur');
        }
        // Solid vertical saddle-tree struts fusing straight into flank pads & amphorae mounts
        for (const s of [-1, 1]) {
          drawBridge(point, s * 11, 57, az, s * 13, 52, az, 'fur', () => pal.woodTree, 1);
        }
      }
      // Longitudinal side cargo rails bridging front & rear saddle arches
      for (const s of [-1, 1]) {
        drawBridge(point, s * 12, 54, -9, s * 12, 54, 10, 'fur', () => pal.woodTree, 1);
        drawBridge(point, s * 12, 48, -9, s * 12, 48, 10, 'fur', () => pal.leatherStrap, 1);
      }

      // Twin lashed terracotta spice-amphorae ('tile') fused snugly onto side pack-rails!
      for (const s of [-1, 1]) {
        const ax = s * 16.5;
        const ay = 52;
        const az = 0;
        drawAmphora(point, ax, ay, az, s, pal);
        // Solid leather/rope bolster pads connecting amphora inner wall straight into blanket!
        for (let dy = -6; dy <= 4; dy += 1) {
          for (let dz = -3; dz <= 3; dz += 1) {
            for (let ix = 11; ix <= 15; ix += 1) {
              point(s * ix, ay + dy, az + dz, Math.abs(dz) === 2 ? pal.leatherStrap : pal.ropeDark, 'fur');
            }
          }
        }
        // Braided hemp criss-cross lashing ropes wrapping tightly around amphora belly & neck into saddle arch!
        drawBridge(point, s * 11, 60, -8, s * 22, 55, -2, 'fur', (x, y, z) => ((x + y + z) & 1) === 0 ? pal.ropeMain : pal.ropeDark);
        drawBridge(point, s * 11, 60, 9, s * 22, 55, 2, 'fur', (x, y, z) => ((x + y + z) & 1) === 0 ? pal.ropeMain : pal.ropeDark);
        drawBridge(point, s * 22, 55, -2, s * 22, 55, 2, 'fur', () => pal.ropeMain);
        drawBridge(point, s * 12, 59, -6, s * 18, 60, 0, 'fur', () => pal.ropeMain);
        drawBridge(point, s * 12, 59, 6, s * 18, 60, 0, 'fur', () => pal.ropeMain);
        drawBridge(point, s * 12, 46, -5, s * 21, 47, 0, 'fur', () => pal.ropeDark);
        drawBridge(point, s * 12, 46, 5, s * 21, 47, 0, 'fur', () => pal.ropeDark);
        // Trailing crimson saffron rope tassel tied to side amphora handle
        drawBridge(point, s * 18, 52, 5, s * 19, 44, 6, 'fabric', (x, y) => y < 47 ? pal.blanketSaffron(x, y, 6) : pal.blanketMain(x, y, 6));
      }
    }
  );

  // 3. Chest (1 draw: 'fur') + breast-collar & tufted wool chest patch
  part(
    'chest',
    'spine',
    [0, 48, 16],
    [evenLo(-15), evenLo(30), evenLo(8)],
    [15, 65, 32],
    ({ loft, plug, point }) => {
      plug(profile, 14, -1, 0.45, () => ({ color: pal.coatDark(0, 48, 14), mat: 'fur' }), 2);
      plug(profile, 26, 1, 0.45, () => ({ color: pal.coatDark(0, 48, 26), mat: 'fur' }), 2);
      loft(profile, 12, 28, coatShade, { capStart: false, capEnd: true });

      // Braided crimson-leather breast collar wrapping front sternum back toward saddle-arch
      drawFusedRing(point, profile(23), 23, 0.7, 'fur', (sx, sy) => (Math.abs(sx) <= 2 ? pal.brassBright(sx, sy, 23) : pal.tasselRed));
      for (const s of [-1, 1]) {
        drawBridge(point, s * 10, 50, 23, s * 12, 54, 10, 'fur', () => pal.leatherStrap);
        // Decorative wool tassel on shoulder collar
        drawBridge(point, s * 10, 48, 24, s * 11, 42, 25, 'fur', (x, y) => y <= 44 ? pal.brassBright(x, y, 25) : pal.tasselRed);
      }
      // Shaggy front brisket pad/tuft
      for (let y = 37; y <= 43; y += 1) {
        for (let x = -3; x <= 3; x += 1) {
          if (Math.abs(x) + Math.abs(y - 40) <= 5) {
            point(x, y, 27, pal.tuftDark(x, y, 27), 'fur');
          }
        }
      }
    }
  );

  // 4. Neck (sweeping proud S-curve camel neck + shaggy dewlap + flared BRASS neck bell!) -> 2 draws ('fur' + 'brass')
  part(
    'neck',
    'chest',
    [0, 48, 22],
    [evenLo(-12), evenLo(30), evenLo(20)],
    [12, 84, 46],
    ({ sweep, point }) => {
      sweep(
        [
          { x: 0, y: 49.0, z: 22.0, rx: 7.4, ry: 7.8 },
          { x: 0, y: 45.5, z: 29.0, rx: 6.4, ry: 7.0 },
          { x: 0, y: 50.5, z: 36.0, rx: 5.8, ry: 6.2 },
          { x: 0, y: 63.0, z: 39.5, rx: 5.2, ry: 5.6 },
          { x: 0, y: 74.0, z: 40.5, rx: 4.8, ry: 5.2 },
          { x: 0, y: 80.5, z: 40.5, rx: 4.6, ry: 4.9 },
        ],
        (x, y, z) => ({
          color: z >= 34 && y <= 50 ? pal.coatDark(x, y, z) : y >= 72 ? pal.coatLight(x, y, z) : pal.coatMain(x, y, z),
          mat: 'fur',
        }),
        { capStart: true, capEnd: true }
      );
      // Shaggy wool ridge along throat underside & upper crest
      for (let z = 25; z <= 38; z += 1) {
        const drop = z <= 33 ? 38 : 41;
        for (let y = drop; y <= 46; y += 1) {
          point(0, y, z, pal.tuftDark(0, y, z), 'fur');
          point(-1, y + 1, z, pal.humpWool(-1, y + 1, z), 'fur');
          point(1, y + 1, z, pal.humpWool(1, y + 1, z), 'fur');
        }
      }
      // Thick braided crimson/leather bell collar hugging lower neck curve (`z = 32..34`)
      for (let a = 0; a < Math.PI * 2; a += 0.14) {
        const cx = Math.round(Math.sin(a) * 6.8);
        const cy = Math.round(49.5 + Math.cos(a) * 7.2);
        const cz = 33;
        point(cx, cy, cz, pal.tasselRed, 'fur');
        point(cx, cy, cz + 1, pal.leatherStrap, 'fur');
        point(cx, cy, cz - 1, pal.ropeMain, 'fur');
      }
      // Solid brass bail loop fused straight into collar bottom -> **flared brass caravan neck bell** (`brass` material!)
      for (let y = 38; y <= 43; y += 1) {
        for (const bx of [-1, 0, 1]) {
          if (Math.abs(bx) === 1 && y === 43) continue;
          point(bx, y, 34, bx === 0 ? pal.brassBright(bx, y, 34) : pal.brassMid(bx, y, 34), 'brass');
          point(bx, y, 33, pal.brassDark(bx, y, 33), 'brass');
        }
      }
      for (let dy = 0; dy <= 4; dy += 1) {
        const by = 38 - dy;
        const r = dy === 0 ? 1.5 : dy <= 2 ? 2.4 : 3.2;
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
          for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 1) {
            const d = Math.hypot(dx, dz);
            if (d > r + 0.15) continue;
            // Hollow bell mouth at very bottom with brass clapper dot
            if (dy === 4 && d < r - 0.8 && !(dx === 0 && dz === 0)) continue;
            const col = dx === 0 && dz === 0 && dy >= 3
              ? pal.bellClapper
              : dy === 4 || dy === 1
                ? pal.brassBright(dx, by, 34 + dz)
                : pal.brassMid(dx, by, 34 + dz);
            point(dx, by, 34 + dz, col, 'brass');
          }
        }
      }
      // Looping braided guide-reins running down neck sides toward chest harness
      for (const s of [-1, 1]) {
        drawBridge(point, s * 5, 76, 42, s * 6, 62, 41, 'fur', () => pal.ropeMain);
        drawBridge(point, s * 6, 62, 41, s * 7, 50, 34, 'fur', () => pal.ropeMain);
        drawBridge(point, s * 7, 50, 34, s * 6, 48, 23, 'fur', () => pal.ropeDark);
      }
    }
  );

  // 5. Head (noble camel Roman nose, overhanging brow, 2-vox amber eyes, fuzzy ears, braided rope bridle!) -> 1 draw: 'fur'
  part(
    'head',
    'neck',
    [0, 80, 41],
    [evenLo(-12), evenLo(72), evenLo(36)],
    [12, 96, 64],
    ({ sweep, point, clear }) => {
      sweep(
        [
          { x: 0, y: 81.5, z: 39.5, rx: 4.8, ry: 5.0 },
          { x: 0, y: 84.5, z: 45.0, rx: 5.8, ry: 5.6 },
          { x: 0, y: 85.2, z: 50.5, rx: 4.6, ry: 4.9 },
          { x: 0, y: 83.2, z: 56.5, rx: 3.9, ry: 4.1 },
          { x: 0, y: 81.5, z: 60.5, rx: 3.6, ry: 3.6 },
        ],
        (x, y, z) => ({
          color: z >= 58 ? pal.muzzleDark(x, y, z) : y >= 87 ? pal.coatLight(x, y, z) : pal.coatMain(x, y, z),
          mat: 'fur',
        }),
        { capStart: true, capEnd: true }
      );
      // Roman bridge hump & split camel upper lip + recessed nostrils
      point(0, 88, 50, pal.coatLight(0, 88, 50), 'fur');
      point(0, 88, 51, pal.coatLight(0, 88, 51), 'fur');
      point(0, 87, 52, pal.coatLight(0, 87, 52), 'fur');
      for (const s of [-1, 1]) {
        point(s * 2, 82, 61, pal.nostril, 'fur');
        point(s * 2, 83, 60, pal.nostril, 'fur');
        point(s * 1, 79, 61, pal.muzzleDark(s, 79, 61), 'fur');
      }
      point(0, 79, 61, pal.nostril, 'fur'); // characteristic camel cleft lip groove

      // Fuzzy wool crown tuft (`y = 89..91`)
      for (let x = -3; x <= 3; x += 1) {
        for (let z = 42; z <= 47; z += 1) {
          point(x, 89, z, pal.humpWool(x, 89, z), 'fur');
          if (Math.abs(x) <= 2 && z >= 43 && z <= 46) point(x, 90, z, pal.tuftDark(x, 90, z), 'fur');
        }
      }

      // Small rounded fuzzy camel ears set high on crown (top y = 93 -> ~2.07m total height!)
      for (const s of [-1, 1]) {
        sweep(
          [
            { x: s * 4.5, y: 87.5, z: 42.0, rx: 1.8, ry: 1.8 },
            { x: s * 6.5, y: 91.5, z: 41.5, rx: 1.5, ry: 1.5 },
            { x: s * 6.8, y: 93.0, z: 41.5, rx: 1.1, ry: 1.0 },
          ],
          (x, y, z) => ({ color: y >= 92 ? pal.tuftDark(x, y, z) : pal.coatDark(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }

      // Overhanging desert brow & 2-vox deep warm amber lateral eyes with white catchlight
      for (const s of [-1, 1]) {
        for (let z = 45; z <= 49; z += 1) {
          point(s * 5, 86, z, pal.coatLight(s * 5, 86, z), 'fur');
          point(s * 6, 86, z, pal.coatDark(s * 6, 86, z), 'fur');
          clear(s * 6, 84, z);
          clear(s * 6, 85, z);
        }
        for (const ex of [s * 4, s * 5]) {
          point(ex, 84, 46, pal.eyeIris, 'eye_cornea');
          point(ex, 84, 47, pal.eyeDark, 'eye_cornea');
          point(ex, 84, 48, pal.eyeAmber, 'eye_cornea');
          point(ex, 85, 46, pal.eyeDark, 'eye_cornea');
          point(ex, 85, 47, pal.eyeGlint, 'eye_cornea');
          point(ex, 85, 48, pal.eyeDark, 'eye_cornea');
        }
      }

      // Braided rope bridle (noseband, cheek straps, browband, brass ornament boss & crimson tassel!)
      for (let y = 79; y <= 88; y += 1) {
        for (const s of [-1, 1]) {
          if (y >= 80 && y <= 87) {
            point(s * 4, y, 54, (y & 1) === 0 ? pal.ropeMain : pal.tasselRed, 'fur');
            point(s * 4, y, 55, pal.ropeDark, 'fur');
          }
        }
      }
      for (let x = -4; x <= 4; x += 1) {
        point(x, 87, 54, pal.ropeMain, 'fur');
        point(x, 79, 54, pal.ropeDark, 'fur');
        // Browband across forehead with bright brass disc accent
        point(x, 88, 46, Math.abs(x) <= 1 ? pal.brassBright(x, 88, 46) : pal.tasselRed, 'fur');
      }
      for (const s of [-1, 1]) {
        drawBridge(point, s * 4, 82, 54, s * 5, 81, 44, 'fur', (x, y, z) => ((x + z) & 1) === 0 ? pal.ropeMain : pal.ropeDark);
        drawBridge(point, s * 5, 81, 44, s * 5, 76, 42, 'fur', () => pal.ropeMain);
        // Brass cheek ring anchored straight through cheek strap at x=±4
        point(s * 4, 80, 52, pal.brassDark(s * 4, 80, 52), 'fur');
        point(s * 4, 81, 52, pal.brassMid(s * 4, 81, 52), 'fur');
        point(s * 5, 80, 52, pal.brassBright(s * 5, 80, 52), 'fur');
        point(s * 5, 81, 52, pal.brassMid(s * 5, 81, 52), 'fur');
      }
      // Small crimson wool tassel beneath chin ring
      drawBridge(point, 0, 78, 54, 0, 74, 54, 'fur', (x, y) => y <= 75 ? pal.blanketSaffron(x, y, 54) : pal.tasselRed);
    }
  );

  // 6. Tail (tail_0 -> tail_1, hanging slender tufted camel tail, 2 draws: 'fur')
  part(
    'tail_0',
    'hips',
    [0, 50, -24],
    [evenLo(-6), evenLo(36), evenLo(-36)],
    [6, 56, -20],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 49.5, z: -22.5, rx: 2.8, ry: 2.8 },
          { x: 0, y: 45.0, z: -28.0, rx: 1.9, ry: 2.0 },
          { x: 0, y: 39.0, z: -31.5, rx: 1.5, ry: 1.5 },
        ],
        (x, y, z) => ({ color: pal.coatDark(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
  );

  part(
    'tail_1',
    'tail_0',
    [0, 39, -31],
    [evenLo(-6), evenLo(24), evenLo(-38)],
    [6, 42, -26],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 39.0, z: -31.5, rx: 1.5, ry: 1.5 },
          { x: 0, y: 32.0, z: -33.0, rx: 2.2, ry: 2.2 },
          { x: 0, y: 27.0, z: -33.5, rx: 1.3, ry: 1.3 },
        ],
        (x, y, z) => ({ color: y <= 34 ? pal.tuftDark(x, y, z) : pal.coatDark(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
  );

  // 7. Four tall desert padded legs (8 draws: 'fur')
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    sculptCamelLegClean(part, s, side, true, pal, profile);
    sculptCamelLegClean(part, s, side, false, pal, profile);
  }

  const handle = r.complete();
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.52, y: 0, z: -0.76 }),
  max: Object.freeze({ x: 0.52, y: 2.07, z: 1.42 }),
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
    tag: 'caravan_mount_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.48, y: 0, z: -0.68 }),
      max: Object.freeze({ x: 0.48, y: 1.98, z: 1.32 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.18 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'mount.seat', parentBoneId: 'spine', position: Object.freeze({ x: 0, y: 0.6, z: 0.04 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'pack.left', parentBoneId: 'spine', position: Object.freeze({ x: -0.36, y: 0.1, z: 0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'pack.right', parentBoneId: 'spine', position: Object.freeze({ x: 0.36, y: 0.1, z: 0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
]);

export const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 112,
  maxVertices: 6000,
  declaredVertices: 5800,
  maxDrawCalls: 3,
  declaredDrawCalls: 3,
  sharedMaterialKeys: Object.freeze(['fur', 'fabric', 'tile', 'brass', 'eye_cornea']),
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
  azimuthDeg: 38,
  elevationDeg: 20,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.84,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['fur']),
  secondaryMaterialIds: Object.freeze(['fabric']),
  fixedMaterialIds: Object.freeze(['brass']),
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
      level: 2,
      maxHp: 56,
      ac: 12,
      speed: 11.0,
      abilities: { STR: 16, DEX: 10, CON: 15, INT: 2, WIS: 11, CHA: 6 },
      actions: ['hoof_kick'],
      xpReward: 100,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildCaravanDromedaryCamelVisual({ look: variant.look });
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
  subBiomes: Object.freeze([BIOME_ID, 'red_mesa']),
  tags: Object.freeze(['fauna', 'mount', 'pack_beast', 'caravan', 'quadruped', 'desert', 'camel', BIOME_ID]),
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
    sizeTier: 'large_caravan_mount',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    heightMeters: 2.07,
    bodyLengthMeters: 2.29,
    liveRigDrawCalls: 18,
    cargoSlots: 4,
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
  buildVisual: buildCaravanDromedaryCamelVisual,
  build: buildCaravanDromedaryCamelVisual,
});

export default ASSET_ENTRY;
