/**
 * @file src/content/packs/fauna/regional_mounts_and_packbeasts/mnt_stp_armored_steppe_steed.js
 * Steppe Nomad Armored Warhorse (`mnt_stp_armored_steppe_steed`).
 * Biome targets: `steppe_grassland` / `windscar_prairie`.
 * Target silhouette: ~2.25m long x ~1.85m tall agile steppe warhorse sporting
 * riveted leather-and-lacquer chest barding, high wooden nomad saddle,
 * braided mane tassels, forged chamfron brow-plate, and strapped quiver holster.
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

export const ASSET_ID = 'mnt_stp_armored_steppe_steed';
export const BIOME_ID = 'steppe_grassland';
export const VOXEL_SIZE_METERS = 0.020;

const ASSET_NAME_ZH = '披甲草原战马';
const ASSET_NAME_EN = 'Armored Steppe Nomad Steed';
const ASSET_LORE_ZH =
  '草原游牧汗国驯养的披甲骏马，胸前披挂铆钉皮革朱漆鳞甲胸铠，背配高鞍桥木质游牧马鞍与箭囊挂套，编结鬃毛点缀绯红松石丝穗。';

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
      lashHex: '#1f1612',
      eyelidHex: '#5a3b26',
    },
    mouth: {
      bone: 'head',
      lipHex: '#33251e',
      backingHex: '#1c120d',
    },
    overlays: {
      eyeGlow01: 0.14,
      eyeGlowHex: '#dfa952',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0.04, 0.1]),
      max: Object.freeze([-0.08, 0.1, 0.18]),
    }),
    center: Object.freeze([-0.11, 0.07, 0.14]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'HorizontalRect',
    irisHex: '#8d5326',
    eyelidHex: '#4f3220',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.08, 0.04, 0.1]),
      max: Object.freeze([0.14, 0.1, 0.18]),
    }),
    center: Object.freeze([0.11, 0.07, 0.14]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'HorizontalRect',
    irisHex: '#8d5326',
    eyelidHex: '#4f3220',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.46, 0.28, 0.14]),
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
  attackStyle: 'hoof_kick',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'graze',
  strideHz: 1.85,
  sway: 0.036,
  lateral: 0.014,
  counter: 0.046,
  tailLag: 0.92,
  crestLag: 0.3,
  breathHz: 0.44,
  breath: 0.008,
  curiosity: 0.14,
  windup: 0.42,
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
      at: Object.freeze([0, Number((-2 * VOXEL_SIZE_METERS).toFixed(5)), Number((20 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'spine',
      at: Object.freeze([0, Number((17 * VOXEL_SIZE_METERS).toFixed(5)), Number((1 * VOXEL_SIZE_METERS).toFixed(5))]),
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

const STEED_LIMITS = Object.freeze({
  hips: jointLimits('hips', true, { rx: [-0.22, 0.22], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.36 }),
  spine: jointLimits('spine', false, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.26 }),
  chest: jointLimits('chest', false, { rx: [-0.18, 0.18], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.3 }),
  neck: jointLimits('neck', false, { rx: [-0.46, 0.78], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.96 }),
  head: jointLimits('head', false, { rx: [-0.4, 0.62], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.84 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.46], ry: [-0.44, 0.44], rz: [-0.26, 0.26], bend: 0.6 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.5], ry: [-0.48, 0.48], rz: [-0.28, 0.28], bend: 0.64 }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'steppe_steed_bay_crimson_lacquer',
    look: Object.freeze({ rank: 'cavalry', form: 'crimson_lacquer', biome: BIOME_ID }),
    summaryZh: '栗棕朱漆草原战马：铆钉革漆胸铠、高桥木质游牧马鞍、松石绯红鬃穗与侧挂箭囊',
  }),
  Object.freeze({
    id: 'steppe_steed_dun_cobalt_khan',
    look: Object.freeze({ rank: 'khan_guard', form: 'cobalt_lacquer', biome: BIOME_ID }),
    summaryZh: '灰褐青漆汗卫骏马：背线黑纹战驹、钴蓝金铆鳞甲胸铠与雕纹木鞍',
  }),
]);

const P_BASE = Object.freeze({
  coatMain: paint('fur', 0x8f4e27),
  coatLight: paint('fur', 0xb26d3d),
  coatDark: paint('fur', 0x5c2f15),
  coatBelly: paint('fur', 0xc28a58),
  maneBlack: paint('fur', 0x1d1614),
  maneBrown: paint('fur', 0x36261f),
  pointDark: paint('fur', 0x241914),
  blazeWhite: 0xf2ece0,
  sockWhite: 0xe6decb,
  muzzleDark: paint('fur', 0x2b2220),
  nostril: 0x140f0e,
  hoofWall: 0x26211e,
  hoofRim: 0x453b35,
  hoofShoe: 0x767f8c,
  eyeDark: 0x1a100c,
  eyeAmber: 0xb56d2c,
  eyeGlint: 0xf4eee4,
  lacquerMain: paint('metal', 0x8c1e1b, { variance: 0.03 }),
  lacquerDark: paint('metal', 0x541110, { variance: 0.03 }),
  leatherPlate: paint('metal', 0x4a2f1d, { variance: 0.03 }),
  steelRim: paint('metal', 0x8a95a6, { variance: 0.03 }),
  steelDark: paint('metal', 0x3d4450, { variance: 0.03 }),
  brassBoss: 0xd9a841,
  turquoise: 0x2c9c9a,
  crimsonSilk: 0xc42f2a,
  goldSilk: 0xe0aa38,
  feltBase: paint('fur', 0x8d2420),
  feltBorder: 0xde9f2e,
  feltInner: 0x266d78,
  leatherStrap: 0x3d2415,
  woodMain: paint('timber', 0x824c28, { variance: 0.04 }),
  woodDark: paint('timber', 0x522e18, { variance: 0.04 }),
  woodTrim: paint('timber', 0xd6a43e, { variance: 0.03 }),
  arrowShaft: 0xd8c39b,
  arrowFletch: 0xc7342e,
});

const P_KHAN = Object.freeze({
  ...P_BASE,
  coatMain: paint('fur', 0x9b8262),
  coatLight: paint('fur', 0xbfa581),
  coatDark: paint('fur', 0x594734),
  coatBelly: paint('fur', 0xccb898),
  lacquerMain: paint('metal', 0x1e4a73, { variance: 0.03 }),
  lacquerDark: paint('metal', 0x122c47, { variance: 0.03 }),
  feltBase: paint('fur', 0x1c3f63),
  crimsonSilk: 0x329fa3,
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

function buildSteedProfile() {
  return anatomicalProfile([
    { z: -30, cy: 52.0, rx: 4.5, ryTop: 5.8, ryBot: 6.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -24, cy: 52.5, rx: 10.6, ryTop: 11.4, ryBot: 11.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -15, cy: 52.0, rx: 12.2, ryTop: 12.6, ryBot: 12.6, station: ANATOMY_STATIONS.muscular_croup },
    { z: -3, cy: 50.8, rx: 11.6, ryTop: 11.8, ryBot: 13.6, station: ANATOMY_STATIONS.tucked_flank },
    { z: 8, cy: 50.5, rx: 12.6, ryTop: 12.8, ryBot: 15.2, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 18, cy: 51.0, rx: 12.4, ryTop: 16.0, ryBot: 15.4, station: ANATOMY_STATIONS.withers_crest },
    { z: 25, cy: 51.5, rx: 10.4, ryTop: 13.0, ryBot: 13.6, station: ANATOMY_STATIONS.chest_keel },
    { z: 30, cy: 51.0, rx: 6.4, ryTop: 8.6, ryBot: 9.0, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function makeHorseShader(pal) {
  return (x, y, z, v) => {
    if (v > 0.72 && Math.abs(x) <= 2 && z >= -26 && z <= 22) return { color: pal.maneBlack(x, y, z), mat: 'fur' };
    if (v < -0.58) return { color: pal.coatBelly(x, y, z), mat: 'fur' };
    if (v > 0.25) return { color: pal.coatLight(x, y, z), mat: 'fur' };
    if (v < -0.2) return { color: pal.coatDark(x, y, z), mat: 'fur' };
    return { color: pal.coatMain(x, y, z), mat: 'fur' };
  };
}

function drawEquineHoof(point, cx, cz, pal) {
  // Multi-zone equine pastern + coronet + angled keratin hoof wall + iron U-shoe flush at y = 0..1
  for (let y = 0; y <= 5; y += 1) {
    const ht = y / 5;
    const rx = 3.2 - 0.55 * ht;
    const rF = 3.9 - 0.9 * ht;
    const rB = 2.8 - 0.25 * ht;
    const centerZ = cz + (1 - ht) * 0.8;
    for (let z = Math.floor(centerZ - rB - 1); z <= Math.ceil(centerZ + rF + 1); z += 1) {
      const dz = z - centerZ;
      const rz = dz >= 0 ? rF : rB;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const rho = Math.hypot(dx / rx, dz / rz);
        if (rho > 1.02) continue;
        if (y === 0) {
          point(x, y, z, rho > 0.62 && dz > -rB * 0.6 ? pal.hoofShoe : pal.hoofWall, 'fur');
        } else if (y === 5) {
          point(x, y, z, pal.hoofRim, 'fur');
        } else {
          point(x, y, z, y === 1 ? pal.hoofShoe : pal.hoofWall, 'fur');
        }
      }
    }
  }
}

function sculptSteedLeg(part, s, side, front, pal, profile) {
  const tag = (front ? 'F' : 'B') + side;
  const zBase = front ? 18 : -19;
  const xHip = s * 8;
  const bodyCy = profile(zBase).cy;
  const hip = [xHip, Math.round(bodyCy - (front ? 7 : 5)), zBase];
  const knee = front ? [xHip, 22, zBase + 1] : [xHip, 22, zBase - 3];
  const xLo = evenLo(s < 0 ? -14 : 2);
  const xHi = s < 0 ? -2 : 14;

  part(
    `leg_${tag}_upper`,
    front ? 'chest' : 'hips',
    hip,
    [xLo, evenLo(16), evenLo(zBase - 9)],
    [xHi, 50, zBase + 9],
    ({ limb, sweep, point }) => {
      limb(
        [
          { x: hip[0], y: hip[1] + 2, z: hip[2], rxLat: 4.8, rxMed: 4.2, rFront: 5.0, rBack: 5.5 },
          { x: hip[0], y: 31, z: zBase + (front ? 0.5 : -1.5), rxLat: 3.4, rxMed: 3.0, rFront: 3.6, rBack: 3.9 },
          { x: knee[0], y: knee[1] - 1, z: knee[2], rxLat: 2.8, rxMed: 2.6, rFront: 2.9, rBack: 3.0 },
        ],
        (x, y, z) => ({
          color: y > 32 ? pal.coatMain(x, y, z) : pal.coatDark(x, y, z),
          mat: 'fur',
        }),
        { sideSign: s, capStart: true, capEnd: true }
      );
      if (!front) {
        sweep(
          [
            { x: hip[0], y: hip[1] - 2, z: hip[2] - 2.5, rx: 3.8, ry: 3.8 },
            { x: knee[0], y: knee[1] + 1, z: knee[2] - 1.5, rx: 2.3, ry: 2.3 },
          ],
          (x, y, z) => ({ color: pal.coatDark(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }
      // Subtle dark steppe dorsal leg guard band
      for (let dz = -2; dz <= 2; dz += 1) {
        point(xHip + s * 3, 27, zBase + dz, pal.pointDark(xHip, 27, zBase + dz), 'fur');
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
          { x: knee[0], y: knee[1] + 2, z: knee[2], rxLat: 2.6, rxMed: 2.4, rFront: 2.7, rBack: 2.8 },
          { x: knee[0], y: 12, z: zBase + (front ? 0.2 : -1.0), rxLat: 2.2, rxMed: 2.0, rFront: 2.2, rBack: 2.5 },
          { x: xHip, y: 5, z: zBase, rxLat: 2.4, rxMed: 2.2, rFront: 2.5, rBack: 2.6 },
        ],
        (x, y, z) => ({
          color: y <= 10 ? (y >= 6 ? pal.sockWhite : pal.pointDark(x, y, z)) : pal.pointDark(x, y, z),
          mat: 'fur',
        }),
        { sideSign: s, capStart: true, capEnd: true }
      );
      // Feathered steppe fetlock tuft behind ankle
      for (let y = 5; y <= 9; y += 1) {
        point(xHip, y, zBase - 3, pal.maneBlack(xHip, y, zBase - 3), 'fur');
      }
      drawEquineHoof(point, xHip, zBase, pal);
    }
  );
}

export function buildArmoredSteppeSteedVisual(ctx = {}) {
  const form = ctx.look?.form || 'crimson_lacquer';
  const pal = form === 'cobalt_lacquer' ? P_KHAN : P_BASE;
  const profile = buildSteedProfile();
  const coatShade = makeHorseShader(pal);

  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: STEED_LIMITS,
  });
  const part = createAnatomicalSculptor(r);

  // 1. Hips (1 draw: 'fur') + decorative crupper strap
  part(
    'hips',
    'root',
    [0, 52, -16],
    [evenLo(-15), evenLo(36), evenLo(-32)],
    [15, 68, -4],
    ({ loft, plug, point }) => {
      plug(profile, -9, 1, 0.48, () => ({ color: pal.coatDark(0, 52, -9), mat: 'fur' }), 2);
      loft(profile, -29, -8, coatShade, { capStart: true, capEnd: false });
      // Leather crupper strap with brass bosses running down croup toward tail dock
      drawBridge(point, 0, 64, -9, 0, 57, -27, 'fur', (x, y, z) => (z % 4 === 0 ? pal.brassBoss : pal.leatherStrap), 1);
      for (const s of [-1, 1]) {
        drawBridge(point, s * 10, 59, -9, s * 8, 56, -24, 'fur', (x, y, z) => (z % 5 === 0 ? pal.brassBoss : pal.leatherStrap));
      }
    }
  );

  // 2. Spine + steppe felt blanket ('fur') + HIGH WOODEN NOMAD SADDLE & QUIVER HOLSTER ('timber') -> 2 draws
  part(
    'spine',
    'hips',
    [0, 51, 0],
    [evenLo(-24), evenLo(30), evenLo(-16)],
    [24, 80, 16],
    ({ loft, plug, point }) => {
      plug(profile, -9, -1, 0.48, () => ({ color: pal.coatDark(0, 51, -9), mat: 'fur' }), 2);
      plug(profile, 12, 1, 0.48, () => ({ color: pal.coatDark(0, 51, 12), mat: 'fur' }), 2);
      loft(profile, -10, 13, coatShade, { capStart: false, capEnd: false });

      // Thick girth cinch straps hugging barrel tightly
      for (const gz of [-4, 6]) {
        drawFusedRing(point, profile(gz), gz, 0.6, 'fur', () => pal.leatherStrap);
      }

      // Patterned crimson-and-gold felt nomad saddle blanket ('fur')
      for (let z = -10; z <= 10; z += 1) {
        const sec = profile(z);
        const dropY = 43;
        for (let x = -14; x <= 14; x += 1) {
          const u = x / (sec.rx + 1.2);
          if (Math.abs(u) > 1.02) continue;
          const archY = Math.round(sec.cy + (sec.ryTop + 1.3) * Math.sqrt(Math.max(0.08, 1 - u * u * 0.78)));
          const isBorder = z === -10 || z === 10 || Math.abs(x) >= 11;
          const col = isBorder ? pal.feltBorder : (Math.abs(z) <= 2 ? pal.feltInner : pal.feltBase(x, archY, z));
          point(x, archY, z, col, 'fur');
          point(x, archY - 1, z, pal.leatherStrap, 'fur');
          if (Math.abs(u) > 0.78) {
            const s = x < 0 ? -1 : 1;
            for (let y = dropY; y <= archY; y += 1) {
              const yNorm = (y - sec.cy) / (sec.ryTop + 1.2);
              const wx = s * Math.round((sec.rx + 1.1) * Math.sqrt(Math.max(0.2, 1 - yNorm * yNorm * 0.56)));
              const stripe = y === dropY || y === dropY + 2
                ? pal.feltBorder
                : y === dropY + 1
                  ? pal.feltInner
                  : z === -10 || z === 10
                    ? pal.feltBorder
                    : pal.feltBase(wx, y, z);
              point(wx, y, z, stripe, 'fur');
              point(wx - s, y, z, pal.leatherStrap, 'fur');
            }
          }
        }
      }

      // **High wooden nomad saddle** ('timber'): tall steeply pitched front bow & high rear cantle!
      for (let z = -8; z <= 9; z += 1) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop + 1);
        if (z >= -8 && z <= -6) {
          // Tall carved curved rear cantle (`y -> 73`)
          const h = z === -7 ? 9 : 7;
          for (let x = -8; x <= 8; x += 1) {
            const cTop = topY + h - Math.round((x * x) / 14);
            for (let y = topY - 1; y <= cTop; y += 1) {
              const isTrim = y === cTop || Math.abs(x) === 8;
              point(x, y, z, isTrim ? pal.woodTrim(x, y, z) : pal.woodMain(x, y, z), 'timber');
            }
          }
        } else if (z >= 6 && z <= 9) {
          // Steeply-pitched high wooden nomad front pommel bow (`y -> 75`)
          const h = z === 7 || z === 8 ? 11 : 7;
          for (let x = -7; x <= 7; x += 1) {
            const pTop = topY + h - Math.round((x * x) / 11);
            for (let y = topY - 1; y <= pTop; y += 1) {
              const isTrim = y === pTop || Math.abs(x) === 7 || (Math.abs(x) <= 1 && y === pTop - 2);
              point(x, y, z, isTrim ? pal.woodTrim(x, y, z) : pal.woodMain(x, y, z), 'timber');
            }
          }
        } else {
          // Curved wooden saddle bars + deep red-leather contoured seat cushion
          for (let x = -7; x <= 7; x += 1) {
            const sY = topY + 2 + Math.round((x * x) / 28);
            point(x, sY, z, Math.abs(x) >= 6 ? pal.woodDark(x, sY, z) : pal.feltBase(x, sY, z), Math.abs(x) >= 6 ? 'timber' : 'fur');
            point(x, sY - 1, z, pal.woodMain(x, sY - 1, z), 'timber');
          }
        }
      }

      // Hanging stirrup leathers + forged iron stirrups fused straight onto saddle bars
      for (const s of [-1, 1]) {
        drawBridge(point, s * 10, 62, 1, s * 15, 43, 1, 'timber', () => pal.woodDark(s * 14, 50, 1));
        for (let z = -1; z <= 3; z += 1) {
          point(s * 15, 43, z, pal.woodTrim(s * 15, 43, z), 'timber');
          point(s * 15, 40, z, pal.woodTrim(s * 15, 40, z), 'timber');
          if (z === -1 || z === 3) {
            point(s * 15, 41, z, pal.woodDark(s * 15, 41, z), 'timber');
            point(s * 15, 42, z, pal.woodDark(s * 15, 42, z), 'timber');
          }
        }
        point(s * 14, 43, 1, pal.woodDark(s * 14, 43, 1), 'timber');
      }

      // **Strapped nomad quiver holster** on right rear flank (`+X`, `z = -12..-2`, `timber` + arrows!)
      for (let t = 0; t <= 16; t += 1) {
        const qx = 15 + Math.round(t * 0.08);
        const qy = 47 + t;
        const qz = -11 + Math.round(t * 0.48);
        const r = t < 2 ? 1.8 : t < 14 ? 2.4 : 2.7;
        for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 1) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
            if (dx * dx + dz * dz > r * r + 0.25) continue;
            const isRim = t === 16 || t === 15 || t === 6 || t === 11;
            const col = isRim ? pal.woodTrim(qx + dx, qy, qz + dz) : pal.woodDark(qx + dx, qy, qz + dz);
            point(qx + dx, qy, qz + dz, col, 'timber');
          }
        }
        // Solid leather mounting strap bridging quiver directly onto saddle flank!
        if (t === 4 || t === 11) {
          drawBridge(point, 12, qy, qz, qx, qy, qz, 'timber', () => pal.woodTrim(13, qy, qz), 1);
        }
      }
      // 5 Feathered steppe arrows fanned cleanly out the quiver mouth (`y = 63..71`)
      const arrowOffsets = [[-1, 0, 1], [0, -1, 0], [1, 0, 2], [0, 1, 1], [0, 0, 2]];
      for (const [adx, adz, extraH] of arrowOffsets) {
        const bx = 16 + adx;
        const bz = -3 + adz;
        const topY = 69 + extraH;
        drawBridge(point, bx, 63, bz, bx + adx, topY, bz + 2, 'timber', (x, y) => (y >= topY - 2 ? pal.arrowFletch : pal.arrowShaft));
      }
    }
  );

  // 3. Chest + **riveted leather-and-lacquer chest barding** ('forged_metal') -> 2 draws
  part(
    'chest',
    'spine',
    [0, 51, 16],
    [evenLo(-18), evenLo(32), evenLo(8)],
    [18, 72, 36],
    ({ loft, plug, point }) => {
      plug(profile, 12, -1, 0.48, () => ({ color: pal.coatDark(0, 51, 12), mat: 'fur' }), 2);
      plug(profile, 26, 1, 0.48, () => ({ color: pal.coatDark(0, 51, 26), mat: 'fur' }), 2);
      loft(profile, 11, 28, coatShade, { capStart: false, capEnd: true });

      // Riveted leather-and-lacquer lamellar chest barding wrapping broad front breast & shoulders (`forged_metal`)
      for (let z = 13; z <= 29; z += 1) {
        const sec = profile(Math.min(30, z));
        for (let y = 37; y <= 60; y += 1) {
          const yNorm = (y - sec.cy) / (sec.ryTop + 1.4);
          if (Math.abs(yNorm) > 0.88) continue;
          const bodyX = Math.round((sec.rx + 1.1) * Math.sqrt(Math.max(0.18, 1 - yNorm * yNorm * 0.72)));
          for (const s of [-1, 1]) {
            const wx = s * bodyX;
            const isRim = y === 37 || y === 60 || z === 13 || z === 29;
            const isScaleRow = (y % 4 === 0);
            const isRivet = (z % 4 === 0) && ((y - 1) % 4 === 0);
            const col = isRivet
              ? pal.brassBoss
              : isRim
                ? pal.steelRim(wx, y, z)
                : isScaleRow
                  ? pal.steelDark(wx, y, z)
                  : ((Math.floor(y / 4) & 1) === 0 ? pal.lacquerMain(wx, y, z) : pal.leatherPlate(wx, y, z));
            point(wx, y, z, col, 'forged_metal');
            point(wx - s, y, z, pal.lacquerDark(wx - s, y, z), 'forged_metal');
          }
        }
      }
      // Front curved breastplate shield (`z = 29..32`) with turquoise-and-gold nomad sun-boss
      for (let y = 40; y <= 57; y += 1) {
        for (let x = -9; x <= 9; x += 1) {
          if (Math.abs(x) * 1.1 + Math.abs(y - 48.5) > 12.5) continue;
          const distBoss = Math.hypot(x, y - 49);
          const isRim = Math.abs(x) >= 8 || y === 40 || y === 57;
          const col = distBoss < 2.1
            ? pal.turquoise
            : distBoss < 3.4
              ? pal.brassBoss
              : isRim
                ? pal.steelRim(x, y, 31)
                : ((y % 3 === 0) ? pal.leatherPlate(x, y, 30) : pal.lacquerMain(x, y, 30));
          point(x, y, 30, col, 'forged_metal');
          point(x, y, 29, pal.lacquerDark(x, y, 29), 'forged_metal');
          if (distBoss < 3.4) point(x, y, 31, col, 'forged_metal');
        }
      }
      // Scalloped hanging lower fringe tabs anchored directly onto breastplate bottom (`y = 35..42`)
      for (let x = -8; x <= 8; x += 2) {
        const yTopTab = Math.min(43, Math.round(41 + Math.max(0, Math.abs(x) - 4)));
        for (let y = 37; y <= yTopTab; y += 1) {
          for (let z = 25; z <= 29; z += 1) {
            point(x, y, z, pal.lacquerDark(x, y, z), 'forged_metal');
          }
        }
        point(x, 36, 29, pal.lacquerMain(x, 36, 29), 'forged_metal');
        point(x, 35, 29, pal.brassBoss, 'forged_metal');
        point(x, 36, 28, pal.lacquerDark(x, 36, 28), 'forged_metal');
      }
      // Solid leather shoulder straps linking barding straight up to saddle bow
      for (const s of [-1, 1]) {
        drawBridge(point, s * 10, 58, 17, s * 11, 61, 10, 'fur', () => pal.leatherStrap);
      }
    }
  );

  // 4. Neck (muscular arched steppe stallion neck + braided mane + crimson/turquoise silk tassels!) -> 1 draw: 'fur'
  part(
    'neck',
    'chest',
    [0, 56, 23],
    [evenLo(-12), evenLo(48), evenLo(16)],
    [12, 88, 46],
    ({ sweep, point }) => {
      sweep(
        [
          { x: 0, y: 55.0, z: 22.0, rx: 8.6, ry: 9.8 },
          { x: 0, y: 65.0, z: 29.5, rx: 7.4, ry: 8.6 },
          { x: 0, y: 74.5, z: 36.5, rx: 6.4, ry: 7.2 },
          { x: 0, y: 80.5, z: 40.5, rx: 5.8, ry: 6.0 },
        ],
        (x, y, z) => ({
          color: y >= 72 ? pal.coatLight(x, y, z) : pal.coatMain(x, y, z),
          mat: 'fur',
        }),
        { capStart: true, capEnd: true }
      );
      // Thick braided dark mane crest along top curve + hanging crimson & turquoise silk braid tassels!
      const manePts = [
        [0, 67, 22], [0, 72, 26], [0, 77, 30], [0, 82, 34], [0, 85, 38], [0, 86, 41],
      ];
      for (let i = 0; i < manePts.length; i += 1) {
        const [mx, my, mz] = manePts[i];
        const next = manePts[Math.min(manePts.length - 1, i + 1)];
        drawBridge(point, mx, my, mz, next[0], next[1], next[2], 'fur', (x, y, z) => ((y + z) & 1) === 0 ? pal.maneBlack(x, y, z) : pal.maneBrown(x, y, z), 1);
        // Hanging side braid plaits + colorful steppe silk tassel beads protruding cleanly on neck flank!
        const dropLen = 6 + (i % 3);
        const beadCol = i % 2 === 0 ? pal.crimsonSilk : pal.turquoise;
        drawBridge(point, mx + 2, my, mz, mx + 8, my - dropLen, mz - 1, 'fur', (x, y) => {
          if (y <= my - dropLen + 1) return pal.goldSilk;
          if (y <= my - dropLen + 3) return beadCol;
          return pal.maneBlack(x, y, mz);
        }, 1);
      }
      // Bridle leather reins looping gracefully from neck crest down to saddle bow
      for (const s of [-1, 1]) {
        drawBridge(point, s * 5, 76, 39, s * 7, 66, 28, 'fur', () => pal.leatherStrap);
        drawBridge(point, s * 7, 66, 28, s * 8, 60, 18, 'fur', () => pal.leatherStrap);
      }
    }
  );

  // 5. Head (noble steppe skull + 2-vox eyes + pricked ears + forged chamfron brow-plate & bit!) -> 2 draws ('fur' + 'forged_metal')
  part(
    'head',
    'neck',
    [0, 80, 41],
    [evenLo(-12), evenLo(68), evenLo(36)],
    [12, 94, 64],
    ({ sweep, point, clear }) => {
      sweep(
        [
          { x: 0, y: 80.5, z: 40.0, rx: 6.0, ry: 6.2 },
          { x: 0, y: 81.5, z: 46.5, rx: 5.8, ry: 6.0 },
          { x: 0, y: 79.0, z: 52.5, rx: 4.5, ry: 4.8 },
          { x: 0, y: 76.5, z: 58.0, rx: 3.7, ry: 3.9 },
          { x: 0, y: 75.0, z: 61.5, rx: 3.1, ry: 3.2 },
        ],
        (x, y, z) => ({
          color: z >= 59 ? pal.muzzleDark(x, y, z) : (Math.abs(x) <= 1 && y >= 81 && z >= 46 && z <= 58) ? pal.blazeWhite : pal.coatMain(x, y, z),
          mat: 'fur',
        }),
        { capStart: true, capEnd: true }
      );
      // Forehead star tuft + nostrils
      point(0, 85, 49, pal.blazeWhite, 'fur');
      for (const s of [-1, 1]) {
        point(s * 2, 76, 61, pal.nostril, 'fur');
        // Sleek pricked steppe ears (top y = 92 -> 1.84m!)
        sweep(
          [
            { x: s * 3.8, y: 85.0, z: 41.5, rx: 1.8, ry: 1.8 },
            { x: s * 4.8, y: 89.5, z: 42.5, rx: 1.3, ry: 1.4 },
            { x: s * 5.0, y: 92.0, z: 43.2, rx: 0.8, ry: 0.8 },
          ],
          (x, y, z) => ({ color: y >= 90 ? pal.maneBlack(x, y, z) : pal.coatDark(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }
      // 2-vox deep lateral eyes with white catchlight
      for (const s of [-1, 1]) {
        for (let z = 45; z <= 49; z += 1) {
          clear(s * 6, 82, z);
          clear(s * 6, 83, z);
        }
        for (const ex of [s * 4, s * 5]) {
          point(ex, 82, 46, pal.eyeAmber, 'eye_cornea');
          point(ex, 82, 47, pal.eyeDark, 'eye_cornea');
          point(ex, 82, 48, pal.eyeAmber, 'eye_cornea');
          point(ex, 83, 46, pal.eyeDark, 'eye_cornea');
          point(ex, 83, 47, pal.eyeGlint, 'eye_cornea');
          point(ex, 83, 48, pal.eyeDark, 'eye_cornea');
        }
      }

      // **Forged nomad chamfron brow-plate** (`forged_metal`) smoothly sloping down nasal bridge with brass center sun-boss!
      for (let z = 43; z <= 58; z += 1) {
        const w = z <= 49 ? 4 : z <= 54 ? 3 : 2;
        const yTop = Math.round(87.2 - (z - 43) * 0.42);
        for (let x = -w; x <= w; x += 1) {
          const isBoss = z >= 46 && z <= 48 && Math.abs(x) <= 1;
          const isEdge = Math.abs(x) === w || z === 43 || z === 58;
          const col = isBoss ? pal.brassBoss : isEdge ? pal.steelRim(x, yTop, z) : pal.lacquerMain(x, yTop, z);
          point(x, yTop, z, col, 'forged_metal');
          point(x, yTop - 1, z, pal.steelDark(x, yTop - 1, z), 'forged_metal');
          if (z >= 45 && z <= 56) point(x, yTop - 2, z, pal.steelDark(x, yTop - 2, z), 'forged_metal');
        }
      }
      // Bridle bit rings & cheek straps ('forged_metal' + leather)
      for (const s of [-1, 1]) {
        drawBridge(point, s * 4, 80, 56, s * 5, 80, 44, 'fur', () => pal.leatherStrap);
        drawBridge(point, s * 5, 80, 44, s * 5, 76, 40, 'fur', () => pal.leatherStrap);
        point(s * 4, 75, 57, pal.brassBoss, 'forged_metal');
        point(s * 5, 75, 57, pal.steelRim(s * 5, 75, 57), 'forged_metal');
        point(s * 4, 74, 57, pal.steelDark(s * 4, 74, 57), 'forged_metal');
      }
      for (let x = -4; x <= 4; x += 1) {
        point(x, 73, 56, pal.steelDark(x, 73, 56), 'forged_metal');
        point(x, 79, 57, pal.leatherStrap, 'fur');
      }
      // Forelock tassel plume in crimson silk
      drawBridge(point, 0, 88, 43, 0, 91, 44, 'fur', () => pal.crimsonSilk, 1);
    }
  );

  // 6. Flowing dark horsehair tail (tail_0 -> tail_1, 2 draws: 'fur')
  part(
    'tail_0',
    'hips',
    [0, 56, -27],
    [evenLo(-6), evenLo(36), evenLo(-44)],
    [6, 62, -24],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 56.0, z: -26.5, rx: 3.0, ry: 3.2 },
          { x: 0, y: 54.0, z: -34.0, rx: 3.4, ry: 3.6 },
          { x: 0, y: 45.0, z: -40.0, rx: 3.8, ry: 4.0 },
        ],
        (x, y, z) => ({ color: (x + z) % 3 === 0 ? pal.maneBrown(x, y, z) : pal.maneBlack(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
  );

  part(
    'tail_1',
    'tail_0',
    [0, 45, -40],
    [evenLo(-7), evenLo(20), evenLo(-50)],
    [7, 48, -36],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 45.0, z: -40.0, rx: 3.8, ry: 4.0 },
          { x: 0, y: 34.0, z: -44.5, rx: 4.2, ry: 4.4 },
          { x: 0, y: 23.0, z: -47.5, rx: 2.8, ry: 3.0 },
        ],
        (x, y, z) => ({
          color: (y === 28 || y === 29)
            ? pal.goldSilk
            : y < 28
              ? pal.crimsonSilk
              : ((y + z) % 3 === 0 ? pal.maneBrown(x, y, z) : pal.maneBlack(x, y, z)),
          mat: 'fur',
        }),
        { capStart: true, capEnd: true }
      );
    }
  );

  // 7. Four agile steppe legs (8 draws: 'fur')
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    sculptSteedLeg(part, s, side, true, pal, profile);
    sculptSteedLeg(part, s, side, false, pal, profile);
  }

  const handle = r.complete();
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.38, y: 0, z: -1.0 }),
  max: Object.freeze({ x: 0.38, y: 1.86, z: 1.28 }),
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
      min: Object.freeze({ x: -0.35, y: 0, z: -0.88 }),
      max: Object.freeze({ x: 0.35, y: 1.78, z: 1.18 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.1, z: 0.18 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'mount.seat', parentBoneId: 'spine', position: Object.freeze({ x: 0, y: 0.34, z: 0.02 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'back.quiver', parentBoneId: 'spine', position: Object.freeze({ x: 0.32, y: 0.18, z: -0.14 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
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
  sharedMaterialKeys: Object.freeze(['fur', 'forged_metal', 'timber', 'eye_cornea']),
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
  secondaryMaterialIds: Object.freeze(['forged_metal']),
  fixedMaterialIds: Object.freeze(['timber']),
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
      level: 3,
      maxHp: 62,
      ac: 14,
      speed: 14.5,
      abilities: { STR: 16, DEX: 13, CON: 14, INT: 2, WIS: 12, CHA: 7 },
      actions: ['hoof_kick'],
      xpReward: 150,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildArmoredSteppeSteedVisual({ look: variant.look });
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
  tags: Object.freeze(['fauna', 'mount', 'warhorse', 'caravan', 'quadruped', 'steppe', 'nomad', 'steppe_grassland', 'windscar_prairie']),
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
    heightMeters: 1.86,
    bodyLengthMeters: 2.24,
    liveRigDrawCalls: 18,
    cargoSlots: 2,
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
  buildVisual: buildArmoredSteppeSteedVisual,
  build: buildArmoredSteppeSteedVisual,
});

export default ASSET_ENTRY;
