/**
 * @file src/content/packs/fauna/coastal_coral_and_tidepool_fauna/crt_coastal_crested_sea_albatross.js
 * Coastal Crested Sea Albatross (`crt_coastal_crested_sea_albatross`).
 * Biome target: `coastal_saltmarsh_harbor`.
 *
 * Articulated perched coastal seabird (`winged_drake`, vs = 0.028m, 13 drawCalls):
 * - Grounded weathered harbor mooring piling (`piling`, y = 0..24, `minY === 0`)
 *   wrapped in coiled hemp collar bands and studded with clustered pale
 *   salt-crusted barnacles (`timber` + `ashlar`).
 * - Snowy-white puffed breast and cool slate-grey mantle body (`torso`) with
 *   sculpted contour feather overlap and wedge fan tail (`tail`).
 * - Dramatic half-spread arched sea-albatross wings (`wing_L`, `wing_R`) with
 *   slate upper coverts, crisp white mid-panel leading edges, and shimmering
 *   golden-tipped outer flight primaries (`feather` + `brass`), >= 2 vox thick.
 * - Swept arched head (`head`) with trailing golden-ivory crest plumes, bold
 *   slate sea-brow stripe, thick hooked amber-yellow beak with raised nostril
 *   tube (`scale`), and symmetric 2x2x2 dark-aqua `eye_cornea` eyes.
 * - Amber-ochre tarsus legs and wide splayed 3-toed webbed feet (`leg_L`, `leg_R`)
 *   firmly gripping the beveled piling top.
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
  jitterHex,
} from './coastalFaunaKit.js';

export const ASSET_ID = 'crt_coastal_crested_sea_albatross';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const VOXEL_SIZE_METERS = 0.028;
const VS = VOXEL_SIZE_METERS;

const ASSET_NAME_ZH = '白冠金翼信天翁';
const ASSET_NAME_EN = 'Coastal Crested Sea Albatross';
const ASSET_LORE_ZH =
  '栖息于海岬盐沼港栈桥木桩上的大型海鸟。雪白胸腹衬托青灰背羽，微展的修长双翼末梢镀着暖金羽尖，头顶垂落象牙金冠，弯钩黄喙与蹼足稳稳扣住覆满藤壶的系船木桩。';

const MATERIAL_KEYS = Object.freeze([
  'feather',
  'scale',
  'brass',
  'timber',
  'ashlar',
  'eye_cornea',
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'avian_pelagic',
  archetype: 'winged_drake',
  intelligenceTier: 'Instinct',
  dignityTier: 'CoastalWildlife',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.36, 0.72, 0.88]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0.168, 0.14]),
      max: Object.freeze([-0.084, 0.224, 0.224]),
    }),
    center: Object.freeze([-0.112, 0.196, 0.182]),
    facing: Object.freeze([-0.92, 0.08, 0.38]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#1d4f6b',
    eyelidHex: '#516375',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.084, 0.168, 0.14]),
      max: Object.freeze([0.14, 0.224, 0.224]),
    }),
    center: Object.freeze([0.112, 0.196, 0.182]),
    facing: Object.freeze([0.92, 0.08, 0.38]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#1d4f6b',
    eyelidHex: '#516375',
    nocturnal: false,
  }),
]);

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#25313d', eyelidHex: '#637587' },
    mouth: { bone: 'head', lipHex: '#d99e26', backingHex: '#4f3812' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#84c5e8' },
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
  'attack_wing_gust',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  wingBind: 'spread',
  attackStyle: 'beak_peck_spur',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'perch',
  strideHz: 1.05,
  sway: 0.025,
  lateral: 0.01,
  counter: 0.025,
  wingLag: 0.35,
  crestLag: 0.22,
  breathHz: 0.44,
  breath: 0.008,
  curiosity: 0.35,
  windup: 0.32,
  strike: 0.14,
  recovery: 0.38,
});

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'albatross_white_slate_golden',
    look: Object.freeze({ form: 'white_slate_golden', biome: BIOME_ID }),
    summaryZh: '雪白青灰羽衣配暖金翼尖与深橡木藤壶栈桩',
  }),
  Object.freeze({
    id: 'albatross_storm_indigo_copper',
    look: Object.freeze({ form: 'storm_indigo_copper', biome: BIOME_ID }),
    summaryZh: '靛灰背羽配珍珠白胸与古铜金翼尖、漂白浮木桩',
  }),
]);

const P_CLASSIC = Object.freeze({
  snow: paint('feather', 0xeef1f5, { variance: 0.03 }),
  ivory: paint('feather', 0xe0d8c5, { variance: 0.04 }),
  mist: paint('feather', 0xbac7d4, { variance: 0.04 }),
  slate: paint('feather', 0x4b5d70, { variance: 0.05 }),
  slateDeep: paint('feather', 0x2e3b4a, { variance: 0.05 }),
  crestGold: paint('feather', 0xe6be5c, { variance: 0.04 }),
  crestCream: paint('feather', 0xf2e3b3, { variance: 0.03 }),
  tipGold: paint('metal', 0xe0ad34, { variance: 0.04 }),
  tipAmber: paint('metal', 0xba821c, { variance: 0.05 }),
  beakTop: paint('scale', 0xe8b532, { variance: 0.04 }),
  beakSide: paint('scale', 0xd69622, { variance: 0.04 }),
  beakHook: paint('scale', 0x8f5516, { variance: 0.04 }),
  legAmber: paint('scale', 0xc98b32, { variance: 0.04 }),
  webShade: paint('scale', 0xa66e22, { variance: 0.05 }),
  woodBase: paint('timber', 0x5c422c, { variance: 0.07 }),
  woodWet: paint('timber', 0x3b2c1e, { variance: 0.06 }),
  woodTop: paint('timber', 0x7d6144, { variance: 0.06 }),
  ropeTan: paint('timber', 0x9e8152, { variance: 0.05 }),
  barnacle: paint('ashlar', 0xc7c3b8, { variance: 0.05 }),
  barnacleRim: paint('ashlar', 0x8e8d84, { variance: 0.05 }),
});

const P_STORM = Object.freeze({
  ...P_CLASSIC,
  snow: paint('feather', 0xe2e6eb, { variance: 0.03 }),
  mist: paint('feather', 0x8d9eb0, { variance: 0.04 }),
  slate: paint('feather', 0x344459, { variance: 0.05 }),
  slateDeep: paint('feather', 0x1e2836, { variance: 0.05 }),
  crestGold: paint('feather', 0xd9a14c, { variance: 0.04 }),
  tipGold: paint('metal', 0xd48e32, { variance: 0.05 }),
  woodBase: paint('timber', 0x6b6052, { variance: 0.06 }),
  woodTop: paint('timber', 0x8e8272, { variance: 0.06 }),
});

const ALBATROSS_LIMITS = Object.freeze({
  piling: jointLimits('piling', false, { rx: [0, 0], ry: [0, 0], rz: [0, 0] }),
  torso: jointLimits('torso', true, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.1, 0.1], bend: 0.22 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.34], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.6 }),
  tail: jointLimits('tail', false, { rx: [-0.24, 0.24], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.36 }),
  wing_L: jointLimits('wing', false, { rx: [-0.36, 0.36], ry: [-0.28, 0.28], rz: [-0.42, 0.36], bend: 0.55 }),
  wing_R: jointLimits('wing', false, { rx: [-0.36, 0.36], ry: [-0.28, 0.28], rz: [-0.36, 0.42], bend: 0.55 }),
  leg_L: jointLimits('leg', false, { rx: [-0.08, 0.08], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_R: jointLimits('leg', false, { rx: [-0.08, 0.08], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
});

function buildBarnacleCluster(ellipsoid, box, cx, cy, cz, radius, pal) {
  ellipsoid(cx, cy, cz, radius, radius * 0.9, radius, pal.barnacleRim, 'ashlar');
  box(cx - 1, cy, cz - 1, cx + 1, cy + 1, cz + 1, pal.barnacle, 'ashlar');
}

export function buildCoastalCrestedSeaAlbatrossVisual(ctx = {}) {
  const form = ctx?.look?.form ?? 'white_slate_golden';
  const pal = form === 'storm_indigo_copper' ? P_STORM : P_CLASSIC;

  return buildCoastalCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: ALBATROSS_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postAnimate(handle, t, clip) {
      // Keep the grounded harbor piling rock-solid while the perched bird breathes
      // and spreads its wings gently on top.
      const piling = handle.joints.piling;
      if (piling) {
        piling.rotation.x = 0;
        piling.rotation.y = 0;
        piling.rotation.z = 0;
        piling.position.x = 0;
        piling.position.y = 0;
        piling.position.z = 0;
        piling.object3D?.rotation?.set?.(0, 0, 0);
        piling.object3D?.position?.set?.(0, 0, 0);
      }
      const torso = handle.joints.torso;
      if (torso && torso.pivotLocal) {
        torso.position.x = torso.pivotLocal.x;
        torso.position.y =
          torso.pivotLocal.y + (clip === 'fly_flap' || clip === 'fly_glide' ? 0.025 * Math.sin(t * 5.2) : 0);
        torso.position.z = torso.pivotLocal.z;
        torso.object3D?.position?.set?.(torso.position.x, torso.position.y, torso.position.z);
      }
    },
    sculpt(part) {
      // 1. Grounded Barnacle Mooring Piling (`piling`: timber + ashlar, minY === 0!)
      part('piling', 'root', [0, 0, 0], [-14, 0, -14], [14, 24, 14], 'timber', ({ cylinderY, ellipsoid, box }) => {
        // Broad salt-darkened foundation flange firmly flush at y = 0..2
        cylinderY(0, 0, 4, 0, 9.2, 7.8, (x, y, z) => {
          const grain = Math.sin(Math.atan2(z, x) * 9 + y * 0.25);
          return grain > 0.3 ? pal.woodBase(x, y, z) : pal.woodWet(x, y, z);
        }, 'timber');
        // Weathered vertical oak mooring piling shaft
        cylinderY(0, 4, 22, 0, 7.6, 7.1, (x, y, z) => {
          const angle = Math.atan2(z, x);
          const grain = Math.sin(angle * 11 + Math.sin(y * 0.22) * 0.8);
          if (y <= 9) return grain > 0.4 ? pal.woodBase(x, y, z) : pal.woodWet(x, y, z);
          if (y >= 13 && y <= 16) return pal.ropeTan(x, y, z);
          return grain < -0.45 ? pal.woodWet(x, y, z) : pal.woodBase(x, y, z);
        }, 'timber');
        // Coiled hemp mooring collar wrapping around mid-shaft
        for (const ry of [13.5, 15.2]) {
          for (let a = 0; a < 36; a += 1) {
            const ang = (a / 36) * Math.PI * 2;
            const rx = Math.cos(ang) * 7.6;
            const rz = Math.sin(ang) * 7.6;
            ellipsoid(rx, ry, rz, 1.4, 1.2, 1.4, pal.ropeTan, 'timber');
          }
        }
        // Flat beveled top cap platform (y = 21..23) where albatross webbed feet grip
        cylinderY(0, 21, 23, 0, 7.3, 6.8, (x, y, z) => {
          const r = Math.hypot(x, z);
          return r < 4.5 ? pal.woodTop(x, y, z) : pal.woodBase(x, y, z);
        }, 'timber');
        // Salt-crusted barnacle clusters clinging organically to lower & mid shaft
        const barnacles = [
          [-6.8, 3.0, 4.2, 2.3],
          [-5.2, 6.0, 5.8, 2.1],
          [5.8, 2.5, 5.2, 2.4],
          [7.1, 8.2, 1.2, 2.0],
          [4.2, 5.2, -5.8, 2.2],
          [-4.8, 4.5, -5.8, 2.1],
          [-6.5, 11.2, -2.5, 1.9],
          [3.6, 10.6, 6.2, 1.8],
          [6.8, 17.6, -2.2, 1.8],
          [-5.8, 18.2, 3.5, 1.8],
          [2.0, 1.6, 7.6, 2.4],
          [-2.6, 1.5, -7.8, 2.2],
        ];
        for (const [bx, by, bz, br] of barnacles) {
          buildBarnacleCluster(ellipsoid, box, bx, by, bz, br, pal);
        }
      });

      // 2. Torso (`torso`: feather) - proud upright snowy chest, cool slate mantle
      part('torso', 'root', [0, 32, 0], [-10, 25, -14], [10, 44, 14], 'feather', ({ sweep, ellipsoid }) => {
        sweep(
          [
            [0, 30.0, -9.8, 4.2, 4.4, 4.6],
            [0, 32.0, -4.0, 7.0, 7.2, 7.2],
            [0, 34.0, 2.2, 7.8, 8.2, 8.0],
            [0, 36.2, 7.4, 6.2, 6.8, 6.2],
            [0, 41.2, 8.8, 4.4, 4.8, 4.6],
          ],
          (x, y, z) => {
            const dorsal = y > 35.8 + z * 0.14 && z < 6.0;
            const sideWingRoot = Math.abs(x) >= 5.2 && y >= 32.5 && z <= 4.0 && z >= -7.0;
            if (dorsal && Math.abs(x) <= 6.5) {
              return (Math.floor(z / 2.2) % 2 === 0 ? pal.slate : pal.slateDeep)(x, y, z);
            }
            if (sideWingRoot) return pal.mist(x, y, z);
            if (y <= 29.0 && z >= 0) return pal.ivory(x, y, z);
            return pal.snow(x, y, z);
          },
          'feather',
        );
        // Puffed lower snowy breast keel silhouette
        ellipsoid(0, 32.5, 6.2, 6.6, 6.2, 5.4, (x, y, z) => (y < 29 ? pal.ivory(x, y, z) : pal.snow(x, y, z)), 'feather');
        // Overlap cuff reaching cleanly into hip tops at y = 26..28
        ellipsoid(-3.4, 27.6, 0.5, 2.8, 2.8, 3.0, pal.ivory, 'feather');
        ellipsoid(3.4, 27.6, 0.5, 2.8, 2.8, 3.0, pal.ivory, 'feather');
      });

      // 3. Legs & Splayed Webbed Feet gripping piling top (`leg_L`, `leg_R`: scale)
      for (const [name, s] of [
        ['leg_L', -1],
        ['leg_R', 1],
      ]) {
        const x0 = Math.min(s * 1, s * 8);
        const x1 = Math.max(s * 1, s * 8);
        part(name, 'torso', [s * 3, 28, 0], [x0, 21, -5], [x1, 30, 8], 'scale', ({ sweep, box }) => {
          sweep(
            [
              [s * 3.4, 28.6, 0.2, 1.8, 1.8, 1.8],
              [s * 3.6, 25.0, -0.4, 1.5, 1.5, 1.5],
              [s * 3.8, 22.8, 0.8, 1.6, 1.4, 1.8],
            ],
            pal.legAmber,
            'scale',
          );
          // Broad 2-vox thick webbed pad overlapping piling cap (y = 22..24)
          box(s * 3.8 - 2, 22, -1, s * 3.8 + 2, 23, 5, pal.webShade, 'scale');
          // Three forward splayed toes + webbing ridges + rear hallux stub
          sweep(
            [
              [s * 3.8, 22.8, 1.2, 1.2, 1.1, 1.2],
              [s * 3.8, 22.2, 6.4, 1.1, 1.0, 1.1],
            ],
            pal.legAmber,
            'scale',
          );
          sweep(
            [
              [s * 3.8, 22.8, 1.2, 1.2, 1.1, 1.2],
              [s * 3.8 + s * 2.4, 22.1, 5.4, 1.1, 1.0, 1.1],
            ],
            pal.legAmber,
            'scale',
          );
          sweep(
            [
              [s * 3.8, 22.8, 1.2, 1.2, 1.1, 1.2],
              [s * 3.8 - s * 1.9, 22.1, 5.4, 1.1, 1.0, 1.1],
            ],
            pal.legAmber,
            'scale',
          );
          box(s * 3.8 - 1, 22, -3, s * 3.8 + 1, 23, 0, pal.webShade, 'scale');
        });
      }

      // 4. Wedge Fan Tail (`tail`: feather)
      part('tail', 'torso', [0, 30, -10], [-9, 23, -24], [9, 34, -7], 'feather', ({ featherBlade }) => {
        for (const [dx, dy, dz, w] of [
          [0, -3.5, -12.5, 3.0],
          [-3.2, -3.0, -11.4, 2.6],
          [3.2, -3.0, -11.4, 2.6],
          [-5.6, -2.2, -9.8, 2.2],
          [5.6, -2.2, -9.8, 2.2],
        ]) {
          featherBlade(
            [dx * 0.4, 30.2, -8.5],
            [dx, 30.0 + dy, -9.5 + dz],
            w,
            1.6,
            (x, y, z) => {
              if (z <= -19) return pal.slateDeep(x, y, z);
              if (z <= -15) return pal.slate(x, y, z);
              return pal.snow(x, y, z);
            },
            'feather',
          );
        }
      });

      // 5. Head, Golden-Ivory Crest, Hooked Yellow Beak & Symmetric Eyes (`head`: feather + scale + eye_cornea)
      part('head', 'torso', [0, 41, 8], [-8, 38, -4], [8, 56, 26], 'feather', ({ sweep, ellipsoid, box }) => {
        // Arched snowy neck rising smoothly from torso into sculpted skull
        sweep(
          [
            [0, 40.2, 8.2, 4.4, 4.2, 4.4],
            [0, 44.5, 9.6, 4.2, 4.2, 4.4],
            [0, 48.0, 10.6, 5.2, 4.8, 5.4],
          ],
          (x, y, z) => {
            if (y >= 49.2 && z <= 13.0) return pal.mist(x, y, z);
            return pal.snow(x, y, z);
          },
          'feather',
        );
        // Smooth rounded cranium + nape
        ellipsoid(0, 48.8, 10.6, 5.2, 4.8, 5.8, (x, y, z) => {
          const brow = y >= 48.8 && y <= 50.6 && Math.abs(x) >= 3.2 && z >= 8.0 && z <= 14.5;
          if (brow) return pal.slate(x, y, z);
          if (y >= 51.6) return pal.ivory(x, y, z);
          return pal.snow(x, y, z);
        }, 'feather');

        // Sculpted royal sweeping golden-ivory crest plumes (2-vox thick for LOD1!)
        sweep(
          [
            [0, 52.8, 9.8, 2.4, 2.2, 2.4],
            [0, 55.2, 4.6, 2.1, 1.9, 2.1],
            [0, 54.4, -1.2, 1.6, 1.5, 1.6],
          ],
          (x, y, z) => (z < 3.0 ? pal.crestGold(x, y, z) : pal.crestCream(x, y, z)),
          'feather',
        );
        for (const s of [-1, 1]) {
          sweep(
            [
              [s * 2.2, 52.0, 9.0, 1.8, 1.7, 1.8],
              [s * 3.1, 53.6, 3.8, 1.6, 1.4, 1.6],
              [s * 3.5, 52.0, -0.8, 1.4, 1.3, 1.4],
            ],
            pal.crestGold,
            'feather',
          );
        }

        // Sleek tapered hooked golden-yellow albatross beak with dark amber hook tip
        sweep(
          [
            [0, 48.2, 14.2, 2.7, 2.5, 2.5],
            [0, 47.9, 18.2, 2.1, 2.0, 2.0],
            [0, 47.6, 22.0, 1.5, 1.6, 1.6],
            [0, 46.1, 24.0, 1.15, 1.4, 1.2],
            [0, 44.5, 23.6, 0.9, 1.0, 0.9],
          ],
          (x, y, z) => {
            if (z >= 22.2 && y <= 46.8) return pal.beakHook(x, y, z);
            if (y >= 47.7) return pal.beakTop(x, y, z);
            return pal.beakSide(x, y, z);
          },
          'scale',
        );
        // Subtle raised dorsal nostril ridge
        box(-1, 49, 15, 1, 50, 18, pal.beakSide, 'scale');

        // Symmetric even-aligned `eye_cornea` eyes (survive 2x2x2 LOD1 pooling cleanly!)
        // head lo = [-8, 38, -4], so x=[-6..-4] & [4..6], y=[48..49], z=[12..13] align on exact 2-vox boundaries
        for (const s of [-1, 1]) {
          const ex0 = s < 0 ? -6 : 4;
          const ex1 = s < 0 ? -4 : 6;
          box(ex0, 48, 12, ex1, 49, 13, (x, y, z) => {
            if (y === 49 && z === 13 && Math.abs(x) >= 5) return 0xf2f8ff;
            if (y === 48 && z === 13 && Math.abs(x) >= 5) return 0x101822;
            return 0x1d4f6b;
          }, 'eye_cornea');
          // Brow hood strictly flush above (never overhanging +1 over iris!)
          box(s < 0 ? -6 : 3, 50, 11, s < 0 ? -3 : 6, 50, 14, pal.slateDeep, 'feather');
        }
      });

      // 6. Dramatic Half-Spread Golden-Tipped Wings (`wing_L`, `wing_R`: feather + brass)
      for (const [wname, s] of [
        ['wing_L', -1],
        ['wing_R', 1],
      ]) {
        const x0 = Math.min(s * 5, s * 36);
        const x1 = Math.max(s * 5, s * 36);
        part(wname, 'torso', [s * 6, 36, 1], [x0, 24, -18], [x1, 52, 10], 'feather', ({ sweep, featherBlade }) => {
          // Leading-edge wing spar arching out, upward, and slightly back (offset slightly off torso flank to avoid coplanar overlap)
          sweep(
            [
              [s * 6.2, 36.2, 1.5, 3.2, 3.2, 3.4],
              [s * 12.8, 39.8, 2.8, 2.8, 2.6, 3.0],
              [s * 20.6, 43.2, 2.0, 2.4, 2.2, 2.6],
              [s * 28.5, 46.2, -1.8, 2.0, 1.9, 2.2],
              [s * 34.0, 48.0, -5.8, 1.6, 1.5, 1.8],
            ],
            (x, y, z) => (Math.abs(x) >= 27 ? pal.slate(x, y, z) : z >= 0.5 ? pal.snow(x, y, z) : pal.slate(x, y, z)),
            'feather',
          );

          // Continuous sculpted inner wing-webbing membrane eliminating sawtooth daylight gaps between blades!
          for (let i = 0; i <= 14; i += 1) {
            const u = i / 14;
            const wx = s * (7.2 + u * 23.0);
            const wyTop = 36.8 + u * 9.6;
            const wzTop = 1.6 - u * u * 3.8;
            const wyBot = 31.8 + u * 11.4;
            const wzBot = -8.6 - u * 4.2;
            sweep(
              [
                [wx, wyTop, wzTop, 1.85, 1.75, 2.0],
                [wx + s * 1.4, wyBot, wzBot, 1.75, 1.65, 1.9],
              ],
              (x, y, z) => {
                if (z < -6.2) return pal.slateDeep(x, y, z);
                if (z < -1.8) return pal.slate(x, y, z);
                return hash3(x, y, z) > 0.35 ? pal.snow(x, y, z) : pal.mist(x, y, z);
              },
              'feather',
            );
          }

          // Layered inner secondary coverts (white lower edge + slate upper mantle)
          const coverts = [
            [8.4, 37.5, 0.8, 10.8, 31.8, -10.2, 3.3],
            [12.4, 39.2, 1.5, 15.6, 33.2, -11.4, 3.1],
            [16.4, 41.0, 1.8, 20.0, 34.8, -12.2, 2.9],
            [20.4, 42.6, 1.2, 24.2, 36.6, -13.0, 2.7],
          ];
          for (const [rx, ry, rz, tx, ty, tz, w] of coverts) {
            featherBlade(
              [s * rx, ry, rz],
              [s * tx, ty, tz],
              w,
              1.65,
              (x, y, z) => {
                const band = z < -6.5 ? 2 : z < -2.2 ? 1 : 0;
                if (band === 2) return pal.slateDeep(x, y, z);
                if (band === 1) return pal.slate(x, y, z);
                return hash3(x, y, z) > 0.35 ? pal.snow(x, y, z) : pal.mist(x, y, z);
              },
              'feather',
            );
          }

          // Dramatic radiating outer primary flight feathers with shimmering GOLDEN TIPS (`brass`!)
          const primaries = [
            [23, 43.8, 0.6, 29.8, 39.4, -13.6, 2.4],
            [26, 45.0, -0.4, 33.2, 42.6, -13.8, 2.2],
            [29, 46.2, -1.8, 35.2, 46.2, -12.8, 2.0],
            [31, 47.2, -3.4, 35.6, 49.4, -10.4, 1.9],
          ];
          for (const [rx, ry, rz, tx, ty, tz, w] of primaries) {
            const mx = rx + (tx - rx) * 0.62;
            const my = ry + (ty - ry) * 0.62;
            const mz = rz + (tz - rz) * 0.62;
            featherBlade(
              [s * rx, ry, rz],
              [s * mx, my, mz],
              w,
              1.6,
              (x, y, z) => (Math.abs(x) < 26 ? pal.slate(x, y, z) : pal.slateDeep(x, y, z)),
              'feather',
            );
            featherBlade(
              [s * (rx + (tx - rx) * 0.56), ry + (ty - ry) * 0.56, rz + (tz - rz) * 0.56],
              [s * tx, ty, tz],
              Math.max(1.65, w * 0.94),
              1.5,
              (x, y, z) => jitterHex(z < -12.2 ? pal.tipAmber(x, y, z) : pal.tipGold(x, y, z), x, y, z, 0.03),
              'brass',
            );
          }
        });
      }
    },
  });
}

export function build(ctx = {}) {
  return buildCoastalCrestedSeaAlbatrossVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  return buildAtomicBuffersFromHandle(ASSET_ID, buildCoastalCrestedSeaAlbatrossVisual(ctx));
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.022, y: 0, z: -0.686 }),
  max: Object.freeze({ x: 1.022, y: 1.596, z: 0.686 }),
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
    tag: 'coastal_albatross_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.25, z: 0.22 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'piling_perch',
    parentBoneId: 'piling',
    position: Object.freeze({ x: 0, y: 0.644, z: 0 }),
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
  sharedMaterialKeys: Object.freeze(['feather', 'scale', 'brass']),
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
  azimuthDeg: 36,
  elevationDeg: 22,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.84,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['feather']),
  secondaryMaterialIds: Object.freeze(['timber']),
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
    rigCategory: 'winged_drake',
    voxelSize: VS,
    combatStats: {
      level: 2,
      maxHp: 28,
      ac: 13,
      speed: 14.0,
      abilities: { STR: 9, DEX: 16, CON: 11, INT: 3, WIS: 14, CHA: 10 },
      actions: ['beak_peck_spur', 'wing_gust'],
      xpReward: 75,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildCoastalCrestedSeaAlbatrossVisual({ look: variant.look });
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
  tags: Object.freeze(['fauna', 'wildlife', 'seabird', 'albatross', 'coastal', 'harbor', BIOME_ID]),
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
    rigCategory: 'winged_drake',
    sizeTier: 'medium_wildlife',
    voxelSizeMeters: VS,
    liveRigDrawCalls: 13,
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
  buildVisual: buildCoastalCrestedSeaAlbatrossVisual,
  build: buildCoastalCrestedSeaAlbatrossVisual,
  buildAtomicBuffers,
});

export default ASSET_ENTRY;
