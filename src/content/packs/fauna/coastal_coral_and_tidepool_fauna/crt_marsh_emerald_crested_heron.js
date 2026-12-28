/**
 * @file src/content/packs/fauna/coastal_coral_and_tidepool_fauna/crt_marsh_emerald_crested_heron.js
 * Marsh Emerald Crested Heron (`crt_marsh_emerald_crested_heron`).
 * Biome target: `mistfen_willow_mire`.
 *
 * Articulated graceful long-legged marsh wading heron (`avian`, vs = 0.025m,
 * 12 drawCalls):
 * - Slender upright emerald-and-slate wading body (`torso`) draped with a
 *   shaggy cascading snowy-ivory breast plume apron (`feather`).
 * - Graceful S-curved long marsh neck (`neck`) streaked in slate-teal down an
 *   ivory throat (`feather`, >= 2.6 radius for unbroken LOD1 continuity).
 * - Sleek wedge skull (`head`) with long windswept trailing ivory head-crest
 *   ribbons, razor-sharp amber-gold dagger-bill (`scale`), dark lore eye mask,
 *   and symmetric 2x2x2 piercing golden-amber `eye_cornea` eyes.
 * - Layered folded emerald-slate wings (`wing_L`, `wing_R`) and trim wedge tail.
 * - Long stilt-like wading legs (`leg_L`, `leg_R`) with feathered thighs,
 *   articulated backward knee/ankle bulges, and wide splayed webbed reed-bank
 *   toes grounded flush at y = 0..1 (`minY === 0` at LOD0 & LOD1).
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
} from './coastalFaunaKit.js';

export const ASSET_ID = 'crt_marsh_emerald_crested_heron';
export const BIOME_ID = 'mistfen_willow_mire';
export const POLITY_ID = 'neutral_mistfen_apothecary_coven';
export const VOXEL_SIZE_METERS = 0.025;
const VS = VOXEL_SIZE_METERS;

const ASSET_NAME_ZH = '翠冠沼泽鹭';
const ASSET_NAME_EN = 'Marsh Emerald Crested Heron';
const ASSET_LORE_ZH =
  '静立于雾沼柳荫芦苇岸的修长涉水青鹭。青黛与翡翠色羽衣映照微光，蓬松象牙胸翎与向后飘逸的长冠随风轻摆，琥珀色匕首长喙与宽张蹼足踏稳淤岸浅滩。';

const MATERIAL_KEYS = Object.freeze(['feather', 'scale', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'avian_wader',
  archetype: 'avian',
  intelligenceTier: 'Instinct',
  dignityTier: 'WetlandWildlife',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.96, 0.78, 0.22]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.1, 0.025, 0.05]),
      max: Object.freeze([-0.05, 0.075, 0.1]),
    }),
    center: Object.freeze([-0.075, 0.05, 0.075]),
    facing: Object.freeze([-0.92, 0.05, 0.38]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f5b82e',
    eyelidHex: '#1f4f4b',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.05, 0.025, 0.05]),
      max: Object.freeze([0.1, 0.075, 0.1]),
    }),
    center: Object.freeze([0.075, 0.05, 0.075]),
    facing: Object.freeze([0.92, 0.05, 0.38]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f5b82e',
    eyelidHex: '#1f4f4b',
    nocturnal: false,
  }),
]);

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#142f2d', eyelidHex: '#255c57' },
    mouth: { bone: 'head', lipHex: '#de9a2c', backingHex: '#4f3510' },
    overlays: { eyeGlow01: 0.12, eyeGlowHex: '#ffd159' },
  },
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'fly_flap',
  'fly_glide',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  wingBind: 'folded',
  attackStyle: 'beak_peck_spur',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'perch',
  strideHz: 1.15,
  sway: 0.028,
  lateral: 0.015,
  counter: 0.032,
  crestLag: 0.28,
  breathHz: 0.42,
  breath: 0.008,
  curiosity: 0.38,
  windup: 0.28,
  strike: 0.11,
  recovery: 0.34,
});

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'heron_emerald_slate_ivory',
    look: Object.freeze({ form: 'emerald_slate_ivory', biome: BIOME_ID }),
    summaryZh: '翡翠青黛羽衣配象牙长冠与琥珀匕首喙',
  }),
  Object.freeze({
    id: 'heron_mist_cerulean_pearl',
    look: Object.freeze({ form: 'mist_cerulean_pearl', biome: BIOME_ID }),
    summaryZh: '雾蓝苍灰羽衣配珍珠白冠与珊瑚琥珀喙',
  }),
]);

const P_EMERALD = Object.freeze({
  emeraldDark: paint('feather', 0x174540, { variance: 0.05 }),
  emeraldMid: paint('feather', 0x266b62, { variance: 0.05 }),
  emeraldBright: paint('feather', 0x4b9987, { variance: 0.05 }),
  slateTeal: paint('feather', 0x3b5c6e, { variance: 0.05 }),
  slateDark: paint('feather', 0x223642, { variance: 0.04 }),
  ivory: paint('feather', 0xedece2, { variance: 0.03 }),
  ivoryShade: paint('feather', 0xcfd4cd, { variance: 0.04 }),
  billTop: paint('scale', 0xe6a629, { variance: 0.04 }),
  billSide: paint('scale', 0xc97e1c, { variance: 0.04 }),
  billTip: paint('scale', 0x734210, { variance: 0.04 }),
  legOlive: paint('scale', 0x8f7d3a, { variance: 0.04 }),
  legAmber: paint('scale', 0xb5913c, { variance: 0.04 }),
  webDark: paint('scale', 0x6b5c2a, { variance: 0.05 }),
});

const P_CERULEAN = Object.freeze({
  ...P_EMERALD,
  emeraldDark: paint('feather', 0x284359, { variance: 0.05 }),
  emeraldMid: paint('feather', 0x466d8c, { variance: 0.05 }),
  emeraldBright: paint('feather', 0x76a1bf, { variance: 0.05 }),
  slateTeal: paint('feather', 0x52657a, { variance: 0.05 }),
  slateDark: paint('feather', 0x2d3b4d, { variance: 0.04 }),
  billTop: paint('scale', 0xde8d3c, { variance: 0.04 }),
  billSide: paint('scale', 0xbd6726, { variance: 0.04 }),
});

const HERON_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.18, 0.24], ry: [-0.2, 0.2], rz: [-0.12, 0.12], bend: 0.28 }),
  neck: jointLimits('neck', false, { rx: [-0.42, 0.56], ry: [-0.38, 0.38], rz: [-0.18, 0.18], bend: 0.65 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.48], ry: [-0.55, 0.55], rz: [-0.2, 0.2], bend: 0.68 }),
  wing_L: jointLimits('wing', false, { rx: [-0.28, 0.28], ry: [-0.22, 0.22], rz: [-0.65, 0.22], bend: 0.72 }),
  wing_R: jointLimits('wing', false, { rx: [-0.28, 0.28], ry: [-0.22, 0.22], rz: [-0.22, 0.65], bend: 0.72 }),
  tail: jointLimits('tail', false, { rx: [-0.22, 0.22], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.34 }),
});

export function buildMarshEmeraldCrestedHeronVisual(ctx = {}) {
  const form = ctx?.look?.form ?? 'emerald_slate_ivory';
  const pal = form === 'mist_cerulean_pearl' ? P_CERULEAN : P_EMERALD;

  return buildCoastalCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    archetype: 'avian',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: HERON_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Slender Upright Wading Body (`torso`: feather) with shaggy ivory breast plume apron
      part('torso', 'root', [0, 31, 0], [-9, 20, -13], [9, 43, 12], 'feather', ({ sweep, ellipsoid }) => {
        sweep(
          [
            [0, 25.0, -7.8, 3.6, 3.6, 4.0],
            [0, 29.0, -3.0, 5.4, 5.6, 5.8],
            [0, 33.4, 1.8, 5.8, 6.2, 6.0],
            [0, 38.4, 4.8, 4.6, 4.8, 4.6],
          ],
          (x, y, z) => {
            if (z >= 4.0 && y <= 37.5) return pal.ivory(x, y, z);
            if (y >= 34.0 && z <= 2.5) return pal.emeraldMid(x, y, z);
            if (y >= 30.0 && Math.abs(x) >= 3.2) return pal.slateTeal(x, y, z);
            return y <= 27.5 ? pal.ivoryShade(x, y, z) : pal.emeraldDark(x, y, z);
          },
          'feather',
        );
        // Cascading shaggy snowy-ivory decorative heron chest plumes (proud of chest plane to eliminate z-fighting!)
        for (const [px, len] of [
          [0, 8.4],
          [-2.3, 6.8],
          [2.3, 6.8],
        ]) {
          sweep(
            [
              [px, 34.4, 7.2, 1.45, 1.45, 1.45],
              [px * 1.15, 34.4 - len * 0.55, 8.2, 1.3, 1.35, 1.3],
              [px * 1.25, 34.4 - len, 7.2, 1.1, 1.15, 1.1],
            ],
            pal.ivory,
            'feather',
          );
        }
        // Feathered overlap sockets into top of both legs
        ellipsoid(-3.4, 24.4, -0.5, 2.5, 2.6, 2.6, pal.slateTeal, 'feather');
        ellipsoid(3.4, 24.4, -0.5, 2.5, 2.6, 2.6, pal.slateTeal, 'feather');
      });

      // 2. Graceful S-Curved Long Marsh Neck (`neck`: feather, tucked cleanly inside torso shoulder collar)
      part('neck', 'torso', [0, 38, 4], [-5, 37, -2], [5, 58, 11], 'feather', ({ sweep }) => {
        sweep(
          [
            [0, 39.2, 4.4, 3.1, 3.1, 3.1],
            [0, 42.4, 6.0, 2.7, 2.7, 2.7],
            [0, 46.2, 3.0, 2.55, 2.55, 2.55],
            [0, 50.8, 2.2, 2.5, 2.5, 2.6],
            [0, 55.2, 5.2, 2.7, 2.7, 2.7],
          ],
          (x, y, z) => {
            if (z <= 3.0) return pal.slateDark(x, y, z);
            if (z <= 4.4 && Math.abs(x) >= 1.2) return pal.emeraldMid(x, y, z);
            if (Math.abs(x) <= 0.8 && Math.floor(y / 3) % 2 === 0 && z >= 4.5) {
              return pal.slateTeal(x, y, z);
            }
            return pal.ivory(x, y, z);
          },
          'feather',
        );
      });

      // 3. Sleek Wedge Skull, Trailing Ivory Head-Crest Plumes & Amber Dagger-Bill (`head`: feather + scale + eye_cornea)
      part('head', 'neck', [0, 55, 5], [-6, 52, -13], [6, 63, 25], 'feather', ({ sweep, ellipsoid, box }) => {
        // Tapered heron skull with emerald-slate crown and crisp dark lore eye mask
        ellipsoid(0, 56.4, 6.4, 3.3, 3.1, 4.6, (x, y, z) => {
          if (y >= 58.2) return pal.emeraldDark(x, y, z);
          if (y >= 56.4 && y <= 57.6 && Math.abs(x) >= 2.2 && z >= 5.5) return pal.slateDark(x, y, z);
          if (y >= 57.0 && z <= 6.2) return pal.slateTeal(x, y, z);
          return pal.ivory(x, y, z);
        }, 'feather');

        // Iconic windswept trailing ivory head-crest ribbons (tapered gracefully!)
        sweep(
          [
            [0, 59.0, 4.8, 1.75, 1.55, 1.75],
            [0, 60.2, -0.5, 1.45, 1.3, 1.45],
            [0, 58.9, -6.8, 1.25, 1.15, 1.25],
            [0, 56.2, -12.0, 1.0, 1.0, 1.0],
          ],
          (x, y, z) => (z < -6 ? pal.ivoryShade(x, y, z) : pal.ivory(x, y, z)),
          'feather',
        );
        // Side emerald crown crest plumes flanking main ivory ribbon
        for (const s of [-1, 1]) {
          sweep(
            [
              [s * 1.8, 58.4, 4.4, 1.35, 1.25, 1.35],
              [s * 2.4, 58.6, -0.4, 1.15, 1.1, 1.15],
              [s * 2.6, 56.8, -5.2, 1.0, 1.0, 1.0],
            ],
            pal.emeraldBright,
            'feather',
          );
        }

        // Sharp tapered amber-gold dagger-bill (`scale`) with clean crisp pointed tip!
        sweep(
          [
            [0, 56.2, 9.4, 1.9, 2.2, 2.0],
            [0, 56.0, 13.8, 1.5, 1.65, 1.6],
            [0, 55.8, 18.6, 1.15, 1.15, 1.2],
            [0, 55.7, 23.6, 0.85, 0.85, 0.85],
          ],
          (x, y, z) => {
            if (z >= 21.0) return pal.billTip(x, y, z);
            return y >= 56.2 ? pal.billTop(x, y, z) : pal.billSide(x, y, z);
          },
          'scale',
        );

        // Symmetric piercing golden-amber `eye_cornea` eyes (even-aligned for crisp LOD1!)
        for (const s of [-1, 1]) {
          const ex0 = s < 0 ? -4 : 2;
          const ex1 = s < 0 ? -2 : 4;
          box(ex0, 56, 7, ex1, 57, 8, (x, y, z) => {
            if (y === 57 && z === 8 && Math.abs(x) >= 3) return 0xfff8dc;
            if (y === 56 && z === 8 && Math.abs(x) >= 3) return 0x16120c;
            return 0xf5b82e;
          }, 'eye_cornea');
        }
      });

      // 4. Layered Folded Emerald-Slate Wings (`wing_L`, `wing_R`: feather, offset proud of torso flank)
      for (const [wname, s] of [
        ['wing_L', -1],
        ['wing_R', 1],
      ]) {
        const x0 = Math.min(s * 4, s * 10);
        const x1 = Math.max(s * 4, s * 10);
        part(wname, 'torso', [s * 5, 34, 1], [x0, 20, -15], [x1, 39, 7], 'feather', ({ sweep, featherBlade }) => {
          sweep(
            [
              [s * 5.2, 35.0, 2.0, 2.6, 2.9, 3.0],
              [s * 6.8, 31.6, -2.5, 2.3, 3.8, 4.4],
              [s * 6.2, 27.2, -7.8, 2.0, 3.0, 4.0],
            ],
            (x, y, z) => {
              if (y >= 34.0) return pal.emeraldBright(x, y, z);
              if (z <= -6.0) return pal.slateDark(x, y, z);
              return hash3(x, y, z) > 0.45 ? pal.emeraldMid(x, y, z) : pal.slateTeal(x, y, z);
            },
            'feather',
          );
          // Trailing layered scapular/primary plumes draping gracefully past tail base
          featherBlade([s * 5.4, 29.0, -4.5], [s * 4.6, 22.8, -13.0], 2.2, 1.5, pal.slateDark, 'feather');
          featherBlade([s * 6.0, 31.2, -2.5], [s * 5.6, 25.0, -11.4], 2.0, 1.5, pal.emeraldMid, 'feather');
        });
      }

      // 5. Trim Wedge Tail (`tail`: feather)
      part('tail', 'torso', [0, 25, -8], [-5, 19, -18], [5, 28, -5], 'feather', ({ featherBlade }) => {
        featherBlade([0, 25.2, -6.5], [0, 20.8, -16.0], 2.4, 1.6, pal.slateDark, 'feather');
        featherBlade([-1.8, 25.0, -6.8], [-2.8, 21.6, -14.8], 1.8, 1.4, pal.slateTeal, 'feather');
        featherBlade([1.8, 25.0, -6.8], [2.8, 21.6, -14.8], 1.8, 1.4, pal.slateTeal, 'feather');
      });

      // 6. Long Graceful Wading Legs & Wide Splayed Webbed Reed-Bank Toes (`leg_L`, `leg_R`: feather + scale, minY === 0!)
      for (const [lname, s] of [
        ['leg_L', -1],
        ['leg_R', 1],
      ]) {
        const lx = s * 3.8;
        const x0 = Math.min(s * 1, lx + s * 6);
        const x1 = Math.max(s * 1, lx + s * 6);
        part(lname, 'torso', [s * 4, 24, -1], [x0, 0, -9], [x1, 27, 11], 'scale', ({ sweep, ellipsoid, box }) => {
          // Feathered upper drumstick thigh cuff (`feather`)
          sweep(
            [
              [s * 3.6, 24.4, -0.5, 2.2, 2.4, 2.3],
              [lx, 18.8, -0.8, 1.8, 2.0, 1.9],
            ],
            pal.slateTeal,
            'feather',
          );
          // Slender long tibia plunging down to articulated backward ankle/heel bulge
          sweep(
            [
              [lx, 19.2, -0.8, 1.35, 1.4, 1.35],
              [lx, 12.6, -1.8, 1.45, 1.5, 1.55],
              [lx, 2.2, 0.4, 1.3, 1.3, 1.3],
            ],
            (x, y, z) => (y >= 11.5 && y <= 14.0 ? pal.legAmber(x, y, z) : pal.legOlive(x, y, z)),
            'scale',
          );
          ellipsoid(lx, 12.6, -2.0, 1.75, 1.65, 1.8, pal.legAmber, 'scale');

          // Grounded splayed webbed reed-bank toes (2-vox thick, minY === 0 at LOD0 & LOD1!)
          box(lx - 2, 0, -2, lx + 2, 1, 4, pal.webDark, 'scale');
          // Center front toe
          sweep(
            [
              [lx, 1.0, 0.8, 1.2, 1.1, 1.2],
              [lx, 0.7, 9.2, 1.05, 1.0, 1.05],
            ],
            pal.legAmber,
            'scale',
          );
          // Outer splayed toe
          sweep(
            [
              [lx, 1.0, 0.8, 1.2, 1.1, 1.2],
              [lx + s * 4.0, 0.7, 7.6, 1.05, 1.0, 1.05],
            ],
            pal.legAmber,
            'scale',
          );
          // Inner splayed toe (kept clear of center line so L/R toes frame cleanly)
          sweep(
            [
              [lx, 1.0, 0.8, 1.15, 1.1, 1.15],
              [lx - s * 2.1, 0.7, 7.4, 1.0, 1.0, 1.0],
            ],
            pal.legAmber,
            'scale',
          );
          // Long rear stabilizing reed-bank hallux toe
          sweep(
            [
              [lx, 1.0, -0.5, 1.15, 1.1, 1.15],
              [lx, 0.7, -7.2, 1.0, 1.0, 1.0],
            ],
            pal.legOlive,
            'scale',
          );
        });
      }
    },
  });
}

export function build(ctx = {}) {
  return buildMarshEmeraldCrestedHeronVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  return buildAtomicBuffersFromHandle(ASSET_ID, buildMarshEmeraldCrestedHeronVisual(ctx));
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.2375, y: 0, z: -0.525 }),
  max: Object.freeze({ x: 0.2375, y: 1.55, z: 0.525 }),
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
    tag: 'marsh_heron_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.08, z: 0.16 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'beak_tip',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.01, z: 0.45 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

export const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 108,
  maxVertices: 6000,
  declaredVertices: 5400,
  maxDrawCalls: 3,
  declaredDrawCalls: 3,
  sharedMaterialKeys: Object.freeze(['feather', 'scale', 'eye_cornea']),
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
  cameraFramingRatio: 0.85,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['feather']),
  secondaryMaterialIds: Object.freeze(['scale']),
  fixedMaterialIds: Object.freeze(['eye_cornea']),
});

function createPolymorphicInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: ASSET_NAME_ZH,
    nameEn: ASSET_NAME_EN,
    lore: ASSET_LORE_ZH,
    icon: ICON_RECIPE.recipeId,
    tags: [...ASSET_ENTRY.tags],
    rigCategory: 'avian',
    voxelSize: VS,
    combatStats: {
      level: 1,
      maxHp: 22,
      ac: 12,
      speed: 12.0,
      abilities: { STR: 7, DEX: 15, CON: 10, INT: 2, WIS: 14, CHA: 9 },
      actions: ['beak_peck_spur', 'reed_step'],
      xpReward: 45,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildMarshEmeraldCrestedHeronVisual({ look: variant.look });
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
  subBiomes: Object.freeze(['mistfen_willow_mire', 'wetland_bog']),
  tags: Object.freeze(['fauna', 'wildlife', 'heron', 'wader', 'marsh', 'avian', BIOME_ID]),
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
    rigCategory: 'avian',
    sizeTier: 'medium_wildlife',
    voxelSizeMeters: VS,
    liveRigDrawCalls: 12,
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
  buildVisual: buildMarshEmeraldCrestedHeronVisual,
  build: buildMarshEmeraldCrestedHeronVisual,
  buildAtomicBuffers,
});

export default ASSET_ENTRY;
