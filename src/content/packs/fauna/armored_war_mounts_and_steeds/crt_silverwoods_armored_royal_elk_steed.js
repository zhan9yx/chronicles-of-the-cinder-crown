/**
 * @file src/content/packs/fauna/armored_war_mounts_and_steeds/crt_silverwoods_armored_royal_elk_steed.js
 * Silverwoods Armored Royal Elk Steed (`crt_silverwoods_armored_royal_elk_steed`).
 * Biome: `whispering_forest` | Polity: `concord_emerald_bough` (`vs = 0.03m`).
 *
 * Majestic elven royal forest elk mount (7 solid bones, 13 live drawCalls):
 * - Noble pale-birch silver-fawn stag body with dramatic ivory chest ruff (`fur`),
 *   emerald-and-silver embroidered saddle cloth (`fabric`, `saddleSocket`),
 *   lush mossy botanical shoulder garlands (`foliage`), and silver-gold leaf clasps (`brass`).
 * - Broad swept **2+ vox thick** palmated royal antlers (`timber`) crowned with
 *   gleaming gilded antler tips & an elven brow tiara (`brass`), plus symmetric
 *   even-aligned luminous emerald-gold eyes (`eye_cornea`).
 * - Tufted pale elk scut tail (`fur`) and tall slender cloven-hooved legs grounded at y = 0..2.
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

export const ASSET_ID = 'crt_silverwoods_armored_royal_elk_steed';
export const BIOME_ID = 'whispering_forest';
export const POLITY_ID = 'concord_emerald_bough';
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'fabric', 'foliage', 'brass', 'timber', 'eye_cornea', 'eyelid_skin']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'cervid_royal_elk',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'ElvenRoyalMount',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.22,
  moodTint: Object.freeze([0.36, 0.85, 0.56]),
});

// head pivot [0, 40, 17]; recessed Option-B cornea R at x=4, L at x=-5, y=56..57, z=28..29
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-5 * VS, 16 * VS, 11 * VS]),
      max: Object.freeze([-4 * VS, 18 * VS, 13 * VS]),
    }),
    center: Object.freeze([-4.5 * VS, 17 * VS, 12 * VS]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#4ec978',
    eyelidHex: '#4a3f34',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([4 * VS, 16 * VS, 11 * VS]),
      max: Object.freeze([5 * VS, 18 * VS, 13 * VS]),
    }),
    center: Object.freeze([4.5 * VS, 17 * VS, 12 * VS]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#4ec978',
    eyelidHex: '#4a3f34',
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
  attackStyle: 'antler_gore',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'graze',
  strideHz: 1.5,
  sway: 0.024,
  lateral: 0.012,
  counter: 0.036,
  tailLag: 0.58,
  crestLag: 0.24,
  breathHz: 0.4,
  breath: 0.008,
  curiosity: 0.24,
  windup: 0.42,
  strike: 0.16,
  recovery: 0.44,
});

const ELK_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.2, 0.2], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.28 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.56], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.78 }),
  tail: jointLimits('tail', false, { rx: [-0.34, 0.38], ry: [-0.44, 0.44], rz: [-0.24, 0.24], bend: 0.55 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.56, 0.56], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.56, 0.56], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.56, 0.56], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.56, 0.56], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.85, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.85, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.85, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.85, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  mount_saddle_attachment: jointLimits('mount_saddle_attachment', false, { rx: [0, 0], ry: [0, 0], rz: [0, 0] }),
});

export const SADDLE_SOCKET = createBoneAlignedSaddleSocket(
  'torso',
  [0, 12.5 * VS, 0.5 * VS],
  Number((47.5 * VS).toFixed(4)),
  'Elven emerald-and-silver contoured leaf saddle nestled flush behind the mossy shoulder mantle.',
);

export const MOUNT_SADDLE_SOCKET = Object.freeze({
  anchorLocal: Object.freeze([0, Number((45.5 * VS).toFixed(4)), Number((0.5 * VS).toFixed(4))]),
  backLengthM: Number((16 * VS).toFixed(4)),
  torsoWidthM: Number((18 * VS).toFixed(4)),
  girthHeightM: Number((19 * VS).toFixed(4)),
  mountClass: 'cervid',
  humpType: 'withers',
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'silverwoods_emerald_hart',
    look: Object.freeze({ form: 'emerald_hart', biome: BIOME_ID }),
    summaryZh: '银林翠冕御鹿：银桦色雄鹿、苍苔肩环花冠、翠绿银纹鞍披与鎏金宽掌巨角',
  }),
  Object.freeze({
    id: 'silverwoods_autumn_monarch',
    look: Object.freeze({ form: 'autumn_monarch', biome: 'ancient_silverwood_glade' }),
    summaryZh: '银林金秋御鹿：暖栗赤鹿、琥珀秋叶肩环、墨绿金边鞍衣与亮金长角',
  }),
]);

const P_EMERALD = Object.freeze({
  coatDark: paint('fur', 0x61594d, { variance: 0.04 }),
  coatMid: paint('fur', 0x9c9282, { variance: 0.04 }),
  coatLight: paint('fur', 0xd6cfc2, { variance: 0.04 }),
  ruffCream: paint('fur', 0xede9df, { variance: 0.03 }),
  legDark: paint('fur', 0x453e35, { variance: 0.04 }),
  antlerBase: paint('timber', 0x69503b, { variance: 0.05 }),
  antlerMid: paint('timber', 0x9c7b5c, { variance: 0.04 }),
  antlerLight: paint('timber', 0xc7a882, { variance: 0.04 }),
  goldDark: paint('metal', 0x9c7a26, { variance: 0.04 }),
  goldMid: paint('metal', 0xd6b042, { variance: 0.04 }),
  goldLight: paint('metal', 0xf2d56e, { variance: 0.04 }),
  clothMain: paint('silk', 0x1b593d, { variance: 0.04 }),
  clothDeep: paint('silk', 0x0f3624, { variance: 0.04 }),
  clothSilver: 0xd4dde0,
  clothLeaf: 0x469666,
  mossDark: paint('plaster', 0x264d2b, { variance: 0.05 }),
  mossMid: paint('plaster', 0x417a40, { variance: 0.05 }),
  mossBright: paint('plaster', 0x6da659, { variance: 0.04 }),
  blossom: 0xe8efe0,
  hoofDark: 0x211d1a,
  hoofRim: 0x574c40,
  eyeIris: 0x4ec978,
  eyePupil: 0x101c14,
  eyeGlint: 0xe8fff0,
});

const P_AUTUMN = Object.freeze({
  ...P_EMERALD,
  coatDark: paint('fur', 0x593a28, { variance: 0.04 }),
  coatMid: paint('fur', 0x8f5f42, { variance: 0.04 }),
  coatLight: paint('fur', 0xc7926b, { variance: 0.04 }),
  mossDark: paint('plaster', 0x7a3418, { variance: 0.05 }),
  mossMid: paint('plaster', 0xb35c24, { variance: 0.05 }),
  mossBright: paint('plaster', 0xd99038, { variance: 0.04 }),
  blossom: 0xf2d288,
});

function buildElkProfile() {
  return anatomicalProfile([
    { z: -23, cy: 36.5, rx: 4.8, ryTop: 5.8, ryBot: 5.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -15, cy: 37.0, rx: 8.6, ryTop: 9.6, ryBot: 8.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -5, cy: 35.8, rx: 7.8, ryTop: 9.0, ryBot: 7.6, station: ANATOMY_STATIONS.tucked_flank },
    { z: 6, cy: 36.4, rx: 8.6, ryTop: 9.8, ryBot: 9.2, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 16, cy: 38.0, rx: 9.4, ryTop: 11.4, ryBot: 10.2, station: ANATOMY_STATIONS.withers_crest },
    { z: 22, cy: 38.2, rx: 6.4, ryTop: 8.2, ryBot: 8.0, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawSlenderElkHoof(point, xStart, zCenter, pal) {
  // Slender graceful cloven elk hoof grounded flat at y = 0..1
  for (let y = 0; y <= 4; y += 1) {
    for (let dz = -2; dz <= 3; dz += 1) {
      if (y >= 2 && Math.abs(dz) > 2) continue;
      for (let dx = 1; dx <= 4; dx += 1) {
        if (y <= 1 && dz === 3 && (dx === 2 || dx === 3)) continue;
        const col = y === 4 ? pal.hoofRim : pal.hoofDark;
        point(xStart + dx, y, zCenter + dz, col, 'fur');
      }
    }
  }
}

export function buildSilverwoodsRoyalElkVisual(ctx = {}) {
  const form = ctx.look?.form || 'emerald_hart';
  const pal = form === 'autumn_monarch' ? P_AUTUMN : P_EMERALD;
  const profile = buildElkProfile();

  return buildWarMountRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: ELK_LIMITS,
    materialKeys: MATERIAL_KEYS,
    saddleSocket: SADDLE_SOCKET,
    mountSaddleSocket: MOUNT_SADDLE_SOCKET,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Torso: 100% solid bare wild royal elk body + silver-cream chest ruff ('fur')
      part('torso', 'root', [0, 35, 0], [-14, 18, -28], [14, 58, 28], 'fur', ({ loft, symPoint }) => {
        loft(
          profile,
          -22,
          21,
          (x, y, z, v) => {
            if (v > 0.35) return { color: pal.coatLight(x, y, z), mat: 'fur' };
            if (v < -0.5) return { color: pal.coatDark(x, y, z), mat: 'fur' };
            return { color: pal.coatMid(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Dramatic silver-cream elk chest ruff mane framing front breast
        for (let y = 26; y <= 41; y += 1) {
          const hw = Math.round(4.5 + Math.sin(((y - 26) / 15) * Math.PI) * 2.5);
          for (let px = 0; px <= hw; px += 1) {
            const zOut = Math.round(23.0 - (px * px) / 12 + (y % 3 === 0 ? 0.5 : 0));
            symPoint(px, y, zOut, hash3(px, y, zOut) > 0.35 ? pal.ruffCream : pal.coatLight, 'fur');
            symPoint(px, y, zOut - 1, pal.coatLight, 'fur');
          }
        }
      });

      // 1b. Decoupled swappable elven leaf-saddle, cloth & mossy shoulder garland (omitted when ctx.saddleMode === 'bare')
      if (ctx?.saddleMode !== 'bare') {
        part('mount_saddle_attachment', 'torso', [0, 35, 0], [-14, 18, -28], [14, 58, 28], 'fabric', ({ symPoint, bridge, ring }) => {
          // Emerald-and-silver elven royal saddle cloth draping over barrel
          for (let z = -19; z <= 13; z += 1) {
            const sec = profile(z);
            for (let px = 0; px <= 10; px += 1) {
              const u = px / (sec.rx + 1.1);
              if (u > 1.04) continue;
              const archY = Math.round(sec.cy + (sec.ryTop + 1.1) * Math.sqrt(Math.max(0.08, 1 - u * u * 0.8)));
              const isBorder = z <= -18 || z >= 12 || px >= 9;
              const isLeaf = Math.abs(Math.sin(z * 0.45 + px * 0.55)) > 0.78;
              const col = isBorder ? pal.clothSilver : (isLeaf ? pal.clothLeaf : (z % 5 === 0 ? pal.clothDeep : pal.clothMain));
              symPoint(px, archY, z, col, 'fabric');
              symPoint(px, archY - 1, z, pal.clothDeep, 'fabric');
            }
            // Tapered curved scalloped emerald side flaps
            const xOuter = Math.round(sec.rx + 0.9);
            const topY = Math.round(sec.cy + 4);
            const botY = Math.round(sec.cy - 6 + Math.abs(z + 2) * 0.14);
            for (let y = topY; y >= botY; y -= 1) {
              const isHem = y <= botY + 1 || z <= -18 || z >= 12;
              const isVein = Math.abs(z + 3) === Math.abs(y - (botY + 5));
              const col = isHem ? pal.clothSilver : (isVein ? pal.clothLeaf : pal.clothMain);
              symPoint(xOuter, y, z, col, 'fabric');
              symPoint(xOuter - 1, y, z, pal.clothDeep, 'fabric');
            }
          }

          // Sculpted flush contoured elven leaf-saddle seat hugging the dorsal curve
          for (let z = -6; z <= 6; z += 1) {
            const sec = profile(z);
            const dish = Math.round(Math.pow(Math.abs(z - 0.5) / 6.0, 2) * 1.6);
            for (let px = 0; px <= 6; px += 1) {
              const u = (px + 0.5) / (sec.rx + 1.0);
              const archY = Math.round(sec.cy + (sec.ryTop + 0.8) * Math.sqrt(Math.max(0.14, 1 - u * u * 0.78)));
              const seatY = Math.max(archY, 46 + dish - Math.round((px * px) / 16));
              symPoint(px, seatY, z, px <= 4 ? pal.clothDeep : pal.clothSilver, 'fabric');
              symPoint(px, seatY - 1, z, pal.clothDeep, 'fabric');
            }
          }
          // Low swooping silver-and-gold elven leaf pommel (z=5..7) & curved cantle (z=-7..-5)
          for (let px = 0; px <= 6; px += 1) {
            const zPom = 7 - Math.round(px * 0.35);
            const hPom = Math.round(50.2 - (px * px) / 12);
            for (let y = 46; y <= hPom; y += 1) {
              const isRim = y === hPom || px === 6;
              symPoint(px, y, zPom, isRim ? pal.goldLight : pal.clothDeep, isRim ? 'brass' : 'fabric');
              symPoint(px, y, zPom - 1, isRim ? pal.goldMid : pal.clothMain, isRim ? 'brass' : 'fabric');
            }
            const zCant = -7 + Math.round(px * 0.35);
            const hCant = Math.round(50.8 - (px * px) / 13);
            for (let y = 46; y <= hCant; y += 1) {
              const isRim = y === hCant || px === 6;
              symPoint(px, y, zCant, isRim ? pal.goldLight : pal.clothDeep, isRim ? 'brass' : 'fabric');
              symPoint(px, y, zCant + 1, isRim ? pal.goldMid : pal.clothMain, isRim ? 'brass' : 'fabric');
            }
          }
          symPoint(0, 51, 7, pal.goldLight, 'brass');
          symPoint(0, 51, -7, pal.goldLight, 'brass');

          // Lush mossy forest shoulder garland wreath draped thickly over withers, flanks & chest ('foliage')
          for (let a = -0.35; a <= Math.PI + 0.35; a += 0.06) {
            const gz = Math.round(16 + Math.sin(a) * 6.5);
            const gy = Math.round(42 - Math.cos(a) * 6.4);
            const px = Math.round(1 + Math.sin(a * 0.9) * 9.2);
            const isBlossom = Math.abs(a - 0.85) < 0.14 || Math.abs(a - 1.55) < 0.12 || Math.abs(a - 2.25) < 0.14;
            const col = isBlossom ? pal.blossom : (hash3(px, gy, gz) > 0.45 ? pal.mossBright : pal.mossMid);
            symPoint(px, gy, gz, col, 'foliage');
            symPoint(px, gy + 1, gz, pal.mossBright, 'foliage');
            symPoint(px, gy - 1, gz, pal.mossDark, 'foliage');
            symPoint(px, gy, gz + 1, pal.mossMid, 'foliage');
            symPoint(Math.max(0, px - 1), gy, gz, pal.mossDark, 'foliage');
          }
          // Rich mossy cascade draped over shoulder & upper flank edges
          for (let z = 11; z <= 19; z += 1) {
            const drop = 5 + ((z * 3) % 4);
            for (let dy = 0; dy <= drop; dy += 1) {
              const fy = 45 - dy;
              const isBloom = dy % 4 === 1 && z % 4 === 0;
              symPoint(9, fy, z, isBloom ? pal.blossom : (dy <= 2 ? pal.mossBright : pal.mossMid), 'foliage');
              symPoint(10, fy, z, dy % 2 === 0 ? pal.mossBright : pal.mossDark, 'foliage');
            }
          }
          // Rich mossy clusters hugging base of shoulder garland along back-edge of neck
          for (let px = 0; px <= 7; px += 1) {
            for (let z = 13; z <= 19; z += 1) {
              const yTop = Math.round(49 - (px * px) / 14);
              symPoint(px, yTop, z, (px + z) % 4 === 0 ? pal.blossom : pal.mossBright, 'foliage');
              symPoint(px, yTop - 1, z, pal.mossDark, 'foliage');
            }
          }

          // Gilded elven breast-clasp medallion & brass stirrups ('brass')
          for (let dy = -2; dy <= 2; dy += 1) {
            for (let px = 0; px <= 2; px += 1) {
              if (Math.hypot(px, dy) <= 2.3) {
                symPoint(px, 38 + dy, 24, dy === 0 ? pal.goldLight : pal.goldMid, 'brass');
                symPoint(px, 38 + dy, 23, pal.goldDark, 'brass');
              }
            }
          }
          // Bridged gilded shoulder chain linking clasp to garland/saddle cloth
          bridge(2, 38, 23, 9, 43, 14, 'brass', pal.goldMid, 1);
          bridge(-3, 38, 23, -10, 43, 14, 'brass', pal.goldMid, 1);
          for (const gz of [1, 2]) {
            ring(profile(gz), gz, 0.9, 'fabric', () => pal.clothDeep);
            ring(profile(gz), gz, 0.1, 'fabric', () => pal.clothDeep);
          }
          for (let y = 46; y >= 31; y -= 1) {
            symPoint(10, y, 2, pal.clothSilver, 'fabric');
            symPoint(10, y, 1, pal.clothDeep, 'fabric');
          }
          for (let z = 0; z <= 4; z += 1) {
            symPoint(10, 29, z, pal.goldLight, 'brass');
            symPoint(10, 30, z, pal.goldMid, 'brass');
            if (z === 0 || z === 4) {
              symPoint(10, 31, z, pal.goldMid, 'brass');
              symPoint(10, 32, z, pal.goldMid, 'brass');
            }
          }
          bridge(-11, 32, 2, -11, 32, 0, 'brass', pal.goldMid, 1);
          bridge(10, 32, 2, 10, 32, 0, 'brass', pal.goldMid, 1);
          bridge(-11, 32, 2, -11, 32, 4, 'brass', pal.goldMid, 1);
          bridge(10, 32, 2, 10, 32, 4, 'brass', pal.goldMid, 1);
        });
      }

      // 2. Graceful elk neck + head + broad 2-vox swept gilded-tip antlers + brow tiara + recessed eyes
      part('head', 'torso', [0, 40, 17], [-28, 34, -8], [28, 86, 44], 'fur', ({ sweep, symPoint, symRod, recessedSymEyes, bridge, point }) => {
        // Tall regal arched cervid neck
        sweep(
          [
            { x: 0, y: 40, z: 16, rx: 6.2, ry: 7.0 },
            { x: 0, y: 48, z: 19, rx: 4.9, ry: 6.2 },
            { x: 0, y: 56, z: 23, rx: 4.1, ry: 5.2 },
            { x: 0, y: 61, z: 27, rx: 3.9, ry: 4.4 },
          ],
          (x, y, z) => ({
            color: z >= 23 && y <= 54 ? pal.ruffCream(x, y, z) : pal.coatMid(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
        // Proud slender elk muzzle & dark nose
        sweep(
          [
            { x: 0, y: 60.0, z: 25.5, rx: 4.1, ry: 4.4 },
            { x: 0, y: 56.5, z: 31.0, rx: 3.3, ry: 3.6 },
            { x: 0, y: 53.0, z: 36.5, rx: 2.5, ry: 2.8 },
            { x: 0, y: 51.0, z: 40.5, rx: 2.1, ry: 2.3 },
          ],
          (x, y, z) => ({
            color: z >= 38 ? pal.legDark(x, y, z) : (y >= 58 ? pal.coatLight(x, y, z) : pal.coatMid(x, y, z)),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
        symPoint(1, 51, 42, pal.hoofDark, 'fur');

        // Long graceful swept-back elk ears
        for (const s of [-1, 1]) {
          const ex = s < 0 ? -4 : 3;
          bridge(ex, 62, 25, s < 0 ? -8 : 7, 68, 22, 'fur', pal.coatMid, 1);
          point(s < 0 ? -7 : 6, 66, 23, pal.ruffCream, 'fur');
        }

        // Elven silver-gilded forehead tiara & nasal fillet ('brass')
        for (let px = 0; px <= 3; px += 1) {
          symPoint(px, 61, 30, px === 0 ? pal.goldLight : pal.goldMid, 'brass');
          symPoint(px, 60, 31, pal.goldDark, 'brass');
        }
        symPoint(0, 62, 30, pal.goldLight, 'brass');
        symPoint(0, 63, 29, pal.goldLight, 'brass');
        // Antler base golden clasp collars
        for (let px = 2; px <= 4; px += 1) {
          symPoint(px, 64, 26, pal.goldMid, 'brass');
          symPoint(px, 64, 27, pal.goldLight, 'brass');
        }

        // Broad majestic **2-vox+ swept palmated royal antlers** (`timber`) with **gilded tips** (`brass`)!
        // Main sweeping beam
        symRod(
          [
            [3.0, 63, 26, 2.0],
            [9.5, 69, 22, 1.9],
            [17.5, 74, 15, 1.9],
            [23.0, 77, 7, 1.75],
            [25.0, 81, 0, 1.5],
          ],
          (_x, _y, _z, t) => (t > 0.8 ? { color: pal.goldLight, mat: 'brass' } : { color: t < 0.25 ? pal.antlerBase : pal.antlerMid, mat: 'timber' }),
          'timber',
        );
        // Sculpted forward royal brow-tines (curved upward, 2+ vox thick, gilded tips!)
        symRod(
          [
            [9.5, 69, 22, 1.7],
            [12.5, 73, 29, 1.55],
            [11.0, 79, 32, 1.35],
          ],
          (_x, _y, _z, t) => (t > 0.68 ? { color: pal.goldLight, mat: 'brass' } : { color: pal.antlerLight, mat: 'timber' }),
          'timber',
        );
        // Broad palmated mid-crown web + soaring gilded upper tines
        symRod(
          [
            [16.5, 73, 16, 1.9],
            [18.5, 79, 14, 1.75],
            [17.5, 84, 13, 1.4],
          ],
          (_x, _y, _z, t) => (t > 0.68 ? { color: pal.goldLight, mat: 'brass' } : { color: pal.antlerLight, mat: 'timber' }),
          'timber',
        );
        symRod(
          [
            [21.5, 76, 9, 1.8],
            [24.5, 82, 8, 1.6],
            [25.5, 85, 6, 1.35],
          ],
          (_x, _y, _z, t) => (t > 0.68 ? { color: pal.goldLight, mat: 'brass' } : { color: pal.antlerMid, mat: 'timber' }),
          'timber',
        );
        // Lower rear counter-tine balancing royal crown silhouette
        symRod(
          [
            [15.0, 72, 17, 1.7],
            [19.5, 71, 6, 1.55],
            [20.5, 74, -3, 1.35],
          ],
          (_x, _y, _z, t) => (t > 0.68 ? { color: pal.goldLight, mat: 'brass' } : { color: pal.antlerBase, mat: 'timber' }),
          'timber',
        );

        // Recessed brow-guarded Option-B emerald-gold elk eyes (R = x 4, L = x -5, y=56..57, z=28..29)
        recessedSymEyes({
          xCorneaPos: 4,
          yEven: 56,
          zEven: 28,
          irisHex: pal.eyeIris,
          glintHex: pal.eyeGlint,
          pupilHex: pal.eyePupil,
          eyelidHex: 0x4a3f34,
          browHex: pal.coatDark,
          browMat: 'fur',
        });
      });

      // 3. Pale cream tufted elk scut tail ('fur', 1 draw)
      part('tail', 'torso', [0, 38, -22], [-6, 24, -32], [6, 44, -18], 'fur', ({ sweep }) => {
        sweep(
          [
            { x: 0, y: 38, z: -21, rx: 2.5, ry: 2.5 },
            { x: 0, y: 34, z: -26, rx: 3.1, ry: 3.0 },
            { x: 0, y: 29, z: -28, rx: 2.2, ry: 2.2 },
          ],
          (x, y, z) => ({ color: y >= 33 ? pal.ruffCream(x, y, z) : pal.coatLight(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );
      });

      // 4-11. True 2-segment slender agile elk legs (`upper -> lower`) socketed deep INSIDE torso!
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 14], [false, -16]]) {
          const tag = (front ? 'F' : 'B') + side;
          // Tucked cleanly inside ribcage & haunches: R xCenter=5.5 (x=3..8), L xCenter=-6.5 (x=-9..-4)
          const xStart = s < 0 ? -9 : 3;
          const xCenter = xStart + 2.5;
          const pivotX = s < 0 ? -6 : 5;
          const kneeY = front ? 18 : 19;
          const kneeZ = zBase + (front ? 0.4 : -1.8);
          const xLo = s < 0 ? -12 : 1;
          const xHi = s < 0 ? -2 : 11;

          part(`leg_${tag}_upper`, 'torso', [pivotX, 34, zBase], [xLo, kneeY - 3, zBase - 8], [xHi, 38, zBase + 8], 'fur', ({ limb, ellipsoid }) => {
            ellipsoid(xCenter, 34, zBase, 2.9, 3.1, 3.4, (x, y, z) => pal.coatMid(x, y, z), 'fur');
            limb(
              [
                { x: xCenter, y: 35, z: zBase, rxLat: 2.9, rxMed: 2.8, rFront: 3.3, rBack: 3.6 },
                { x: xCenter, y: 27, z: zBase + (front ? 0.2 : -0.9), rxLat: 2.5, rxMed: 2.5, rFront: 2.9, rBack: 3.1 },
                { x: xCenter, y: kneeY, z: kneeZ, rxLat: 2.2, rxMed: 2.2, rFront: 2.4, rBack: 2.6 },
              ],
              (x, y, z) => ({ color: pal.coatMid(x, y, z), mat: 'fur' }),
              { sideSign: s, capStart: true, capEnd: true },
            );
          });

          part(`leg_${tag}_lower`, `leg_${tag}_upper`, [pivotX, kneeY, Math.round(kneeZ)], [xLo, 0, zBase - 8], [xHi, kneeY + 4, zBase + 8], 'fur', ({ limb, point }) => {
            limb(
              [
                { x: xCenter, y: kneeY + 2, z: kneeZ, rxLat: 2.2, rxMed: 2.2, rFront: 2.4, rBack: 2.5 },
                { x: xCenter, y: 12, z: zBase + (front ? 0.0 : -1.3), rxLat: 2.0, rxMed: 2.0, rFront: 2.2, rBack: 2.3 },
                { x: xCenter, y: 3, z: zBase, rxLat: 2.1, rxMed: 2.1, rFront: 2.2, rBack: 2.3 },
              ],
              (x, y, z) => {
                if (y >= 11 && y <= 16) return { color: y === 16 || y === 11 ? pal.clothSilver : pal.clothMain(x, y, z), mat: 'fur' };
                return { color: y < 11 ? pal.legDark(x, y, z) : pal.coatMid(x, y, z), mat: 'fur' };
              },
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawSlenderElkHoof(point, xStart, zBase, pal);
          });
        }
      }
    },
  });
}

export function build(ctx = {}) {
  return buildSilverwoodsRoyalElkVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.81, y: 0, z: -1.095 }),
  max: Object.freeze({ x: 0.81, y: 2.61, z: 1.095 }),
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
      max: Object.freeze({ x: 0.45, y: 1.85, z: 1.2 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.34, z: 0.66 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  SADDLE_SOCKET,
]);

export const ASSET_ENTRY = buildWarMountEntry({
  id: ASSET_ID,
  name: '银林御冕巨鹿',
  nameEn: 'Silverwoods Armored Royal Elk Steed',
  lore: '银林精灵议会御前护卫骑乘的灵林巨鹿，苍苔与白花编就肩颈花冠，翠绿银纹鞍衣配以宽掌鎏金鹿角，蹄踏林影无声疾行。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['whispering_forest', 'ancient_silverwood_glade'],
  tier: 3,
  sizeTier: 'armored_war_mount',
  voxelSizeMeters: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sharedMaterialKeys: ['fur', 'fabric', 'foliage', 'brass', 'timber'],
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  tags: ['fauna', 'mount', 'royal_elk', 'whispering_forest', 'concord_emerald_bough', 'armored'],
  combatStats: {
    level: 4,
    maxHp: 102,
    ac: 15,
    speed: 16.5,
    abilities: { STR: 16, DEX: 17, CON: 15, INT: 4, WIS: 14, CHA: 14 },
    actions: ['antler_sweep'],
    xpReward: 330,
  },
  saddleSocket: SADDLE_SOCKET,
  mountSaddleSocket: MOUNT_SADDLE_SOCKET,
  sockets: SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#26211c', eyelidHex: '#5c5246' },
    mouth: { bone: 'head', lipHex: '#3d342c', backingHex: '#1c1713' },
    overlays: { eyeGlow01: 0.24, eyeGlowHex: '#63d988' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 16, primary: 'fur', secondary: 'timber', fixed: 'fabric' },
  extraMeta: { heightMeters: 2.61, bodyLengthMeters: 2.16 },
  liveRigDrawCalls: 17,
  buildVisual: buildSilverwoodsRoyalElkVisual,
});

export default ASSET_ENTRY;
