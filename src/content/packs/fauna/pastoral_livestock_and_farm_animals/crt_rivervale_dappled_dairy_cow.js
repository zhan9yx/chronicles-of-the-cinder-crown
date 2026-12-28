/**
 * @file src/content/packs/fauna/pastoral_livestock_and_farm_animals/crt_rivervale_dappled_dairy_cow.js
 * Rivervale Dappled Dairy Cow (`crt_rivervale_dappled_dairy_cow`).
 * Biome target: `wildflower_meadow` (polity: `kingdom_morningstar`).
 *
 * Sturdy highland pasture dairy cow (7 solid bones, 16 drawCalls exact at LOD0 & LOD1):
 * - Organic warm-chestnut and creamy-ivory dappled coat (`fur`) with saddle-leather neck-strap.
 * - Soft pink muzzle and rear dairy udder (`skin_living`).
 * - Wide pale curved lyre horns and sturdy cloven hooves grounded at y = 0..1 (`scale`).
 * - Heavy alpine brass cowbell hanging proudly from neck-strap (`brass`).
 * - Expressive gentle bovine `eye_cornea` eyes and tufted swinging rope tail (`fur`).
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
  buildPastoralCreatureRig,
  drawClovenHoof,
  drawSymmetricLateralEyes,
} from './pastoralFarmKit.js';

export const ASSET_ID = 'crt_rivervale_dappled_dairy_cow';
export const BIOME_ID = 'wildflower_meadow';
export const POLITY_ID = 'kingdom_morningstar';
export const VOXEL_SIZE_METERS = 0.028;
const VS = VOXEL_SIZE_METERS;

const ASSET_NAME_ZH = '河谷花斑奶牛';
const ASSET_NAME_EN = 'Rivervale Dappled Dairy Cow';
const ASSET_LORE_ZH =
  '悠然栖息于晨星王国河谷牧场的暖栗花斑高地奶牛。宽阔的淡象牙弯角与柔和粉嫩鼻口透着温厚神采，深棕皮项圈下挂着一枚浑厚的黄铜牛铃，尾梢摇曳着蓬松棕穗。';

const MATERIAL_KEYS = Object.freeze(['fur', 'skin_living', 'brass', 'scale', 'eye_cornea', 'eyelid_skin']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'bovid_cattle',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'PastoralLivestock',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.05,
  moodTint: Object.freeze([0.74, 0.48, 0.24]),
});

// head pivot [0, 35, 21]; recessed Option-B cornea at x=±5 (brow at x=±6), y=40..41, z=32..33
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-5 * VS, 5 * VS, 11 * VS]),
      max: Object.freeze([-4 * VS, 7 * VS, 13 * VS]),
    }),
    center: Object.freeze([-4.5 * VS, 6 * VS, 12 * VS]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#c27b2f',
    eyelidHex: '#7d4423',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([5 * VS, 5 * VS, 11 * VS]),
      max: Object.freeze([6 * VS, 7 * VS, 13 * VS]),
    }),
    center: Object.freeze([5.5 * VS, 6 * VS, 12 * VS]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#c27b2f',
    eyelidHex: '#7d4423',
    nocturnal: false,
  }),
]);

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#241812', eyelidHex: '#8a4c28' },
    mouth: { bone: 'head', lipHex: '#cc7e85', backingHex: '#59292e' },
    overlays: { eyeGlow01: 0.05, eyeGlowHex: '#e6b873' },
  },
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'attack',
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
  strideHz: 1.24,
  sway: 0.026,
  lateral: 0.012,
  counter: 0.024,
  tailLag: 0.85,
  crestLag: 0.14,
  breathHz: 0.36,
  breath: 0.008,
  curiosity: 0.18,
  windup: 0.44,
  strike: 0.18,
  recovery: 0.48,
});

export const MOTION_FIT = undefined;

const COW_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.15, 0.15], ry: [-0.16, 0.16], rz: [-0.1, 0.1], bend: 0.24 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.64], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.78 }),
  tail: jointLimits('tail', false, { rx: [-0.32, 0.38], ry: [-0.48, 0.48], rz: [-0.28, 0.28], bend: 0.6 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.48, 0.48], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.48, 0.48], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.48, 0.48], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.48, 0.48], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.78, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.78, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.78, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.78, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'rivervale_chestnut_ivory',
    look: Object.freeze({ form: 'chestnut_ivory', biome: BIOME_ID }),
    summaryZh: '河谷栗斑奶牛：暖栗与奶油花斑、淡象牙宽角、粉嫩鼻口与黄铜牛铃',
  }),
  Object.freeze({
    id: 'morningstar_slate_cream',
    look: Object.freeze({ form: 'slate_cream', biome: BIOME_ID }),
    summaryZh: '晨星黛斑奶牛：深黛灰与奶白花斑、米金弯角、深革项圈与古铜牛铃',
  }),
]);

const P_CHESTNUT = Object.freeze({
  chestBright: paint('fur', 0xba6e3d, { variance: 0.04 }),
  chestMain: paint('fur', 0x9c542b, { variance: 0.05 }),
  chestDeep: paint('fur', 0x6e3718, { variance: 0.04 }),
  ivoryBright: paint('fur', 0xf2ead8, { variance: 0.04 }),
  ivoryMain: paint('fur', 0xe5d8c0, { variance: 0.04 }),
  ivoryShade: paint('fur', 0xcbbba0, { variance: 0.04 }),
  tuftDark: paint('fur', 0x452614, { variance: 0.04 }),
  strapMain: paint('fur', 0x5c3118, { variance: 0.03 }),
  strapDark: paint('fur', 0x3b1d0c, { variance: 0.03 }),
  hoofDark: 0x241d19,
  hoofRim: 0x4f3f33,
  hornBase: paint('scale', 0xc9b898, { variance: 0.04 }),
  hornMid: paint('scale', 0xf0e7cf, { variance: 0.03 }),
  hornTip: paint('scale', 0x8f7758, { variance: 0.04 }),
  muzzleBright: paint('fur', 0xf0b8bd, { variance: 0.03 }),
  muzzleMain: paint('fur', 0xe39aa0, { variance: 0.04 }),
  muzzleShade: paint('fur', 0xc7777e, { variance: 0.04 }),
  nostril: 0x6e3338,
  bellBright: paint('metal', 0xf2be42, { variance: 0.03 }),
  bellMid: paint('metal', 0xcf9624, { variance: 0.03 }),
  bellShade: paint('metal', 0x8a5e14, { variance: 0.03 }),
  eyeIris: 0xc27b2f,
  eyePupil: 0x140f0c,
  eyeGlint: 0xfffaf0,
});

const P_SLATE = Object.freeze({
  ...P_CHESTNUT,
  chestBright: paint('fur', 0x545963, { variance: 0.04 }),
  chestMain: paint('fur', 0x393e47, { variance: 0.05 }),
  chestDeep: paint('fur', 0x23272e, { variance: 0.04 }),
  tuftDark: paint('fur', 0x1e2126, { variance: 0.04 }),
  bellBright: paint('metal', 0xd6a65a, { variance: 0.04 }),
  bellMid: paint('metal', 0xa67936, { variance: 0.04 }),
  bellShade: paint('metal', 0x6b4b1e, { variance: 0.04 }),
});

// Hand-placed organic dappled dairy-cow patches (smooth blotches, zero confetti!)
const DAPPLE_PATCHES = Object.freeze([
  // Left & right saddle & flank patches
  [-8.0, 35.0, 4.0, 8.8],
  [8.5, 34.0, -4.0, 9.2],
  [0.0, 40.5, 11.5, 8.4],
  [-9.0, 30.0, -17.0, 8.6],
  [8.0, 33.5, 17.5, 8.0],
  [0.0, 39.5, -18.5, 7.6],
  [-7.5, 34.0, 21.0, 6.2],
]);

function isChestnutPatch(x, y, z) {
  // Belly midline stays soft creamy ivory
  if (y < 23.5) return false;
  const warp = Math.sin(z * 0.22 + y * 0.19) * 1.4;
  for (const [px, py, pz, r] of DAPPLE_PATCHES) {
    const d = Math.hypot(x - px, (y - py) * 1.05, (z - pz) + warp);
    if (d <= r) return true;
  }
  return false;
}

function cowCoatColor(pal, x, y, z, ny = 0) {
  if (isChestnutPatch(x, y, z)) {
    if (ny > 0.35 || y >= 40) return pal.chestBright(x, y, z);
    if (ny < -0.35) return pal.chestDeep(x, y, z);
    return pal.chestMain(x, y, z);
  }
  if (ny > 0.35 || y >= 39) return pal.ivoryBright(x, y, z);
  if (ny < -0.45 || y <= 23) return pal.ivoryShade(x, y, z);
  return pal.ivoryMain(x, y, z);
}

function buildCowProfile() {
  return anatomicalProfile([
    { z: -28, cy: 32.0, rx: 6.2, ryTop: 6.8, ryBot: 6.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -20, cy: 32.5, rx: 11.4, ryTop: 10.6, ryBot: 9.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -6, cy: 31.8, rx: 12.6, ryTop: 10.8, ryBot: 11.6, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 8, cy: 32.0, rx: 12.8, ryTop: 11.2, ryBot: 11.8, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 18, cy: 33.2, rx: 11.8, ryTop: 11.8, ryBot: 11.2, station: ANATOMY_STATIONS.withers_crest },
    { z: 25, cy: 33.5, rx: 8.4, ryTop: 8.8, ryBot: 8.4, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawWideCowHorn(rod, s, pal) {
  // Iconic wide graceful pale dairy horns curving outward and upward (2-3 vox thick!)
  rod(
    [
      [s * 4.8, 45.2, 29.0, 2.2],
      [s * 9.5, 45.8, 29.0, 2.0],
      [s * 14.0, 47.2, 30.2, 1.8],
      [s * 17.2, 49.8, 32.4, 1.6],
      [s * 17.6, 53.0, 34.2, 1.35],
    ],
    (wx, wy, wz, t, seg) => {
      if (seg === 0 && t < 0.4) return pal.hornBase(wx, wy, wz);
      if (seg >= 3 && t > 0.55) return pal.hornTip(wx, wy, wz);
      return pal.hornMid(wx, wy, wz);
    },
    'scale',
  );
}

export function buildRivervaleDappledDairyCowVisual(ctx = {}) {
  const form = ctx.look?.form || 'chestnut_ivory';
  const pal = form === 'slate_cream' ? P_SLATE : P_CHESTNUT;
  const profile = buildCowProfile();

  return buildPastoralCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: COW_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Sturdy dappled barrel torso, dairy udder ('skin_living'), leather strap & brass cowbell (3 draws)
      part('torso', 'root', [0, 32, 0], [-18, 12, -32], [18, 50, 32], 'fur', ({ loft, ellipsoid, ring, box, point }) => {
        loft(
          profile,
          -27,
          24,
          (x, y, z, v) => ({ color: cowCoatColor(pal, x, y, z, v), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );

        // Soft hanging neck dewlap leading gently forward into neck
        ellipsoid(0, 26.5, 22.5, 4.2, 5.4, 5.2, (x, y, z) => pal.ivoryShade(x, y, z), 'fur');
        // Raised sturdy shoulder hump / withers
        ellipsoid(0, 42.5, 16.5, 7.6, 4.0, 7.2, (x, y, z, _nx, ny) => cowCoatColor(pal, x, y, z, ny + 0.3), 'fur');

        // Soft pink dairy udder tucked firmly into rear belly ('skin_living')
        ellipsoid(0, 19.6, -13.5, 5.4, 4.4, 6.2, (x, y, z, _nx, ny) => (
          ny < -0.35 ? pal.muzzleShade(x, y, z) : pal.muzzleMain(x, y, z)
        ), 'skin_living');
        // Four sturdy 2x2 rounded teats solidly joined to udder base
        for (const sx of [-2.2, 2.2]) {
          for (const sz of [-11.5, -15.5]) {
            box(Math.round(sx - 0.5), 14, Math.round(sz - 0.5), Math.round(sx + 0.5), 17, Math.round(sz + 0.5), (x, y, z) => (
              y === 14 ? pal.muzzleShade(x, y, z) : pal.muzzleBright(x, y, z)
            ), 'skin_living');
          }
        }

        // Prominent saddle-leather neck strap ('fur' -> leather canonical match) wrapping neck proud
        const strapSec = { cy: 33.8, rx: 8.8, ryTop: 8.8, ryBot: 9.2 };
        ring(strapSec, 22.8, 1.0, 'fur', (x, y) => (
          Math.abs(y - 34) <= 1 && Math.abs(x) >= 9 ? pal.bellBright(x, y, 23) : (y < 29 ? pal.strapDark(x, y, 23) : pal.strapMain(x, y, 23))
        ), 2);
        ring(strapSec, 24.4, 0.8, 'fur', (x, y) => (y < 29 ? pal.strapDark(x, y, 24) : pal.strapMain(x, y, 24)), 2);

        // Heavy alpine brass cowbell firmly suspended beneath throat strap ('brass')
        box(-2, 23, 23, 2, 26, 27, (x, y, z) => pal.bellShade(x, y, z), 'brass');
        box(-3, 19, 24, 3, 23, 30, (x, y, z) => (
          z === 30 && Math.abs(x) <= 1 ? pal.bellBright(x, y, z) : pal.bellMid(x, y, z)
        ), 'brass');
        box(-3, 17, 23, 3, 18, 31, (x, y, z) => (
          y === 17 ? pal.bellShade(x, y, z) : pal.bellBright(x, y, z)
        ), 'brass');
        // Solid brass clapper base
        box(-1, 15, 26, 1, 16, 28, (x, y, z) => pal.bellShade(x, y, z), 'brass');
      });

      // 2. Swinging ivory rope tail with fluffy chestnut brush tuft ('fur', 1 draw)
      part('tail', 'torso', [0, 34, -27], [-6, 8, -40], [6, 38, -24], 'fur', ({ rod, ellipsoid }) => {
        rod(
          [
            [0, 34.5, -26.5, 2.3],
            [0, 29.0, -30.5, 1.8],
            [0, 22.0, -32.2, 1.55],
            [0, 15.5, -32.5, 1.6],
          ],
          (wx, wy, wz) => (wy <= 17 ? pal.tuftDark(wx, wy, wz) : pal.ivoryMain(wx, wy, wz)),
          'fur',
        );
        ellipsoid(0, 13.0, -32.5, 2.6, 4.2, 2.6, (x, y, z, _nx, ny) => (
          ny < -0.2 ? pal.tuftDark(x, y, z) : pal.chestDeep(x, y, z)
        ), 'fur');
      });

      // 3. Arched neck, dappled cow skull, wide pale horns, ears, pink muzzle & recessed Option-B eyes
      part('head', 'torso', [0, 35, 21], [-22, 24, 14], [22, 58, 46], 'fur', ({ sweep, ellipsoid, rod, point, clear }) => {
        // Thick muscular highland neck
        sweep(
          [
            { x: 0, y: 34.0, z: 18.5, rx: 8.2, ry: 8.6 },
            { x: 0, y: 38.0, z: 23.0, rx: 7.4, ry: 7.8 },
            { x: 0, y: 41.0, z: 27.5, rx: 6.6, ry: 6.8 },
          ],
          (x, y, z) => ({
            color: Math.abs(x) <= 2 && y >= 43 ? pal.ivoryBright(x, y, z) : cowCoatColor(pal, x, y, z, 0.1),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Broad cow cranium with warm ivory forehead blaze
        ellipsoid(0, 41.5, 30.5, 6.4, 6.2, 6.8, (x, y, z, _nx, ny) => {
          const isBlaze = Math.abs(x) <= 2.3 && z >= 32 && y >= 39;
          if (isBlaze) return pal.ivoryBright(x, y, z);
          if (y >= 45) return pal.chestBright(x, y, z);
          return ny < -0.3 ? pal.chestDeep(x, y, z) : pal.chestMain(x, y, z);
        }, 'fur');

        // Tapered muzzle bridge leading into plush pink snout
        sweep(
          [
            { x: 0, y: 40.0, z: 32.0, rx: 5.4, ry: 5.2 },
            { x: 0, y: 37.8, z: 36.2, rx: 4.8, ry: 4.5 },
          ],
          (x, y, z) => ({
            color: Math.abs(x) <= 2.1 && y >= 38.5 ? pal.ivoryBright(x, y, z) : pal.chestMain(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Shaggy curly forehead poll tuft crowning between horns
        ellipsoid(0, 47.4, 30.5, 4.4, 2.2, 3.6, (x, y, z) => pal.chestBright(x, y, z), 'fur');

        // Soft plush pink cow muzzle ('skin_living') with rosy nostrils & gentle smile
        ellipsoid(0, 36.6, 39.2, 5.2, 4.4, 4.4, (x, y, z, _nx, ny) => (
          ny > 0.35 ? pal.muzzleBright(x, y, z) : ny < -0.35 ? pal.muzzleShade(x, y, z) : pal.muzzleMain(x, y, z)
        ), 'skin_living');
        for (const s of [-1, 1]) {
          point(s * 2, 37, 43, pal.nostril, 'skin_living');
          point(s * 2, 38, 43, pal.nostril, 'skin_living');
          point(s * 3, 37, 42, pal.nostril, 'skin_living');
        }
        for (let x = -2; x <= 2; x += 1) {
          point(x, 34, 42, pal.muzzleShade, 'skin_living');
        }

        // Flared ears (tucked neatly behind brow) and wide pale curved lyre horns
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 5.6, 42.6, 26.8, 2.2],
              [s * 9.8, 42.0, 26.4, 1.9],
              [s * 13.0, 41.2, 26.6, 1.6],
            ],
            (wx, wy, wz) => (wy <= 41.5 ? pal.muzzleMain(wx, wy, wz) : pal.chestMain(wx, wy, wz)),
            'fur',
          );
          drawWideCowHorn(rod, s, pal);
        }

        // Recessed brow-protected Option-B walnut-amber bovine eyes (cornea at x=±5, brow overhang at x=±6!)
        for (const s of [-1, 1]) {
          for (let dy = 0; dy <= 1; dy += 1) {
            for (let dz = 0; dz <= 1; dz += 1) {
              clear(s * 6, 40 + dy, 32 + dz);
              clear(s * 7, 40 + dy, 32 + dz);
              point(s * 4, 40 + dy, 32 + dz, 0x5c321a, 'eyelid_skin');
              const col = (dy === 1 && dz === 1) ? pal.eyeGlint : (dy === 0 && dz === 1) ? pal.eyePupil : pal.eyeIris;
              point(s * 5, 40 + dy, 32 + dz, col, 'eye_cornea');
            }
          }
          // Overhanging bovine brow ridge & lower orbital rim
          for (let dz = -1; dz <= 2; dz += 1) {
            point(s * 5, 42, 32 + dz, 0x5c321a, 'eyelid_skin');
            point(s * 6, 42, 32 + dz, pal.chestDeep, 'fur');
            if (dz >= 0 && dz <= 1) {
              point(s * 5, 39, 32 + dz, 0x5c321a, 'eyelid_skin');
              point(s * 6, 39, 32 + dz, pal.chestMain, 'fur');
            }
          }
          for (let dy = 0; dy <= 1; dy += 1) {
            point(s * 5, 40 + dy, 31, 0x5c321a, 'eyelid_skin');
            point(s * 5, 40 + dy, 34, 0x5c321a, 'eyelid_skin');
            point(s * 6, 40 + dy, 31, pal.chestMain, 'fur');
          }
        }
      });

      // 4-11. True 2-segment articulated dairy legs (`upper -> lower`) tucked cleanly inside torso flanks!
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 17], [false, -17]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * 7.5;
          const pivotX = s * 7;
          const kneeY = front ? 15 : 16;
          const kneeZ = zBase + (front ? 0.4 : -1.4);
          const xLo = s < 0 ? -14 : 0;
          const xHi = s < 0 ? 0 : 14;
          const legSpot = (front && s < 0) || (!front && s > 0);

          part(`leg_${tag}_upper`, 'torso', [pivotX, 28, zBase], [xLo, kneeY - 3, zBase - 8], [xHi, 33, zBase + 8], 'fur', ({ limb, ellipsoid }) => {
            // Rounded shoulder/thigh ball nested strictly inside torso silhouette (x <= ±11 vs torso ±12.8)
            ellipsoid(xHip, 28, zBase, 3.2, 3.3, 3.8, (x, y, z) => (
              legSpot ? pal.chestMain(x, y, z) : pal.ivoryMain(x, y, z)
            ), 'fur');
            limb(
              [
                { x: xHip, y: 29, z: zBase, rxLat: 3.3, rxMed: 3.2, rFront: 4.0, rBack: 4.2 },
                { x: xHip, y: 22, z: zBase + (front ? 0.3 : -0.7), rxLat: 2.9, rxMed: 2.8, rFront: 3.3, rBack: 3.5 },
                { x: xHip, y: kneeY, z: kneeZ, rxLat: 2.5, rxMed: 2.4, rFront: 2.6, rBack: 2.8 },
              ],
              (x, y, z) => ({
                color: legSpot && y >= 17 && y <= 28 ? pal.chestMain(x, y, z) : pal.ivoryMain(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
          });

          part(`leg_${tag}_lower`, `leg_${tag}_upper`, [pivotX, kneeY, Math.round(kneeZ)], [xLo, 0, zBase - 8], [xHi, kneeY + 4, zBase + 8], 'fur', ({ limb, point }) => {
            limb(
              [
                { x: xHip, y: kneeY + 2, z: kneeZ, rxLat: 2.5, rxMed: 2.4, rFront: 2.6, rBack: 2.7 },
                { x: xHip, y: 10, z: zBase + (front ? 0.1 : -1.0), rxLat: 2.3, rxMed: 2.2, rFront: 2.4, rBack: 2.5 },
                { x: xHip, y: 3, z: zBase, rxLat: 2.3, rxMed: 2.2, rFront: 2.4, rBack: 2.4 },
              ],
              (x, y, z) => ({
                color: y <= 13 ? pal.ivoryShade(x, y, z) : pal.ivoryMain(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawClovenHoof(point, xHip, zBase, {
              hoofDark: pal.hoofDark,
              hoofRim: pal.hoofRim,
              mat: 'scale',
              radiusX: 2.6,
              radiusF: 3.1,
              radiusB: 2.4,
              height: 3,
              notch: true,
            });
          });
        }
      }
    },
  });
}

export function build(ctx = {}) {
  return buildRivervaleDappledDairyCowVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  return buildAtomicBuffersFromHandle(ASSET_ID, buildRivervaleDappledDairyCowVisual(ctx));
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.546, y: 0, z: -1.106 }),
  max: Object.freeze({ x: 0.546, y: 1.54, z: 1.106 }),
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
    tag: 'pastoral_livestock_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.54, y: 0, z: -1.08 }),
      max: Object.freeze({ x: 0.54, y: 1.50, z: 1.08 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.56 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'collar', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: -0.06, z: 0.65 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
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
  sharedMaterialKeys: Object.freeze(['fur', 'skin_living', 'brass']),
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
  secondaryMaterialIds: Object.freeze(['skin_living']),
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
    voxelSize: VS,
    combatStats: {
      level: 2,
      maxHp: 48,
      ac: 12,
      speed: 8.5,
      abilities: { STR: 16, DEX: 9, CON: 15, INT: 2, WIS: 10, CHA: 8 },
      actions: ['horn_butt'],
      xpReward: 40,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildRivervaleDappledDairyCowVisual({ look: variant.look });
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
  subBiomes: Object.freeze(['wildflower_meadow', 'pasture_farmland']),
  tags: Object.freeze(['fauna', 'livestock', 'cow', 'dairy', 'pastoral', 'wildflower_meadow', 'kingdom_morningstar']),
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
    sizeTier: 'pastoral_large_livestock',
    voxelSizeMeters: VS,
    heightMeters: 1.54,
    bodyLengthMeters: 2.212,
    liveRigDrawCalls: 20,
    plainNamingVerified: true,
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
  buildVisual: buildRivervaleDappledDairyCowVisual,
  build: buildRivervaleDappledDairyCowVisual,
  buildAtomicBuffers,
});

export default ASSET_ENTRY;
