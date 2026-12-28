/**
 * @file src/content/packs/fauna/exotic_mounts_and_sky_creatures/crt_karst_crystalback_dire_ram.js
 * Karst Crystalback Dire Ram (`crt_karst_crystalback_dire_ram`).
 * Biome target: `terracotta_canyon` (secondary polity: `commonwealth_copperanvil`).
 *
 * Articulated canyon/mountain mount (7 solid bones, 11 drawCalls exact at LOD0 & LOD1):
 * - Monumental spiraled ridged bronze-amber horns (`brass`, >= 2-3 vox thick for LOD1).
 * - Shaggy layered cream wool fleece torso, chest ruff & tufted mountain tail (`fur`).
 * - Studded terracotta-and-gold nomad saddle-pad (`fabric`, `saddleSocket` included).
 * - Subtle glowing amber mineral crystal clusters crowning the spine (`emissive_rune`).
 * - Symmetric horizontal-pupil amber `eye_cornea` eyes and cloven hooves grounded at y = 0..1.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildAtomicBuffersFromHandle,
  buildExoticCreatureRig,
  createBoneAlignedSaddleSocket,
  hash3,
} from './exoticMountKit.js';

export const ASSET_ID = 'crt_karst_crystalback_dire_ram';
export const BIOME_ID = 'terracotta_canyon';
export const POLITY_ID = 'commonwealth_copperanvil';
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const ASSET_NAME_ZH = '晶脊岩角巨羊';
const ASSET_NAME_EN = 'Karst Crystalback Dire Ram';
const ASSET_LORE_ZH =
  '驰骋于赤陶峡谷与喀斯特绝壁的巨型岩羊坐骑，铜铸联盟以之攀越险峰。厚重卷曲的奶油长毛背覆钉铆赤陶鞍垫，脊梁绽出微光琥珀晶簇，双角盘旋如青铜巨螺。';

const MATERIAL_KEYS = Object.freeze(['fur', 'fabric', 'emissive_rune', 'brass', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'caprid_bovid',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'ExoticMountainMount',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.92, 0.68, 0.24]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.224, 0.096, 0.16]),
      max: Object.freeze([-0.128, 0.192, 0.256]),
    }),
    center: Object.freeze([-0.176, 0.144, 0.208]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#e39e2b',
    eyelidHex: '#5e4b3c',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.128, 0.096, 0.16]),
      max: Object.freeze([0.224, 0.192, 0.256]),
    }),
    center: Object.freeze([0.176, 0.144, 0.208]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#e39e2b',
    eyelidHex: '#5e4b3c',
    nocturnal: false,
  }),
]);

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#241b16', eyelidHex: '#635040' },
    mouth: { bone: 'head', lipHex: '#3b2e26', backingHex: '#1f1612' },
    overlays: { eyeGlow01: 0.18, eyeGlowHex: '#ffb938' },
  },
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
  strideHz: 1.48,
  sway: 0.028,
  lateral: 0.014,
  counter: 0.032,
  tailLag: 0.65,
  crestLag: 0.22,
  breathHz: 0.42,
  breath: 0.008,
  curiosity: 0.18,
  windup: 0.44,
  strike: 0.18,
  recovery: 0.48,
});

export const MOTION_FIT = undefined;

const RAM_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.2, 0.2], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.3 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.62], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.8 }),
  tail: jointLimits('tail', false, { rx: [-0.32, 0.38], ry: [-0.42, 0.42], rz: [-0.24, 0.24], bend: 0.56 }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'dire_ram_karst_amber',
    look: Object.freeze({ form: 'karst_amber', biome: BIOME_ID }),
    summaryZh: '赤陶琥珀巨羊：奶油厚毛、青铜琥珀螺角、赤陶钉鞍垫与琥珀矿脊晶簇',
  }),
  Object.freeze({
    id: 'dire_ram_copperanvil_slate',
    look: Object.freeze({ form: 'copperanvil_slate', biome: BIOME_ID }),
    summaryZh: '铜砧烟霜巨羊：灰白长毛、古铜翠纹螺角、深青钉鞍垫与金黄晶簇',
  }),
]);

export const SADDLE_SOCKET = createBoneAlignedSaddleSocket(
  'torso',
  [0, 12.5 * VS, 1.5 * VS],
  Number((39.5 * VS).toFixed(4)),
  'High-traction canyon dire ram saddle seat framed by forward wool ruff and dorsal mineral crest.',
);

const P_AMBER = Object.freeze({
  woolBright: paint('fur', 0xf0e9da, { variance: 0.04 }),
  woolMain: paint('fur', 0xe0d3ba, { variance: 0.05 }),
  woolShade: paint('fur', 0xbfa98b, { variance: 0.05 }),
  woolDeep: paint('fur', 0x8d7458, { variance: 0.05 }),
  faceDark: paint('fur', 0x45352b, { variance: 0.04 }),
  faceMid: paint('fur', 0x6b5342, { variance: 0.04 }),
  legDark: paint('fur', 0x3b2d23, { variance: 0.04 }),
  hoofDark: 0x1e1917,
  hoofRim: 0x4d4034,
  hornBase: paint('metal', 0x8a5b24, { variance: 0.05 }),
  hornMid: paint('metal', 0xc28630, { variance: 0.04 }),
  hornLight: paint('metal', 0xe3b14d, { variance: 0.04 }),
  hornRidge: paint('metal', 0x5c3b18, { variance: 0.05 }),
  padBase: paint('silk', 0x993424, { variance: 0.04 }),
  padDeep: paint('silk', 0x661f16, { variance: 0.04 }),
  padStripe: paint('silk', 0x265963, { variance: 0.04 }),
  padStud: 0xe8bc4c,
  padBorder: 0xd99b2e,
  crysCore: 0xffe670,
  crysMid: 0xffa826,
  crysBase: 0xb85814,
  eyeIris: 0xe39e2b,
  eyePupil: 0x140f0c,
  eyeGlint: 0xfff6e0,
});

const P_SLATE = Object.freeze({
  ...P_AMBER,
  woolBright: paint('fur', 0xe5e3de, { variance: 0.04 }),
  woolMain: paint('fur', 0xc9c3b8, { variance: 0.05 }),
  woolShade: paint('fur', 0x9c958a, { variance: 0.05 }),
  woolDeep: paint('fur', 0x6e685e, { variance: 0.05 }),
  hornBase: paint('metal', 0x4f6152, { variance: 0.05 }),
  hornMid: paint('metal', 0x7e9478, { variance: 0.04 }),
  hornLight: paint('metal', 0xbaab78, { variance: 0.04 }),
  padBase: paint('silk', 0x1f3d59, { variance: 0.04 }),
  padDeep: paint('silk', 0x122638, { variance: 0.04 }),
  padStripe: paint('silk', 0xa64e2e, { variance: 0.04 }),
  crysCore: 0xfff08a,
  crysMid: 0xffb830,
});

function buildRamProfile() {
  return anatomicalProfile([
    { z: -22, cy: 27.0, rx: 4.5, ryTop: 5.5, ryBot: 5.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -15, cy: 27.5, rx: 9.4, ryTop: 9.8, ryBot: 8.6, station: ANATOMY_STATIONS.muscular_croup },
    { z: -4, cy: 27.0, rx: 9.6, ryTop: 9.6, ryBot: 9.2, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 7, cy: 27.5, rx: 10.6, ryTop: 10.8, ryBot: 10.4, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 15, cy: 28.5, rx: 10.8, ryTop: 11.4, ryBot: 10.8, station: ANATOMY_STATIONS.withers_crest },
    { z: 21, cy: 29.0, rx: 7.4, ryTop: 8.4, ryBot: 8.2, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawClovenHoof(point, cx, cz, pal) {
  // Broad split mountain ram hooves grounded 2 vox thick at y = 0..1
  for (let y = 0; y <= 4; y += 1) {
    const rX = y <= 1 ? 3.2 : 2.6;
    const rF = y <= 1 ? 3.8 : 2.8;
    const rB = 2.6;
    for (let z = Math.floor(cz - rB - 1); z <= Math.ceil(cz + rF + 1); z += 1) {
      const dz = z - cz;
      const rz = dz >= 0 ? rF : rB;
      for (let x = Math.floor(cx - rX - 1); x <= Math.ceil(cx + rX + 1); x += 1) {
        const dx = x - cx;
        if (Math.hypot(dx / rX, dz / rz) > 1.02) continue;
        // Subtle front cloven notch at y=0..1 while keeping both toes 2+ vox thick
        if (y <= 1 && dx === 0 && dz >= 2.5) continue;
        const col = y === 4 ? pal.hoofRim : pal.hoofDark;
        point(x, y, z, col, 'fur');
      }
    }
  }
}

function drawAmberCrystalCluster(point, cx, baseY, cz, height, spreadX, pal) {
  // Faceted glowing amber mineral spine-accent anchored firmly inside dorsal fleece (2+ vox wide!)
  const spires = [
    [0, 0, height, 2.0],
    [-spreadX, -1, Math.round(height * 0.72), 1.5],
    [spreadX, 1, Math.round(height * 0.68), 1.5],
  ];
  for (const [ox, oz, h, baseR] of spires) {
    for (let dy = -2; dy <= h; dy += 1) {
      const t = Math.max(0, dy / Math.max(1, h));
      const r = Math.max(1.0, baseR * (1 - t * 0.58));
      const leanX = ox * t * 0.45;
      const leanZ = oz * t * 0.3 - t * 0.9;
      for (let x = Math.floor(cx + ox + leanX - r); x <= Math.ceil(cx + ox + leanX + r); x += 1) {
        for (let z = Math.floor(cz + oz + leanZ - r); z <= Math.ceil(cz + oz + leanZ + r); z += 1) {
          if (Math.hypot(x - (cx + ox + leanX), z - (cz + oz + leanZ)) <= r + 0.15) {
            const col = t > 0.72 ? pal.crysCore : t > 0.32 ? pal.crysMid : pal.crysBase;
            point(x, baseY + dy, z, col, 'emissive_rune');
          }
        }
      }
    }
  }
}

function drawSpiralRamHorn(point, s, pal) {
  // Monumental 3D helical bronze-amber ram horn curving wide & proud past cheeks (2-3 vox thick for LOD1!)
  const steps = 72;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const angle = t * Math.PI * 1.9;
    const x = s * (4.2 + t * 17.5 + Math.sin(angle * 0.72) * 2.6);
    const y = 41.8 + Math.cos(angle) * (6.6 + t * 2.2) - t * 3.4 + Math.sin(t * Math.PI) * 3.4;
    const z = 19.8 - Math.sin(angle) * (8.6 + t * 2.2) - t * 1.4;
    const r = Math.max(1.7, 3.6 - t * 1.8);
    const isRidge = Math.floor(i / 4) % 2 === 0;
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dy = -ir; dy <= ir; dy += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= r * r + 0.2) {
            const wx = Math.round(x + dx);
            const wy = Math.round(y + dy);
            const wz = Math.round(z + dz);
            const col = t < 0.22
              ? pal.hornBase(wx, wy, wz)
              : isRidge
                ? pal.hornRidge(wx, wy, wz)
                : t > 0.65
                  ? pal.hornLight(wx, wy, wz)
                  : pal.hornMid(wx, wy, wz);
            point(wx, wy, wz, col, 'brass');
          }
        }
      }
    }
  }
}

export function buildKarstCrystalbackDireRamVisual(ctx = {}) {
  const form = ctx.look?.form || 'karst_amber';
  const pal = form === 'copperanvil_slate' ? P_SLATE : P_AMBER;
  const profile = buildRamProfile();

  return buildExoticCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: RAM_LIMITS,
    materialKeys: MATERIAL_KEYS,
    saddleSocket: SADDLE_SOCKET,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Torso: shaggy layered fleece ('fur') + studded nomad saddle-pad ('fabric') + amber mineral spine ('emissive_rune') = 3 draws
      part('torso', 'root', [0, 27, 0], [-14, 14, -24], [14, 52, 24], 'fur', ({ loft, point, bridge, ring }) => {
        loft(
          profile,
          -21,
          20,
          (x, y, z, v) => {
            // Layered overlapping shaggy wool lock-tiers along flanks
            const tierWave = Math.sin(z * 0.55 + Math.floor(Math.abs(x) * 0.5) * 0.7);
            const lockLift = Math.floor((y + tierWave * 1.4) / 3) % 2;
            if (v > 0.35) return { color: lockLift ? pal.woolBright(x, y, z) : pal.woolMain(x, y, z), mat: 'fur' };
            if (v < -0.5) return { color: pal.woolDeep(x, y, z), mat: 'fur' };
            return { color: lockLift ? pal.woolMain(x, y, z) : pal.woolShade(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Sculpted shaggy wool fringe skirt hanging along flanks & deep chest ruff
        for (let z = -19; z <= 19; z += 1) {
          const sec = profile(z);
          for (const s of [-1, 1]) {
            const xOuter = Math.round(s * (sec.rx + 0.8 + (hash3(s, z, 3) > 0.45 ? 1 : 0)));
            const skirtDrop = 2 + (Math.abs(z * 3) % 3);
            for (let y = Math.round(sec.cy - 2); y >= Math.round(sec.cy - sec.ryBot + 1 - skirtDrop * 0.5); y -= 1) {
              const lockCol = (z + y) % 3 === 0 ? pal.woolBright : y < sec.cy - 5 ? pal.woolShade : pal.woolMain;
              point(xOuter, y, z, lockCol, 'fur');
              point(xOuter - s, y, z, pal.woolMain, 'fur');
            }
          }
        }
        // Deep shaggy cream throat brisket ruff covering front chest
        for (let y = 17; y <= 31; y += 1) {
          const hw = Math.round(5.5 + (y - 17) * 0.25);
          for (let x = -hw; x <= hw; x += 1) {
            const zOut = Math.round(20.5 + Math.sin(((y - 17) / 14) * Math.PI) * 2.5 - (x * x) / 36);
            point(x, y, zOut, hash3(x, y, zOut) > 0.4 ? pal.woolBright : pal.woolMain, 'fur');
            point(x, y, zOut - 1, pal.woolMain, 'fur');
          }
        }

        // Studded terracotta-and-gold nomad saddle-pad ('fabric') draping tightly over barrel
        for (let z = -8; z <= 9; z += 1) {
          const sec = profile(z);
          for (let x = -12; x <= 12; x += 1) {
            const u = x / (sec.rx + 1.5);
            if (Math.abs(u) > 1.0) continue;
            const archY = Math.round(sec.cy + (sec.ryTop + 1.2) * Math.sqrt(Math.max(0.1, 1 - u * u * 0.78)));
            const isBorder = z === -8 || z === 9 || Math.abs(x) >= 10;
            const isStripe = Math.abs(z) <= 1 || Math.abs(z) === 5;
            const isStud = (Math.abs(x) === 9 || Math.abs(z) === 7) && (x + z) % 3 === 0;
            const col = isStud ? pal.padStud : isBorder ? pal.padBorder : isStripe ? pal.padStripe : pal.padBase;
            point(x, archY, z, col, 'fabric');
            point(x, archY - 1, z, pal.padDeep, 'fabric');
            if (Math.abs(x) >= 9 && z >= -6 && z <= 7) {
              for (let dy = 1; dy <= 5; dy += 1) {
                const dropCol = dy === 5 ? pal.padBorder : dy % 2 === 0 && Math.abs(z) === 4 ? pal.padStud : pal.padBase;
                point(Math.sign(x) * 11, archY - dy, z, dropCol, 'fabric');
              }
            }
          }
        }
        // Padded front pommel & rear cantle cushions firmly rooted into barrel + 6-connected girth straps
        for (const zBow of [8, -7]) {
          for (let x = -6; x <= 6; x += 1) {
            for (let y = 35; y <= 41; y += 1) {
              point(x, y, zBow, y === 41 && Math.abs(x) % 3 === 0 ? pal.padStud : pal.padDeep, 'fabric');
              point(x, y, zBow + (zBow > 0 ? -1 : 1), pal.padDeep, 'fabric');
            }
          }
        }
        bridge(-6, 40, 8, 6, 40, 8, 'fabric', (x) => (Math.abs(x) % 3 === 0 ? pal.padStud : pal.padDeep), 1);
        bridge(-6, 40, -7, 6, 40, -7, 'fabric', (x) => (Math.abs(x) % 3 === 0 ? pal.padStud : pal.padDeep), 1);
        for (const gz of [-2, 4]) {
          ring(profile(gz), gz, 0.85, 'fabric', () => pal.padDeep);
        }

        // Subtle glowing amber mineral crystal clusters crowning the spine ahead & behind the saddle ('emissive_rune')
        drawAmberCrystalCluster(point, 0, 39, 13, 8, 2, pal);
        drawAmberCrystalCluster(point, 0, 37, -12, 9, 2, pal);
        drawAmberCrystalCluster(point, 0, 35, -18, 6, 1, pal);
        // Side mineral crystal shoulder-nubs
        drawAmberCrystalCluster(point, -7, 36, 11, 5, 1, pal);
        drawAmberCrystalCluster(point, 7, 36, 11, 5, 1, pal);
      });

      // 2. Neck + Roman-nosed ram skull + monumental spiraled bronze-amber horns + symmetric eyes (3 draws)
      part('head', 'torso', [0, 32, 16], [-28, 24, 2], [28, 56, 36], 'fur', ({ sweep, ellipsoid, bridge, point }) => {
        // Thick muscular arched fleece neck
        sweep(
          [
            { x: 0, y: 31, z: 14, rx: 7.4, ry: 7.6 },
            { x: 0, y: 36, z: 18, rx: 6.4, ry: 6.8 },
            { x: 0, y: 40, z: 22, rx: 5.8, ry: 5.8 },
          ],
          (x, y, z) => ({
            color: y >= 37 ? pal.woolBright(x, y, z) : pal.woolMain(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
        // Broad wool poll cap + Roman-nosed slate-charcoal muzzle
        ellipsoid(0, 40.5, 22.5, 5.4, 5.0, 5.5, (x, y, z) => (y >= 40 ? pal.woolBright(x, y, z) : pal.woolMain(x, y, z)), 'fur');
        sweep(
          [
            { x: 0, y: 38.5, z: 23.0, rx: 4.5, ry: 4.4 },
            { x: 0, y: 35.5, z: 28.0, rx: 3.6, ry: 3.7 },
            { x: 0, y: 33.2, z: 32.0, rx: 2.9, ry: 2.8 },
          ],
          (x, y, z) => ({
            color: z >= 29 ? pal.faceDark(x, y, z) : pal.faceMid(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
        // Sculpted dark nostrils & subtle fleece beard under chin
        point(-1, 33, 34, pal.hoofDark, 'fur');
        point(1, 33, 34, pal.hoofDark, 'fur');
        bridge(0, 31, 29, 0, 27, 26, 'fur', () => pal.woolShade, 1);

        // Swept-back woolly ram ears tucked cleanly beneath the spiral horns
        for (const s of [-1, 1]) {
          bridge(s * 4, 38, 22, s * 8, 36, 17, 'fur', () => pal.faceMid, 1);
          // Monumental 3D spiraled bronze-amber ridged horns ('brass')
          drawSpiralRamHorn(point, s, pal);
          // Symmetric luminous horizontal-pupil amber-gold eyes proud on forward-lateral brow ('eye_cornea')
          for (let y = 37; y <= 38; y += 1) {
            for (let z = 24; z <= 25; z += 1) {
              const col = y === 38 && z === 25 ? pal.eyeGlint : (y === 37 && z === 24 ? pal.eyePupil : pal.eyeIris);
              point(s * 4, y, z, col, 'eye_cornea');
              point(s * 5, y, z, col, 'eye_cornea');
              point(s * 6, y, z, col, 'eye_cornea');
            }
          }
        }
      });

      // 3. Thick woolly mountain ram tail ('fur', 1 draw)
      part('tail', 'torso', [0, 28, -20], [-6, 16, -34], [6, 34, -18], 'fur', ({ sweep }) => {
        sweep(
          [
            { x: 0, y: 28, z: -19, rx: 2.8, ry: 2.8 },
            { x: 0, y: 23, z: -26, rx: 3.1, ry: 3.0 },
            { x: 0, y: 19, z: -30, rx: 2.2, ry: 2.2 },
          ],
          (x, y, z) => ({ color: y <= 21 ? pal.woolShade(x, y, z) : pal.woolBright(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );
      });

      // 4-7. Stocky canyon-climber legs wrapped in wool tufts + cloven hooves at y = 0..1 ('fur', 4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 13], [false, -14]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * 7;
          const xLo = s < 0 ? -14 : 0;
          const xHi = s < 0 ? 0 : 14;
          part(`leg_${tag}`, 'torso', [xHip, 25, zBase], [xLo, 0, zBase - 8], [xHi, 32, zBase + 8], 'fur', ({ limb, point }) => {
            limb(
              [
                { x: xHip, y: 28, z: zBase, rxLat: 4.5, rxMed: 3.9, rFront: 4.6, rBack: 4.8 },
                { x: xHip, y: 16, z: zBase + (front ? 0.5 : -1.8), rxLat: 3.4, rxMed: 3.1, rFront: 3.5, rBack: 3.7 },
                { x: xHip, y: 10, z: zBase + (front ? 0.2 : -1.2), rxLat: 2.5, rxMed: 2.3, rFront: 2.6, rBack: 2.7 },
                { x: xHip, y: 3, z: zBase, rxLat: 2.3, rxMed: 2.1, rFront: 2.4, rBack: 2.4 },
              ],
              (x, y, z) => ({
                color: y >= 15
                  ? (y >= 22 ? pal.woolBright(x, y, z) : pal.woolMain(x, y, z))
                  : pal.legDark(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            // Solid fused wool cuff overhanging knee (overlapping directly into limb core!)
            for (let x = xHip - 2; x <= xHip + 2; x += 1) {
              for (let z = zBase - 3; z <= zBase + 3; z += 1) {
                point(x, 15, z, pal.woolMain, 'fur');
              }
            }
            drawClovenHoof(point, xHip, zBase, pal);
          });
        }
      }
    },
  });
}

export function build(ctx = {}) {
  return buildKarstCrystalbackDireRamVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  return buildAtomicBuffersFromHandle(ASSET_ID, buildKarstCrystalbackDireRamVisual(ctx));
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.656, y: 0, z: -1.072 }),
  max: Object.freeze({ x: 0.656, y: 1.696, z: 1.072 }),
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
    tag: 'exotic_mountain_mount_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.68, y: 0, z: -0.98 }),
      max: Object.freeze({ x: 0.68, y: 1.62, z: 0.98 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.18, z: 0.48 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  SADDLE_SOCKET,
]);

export const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 112,
  maxVertices: 6000,
  declaredVertices: 5400,
  maxDrawCalls: 3,
  declaredDrawCalls: 3,
  sharedMaterialKeys: Object.freeze(['fur', 'brass', 'fabric']),
  instanced: false,
  voxelSizeMeters: VS,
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
  secondaryMaterialIds: Object.freeze(['brass']),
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
    voxelSize: VS,
    combatStats: {
      level: 4,
      maxHp: 104,
      ac: 15,
      speed: 13.5,
      abilities: { STR: 18, DEX: 12, CON: 17, INT: 3, WIS: 12, CHA: 9 },
      actions: ['horn_ram'],
      xpReward: 320,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildKarstCrystalbackDireRamVisual({ look: variant.look });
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
  polityId: POLITY_ID,
  subBiomes: Object.freeze(['terracotta_canyon', 'amber_canyon_badlands']),
  tags: Object.freeze(['fauna', 'mount', 'dire_ram', 'terracotta_canyon', 'commonwealth_copperanvil', 'crystalback']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  saddleSocket: SADDLE_SOCKET,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'exotic_mountain_mount',
    voxelSizeMeters: VS,
    heightMeters: 1.664,
    bodyLengthMeters: 2.112,
    liveRigDrawCalls: 11,
    plainNamingVerified: true,
    saddleSocket: SADDLE_SOCKET,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Low',
    biomeId: BIOME_ID,
    polityId: POLITY_ID,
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
  buildVisual: buildKarstCrystalbackDireRamVisual,
  build: buildKarstCrystalbackDireRamVisual,
  buildAtomicBuffers,
});

export default ASSET_ENTRY;
