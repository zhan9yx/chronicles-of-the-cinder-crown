/**
 * @file src/content/packs/fauna/armored_war_mounts_and_steeds/crt_desert_armored_dune_camel_charger.js
 * Desert Armored Dune Camel Charger (`crt_desert_armored_dune_camel_charger`).
 * Biome: `amber_canyon_badlands` | Polity: `neutral_steppe_nomad_khanate` (`vs = 0.03m`).
 *
 * Towering desert caravan & oasis armored camel mount (7 solid bones, 13 live drawCalls):
 * - Sun-bleached golden-ochre dromedary barrel with tall muscular hump (`fur`),
 *   draped crimson-and-turquoise tasseled saddle-blanket (`fabric`) hugging flanks.
 * - Ornate high-arched brass saddle-frame cradling the hump (`brass`, `saddleSocket`),
 *   strapped rolled caravan travel packs (`timber`), and hanging **brass neck bells**
 *   suspended along a crimson halter collar (`fabric`, `brass`).
 * - Graceful S-curved camel neck, proud Roman muzzle, brass brow armor & symmetric
 *   even-aligned warm amber eyes (`eye_cornea`).
 * - Tall dune-runner legs with dark knee pads & flared two-toed sandy hooves at y = 0..2.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  VOXEL_SIZE_METERS,
  anatomicalProfile,
  buildWarMountEntry,
  buildWarMountRig,
  createBoneAlignedSaddleSocket,
  hash3,
} from './warMountsRigKit.js';

export const ASSET_ID = 'crt_desert_armored_dune_camel_charger';
export const BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'fabric', 'brass', 'timber', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'camelid_dromedary',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'CaravanWarMount',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.9, 0.64, 0.28]),
});

// head pivot [0, 38, 17]; eye R at x=4..5, y=60..61, z=30..31 -> exact L mirror x=-6..-5
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-6 * VS, 22 * VS, 13 * VS]),
      max: Object.freeze([-4 * VS, 24 * VS, 15 * VS]),
    }),
    center: Object.freeze([-5 * VS, 23 * VS, 14 * VS]),
    facing: Object.freeze([-0.82, 0.0, 0.57]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#d48d2a',
    eyelidHex: '#59422c',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([4 * VS, 22 * VS, 13 * VS]),
      max: Object.freeze([6 * VS, 24 * VS, 15 * VS]),
    }),
    center: Object.freeze([5 * VS, 23 * VS, 14 * VS]),
    facing: Object.freeze([0.82, 0.0, 0.57]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#d48d2a',
    eyelidHex: '#59422c',
    nocturnal: false,
  }),
]);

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
  strideHz: 1.32,
  sway: 0.03,
  lateral: 0.016,
  counter: 0.028,
  tailLag: 0.65,
  crestLag: 0.24,
  breathHz: 0.36,
  breath: 0.008,
  curiosity: 0.2,
  windup: 0.4,
  strike: 0.16,
  recovery: 0.44,
});

const CAMEL_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.18, 0.18], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.26 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.56], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.78 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.38], ry: [-0.48, 0.48], rz: [-0.26, 0.26], bend: 0.58 }),
});

export const SADDLE_SOCKET = createBoneAlignedSaddleSocket(
  'torso',
  [0, 17 * VS, 1 * VS],
  Number((52 * VS).toFixed(4)),
  'Ornate arched brass dune-camel saddle frame rising above the hump and twin rolled travel packs.',
);

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'dune_camel_crimson_turquoise',
    look: Object.freeze({ form: 'crimson_turquoise', biome: BIOME_ID }),
    summaryZh: '荒漠赤绯松石战驼：金沙单峰骆驼、绯红松石流苏鞍毯、黄铜鞍架与颈间铜铃',
  }),
  Object.freeze({
    id: 'dune_camel_oasis_saffron',
    look: Object.freeze({ form: 'oasis_saffron', biome: 'desert_oasis' }),
    summaryZh: '绿洲藏红披甲骆驼：赤褐毛峰、靛青藏红织毯、亮铜面甲与成卷商旅木囊',
  }),
]);

const P_CRIMSON = Object.freeze({
  coatDark: paint('fur', 0x7a5733, { variance: 0.05 }),
  coatMid: paint('fur', 0xbd9058, { variance: 0.05 }),
  coatLight: paint('fur', 0xdec08a, { variance: 0.04 }),
  maneDark: paint('fur', 0x5c3c22, { variance: 0.05 }),
  kneePad: paint('fur', 0x4f3a2a, { variance: 0.04 }),
  clothCrimson: paint('silk', 0x992424, { variance: 0.04 }),
  clothDeep: paint('silk', 0x5e1416, { variance: 0.04 }),
  clothTurquoise: paint('silk', 0x228f94, { variance: 0.04 }),
  clothGold: 0xe3b84b,
  clothIvory: 0xe8dfc8,
  brassDark: paint('metal', 0x8a611c, { variance: 0.04 }),
  brassMid: paint('metal', 0xcf9b32, { variance: 0.04 }),
  brassLight: paint('metal', 0xf0c95e, { variance: 0.04 }),
  packWood: paint('timber', 0x6e4a2b, { variance: 0.05 }),
  packLight: paint('timber', 0x9c7246, { variance: 0.04 }),
  packDark: paint('timber', 0x4a2f1a, { variance: 0.04 }),
  hoofPad: 0x3b2d22,
  hoofNail: 0x1e1712,
  eyeIris: 0xd48d2a,
  eyePupil: 0x140e0a,
  eyeGlint: 0xfff3d4,
});

const P_OASIS = Object.freeze({
  ...P_CRIMSON,
  coatDark: paint('fur', 0x5c3f2a, { variance: 0.05 }),
  coatMid: paint('fur', 0x9c7048, { variance: 0.05 }),
  coatLight: paint('fur', 0xc79e72, { variance: 0.04 }),
  clothCrimson: paint('silk', 0xc46b1d, { variance: 0.04 }),
  clothDeep: paint('silk', 0x7d3d10, { variance: 0.04 }),
  clothTurquoise: paint('silk', 0x1e5c78, { variance: 0.04 }),
});

function buildCamelProfile() {
  return anatomicalProfile([
    { z: -22, cy: 36.0, rx: 4.8, ryTop: 5.8, ryBot: 5.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -15, cy: 36.6, rx: 8.8, ryTop: 10.6, ryBot: 8.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -8, cy: 36.4, rx: 9.8, ryTop: 15.8, ryBot: 9.4, station: ANATOMY_STATIONS.deep_ribcage, dorsalKeel: 0.22 },
    { z: 0, cy: 36.2, rx: 10.4, ryTop: 21.4, ryBot: 10.0, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.28 },
    { z: 8, cy: 36.4, rx: 10.2, ryTop: 16.2, ryBot: 10.0, station: ANATOMY_STATIONS.deep_ribcage, dorsalKeel: 0.22 },
    { z: 16, cy: 36.8, rx: 9.2, ryTop: 10.8, ryBot: 9.4, station: ANATOMY_STATIONS.withers_crest },
    { z: 22, cy: 36.2, rx: 6.4, ryTop: 7.4, ryBot: 7.4, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawCamelCushionedFoot(point, xStart, zCenter, pal) {
  // Broad flared two-toed sandy desert foot pad grounded 2 vox thick at y = 0..1
  for (let y = 0; y <= 4; y += 1) {
    for (let dz = -3; dz <= 4; dz += 1) {
      const zOk = y <= 1 ? (dz >= -3 && dz <= 4) : (dz >= -2 && dz <= 2);
      if (!zOk) continue;
      for (let dx = 0; dx <= 5; dx += 1) {
        const edgeX = dx === 0 || dx === 5;
        if (edgeX && Math.abs(dz) >= 3 && y <= 1) continue;
        if (y === 0 && dz === 4 && (dx === 2 || dx === 3)) continue;
        const col = y <= 1 ? (dz === 3 || dz === 4 ? pal.hoofNail : pal.hoofPad) : pal.coatDark;
        point(xStart + dx, y, zCenter + dz, col, 'fur');
      }
    }
  }
}

export function buildDesertDuneCamelVisual(ctx = {}) {
  const form = ctx.look?.form || 'crimson_turquoise';
  const pal = form === 'oasis_saffron' ? P_OASIS : P_CRIMSON;
  const profile = buildCamelProfile();

  return buildWarMountRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: CAMEL_LIMITS,
    materialKeys: MATERIAL_KEYS,
    saddleSocket: SADDLE_SOCKET,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Torso: pure bare dromedary barrel with organically blended single hump ('fur') ready for swappable saddles
      part('torso', 'root', [0, 35, 0], [-16, 16, -26], [16, 62, 26], 'fur', ({ loft, symEllipsoid }) => {
        loft(
          profile,
          -21,
          21,
          (x, y, z, v) => {
            // Smooth feathered gradient up the blended hump crest — zero abrupt color step
            const tuft = ((Math.imul(x, 73) ^ Math.imul(y, 131) ^ Math.imul(z, 197)) & 15) / 15;
            if (v > 0.78 && Math.abs(z) <= 10) {
              const crestW = (v - 0.78) / 0.22 + (tuft - 0.5) * 0.45;
              if (crestW > 0.72) return { color: pal.maneDark(x, y, z), mat: 'fur' };
              if (crestW > 0.36) return { color: pal.coatDark(x, y, z), mat: 'fur' };
            }
            if (v > 0.35) return { color: tuft > 0.68 ? pal.coatMid(x, y, z) : pal.coatLight(x, y, z), mat: 'fur' };
            if (v < -0.5) return { color: pal.coatDark(x, y, z), mat: 'fur' };
            return { color: pal.coatMid(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Shaggy chest callus pad protecting breastbone
        symEllipsoid(0, 29, 20, 4.6, 4.2, 3.8, pal.kneePad, 'fur');
      });

      // 2. Graceful S-curved camel neck + proud head + crimson halter + hanging brass neck bells + eyes = 4 draws
      part('head', 'torso', [0, 38, 17], [-10, 28, 10], [10, 74, 48], 'fur', ({ sweep, symPoint, symEyes, bridge, point }) => {
        // S-curved dipping & soaring dromedary neck
        sweep(
          [
            { x: 0, y: 37, z: 16, rx: 6.0, ry: 6.6 },
            { x: 0, y: 35, z: 23, rx: 4.8, ry: 5.8 },
            { x: 0, y: 44, z: 27, rx: 4.4, ry: 5.0 },
            { x: 0, y: 55, z: 28, rx: 4.0, ry: 4.6 },
            { x: 0, y: 62, z: 30, rx: 4.0, ry: 4.4 },
          ],
          (x, y, z) => ({
            color: z <= 25 && y <= 40 ? pal.maneDark(x, y, z) : (y >= 56 ? pal.coatLight(x, y, z) : pal.coatMid(x, y, z)),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
        // Dark tufted throat beard under chin & neck bend
        for (let y = 29; y <= 34; y += 1) {
          symPoint(0, y, 22, pal.maneDark, 'fur');
          symPoint(1, y, 23, pal.maneDark, 'fur');
        }

        // Proud Roman-arched camel skull & broad tapered muzzle
        sweep(
          [
            { x: 0, y: 63.0, z: 28.5, rx: 4.2, ry: 4.4 },
            { x: 0, y: 60.5, z: 34.0, rx: 3.4, ry: 3.8 },
            { x: 0, y: 58.0, z: 39.5, rx: 2.8, ry: 3.3 },
            { x: 0, y: 56.5, z: 43.0, rx: 2.5, ry: 2.8 },
          ],
          (x, y, z) => ({
            color: z >= 40 ? pal.coatDark(x, y, z) : (y >= 62 ? pal.coatLight(x, y, z) : pal.coatMid(x, y, z)),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
        symPoint(1, 57, 45, pal.hoofNail, 'fur');

        // Small rounded desert camel ears pinned aft of brow
        for (const s of [-1, 1]) {
          const ex = s < 0 ? -4 : 3;
          bridge(ex, 65, 28, s < 0 ? -6 : 5, 68, 25, 'fur', pal.coatDark, 1);
          point(s < 0 ? -5 : 4, 67, 26, pal.coatLight, 'fur');
        }

        // Crimson woven halter neck-collar & muzzle straps ('fabric')
        for (let px = 0; px <= 5; px += 1) {
          for (let y = 41; y <= 43; y += 1) {
            symPoint(px, y, 31, y === 42 ? pal.clothTurquoise : pal.clothCrimson, 'fabric');
            symPoint(px, y, 22, pal.clothDeep, 'fabric');
          }
        }
        for (let z = 22; z <= 31; z += 1) {
          symPoint(5, 42, z, z % 3 === 0 ? pal.clothGold : pal.clothCrimson, 'fabric');
          symPoint(4, 42, z, pal.clothDeep, 'fabric');
        }
        // Halter headstall straps wrapping muzzle & brow
        for (let px = 0; px <= 3; px += 1) {
          symPoint(px, 60, 39, pal.clothCrimson, 'fabric');
          symPoint(px, 59, 40, pal.clothTurquoise, 'fabric');
        }
        for (let z = 31; z <= 39; z += 1) {
          symPoint(3, 59, z, pal.clothCrimson, 'fabric');
        }

        // Prominent hanging **brass neck bells** suspended beneath throat collar ('brass')!
        for (const bx of [0, 3]) {
          const botY = bx === 0 ? 33 : 35;
          for (let y = 41; y >= botY; y -= 1) {
            const bellZ = bx === 0 ? 32 : 30;
            const flare = y <= botY + 2 ? 1 : 0;
            const rimCol = y === botY ? pal.brassLight : pal.brassMid;
            symPoint(bx, y, bellZ, rimCol, 'brass');
            symPoint(bx, y, bellZ - 1, pal.brassDark, 'brass');
            if (flare > 0) {
              symPoint(bx + 1, y, bellZ, pal.brassLight, 'brass');
              symPoint(bx + 1, y, bellZ - 1, pal.brassMid, 'brass');
              if (bx === 0 && y === botY) {
                symPoint(2, y, bellZ, pal.brassDark, 'brass');
                symPoint(0, y - 1, bellZ, pal.brassDark, 'brass');
              }
            }
          }
        }
        // Riveted brass forehead desert-armor plate & cheek guards
        for (let z = 28; z <= 37; z += 1) {
          const yTop = Math.round(67 - (z - 28) * 0.55);
          symPoint(0, yTop, z, z % 2 === 0 ? pal.brassLight : pal.brassMid, 'brass');
          symPoint(1, yTop, z, pal.brassMid, 'brass');
          symPoint(2, yTop - 1, z, pal.brassDark, 'brass');
        }
        symPoint(0, 68, 30, pal.brassLight, 'brass');
        symPoint(1, 68, 30, pal.brassMid, 'brass');

        // Symmetric even-aligned warm amber camel eyes (x R = 4..5, L = -6..-5, y=60..61, z=30..31)
        for (let y = 60; y <= 61; y += 1) {
          symPoint(3, y, 30, pal.coatDark, 'fur');
          symPoint(4, y, 29, pal.coatDark, 'fur');
          symPoint(5, y, 29, pal.coatDark, 'fur');
        }
        symEyes(4, 60, 30, pal.eyeIris, pal.eyeGlint, pal.eyePupil, 'eye_cornea');
      });

      // 3. Slender tufted desert camel tail ('fur', 1 draw)
      part('tail', 'torso', [0, 38, -21], [-6, 16, -34], [6, 42, -18], 'fur', ({ sweep }) => {
        sweep(
          [
            { x: 0, y: 38, z: -21, rx: 2.0, ry: 2.0 },
            { x: 0, y: 30, z: -26, rx: 2.0, ry: 2.0 },
            { x: 0, y: 21, z: -28, rx: 2.5, ry: 2.5 },
          ],
          (x, y, z) => ({ color: y <= 24 ? pal.maneDark(x, y, z) : pal.coatMid(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );
      });

      // 4-7. Tall dune-runner legs with dark calloused knee pads + flared two-toed sandy hooves at y = 0..1 ('fur', 4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 15], [false, -16]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xStart = s < 0 ? -12 : 6;
          const xCenter = xStart + 2.5;
          const pivotX = s < 0 ? -9 : 8;
          const xLo = s < 0 ? -14 : 4;
          const xHi = s < 0 ? -4 : 14;
          part(`leg_${tag}`, 'torso', [pivotX, 32, zBase], [xLo, 0, zBase - 8], [xHi, 40, zBase + 8], 'fur', ({ limb, point }) => {
            limb(
              [
                { x: xCenter, y: 36, z: zBase, rxLat: 3.9, rxMed: 3.5, rFront: 4.1, rBack: 4.2 },
                { x: xCenter, y: 21, z: zBase + (front ? 0.5 : -2.2), rxLat: 2.9, rxMed: 2.7, rFront: 3.1, rBack: 3.2 },
                { x: xCenter, y: 11, z: zBase + (front ? 0.0 : -1.5), rxLat: 2.4, rxMed: 2.3, rFront: 2.5, rBack: 2.6 },
                { x: xCenter, y: 3, z: zBase, rxLat: 2.3, rxMed: 2.3, rFront: 2.4, rBack: 2.5 },
              ],
              (x, y, z) => {
                // Dark calloused knee pad & subtle decorative woven crimson ankle wrap
                if (y >= 19 && y <= 23 && z >= zBase + 2) return { color: pal.kneePad(x, y, z), mat: 'fur' };
                if (y >= 9 && y <= 13) return { color: y === 11 ? pal.clothTurquoise : pal.clothCrimson(x, y, z), mat: 'fur' };
                return { color: y < 9 ? pal.coatDark(x, y, z) : pal.coatMid(x, y, z), mat: 'fur' };
              },
              { sideSign: s, capStart: true, capEnd: true },
            );
            // Fused sculpted knee-pad protrusion on front
            for (let dx = 1; dx <= 4; dx += 1) {
              for (let y = 19; y <= 22; y += 1) {
                point(xStart + dx, y, zBase + (front ? 3 : 1), pal.kneePad, 'fur');
              }
            }
            drawCamelCushionedFoot(point, xStart, zBase, pal);
          });
        }
      }
    },
  });
}

export function build(ctx = {}) {
  return buildDesertDuneCamelVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.42, y: 0, z: -1.14 }),
  max: Object.freeze({ x: 0.42, y: 2.1, z: 1.14 }),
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
    tag: 'war_mount_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.45, y: 0, z: -0.84 }),
      max: Object.freeze({ x: 0.45, y: 1.85, z: 1.26 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.56, z: 0.78 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  SADDLE_SOCKET,
]);

export const ASSET_ENTRY = buildWarMountEntry({
  id: ASSET_ID,
  name: '沙海披甲战驼',
  nameEn: 'Desert Armored Dune Camel Charger',
  lore: '穿越琥珀峡谷与荒漠商路的披甲战驼，背覆绯红松石流苏织毯与高耸黄铜鞍架，两侧绑缚成卷行军木囊，长颈悬垂鸣响铜铃。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['amber_canyon_badlands', 'desert_oasis'],
  tier: 3,
  sizeTier: 'armored_war_mount',
  voxelSizeMeters: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sharedMaterialKeys: ['fur', 'fabric', 'brass', 'timber'],
  declaredPrimitives: 116,
  declaredVertices: 5850,
  declaredDrawCalls: 3,
  tags: ['fauna', 'mount', 'dune_camel', 'amber_canyon_badlands', 'neutral_steppe_nomad_khanate', 'armored'],
  combatStats: {
    level: 3,
    maxHp: 116,
    ac: 14,
    speed: 13.0,
    abilities: { STR: 18, DEX: 12, CON: 17, INT: 3, WIS: 12, CHA: 10 },
    actions: ['dune_charge'],
    xpReward: 290,
  },
  saddleSocket: SADDLE_SOCKET,
  sockets: SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#241a12', eyelidHex: '#5e452e' },
    mouth: { bone: 'head', lipHex: '#3d2c1e', backingHex: '#1a120b' },
    overlays: { eyeGlow01: 0.14, eyeGlowHex: '#e6a642' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'fabric', secondary: 'brass', fixed: 'fur' },
  extraMeta: { heightMeters: 2.1, bodyLengthMeters: 2.31 },
  liveRigDrawCalls: 13,
  buildVisual: buildDesertDuneCamelVisual,
});

export default ASSET_ENTRY;
