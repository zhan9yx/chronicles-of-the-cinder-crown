/**
 * @file src/content/packs/fauna/pastoral_livestock_and_farm_animals/crt_meadow_wooly_bell_sheep.js
 * Meadow Wooly Bell Sheep (`crt_meadow_wooly_bell_sheep`).
 * Biome target: `wildflower_meadow` (polity: `kingdom_morningstar`).
 *
 * Charming rural pasture sheep (7 solid bones, 15 drawCalls exact at LOD0 & LOD1):
 * - Fluffy scalloped cream-wool fleece puffs draped softly across back, flanks & crown (`fur`).
 * - Dark charcoal-brown face, drooping woolly ears, and slender legs (`fur`).
 * - Curved ivory hornlets and grounded cloven hooves at y = 0..1 (`scale`).
 * - Crimson woven pasture collar (`fabric`) with tiny swinging brass bell (`brass`).
 * - Symmetric horizontal-pupil amber `eye_cornea` eyes surviving LOD1 cleanly.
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
  hash3,
} from './pastoralFarmKit.js';

export const ASSET_ID = 'crt_meadow_wooly_bell_sheep';
export const BIOME_ID = 'wildflower_meadow';
export const POLITY_ID = 'kingdom_morningstar';
export const VOXEL_SIZE_METERS = 0.022;
const VS = VOXEL_SIZE_METERS;

const ASSET_NAME_ZH = '草甸绒毛铜铃绵羊';
const ASSET_NAME_EN = 'Meadow Wooly Bell Sheep';
const ASSET_LORE_ZH =
  '漫步于晨星王国野花草甸间的温顺绒毛绵羊。蓬松卷曲的奶油云朵般羊毛衬托着炭褐脸庞与微弯象牙小角，绯红织带项圈下悬着一枚清脆的黄铜牧铃。';

const MATERIAL_KEYS = Object.freeze(['fur', 'fabric', 'brass', 'scale', 'eye_cornea', 'eyelid_skin']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'caprid_ovid',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'PastoralLivestock',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.06,
  moodTint: Object.freeze([0.88, 0.64, 0.22]),
});

// head pivot [0, 26, 14]; recessed Option-B cornea at x=±3 (brow at x=±4), y=30..31, z=24..25
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-3 * VS, 4 * VS, 10 * VS]),
      max: Object.freeze([-2 * VS, 6 * VS, 12 * VS]),
    }),
    center: Object.freeze([-2.5 * VS, 5 * VS, 11 * VS]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#d9962b',
    eyelidHex: '#4f4038',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([3 * VS, 4 * VS, 10 * VS]),
      max: Object.freeze([4 * VS, 6 * VS, 12 * VS]),
    }),
    center: Object.freeze([3.5 * VS, 5 * VS, 11 * VS]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#d9962b',
    eyelidHex: '#4f4038',
    nocturnal: false,
  }),
]);

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#241c18', eyelidHex: '#52433a' },
    mouth: { bone: 'head', lipHex: '#332924', backingHex: '#1a1411' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#ffd166' },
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
  strideHz: 1.62,
  sway: 0.032,
  lateral: 0.015,
  counter: 0.028,
  tailLag: 0.72,
  crestLag: 0.16,
  breathHz: 0.44,
  breath: 0.008,
  curiosity: 0.24,
  windup: 0.36,
  strike: 0.16,
  recovery: 0.42,
});

export const MOTION_FIT = undefined;

const SHEEP_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.18, 0.18], ry: [-0.2, 0.2], rz: [-0.12, 0.12], bend: 0.28 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.65], ry: [-0.46, 0.46], rz: [-0.2, 0.2], bend: 0.82 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.42], ry: [-0.45, 0.45], rz: [-0.24, 0.24], bend: 0.58 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.52, 0.52], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.52, 0.52], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.52, 0.52], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.52, 0.52], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.82, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.82, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.82, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.82, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'wooly_cream_morningstar',
    look: Object.freeze({ form: 'cream_morningstar', biome: BIOME_ID }),
    summaryZh: '奶油绯铃绵羊：奶白卷毛、炭褐面庞、绯红项圈与亮黄铜牧铃',
  }),
  Object.freeze({
    id: 'wooly_oat_highland',
    look: Object.freeze({ form: 'oat_highland', biome: BIOME_ID }),
    summaryZh: '燕麦蓝铃绵羊：暖麦厚毛、深棕面庞、矢车菊蓝项圈与古铜牧铃',
  }),
]);

const P_CREAM = Object.freeze({
  woolBright: paint('fur', 0xf6f1e6, { variance: 0.02 }),
  woolMain: paint('fur', 0xede3cf, { variance: 0.025 }),
  woolShade: paint('fur', 0xd6c7ae, { variance: 0.025 }),
  woolDeep: paint('fur', 0xbaa88c, { variance: 0.03 }),
  faceDark: paint('fur', 0x382d27, { variance: 0.03 }),
  faceMid: paint('fur', 0x54443b, { variance: 0.03 }),
  faceSoft: paint('fur', 0x6e5a4f, { variance: 0.03 }),
  muzzleDark: 0x241d19,
  legDark: paint('fur', 0x3a2f29, { variance: 0.03 }),
  hoofDark: 0x211c19,
  hoofRim: 0x4d4036,
  hornBase: paint('scale', 0x99805a, { variance: 0.03 }),
  hornMid: paint('scale', 0xd9c598, { variance: 0.03 }),
  hornTip: paint('scale', 0x6e5a3d, { variance: 0.03 }),
  collarMain: paint('silk', 0xc92c24, { variance: 0.03 }),
  collarDark: paint('silk', 0x8a1a14, { variance: 0.03 }),
  collarStitch: 0xf2e2be,
  bellBright: paint('metal', 0xf2be42, { variance: 0.03 }),
  bellMid: paint('metal', 0xd19826, { variance: 0.03 }),
  bellShade: paint('metal', 0x8a5e12, { variance: 0.03 }),
  eyeIris: 0xf0a629,
  eyePupil: 0x17120d,
  eyeGlint: 0xfffaf0,
});

const P_OAT = Object.freeze({
  ...P_CREAM,
  woolBright: paint('fur', 0xe8d9c0, { variance: 0.025 }),
  woolMain: paint('fur', 0xd6c09e, { variance: 0.03 }),
  woolShade: paint('fur', 0xb89f7c, { variance: 0.03 }),
  woolDeep: paint('fur', 0x947b5c, { variance: 0.03 }),
  collarMain: paint('silk', 0x2e64a3, { variance: 0.03 }),
  collarDark: paint('silk', 0x1c3f6b, { variance: 0.03 }),
  bellBright: paint('metal', 0xdba95a, { variance: 0.03 }),
  bellMid: paint('metal', 0xb0803a, { variance: 0.03 }),
  bellShade: paint('metal', 0x735020, { variance: 0.03 }),
});

function buildSheepProfile() {
  return anatomicalProfile([
    { z: -18, cy: 22.0, rx: 5.5, ryTop: 5.8, ryBot: 5.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -12, cy: 22.5, rx: 8.8, ryTop: 8.2, ryBot: 7.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -2, cy: 22.5, rx: 9.6, ryTop: 8.8, ryBot: 8.0, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 8, cy: 23.0, rx: 9.4, ryTop: 8.6, ryBot: 8.0, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 14, cy: 23.5, rx: 7.4, ryTop: 7.2, ryBot: 6.6, station: ANATOMY_STATIONS.chest_keel },
    { z: 18, cy: 24.0, rx: 5.2, ryTop: 5.4, ryBot: 5.0, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function woolTone(pal, x, y, z, ny = 0) {
  const curl = Math.sin(z * 0.55 + y * 0.35) * 0.5 + Math.cos(x * 0.6 - z * 0.4) * 0.5;
  if (ny > 0.3 || (y >= 29 && curl > -0.1)) return pal.woolBright(x, y, z);
  if (ny < -0.5 || y <= 16) return pal.woolDeep(x, y, z);
  if (curl > 0.35) return pal.woolBright(x, y, z);
  if (curl < -0.45) return pal.woolShade(x, y, z);
  return pal.woolMain(x, y, z);
}

function drawCurvedHornlet(rod, s, pal) {
  // Bold curved ridged ivory-caramel hornlets reading clearly against cloud fleece at LOD0 & LOD1
  rod(
    [
      [s * 3.0, 33.4, 21.0, 2.0],
      [s * 6.5, 35.6, 19.8, 1.85],
      [s * 9.6, 35.0, 17.4, 1.7],
      [s * 11.2, 32.0, 16.5, 1.55],
      [s * 10.6, 28.8, 18.6, 1.35],
    ],
    (wx, wy, wz, t, seg) => {
      if (seg === 0 && t < 0.45) return pal.hornBase(wx, wy, wz);
      const ridge = Math.floor((wx + wy + wz) * 0.7) % 2 === 0;
      if (seg >= 3 && t > 0.5) return pal.hornTip(wx, wy, wz);
      return ridge ? pal.hornMid(wx, wy, wz) : pal.hornBase(wx, wy, wz);
    },
    'scale',
  );
}

export function buildMeadowWoolyBellSheepVisual(ctx = {}) {
  const form = ctx.look?.form || 'cream_morningstar';
  const pal = form === 'oat_highland' ? P_OAT : P_CREAM;
  const profile = buildSheepProfile();

  return buildPastoralCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: SHEEP_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Fluffy scalloped wool torso + proud crimson collar + brass pasture bell (3 draws)
      part('torso', 'root', [0, 22, 0], [-16, 10, -24], [16, 38, 24], 'fur', ({ loft, ellipsoid, ring, box, point }) => {
        loft(
          profile,
          -17,
          17,
          (x, y, z, v) => ({ color: woolTone(pal, x, y, z, v), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );

        // Cloud-like scalloped cream wool puffs covering back, flanks & rump
        const puffs = [
          // Dorsal cloud ridge
          [0, 30.0, -13, 5.8, 4.0, 5.2],
          [0, 30.8, -5, 6.4, 4.2, 5.8],
          [0, 31.2, 3, 6.4, 4.2, 5.6],
          [0, 30.4, 10.5, 5.5, 3.8, 4.6],
          // Left & right flank cloud billows
          [-7.6, 26.5, -11, 4.6, 4.4, 5.2],
          [7.6, 26.5, -11, 4.6, 4.4, 5.2],
          [-8.8, 25.0, -3, 4.8, 4.8, 5.6],
          [8.8, 25.0, -3, 4.8, 4.8, 5.6],
          [-8.6, 25.5, 6, 4.6, 4.6, 5.4],
          [8.6, 25.5, 6, 4.6, 4.6, 5.4],
          [-6.4, 25.2, 12, 4.0, 4.0, 4.2],
          [6.4, 25.2, 12, 4.0, 4.0, 4.2],
          // Lower scalloped fleece apron
          [-7.2, 19.2, -9, 4.2, 3.8, 4.8],
          [7.2, 19.2, -9, 4.2, 3.8, 4.8],
          [-8.0, 18.8, 0, 4.4, 4.0, 5.4],
          [8.0, 18.8, 0, 4.4, 4.0, 5.4],
          [-7.0, 19.2, 8.5, 4.1, 3.7, 4.4],
          [7.0, 19.2, 8.5, 4.1, 3.7, 4.4],
          // Rump & recessed chest apron leaving crimson collar clearly visible
          [0, 23.5, -17.5, 6.6, 5.8, 4.6],
          [0, 22.8, 14.5, 5.2, 5.0, 3.8],
        ];
        for (const [cx, cy, cz, rx, ry, rz] of puffs) {
          ellipsoid(cx, cy, cz, rx, ry, rz, (x, y, z, _nx, ny) => woolTone(pal, x, y, z, ny), 'fur');
        }

        // Vivid proud red woven pasture collar wrapped clearly outside neck wool ('fabric')
        const collarSec = { cy: 25.0, rx: 6.4, ryTop: 6.0, ryBot: 6.6 };
        ring(collarSec, 15.8, 1.0, 'fabric', (x, y) => {
          const stitch = (Math.abs(x) + Math.abs(y)) % 5 === 0 && y > 22;
          return stitch ? pal.collarStitch : y < 21.5 ? pal.collarDark(x, y, 16) : pal.collarMain(x, y, 16);
        }, 2);
        ring(collarSec, 17.5, 0.7, 'fabric', (x, y) => (
          y < 21.5 ? pal.collarDark(x, y, 18) : pal.collarMain(x, y, 18)
        ), 2);

        // Sturdy strap hanger connecting collar directly into brass pasture bell ('brass')
        box(-1, 18, 17, 1, 20, 20, (x, y, z) => pal.bellShade(x, y, z), 'brass');
        // Flared classic brass sheep bell (2-4 vox wide for crisp LOD0 & LOD1 glint!)
        box(-2, 16, 18, 2, 18, 21, (x, y, z) => (x === 0 && z === 21 ? pal.bellBright(x, y, z) : pal.bellMid(x, y, z)), 'brass');
        box(-2, 14, 17, 2, 15, 22, (x, y, z) => (y === 14 ? pal.bellShade(x, y, z) : pal.bellBright(x, y, z)), 'brass');
        // Dark clapper peeking out cleanly below rim (still 6-connected!)
        point(0, 13, 19, pal.bellShade, 'brass');
        point(0, 13, 20, pal.bellShade, 'brass');
        point(-1, 13, 19, pal.bellShade, 'brass');
        point(1, 13, 19, pal.bellShade, 'brass');
      });

      // 2. Plump fluffy wool bobtail ('fur', 1 draw)
      part('tail', 'torso', [0, 23, -17], [-6, 12, -28], [6, 30, -14], 'fur', ({ sweep, ellipsoid }) => {
        sweep(
          [
            { x: 0, y: 23.5, z: -17.5, rx: 3.1, ry: 3.0 },
            { x: 0, y: 20.5, z: -21.5, rx: 3.4, ry: 3.2 },
            { x: 0, y: 17.5, z: -23.0, rx: 2.5, ry: 2.6 },
          ],
          (x, y, z) => ({ color: woolTone(pal, x, y, z, y >= 21 ? 0.4 : -0.2), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );
        ellipsoid(0, 21.0, -21.8, 3.2, 3.2, 2.8, (x, y, z, _nx, ny) => woolTone(pal, x, y, z, ny), 'fur');
      });

      // 3. Wool neck, dark charcoal face, cloud crown puff, ears, ivory hornlets & recessed Option-B eyes
      part('head', 'torso', [0, 26, 14], [-14, 18, 10], [14, 42, 34], 'fur', ({ sweep, ellipsoid, rod, point, clear }) => {
        // Fluffy wool neck column joining solidly into torso collar
        sweep(
          [
            { x: 0, y: 24.5, z: 14.0, rx: 5.8, ry: 5.8 },
            { x: 0, y: 28.0, z: 17.5, rx: 5.1, ry: 5.2 },
            { x: 0, y: 31.0, z: 20.5, rx: 4.8, ry: 4.6 },
          ],
          (x, y, z) => ({ color: woolTone(pal, x, y, z, y > 28 ? 0.4 : 0), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );

        // Dark charcoal-brown sheep skull & gentle tapered snout
        ellipsoid(0, 31.0, 23.0, 4.6, 4.4, 4.8, (x, y, z, _nx, ny) => (
          ny > 0.25 ? pal.faceMid(x, y, z) : pal.faceDark(x, y, z)
        ), 'fur');
        sweep(
          [
            { x: 0, y: 30.0, z: 24.5, rx: 3.7, ry: 3.6 },
            { x: 0, y: 28.6, z: 28.0, rx: 2.9, ry: 2.9 },
            { x: 0, y: 27.6, z: 31.0, rx: 2.4, ry: 2.3 },
          ],
          (x, y, z) => ({
            color: z >= 29 ? pal.muzzleDark : (y >= 29.5 ? pal.faceSoft(x, y, z) : pal.faceDark(x, y, z)),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
        // Cute soft snout highlight bridge
        point(0, 29, 31, pal.faceSoft, 'fur');
        point(-1, 28, 32, pal.muzzleDark, 'fur');
        point(1, 28, 32, pal.muzzleDark, 'fur');

        // Adorable fluffy cream wool poll crown puffs
        ellipsoid(0, 35.0, 21.8, 4.6, 2.8, 4.2, (x, y, z, _nx, ny) => woolTone(pal, x, y, z, ny + 0.35), 'fur');
        ellipsoid(-2.2, 34.4, 23.2, 2.8, 2.2, 2.6, (x, y, z) => pal.woolBright(x, y, z), 'fur');
        ellipsoid(2.2, 34.4, 23.2, 2.8, 2.2, 2.6, (x, y, z) => pal.woolBright(x, y, z), 'fur');

        // Drooping charcoal woolly ears & curved ivory hornlets
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 4.0, 31.4, 21.5, 1.9],
              [s * 6.8, 30.2, 20.8, 1.7],
              [s * 9.5, 28.4, 21.2, 1.45],
            ],
            (wx, wy, wz) => (wy <= 29 ? pal.faceDark(wx, wy, wz) : pal.faceMid(wx, wy, wz)),
            'fur',
          );
          drawCurvedHornlet(rod, s, pal);
        }

        // Recessed brow-protected Option-B amber horizontal-pupil eyes (cornea at x=±3, brow overhang at x=±4)
        for (const s of [-1, 1]) {
          for (let dy = 0; dy <= 1; dy += 1) {
            for (let dz = 0; dz <= 1; dz += 1) {
              clear(s * 4, 30 + dy, 24 + dz);
              clear(s * 5, 30 + dy, 24 + dz);
              point(s * 2, 30 + dy, 24 + dz, 0x3b2f28, 'eyelid_skin');
              const col = (dy === 1 && dz === 1) ? pal.eyeGlint : (dy === 0 && dz === 1) ? pal.eyePupil : pal.eyeIris;
              point(s * 3, 30 + dy, 24 + dz, col, 'eye_cornea');
            }
          }
          for (let dz = -1; dz <= 2; dz += 1) {
            point(s * 3, 32, 24 + dz, 0x3b2f28, 'eyelid_skin');
            point(s * 4, 32, 24 + dz, pal.faceDark, 'fur');
            if (dz >= 0 && dz <= 1) {
              point(s * 3, 29, 24 + dz, 0x3b2f28, 'eyelid_skin');
              point(s * 4, 29, 24 + dz, pal.faceDark, 'fur');
            }
          }
          for (let dy = 0; dy <= 1; dy += 1) {
            point(s * 3, 30 + dy, 23, 0x3b2f28, 'eyelid_skin');
            point(s * 3, 30 + dy, 26, 0x3b2f28, 'eyelid_skin');
            point(s * 4, 30 + dy, 23, pal.faceDark, 'fur');
          }
        }
      });

      // 4-11. True 2-segment articulated sheep legs (`upper -> lower`) tucked cleanly inside fleece!
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 10], [false, -11]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * 5.2;
          const pivotX = s * 5;
          const kneeY = front ? 11 : 12;
          const kneeZ = zBase + (front ? 0.3 : -0.8);
          const xLo = s < 0 ? -12 : 0;
          const xHi = s < 0 ? 0 : 12;

          part(`leg_${tag}_upper`, 'torso', [pivotX, 19, zBase], [xLo, kneeY - 3, zBase - 6], [xHi, 23, zBase + 6], 'fur', ({ limb, ellipsoid }) => {
            // Rounded shoulder/hip wool ball embedded cleanly inside fleece torso
            ellipsoid(xHip, 19, zBase, 3.0, 3.0, 3.2, (x, y, z, _nx, ny) => woolTone(pal, x, y, z, ny), 'fur');
            limb(
              [
                { x: xHip, y: 20, z: zBase, rxLat: 3.0, rxMed: 2.8, rFront: 3.1, rBack: 3.3 },
                { x: xHip, y: 15, z: zBase + (front ? 0.2 : -0.4), rxLat: 2.5, rxMed: 2.4, rFront: 2.6, rBack: 2.7 },
                { x: xHip, y: kneeY, z: kneeZ, rxLat: 1.9, rxMed: 1.8, rFront: 2.0, rBack: 2.1 },
              ],
              (x, y, z) => ({
                color: y >= 14 ? woolTone(pal, x, y, z, 0.2) : pal.legDark(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
          });

          part(`leg_${tag}_lower`, `leg_${tag}_upper`, [pivotX, kneeY, Math.round(kneeZ)], [xLo, 0, zBase - 6], [xHi, kneeY + 3, zBase + 6], 'fur', ({ limb, point }) => {
            limb(
              [
                { x: xHip, y: kneeY + 2, z: kneeZ, rxLat: 1.9, rxMed: 1.8, rFront: 2.0, rBack: 2.1 },
                { x: xHip, y: 7, z: zBase + (front ? 0.1 : -0.6), rxLat: 1.7, rxMed: 1.6, rFront: 1.8, rBack: 1.9 },
                { x: xHip, y: 3, z: zBase, rxLat: 1.7, rxMed: 1.6, rFront: 1.8, rBack: 1.8 },
              ],
              (x, y, z) => ({ color: pal.legDark(x, y, z), mat: 'fur' }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawClovenHoof(point, xHip, zBase, {
              hoofDark: pal.hoofDark,
              hoofRim: pal.hoofRim,
              mat: 'scale',
              radiusX: 2.0,
              radiusF: 2.4,
              radiusB: 2.0,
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
  return buildMeadowWoolyBellSheepVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  return buildAtomicBuffersFromHandle(ASSET_ID, buildMeadowWoolyBellSheepVisual(ctx));
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.297, y: 0, z: -0.638 }),
  max: Object.freeze({ x: 0.297, y: 0.836, z: 0.638 }),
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
      min: Object.freeze({ x: -0.30, y: 0, z: -0.62 }),
      max: Object.freeze({ x: 0.30, y: 0.83, z: 0.62 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.11, z: 0.30 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'collar', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: -0.05, z: 0.40 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
]);

export const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 104,
  maxVertices: 6000,
  declaredVertices: 4800,
  maxDrawCalls: 3,
  declaredDrawCalls: 3,
  sharedMaterialKeys: Object.freeze(['fur', 'fabric', 'brass']),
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
  elevationDeg: 22,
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
    voxelSize: VS,
    combatStats: {
      level: 1,
      maxHp: 24,
      ac: 11,
      speed: 7.5,
      abilities: { STR: 10, DEX: 10, CON: 12, INT: 2, WIS: 11, CHA: 8 },
      actions: ['horn_butt'],
      xpReward: 15,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildMeadowWoolyBellSheepVisual({ look: variant.look });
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
  tags: Object.freeze(['fauna', 'livestock', 'sheep', 'pastoral', 'wildflower_meadow', 'kingdom_morningstar']),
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
    sizeTier: 'pastoral_medium_livestock',
    voxelSizeMeters: VS,
    heightMeters: 0.836,
    bodyLengthMeters: 1.276,
    liveRigDrawCalls: 19,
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
  buildVisual: buildMeadowWoolyBellSheepVisual,
  build: buildMeadowWoolyBellSheepVisual,
  buildAtomicBuffers,
});

export default ASSET_ENTRY;
