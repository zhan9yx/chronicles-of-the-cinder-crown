/**
 * @file src/content/packs/fauna/coastal_coral_and_tidepool_fauna/crt_coastal_armored_hermit_spire_crab.js
 * Coastal Armored Hermit Spire Crab (`crt_coastal_armored_hermit_spire_crab`).
 * Biome target: `coastal_saltmarsh_harbor`.
 *
 * Articulated whimsical fantasy giant tidepool hermit crab (`arachnid`,
 * vs = 0.026m, 14 drawCalls):
 * - Spiraled teal-and-ivory glazed conch shell (`abdomen`: `glaze`, `foliage`,
 *   `ashlar`) sculpted with fluted logarithmic coils, flaring ivory-rose lip,
 *   barnacle clusters, and vibrant rose staghorn coral tufts on the crown.
 * - Armored crimson-and-sand cephalothorax (`torso`: `scale`) emerging from
 *   the shell aperture with scalloped brow hood protecting stalked eyes.
 * - Articulated eye stalks (`head`: `scale`, `eye_cornea`) topped with glossy
 *   bulbous pearl-dark eyes and crisp catchlights.
 * - Asymmetric giant crimson pincer claws (`arm_L` cutter, `arm_R` heavy crusher)
 *   with serrated ivory-edged snapping teeth.
 * - Six splayed segmented walking legs (`leg_FL/FR/ML/MR/BL/BR`) grounded
 *   solidly at y = 0..2 (`minY === 0` at both LOD0 and LOD1).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';
import {
  buildAtomicBuffersFromHandle,
  buildCoastalCreatureRig,
  hash3,
  mixHex,
} from './coastalFaunaKit.js';

export const ASSET_ID = 'crt_coastal_armored_hermit_spire_crab';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const VOXEL_SIZE_METERS = 0.026;
const VS = VOXEL_SIZE_METERS;

const ASSET_NAME_ZH = '珊冠螺铠寄居蟹';
const ASSET_NAME_EN = 'Coastal Armored Hermit Spire Crab';
const ASSET_LORE_ZH =
  '漫步于盐沼潮汐池的奇幻巨型寄居蟹，背负青釉象牙纹螺旋海螺，螺顶簇生粉玫鹿角珊瑚与浅白藤壶。绯红甲壳与大小不对称的巨螯守卫着灵动的长柄圆眼。';

const MATERIAL_KEYS = Object.freeze([
  'scale',
  'glaze',
  'foliage',
  'ashlar',
  'eye_cornea',
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'crustacean_decapod',
  archetype: 'arachnid',
  intelligenceTier: 'Instinct',
  dignityTier: 'CoastalWildlife',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.28, 0.85, 0.88]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.156, 0.104, 0.078]),
      max: Object.freeze([-0.078, 0.182, 0.156]),
    }),
    center: Object.freeze([-0.117, 0.143, 0.117]),
    facing: Object.freeze([-0.24, 0.2, 0.95]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#122c38',
    eyelidHex: '#a82c25',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.078, 0.104, 0.078]),
      max: Object.freeze([0.156, 0.182, 0.156]),
    }),
    center: Object.freeze([0.117, 0.143, 0.117]),
    facing: Object.freeze([0.24, 0.2, 0.95]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#122c38',
    eyelidHex: '#a82c25',
    nocturnal: false,
  }),
]);

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#4f1210', eyelidHex: '#b83228' },
    mouth: { bone: 'head', lipHex: '#c94c38', backingHex: '#3b1512' },
    overlays: { eyeGlow01: 0.14, eyeGlowHex: '#63e2e6' },
  },
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'special',
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  attackStyle: 'spider_fang_stab',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'forage',
  strideHz: 1.7,
  sway: 0.045,
  lateral: 0.04,
  counter: 0.06,
  breathHz: 0.5,
  breath: 0.01,
  curiosity: 0.3,
  windup: 0.3,
  strike: 0.14,
  recovery: 0.38,
});

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'hermit_teal_conch_rose_coral',
    look: Object.freeze({ form: 'teal_conch_rose_coral', biome: BIOME_ID }),
    summaryZh: '青釉象牙纹海螺配粉玫珊瑚与绯红甲蟹',
  }),
  Object.freeze({
    id: 'hermit_jade_nautilus_amber_coral',
    look: Object.freeze({ form: 'jade_nautilus_amber_coral', biome: BIOME_ID }),
    summaryZh: '翡白螺旋贝壳配珊瑚橘枝与赭锈巨螯蟹',
  }),
]);

const P_TEAL = Object.freeze({
  shellTeal: paint('glaze', 0x1a7f8a, { variance: 0.05 }),
  shellTealDeep: paint('glaze', 0x0f4d5c, { variance: 0.05 }),
  shellAqua: paint('glaze', 0x45b0b5, { variance: 0.04 }),
  shellIvory: paint('glaze', 0xefe5d0, { variance: 0.03 }),
  shellLipRose: paint('glaze', 0xe3b8ac, { variance: 0.04 }),
  coralDeep: paint('plaster', 0xc94265, { variance: 0.05 }),
  coralMid: paint('plaster', 0xe66a87, { variance: 0.05 }),
  coralTip: paint('plaster', 0xf7b0bc, { variance: 0.04 }),
  lichen: paint('plaster', 0x569c84, { variance: 0.05 }),
  crabDark: paint('scale', 0x7d1e1c, { variance: 0.05 }),
  crabMain: paint('scale', 0xc2352c, { variance: 0.06 }),
  crabBright: paint('scale', 0xe05e42, { variance: 0.05 }),
  crabSand: paint('scale', 0xe6caa0, { variance: 0.04 }),
  crabTip: paint('scale', 0x451a14, { variance: 0.04 }),
  barnacle: paint('ashlar', 0xd6d0c2, { variance: 0.05 }),
  barnacleBase: paint('ashlar', 0x99958b, { variance: 0.05 }),
});

const P_JADE = Object.freeze({
  ...P_TEAL,
  shellTeal: paint('glaze', 0x2a8268, { variance: 0.05 }),
  shellTealDeep: paint('glaze', 0x195243, { variance: 0.05 }),
  shellAqua: paint('glaze', 0x62b898, { variance: 0.04 }),
  coralDeep: paint('plaster', 0xc95e34, { variance: 0.05 }),
  coralMid: paint('plaster', 0xe8894f, { variance: 0.05 }),
  coralTip: paint('plaster', 0xf7cca3, { variance: 0.04 }),
  crabDark: paint('scale', 0x6b2f16, { variance: 0.05 }),
  crabMain: paint('scale', 0xb35224, { variance: 0.06 }),
  crabBright: paint('scale', 0xd97d3b, { variance: 0.05 }),
});

const CRAB_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.22 }),
  abdomen: jointLimits('torso', false, { rx: [-0.12, 0.12], ry: [-0.16, 0.16], rz: [-0.14, 0.14], bend: 0.22 }),
  head: jointLimits('head', false, { rx: [-0.28, 0.28], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.44 }),
  arm_L: jointLimits('arm', false, { rx: [-0.55, 0.32], ry: [-0.28, 0.28], rz: [-0.24, 0.24], bend: 0.65 }),
  arm_R: jointLimits('arm', false, { rx: [-0.55, 0.32], ry: [-0.28, 0.28], rz: [-0.24, 0.24], bend: 0.65 }),
});

export function buildCoastalArmoredHermitSpireCrabVisual(ctx = {}) {
  const form = ctx?.look?.form ?? 'teal_conch_rose_coral';
  const pal = form === 'jade_nautilus_amber_coral' ? P_JADE : P_TEAL;

  return buildCoastalCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    archetype: 'arachnid',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: CRAB_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Armored Crimson Cephalothorax peeking out of conch aperture (`torso`: scale)
      part('torso', 'root', [0, 12, 6], [-11, 5, -4], [11, 21, 16], 'scale', ({ ellipsoid, box }) => {
        ellipsoid(0, 12.2, 6.2, 9.2, 6.2, 8.2, (x, y, z) => {
          if (y <= 8.5) return pal.crabSand(x, y, z);
          if (y >= 15.8 && z >= 8) return pal.crabBright(x, y, z);
          const ridge = Math.sin(x * 0.6 + z * 0.35);
          return ridge > 0.45 ? pal.crabBright(x, y, z) : ridge < -0.55 ? pal.crabDark(x, y, z) : pal.crabMain(x, y, z);
        }, 'scale');
        // Scalloped eyebrow carapace hood shelf shading the stalked eyes
        box(-6, 16, 9, 6, 18, 13, pal.crabDark, 'scale');
        box(-5, 17, 11, 5, 18, 14, pal.crabBright, 'scale');
        // Armored side cheek flanges overlapping leg & pincer roots cleanly
        ellipsoid(-8.2, 11.2, 7.2, 2.8, 3.6, 5.2, pal.crabMain, 'scale');
        ellipsoid(8.2, 11.2, 7.2, 2.8, 3.6, 5.2, pal.crabMain, 'scale');
        // Solid bridge backward into the conch shell interior
        ellipsoid(0, 13.0, -0.5, 7.8, 6.4, 4.4, pal.crabDark, 'scale');
      });

      // 2. Showstopper Spiraled Teal-and-Ivory Glazed Conch Shell + Rose Coral Crown (`abdomen`: glaze + foliage + ashlar)
      part('abdomen', 'torso', [0, 16, 1], [-16, 6, -32], [16, 48, 11], 'glaze', ({ ellipsoid, sweep, box }) => {
        // Parametric helical turret conch sweeping backward and slightly right/up
        const steps = 64;
        for (let i = 0; i <= steps; i += 1) {
          const t = i / steps; // 0 = broad flaring front aperture, 1 = tapered spiral spire tip
          const radius = 12.2 * (1 - t * 0.85) + Math.sin(t * Math.PI * 10) * (1.25 * (1 - t * 0.5));
          const twist = t * Math.PI * 5.2;
          const cx = Math.sin(twist) * (1.8 * (1 - t)) + t * 3.8;
          const cy = 17.5 + t * 14.5 + Math.cos(twist) * (1.4 * (1 - t * 0.5));
          const cz = 1.5 - t * 29.0;
          ellipsoid(cx, cy, cz, radius, radius * 0.94, radius * 0.84, (x, y, z) => {
            const ang = Math.atan2(y - cy, x - cx);
            const spiralPhase = Math.sin(t * 26.0 + ang * 2.0);
            const ridgeBoost = Math.sin(ang * 8.0 + t * 18.0);
            if (t < 0.06 && z >= 2.2) return spiralPhase > 0.15 ? pal.shellIvory(x, y, z) : pal.shellTeal(x, y, z);
            if (spiralPhase > 0.32) return pal.shellIvory(x, y, z);
            if (ridgeBoost > 0.5) return pal.shellAqua(x, y, z);
            return spiralPhase < -0.45 ? pal.shellTealDeep(x, y, z) : pal.shellTeal(x, y, z);
          }, 'glaze');
        }

        // Scalloped teal-ivory-and-rose conch lip arch wrapping prominently across the front!
        for (let a = -0.35; a <= Math.PI + 0.35; a += 0.13) {
          const lx = Math.cos(a) * 11.4;
          const ly = 16.5 + Math.sin(a) * 10.6;
          const lz = 4.6 + Math.sin(a * 3.0) * 0.7;
          ellipsoid(lx, ly, lz, 2.3, 2.2, 2.2, (x, y, z) => {
            const band = Math.sin(a * 7.0);
            if (band > 0.35) return pal.shellTeal(x, y, z);
            if (band < -0.35) return pal.shellIvory(x, y, z);
            return pal.shellLipRose(x, y, z);
          }, 'glaze');
        }

        // Bold swirling turquoise rib across the upper front whorl so FRONT (+Z) pops cleanly!
        for (let a = 0.25; a <= Math.PI - 0.25; a += 0.14) {
          const lx = Math.cos(a) * 10.2;
          const ly = 18.8 + Math.sin(a) * 9.8;
          const lz = 3.2 - a * 1.4;
          ellipsoid(lx, ly, lz, 2.0, 1.9, 2.0, (x, y, z) => (a > 1.2 && a < 2.0 ? pal.shellAqua(x, y, z) : pal.shellTealDeep(x, y, z)), 'glaze');
        }

        // Organic outward-fanned rose staghorn coral tufts crowning the conch shell!
        const coralBranches = [
          [
            [-1.8, 29.0, -5.0, 2.7],
            [-5.8, 35.4, -4.2, 2.1],
            [-10.2, 41.2, -2.5, 1.7],
          ],
          [
            [-4.6, 34.0, -4.2, 2.0],
            [-2.2, 40.8, -1.8, 1.65],
            [-1.6, 44.6, -1.0, 1.4],
          ],
          [
            [2.2, 28.5, -7.2, 2.6],
            [6.8, 35.0, -8.4, 2.1],
            [11.4, 40.4, -9.8, 1.65],
          ],
          [
            [5.8, 33.8, -8.0, 1.9],
            [4.2, 41.0, -4.6, 1.6],
          ],
          [
            [0.6, 31.2, -13.8, 2.4],
            [-3.4, 37.8, -15.6, 1.9],
            [-6.4, 41.8, -17.4, 1.5],
          ],
          [
            [2.8, 30.2, -19.5, 2.1],
            [6.6, 35.8, -21.8, 1.6],
          ],
        ];
        for (const nodes of coralBranches) {
          sweep(
            nodes,
            (x, y, z) => {
              if (y >= 40.5) return pal.coralTip(x, y, z);
              if (y <= 31.5 && hash3(x, y, z) > 0.55) return pal.lichen(x, y, z);
              return y >= 35.0 ? pal.coralMid(x, y, z) : pal.coralDeep(x, y, z);
            },
            'foliage',
          );
        }

        // Sea-lichen moss cushion tucked around coral roots
        ellipsoid(-1.5, 29.2, -5.2, 4.2, 2.2, 3.8, pal.lichen, 'foliage');
        ellipsoid(2.6, 28.8, -8.0, 3.8, 2.0, 3.6, pal.lichen, 'foliage');

        // Pale salt barnacle tufts clinging to shell shoulders (`ashlar`)
        for (const [bx, by, bz, br] of [
          [-9.6, 20.5, -3.5, 2.1],
          [-7.5, 24.8, -9.0, 2.0],
          [10.2, 19.2, -6.2, 2.2],
          [8.4, 24.5, -13.5, 1.9],
          [5.0, 27.0, -22.5, 1.8],
        ]) {
          ellipsoid(bx, by, bz, br, br * 0.85, br, pal.barnacleBase, 'ashlar');
          box(bx - 1, by, bz - 1, bx + 1, by + 1, bz + 1, pal.barnacle, 'ashlar');
        }
      });

      // 3. Stalked Eyes & Antennules (`head`: scale + eye_cornea)
      part('head', 'torso', [0, 16, 12], [-9, 12, 9], [9, 25, 20], 'scale', ({ sweep, ellipsoid, box }) => {
        // Armored mouth brow plate overlapping torso front cleanly
        box(-4, 13, 11, 4, 16, 14, pal.crabMain, 'scale');
        // Pair of stout chunky crimson eye stalks (2+ vox thick!)
        for (const s of [-1, 1]) {
          sweep(
            [
              [s * 3.0, 15.6, 12.2, 1.8, 1.8, 1.8],
              [s * 4.2, 19.0, 14.2, 1.6, 1.6, 1.6],
              [s * 4.8, 21.4, 15.4, 1.8, 1.8, 1.8],
            ],
            pal.crabBright,
            'scale',
          );
          // Glossy bulbous symmetric crab eye (`eye_cornea`, crisp obsidian pupil + white catchlight facing +Z!)
          const ex = s * 5;
          box(ex - 1, 21, 15, ex + 1, 23, 17, (x, y, z) => {
            if (z === 17 && y === 23 && x === ex - s) return 0xf6fdff;
            if (z === 17 && (y === 22 || y === 23) && x === ex) return 0x091318;
            if (z === 17 && y === 21 && x === ex) return 0x0f262e;
            return mixHex(0x164957, 0x3eb8ba, (y - 21) / 2);
          }, 'eye_cornea');
          // Delicate swept sensory antennules flanking mouth
          sweep(
            [
              [s * 2.2, 13.5, 13.8, 1.3, 1.3, 1.3],
              [s * 4.8, 14.2, 17.5, 1.15, 1.15, 1.15],
            ],
            pal.crabSand,
            'scale',
          );
        }
      });

      // 4. Asymmetric Oversized Articulated Crimson Pincer Claws (`arm_L` cutter, `arm_R` heavy crusher!)
      for (const [aname, s, big] of [
        ['arm_L', -1, false],
        ['arm_R', 1, true],
      ]) {
        const palmR = big ? 4.8 : 3.8;
        const reachX = s * (big ? 14.5 : 13.2);
        const reachZ = big ? 23.0 : 21.5;
        const x0 = Math.min(s * 6, reachX + s * (palmR + 2));
        const x1 = Math.max(s * 6, reachX + s * (palmR + 2));
        part(aname, 'torso', [s * 8, 11, 11], [x0, 2, 8], [x1, 22, 30], 'scale', ({ sweep, ellipsoid, box }) => {
          // Muscular armored merus & carpus shoulder elbow sweeping out and forward
          sweep(
            [
              [s * 7.8, 11.4, 10.6, 3.0, 2.8, 3.0],
              [s * 12.8, 12.8, 14.0, 2.8, 2.8, 3.0],
              [reachX, 11.2, 17.8, big ? 3.8 : 3.0, big ? 3.5 : 2.8, 3.2],
            ],
            (x, y, z) => (y >= 12.5 ? pal.crabBright(x, y, z) : pal.crabMain(x, y, z)),
            'scale',
          );
          // Bulbous mottled propodus palm
          ellipsoid(reachX, 11.0, reachZ - 2.0, palmR, palmR * 0.88, palmR * 1.15, (x, y, z) => {
            if (y <= 8.2) return pal.crabSand(x, y, z);
            if (Math.abs(x - reachX) > palmR * 0.65 && y >= 11.5) return pal.crabBright(x, y, z);
            return hash3(x, y, z) > 0.72 ? pal.crabBright(x, y, z) : pal.crabMain(x, y, z);
          }, 'scale');
          // Lower fixed snapping finger curving inward with ivory tooth serrations
          sweep(
            [
              [reachX - s * 1.2, 8.8, reachZ + 1.0, big ? 2.1 : 1.7, 1.8, 2.0],
              [reachX - s * 3.8, 8.4, reachZ + 4.8, big ? 1.6 : 1.3, 1.5, 1.7],
              [reachX - s * 5.6, 9.2, reachZ + 5.8, 1.2, 1.2, 1.3],
            ],
            (x, y, z) => (y >= 9.2 ? pal.crabSand(x, y, z) : pal.crabMain(x, y, z)),
            'scale',
          );
          // Arched movable upper dactyl pincer jaw raised slightly in a lively snapping pose!
          sweep(
            [
              [reachX - s * 1.0, 13.6, reachZ + 0.6, big ? 2.0 : 1.6, 1.9, 2.0],
              [reachX - s * 3.5, 14.8, reachZ + 4.4, big ? 1.6 : 1.3, 1.6, 1.7],
              [reachX - s * 5.6, 13.0, reachZ + 5.8, 1.2, 1.3, 1.3],
            ],
            (x, y, z) => (y <= 13.4 ? pal.crabSand(x, y, z) : pal.crabDark(x, y, z)),
            'scale',
          );
          // Decorative pale armored knuckle boss studs along upper palm
          box(reachX - 1, 14, reachZ - 4, reachX + 1, 15, reachZ - 2, pal.crabSand, 'scale');
        });
      }

      // 5. Six Splayed Segmented Armored Walking Legs (`leg_FL/FR/ML/MR/BL/BR`, grounded y = 0..2!)
      const legs = [
        { name: 'leg_FL', s: -1, hipZ: 8, kneeX: -17, kneeY: 16, kneeZ: 12, footX: -23, footZ: 15 },
        { name: 'leg_FR', s: 1, hipZ: 8, kneeX: 17, kneeY: 16, kneeZ: 12, footX: 23, footZ: 15 },
        { name: 'leg_ML', s: -1, hipZ: 4, kneeX: -18, kneeY: 15, kneeZ: 3, footX: -24, footZ: 2 },
        { name: 'leg_MR', s: 1, hipZ: 4, kneeX: 18, kneeY: 15, kneeZ: 3, footX: 24, footZ: 2 },
        { name: 'leg_BL', s: -1, hipZ: 0, kneeX: -16, kneeY: 14, kneeZ: -6, footX: -21, footZ: -10 },
        { name: 'leg_BR', s: 1, hipZ: 0, kneeX: 16, kneeY: 14, kneeZ: -6, footX: 21, footZ: -10 },
      ];
      for (const lg of legs) {
        const { s } = lg;
        const x0 = Math.min(s * 6, lg.footX - 3, lg.kneeX - 3);
        const x1 = Math.max(s * 6, lg.footX + 3, lg.kneeX + 3);
        const z0 = Math.min(lg.hipZ, lg.footZ) - 4;
        const z1 = Math.max(lg.hipZ, lg.footZ) + 4;
        part(lg.name, 'torso', [s * 7, 10, lg.hipZ], [x0, 0, z0], [x1, 19, z1], 'scale', ({ sweep, box }) => {
          sweep(
            [
              [s * 7.2, 10.6, lg.hipZ, 2.5, 2.4, 2.5],
              [lg.kneeX, lg.kneeY, lg.kneeZ, 2.3, 2.2, 2.3],
              [(lg.kneeX + lg.footX) * 0.5, 8.2, (lg.kneeZ + lg.footZ) * 0.5, 1.9, 1.9, 1.9],
              [lg.footX, 2.0, lg.footZ, 1.8, 1.9, 1.8],
            ],
            (x, y, z) => {
              if (y <= 4) return pal.crabTip(x, y, z);
              if (y >= lg.kneeY - 1) return pal.crabBright(x, y, z);
              return Math.floor(y / 3) % 2 === 0 ? pal.crabMain(x, y, z) : pal.crabDark(x, y, z);
            },
            'scale',
          );
          // Broad 2-vox thick grounded tarsal claw foot (minY === 0 at LOD0 & LOD1!)
          box(lg.footX - 2, 0, lg.footZ - 2, lg.footX + 2, 2, lg.footZ + 2, pal.crabTip, 'scale');
        });
      }
    },
  });
}

export function build(ctx = {}) {
  return buildCoastalArmoredHermitSpireCrabVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  return buildAtomicBuffersFromHandle(ASSET_ID, buildCoastalArmoredHermitSpireCrabVisual(ctx));
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.689, y: 0, z: -0.767 }),
  max: Object.freeze({ x: 0.689, y: 1.196, z: 0.767 }),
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
    tag: 'hermit_crab_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'shell_crown',
    parentBoneId: 'abdomen',
    position: Object.freeze({ x: 0, y: 0.65, z: -0.26 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.16, z: 0.1 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

export const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 112,
  maxVertices: 6000,
  declaredVertices: 5600,
  maxDrawCalls: 3,
  declaredDrawCalls: 3,
  sharedMaterialKeys: Object.freeze(['scale', 'glaze', 'foliage']),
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
  elevationDeg: 24,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.85,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['glaze']),
  secondaryMaterialIds: Object.freeze(['scale']),
  fixedMaterialIds: Object.freeze(['foliage']),
});

function createPolymorphicInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: ASSET_NAME_ZH,
    nameEn: ASSET_NAME_EN,
    lore: ASSET_LORE_ZH,
    icon: ICON_RECIPE.recipeId,
    tags: [...ASSET_ENTRY.tags],
    rigCategory: 'arachnid',
    voxelSize: VS,
    combatStats: {
      level: 3,
      maxHp: 46,
      ac: 16,
      speed: 7.0,
      abilities: { STR: 13, DEX: 11, CON: 15, INT: 2, WIS: 11, CHA: 6 },
      actions: ['pincer_crush', 'shell_tuck'],
      xpReward: 140,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildCoastalArmoredHermitSpireCrabVisual({ look: variant.look });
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
  subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_littoral']),
  tags: Object.freeze(['fauna', 'wildlife', 'crustacean', 'hermit_crab', 'coral', 'conch', 'tidepool', BIOME_ID]),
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
    rigCategory: 'arachnid',
    sizeTier: 'medium_wildlife',
    voxelSizeMeters: VS,
    liveRigDrawCalls: 14,
    plainNamingVerified: true,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Instinct',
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
  buildVisual: buildCoastalArmoredHermitSpireCrabVisual,
  build: buildCoastalArmoredHermitSpireCrabVisual,
  buildAtomicBuffers,
});

export default ASSET_ENTRY;
