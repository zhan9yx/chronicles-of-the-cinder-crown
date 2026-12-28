/**
 * @file src/content/packs/fauna/reef_and_abyssal_sea_fauna/crt_sea_azure_mantaray_glider.js
 * Azure Manta-Ray Glider (`crt_sea_azure_mantaray_glider`).
 * Biome: `coastal_saltmarsh_harbor` (vs = 0.030m).
 *
 * Sweeping cobalt-and-ivory horned manta-ray sky/tide glider (`winged_drake`
 * rig / `avian_winged` motionProfile, 5 solid bones + root, 14 drawCalls):
 * - Broad diamond-arched manta disc body (`scale`) resting solidly on sculpted
 *   curved coral-sand tidal base fins (`sand`, minY === 0 at LOD0 & LOD1) with
 *   glowing seafoam-cyan dorsal stripe runes (`emissive_rune`).
 * - Broad cephalic head (`head`) featuring twin forward-curling horned
 *   cephalic lobes (`scale`, `glaze`), ivory gill-lip ridge (`glaze`), and
 *   symmetrical even-aligned gold-amber eyes (`emissive_rune`).
 * - Twin soaring falcate pectoral glider wings (`wing_L`, `wing_R`) sweeping
 *   wide and upward with cobalt pelagic spotting, gleaming ivory crescent rims
 *   (`glaze`), and blazing seafoam-cyan dorsal stripe runes (`emissive_rune`).
 * - Long tapering whip tail (`tail`) with raised pelvic fin ridge and glowing
 *   seafoam-cyan dorsal nodes (`emissive_rune`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildSeaFaunaCreatureEntry,
  buildSeaFaunaCreatureRig,
  hash3,
} from './seaFaunaRigKit.js';

export const ASSET_ID = 'crt_sea_azure_mantaray_glider';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const VOXEL_SIZE_METERS = 0.030;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['scale', 'glaze', 'emissive_rune', 'sand', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'mobulid_glider',
  archetype: 'winged_ray',
  intelligenceTier: 'Instinct',
  dignityTier: 'CoastalTideGlider',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.72,
  moodTint: Object.freeze([1.0, 0.80, 0.24]),
});

// Relative to `head` pivot [0, 13, 13]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.420, -0.030, 0.000]),
      max: Object.freeze([-0.240, 0.060, 0.150]),
    }),
    center: Object.freeze([-0.330, 0.015, 0.075]),
    facing: Object.freeze([-0.68, 0.08, 0.72]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffbe2e',
    eyelidHex: '#0f2d5e',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.240, -0.030, 0.000]),
      max: Object.freeze([0.420, 0.060, 0.150]),
    }),
    center: Object.freeze([0.330, 0.015, 0.075]),
    facing: Object.freeze([0.68, 0.08, 0.72]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffbe2e',
    eyelidHex: '#0f2d5e',
    nocturnal: false,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.05,
  wingLag: 0.62,
  glideRatio: 0.54,
  sway: 0.03,
  lateral: 0.02,
  counter: 0.04,
  breathHz: 0.42,
  breath: 0.015,
  curiosity: 0.22,
  windup: 0.34,
  strike: 0.18,
  recovery: 0.38,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'mantaray_cobalt_seafoam',
    look: Object.freeze({ form: 'cobalt_seafoam', biome: BIOME_ID }),
    summaryZh: '蔚蓝海沫蝠鲼滑翔者：钴蓝象牙翼盘、卷曲头角、海沫青背纹与珊沙鳍座',
  }),
  Object.freeze({
    id: 'mantaray_sapphire_moonlight',
    look: Object.freeze({ form: 'sapphire_moonlight', biome: BIOME_ID }),
    summaryZh: '苍穹月潮蝠鲼滑翔者：深靛蓝宝翼盘、珍珠白翼缘、冰青符纹与暖金明瞳',
  }),
]);

const P_COBALT = Object.freeze({
  cobaltDeep: paint('scale', 0x0f2859, { variance: 0.05 }),
  cobaltMid: paint('scale', 0x1b4e9e, { variance: 0.06 }),
  azureLit: paint('scale', 0x357ed1, { variance: 0.05 }),
  pelagicSpot: paint('scale', 0xcfe7f5, { variance: 0.04 }),
  bellyIvory: paint('scale', 0xdbe6ef, { variance: 0.03 }),
  bellyShade: paint('scale', 0x99b3cc, { variance: 0.04 }),
  ivoryRim: paint('glaze', 0xeaf0f5, { variance: 0.03 }),
  pearlEdge: paint('glaze', 0xbfd8eb, { variance: 0.04 }),
  gillShade: paint('glaze', 0x6f94b8, { variance: 0.04 }),
  sandDeep: paint('ashlar', 0x9e8c6e, { courseH: 2, blockW: 5, plane: 'xz', variance: 0.05 }),
  sandMid: paint('ashlar', 0xc7b593, { courseH: 2, blockW: 5, plane: 'xz', variance: 0.05 }),
  sandLit: paint('ashlar', 0xe6d8ba, { courseH: 2, blockW: 4, plane: 'xz', variance: 0.04 }),
  coralTint: paint('ashlar', 0xd4a490, { courseH: 2, blockW: 4, plane: 'xz', variance: 0.04 }),
  runeFoam: 0x38f2d9,
  runeCore: 0xc2fff5,
  eyeCore: 0xfff6bf,
  eyeAmber: 0xffba29,
  eyeRim: 0xc47210,
  eyePupil: 0x1e1307,
});

const P_SAPPHIRE = Object.freeze({
  ...P_COBALT,
  cobaltDeep: paint('scale', 0x12194a, { variance: 0.05 }),
  cobaltMid: paint('scale', 0x243380, { variance: 0.06 }),
  azureLit: paint('scale', 0x4560b8, { variance: 0.05 }),
  ivoryRim: paint('glaze', 0xe8edf5, { variance: 0.03 }),
  pearlEdge: paint('glaze', 0xa6c6e8, { variance: 0.04 }),
  sandDeep: paint('ashlar', 0x878d99, { courseH: 2, blockW: 5, plane: 'xz', variance: 0.05 }),
  sandMid: paint('ashlar', 0xb3bac7, { courseH: 2, blockW: 5, plane: 'xz', variance: 0.05 }),
  sandLit: paint('ashlar', 0xd9e0eb, { courseH: 2, blockW: 4, plane: 'xz', variance: 0.04 }),
  runeFoam: 0x4ce6ff,
  runeCore: 0xd1f9ff,
});

const MANTA_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.04, 0.04], ry: [-0.14, 0.14], rz: [-0.04, 0.04], bend: 0.16 }),
  head: jointLimits('head', false, { rx: [-0.18, 0.18], ry: [-0.26, 0.26], rz: [-0.12, 0.12], bend: 0.34 }),
  wing_L: jointLimits('wing', false, { rx: [-0.22, 0.22], ry: [-0.20, 0.20], rz: [-0.46, 0.42], bend: 0.56 }),
  wing_R: jointLimits('wing', false, { rx: [-0.22, 0.22], ry: [-0.20, 0.20], rz: [-0.42, 0.46], bend: 0.56 }),
  tail: jointLimits('tail', false, { rx: [-0.24, 0.26], ry: [-0.38, 0.38], rz: [-0.16, 0.16], bend: 0.46 }),
});

function attachMantaMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const glide = Math.sin(t * 2.0);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      if (name === 'root') continue;

      if (name === 'torso') {
        // Keep sculpted coral-sand base fins strictly grounded at minY === 0 across all clips.
        if (clip === 'walk' || clip === 'run') {
          r.y = 0.06 * Math.sin(t * (clip === 'run' ? 3.2 : 1.9));
        } else if (clip === 'attack' || clip === 'special') {
          r.y = 0.09 * Math.sin(actionT * 3.6);
        } else {
          r.y = 0.025 * Math.sin(t * 1.1);
        }
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.44 + 0.10 * Math.sin(t * 2.8);
          r.x = 0.28 + 0.10 * Math.sin(t * 6.4);
          r.z = -0.10;
        } else if (clip === 'attack') {
          r.x = -0.14 * Math.sin(actionT * 4.8);
          r.y = 0.12 * Math.cos(actionT * 3.6);
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.85));
          r.x = 0.16 * e;
        } else {
          r.x = 0.04 * Math.cos(t * 1.8);
          r.y = 0.10 * Math.sin(t * 1.3);
        }
      } else if (name === 'wing_L' || name === 'wing_R') {
        const s = name === 'wing_L' ? -1 : 1;
        if (clip === 'preen') {
          const groom = Math.sin(t * 2.8);
          r.z = name === 'wing_L' ? 0.36 + 0.10 * groom : -0.16 - 0.04 * glide;
          r.x = name === 'wing_L' ? 0.08 : 0;
        } else if (clip === 'walk' || clip === 'run') {
          const pace = clip === 'run' ? 4.2 : 2.5;
          r.z = s * (0.28 * Math.sin(t * pace) + 0.06);
          r.x = 0.08 * Math.cos(t * pace);
        } else if (clip === 'attack') {
          const dive = Math.sin(actionT * 5.0);
          r.z = s * (0.34 * dive);
          r.x = -0.14 * Math.max(0, dive);
        } else if (clip === 'special') {
          r.z = s * (0.30 * Math.sin(actionT * 3.5) + 0.12);
        } else if (clip === 'hit_flinch' || clip === 'stagger') {
          r.z = s * (0.18 * Math.sin(actionT * 6.5));
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.85));
          r.z = s * (-0.18 * e);
        } else {
          r.z = s * (0.12 * glide + 0.04);
        }
      } else if (name === 'tail') {
        if (clip === 'attack' || clip === 'special') {
          r.y = 0.34 * Math.sin(actionT * 5.2);
          r.x = 0.16 * Math.cos(actionT * 4.4);
        } else if (clip === 'walk' || clip === 'run') {
          const pace = clip === 'run' ? 4.2 : 2.5;
          r.y = 0.28 * Math.sin(t * pace - 0.9);
          r.x = 0.08 * Math.sin(t * pace);
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.85));
          r.x = -0.18 * e;
        } else {
          r.y = 0.18 * Math.sin(t * 1.5 - 0.7);
          r.x = 0.05 * Math.cos(t * 1.3);
        }
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildAzureMantarayGliderVisual(ctx = {}) {
  const form = ctx.look?.form || 'cobalt_seafoam';
  const pal = form === 'sapphire_moonlight' ? P_SAPPHIRE : P_COBALT;

  return buildSeaFaunaCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: MANTA_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachMantaMotion,
    sculpt(part) {
      // 1. Broad cobalt-and-ivory manta disc torso resting on sculpted coral-sand wave-crest base fins (3 draws: scale, sand, emissive_rune)
      part('torso', 'root', [0, 13, 0], [-16, 0, -18], [15, 21, 17], 'scale', ({ ellipsoid, rod, box }) => {
        // Sweeping organic coral-sand wave-crest base fins (3 vox thick at y = 0..2 for LOD1)
        ellipsoid(-0.5, 1.5, -1.0, 11.2, 1.9, 12.8, (x, y, z) => {
          const ripple = Math.sin(z * 0.55 + Math.abs(x + 0.5) * 0.35);
          if (y <= 1) return pal.sandDeep(x, y, z);
          return ripple > 0.3 ? pal.sandLit(x, y, z) : ripple < -0.4 ? pal.coralTint(x, y, z) : pal.sandMid(x, y, z);
        }, 'sand');
        // Flared curved coral-sand wing-wave fins sweeping outward and rearward like tidal surf crests
        for (const s of [-1, 1]) {
          rod(
            [
              [-0.5 + s * 3.8, 1.8, 11.5, 2.8, 1.8, 3.0],
              [-0.5 + s * 10.6, 2.8, 4.5, 3.2, 2.2, 3.6],
              [-0.5 + s * 12.2, 2.4, -5.5, 3.2, 2.0, 3.8],
              [-0.5 + s * 6.5, 1.6, -13.5, 2.6, 1.8, 3.0],
            ],
            (x, y, z, t) => (t > 0.25 && t < 0.7 ? pal.sandLit(x, y, z) : pal.sandMid(x, y, z)),
            'sand',
          );
          // Arched coral-tinted ventral cradle struts fusing smoothly into the manta belly
          rod(
            [
              [-0.5 + s * 4.5, 2.0, 6.0, 2.8, 2.0, 3.2],
              [-0.5 + s * 3.6, 6.6, 1.5, 2.6, 2.2, 3.2],
              [-0.5 + s * 3.2, 2.0, -5.5, 2.6, 2.0, 3.0],
            ],
            (x, y, z) => (y >= 5 ? pal.coralTint(x, y, z) : pal.sandMid(x, y, z)),
            'sand',
          );
        }
        // Solid central even-aligned sand anchor strip strictly flat on y = 0..2
        box(-6, 0, -8, 5, 2, 7, (x, y, z) => (y === 0 ? pal.sandDeep(x, y, z) : pal.sandMid(x, y, z)), 'sand');

        // Sculpted manta-ray disc body soaring above the coral-sand wave-crest cradle
        ellipsoid(-0.5, 12.2, 0.0, 12.2, 6.2, 14.5, (x, y, z) => {
          if (y <= 8.2) {
            return Math.floor(z / 3) % 2 === 0 ? pal.bellyIvory(x, y, z) : pal.bellyShade(x, y, z);
          }
          if (y >= 16.0 && Math.abs(x + 0.5) <= 6) {
            return pal.azureLit(x, y, z);
          }
          const stripe = Math.sin(z * 0.42 + Math.abs(x + 0.5) * 0.35);
          if (y >= 13.5 && Math.abs(x + 0.5) >= 4.5 && stripe > 0.90) return pal.pelagicSpot(x, y, z);
          return Math.abs(x + 0.5) <= 4 ? pal.cobaltDeep(x, y, z) : pal.cobaltMid(x, y, z);
        }, 'scale');

        // Raised aerodynamic dorsal spine keel tapering toward tail root
        rod(
          [
            [-0.5, 16.8, 10.0, 2.8, 2.0, 3.0],
            [-0.5, 18.2, 1.0, 3.0, 2.2, 3.4],
            [-0.5, 15.8, -9.0, 2.6, 2.0, 3.0],
            [-0.5, 12.8, -14.5, 2.4, 2.0, 2.8],
          ],
          (x, y, z) => (Math.floor(z / 3) % 2 === 0 ? pal.cobaltDeep(x, y, z) : pal.azureLit(x, y, z)),
          'scale',
        );

        // Thick sculpted ventral pelvic anchor keel sitting into sand cradle
        ellipsoid(-0.5, 6.8, 0.5, 7.6, 2.8, 9.8, pal.bellyIvory, 'scale');

        // Blazing seafoam-cyan dorsal stripe runes flanking spine & flaring to wing shoulders
        for (const s of [-1, 1]) {
          rod(
            [
              [-0.5 + s * 3.8, 16.4, 9.5, 1.35, 1.15, 1.5],
              [-0.5 + s * 5.8, 16.8, 2.0, 1.45, 1.2, 1.6],
              [-0.5 + s * 4.4, 15.6, -6.5, 1.35, 1.15, 1.5],
              [-0.5 + s * 2.4, 13.4, -12.5, 1.25, 1.1, 1.4],
            ],
            (_x, _y, _z, t) => (t > 0.3 && t < 0.72 ? pal.runeCore : pal.runeFoam),
            'emissive_rune',
          );
          box(s < 0 ? -10 : 8, 14, 0, s < 0 ? -9 : 9, 15, 3, pal.runeFoam, 'emissive_rune');
        }
        // Central dorsal crown rune beacon
        box(-2, 18, 0, 1, 19, 3, pal.runeCore, 'emissive_rune');
      });

      // 2. Broad cephalic front + twin curling horn-lobes + ivory gill-lip + symmetric gold-amber eyes (3 draws)
      part('head', 'torso', [0, 13, 13], [-16, 7, 8], [15, 21, 29], 'scale', ({ ellipsoid, rod, box, stampEvenEye, stampEvenSideEye }) => {
        // Broad flat sweeping cephalic brow plate centered at x=-0.5 for exact LOD1 mirror symmetry
        ellipsoid(-0.5, 13.2, 13.5, 12.6, 4.4, 5.8, (x, y, z) => {
          if (y <= 10.0) return pal.bellyIvory(x, y, z);
          if (y >= 15.6) return pal.azureLit(x, y, z);
          return Math.abs(x + 0.5) <= 5 ? pal.cobaltDeep(x, y, z) : pal.cobaltMid(x, y, z);
        }, 'scale');
        // Wide filter-mouth ivory inner lip framing the dramatic manta grin
        box(-8, 10, 16, 7, 12, 19, (x, y, z) => (y === 10 ? pal.gillShade(x, y, z) : pal.ivoryRim(x, y, z)), 'glaze');
        // Upper overhanging cobalt brow lip crest
        box(-9, 14, 15, 8, 16, 19, pal.cobaltDeep, 'scale');

        // Twin iconic forward-curling cephalic horn-lobes
        for (const s of [-1, 1]) {
          rod(
            [
              [-0.5 + s * 9.5, 12.4, 14.5, 3.0, 2.8, 3.0],
              [-0.5 + s * 10.8, 12.0, 20.0, 2.5, 2.6, 2.6],
              [-0.5 + s * 9.4, 11.4, 24.5, 2.0, 2.2, 2.2],
              [-0.5 + s * 6.8, 11.8, 25.8, 1.5, 1.7, 1.6],
            ],
            (x, y, z, t) => (t > 0.55 ? pal.cobaltDeep(x, y, z) : pal.cobaltMid(x, y, z)),
            'scale',
          );
          // Gleaming ivory inner curl lining each cephalic horn-lobe
          rod(
            [
              [-0.5 + s * 8.0, 11.8, 17.5, 1.5, 1.8, 1.8],
              [-0.5 + s * 8.0, 11.4, 22.0, 1.35, 1.6, 1.6],
              [-0.5 + s * 6.2, 11.8, 24.2, 1.15, 1.35, 1.35],
            ],
            pal.ivoryRim,
            'glaze',
          );

          // Proud corner eye-boss socket protecting eyes cleanly behind horn root
          ellipsoid(-0.5 + s * 11.2, 13.0, 14.5, 2.8, 2.6, 3.0, pal.cobaltDeep, 'scale');
        }

        // Bold glowing seafoam brow chevron crest bridging forehead
        box(-4, 16, 14, 3, 17, 15, pal.runeCore, 'emissive_rune');
        box(-6, 16, 12, -5, 17, 13, pal.runeFoam, 'emissive_rune');
        box(4, 16, 12, 5, 17, 13, pal.runeFoam, 'emissive_rune');

        // Stamp symmetric even-aligned gold-amber eyes LAST so skull/horns never clip or desync L/R at LOD1!
        for (const s of [-1, 1]) {
          // Lateral outward-facing gold-amber eye (4x2x4, symmetric across x=-0.5!)
          stampEvenSideEye(
            s,
            13,
            12,
            14,
            4,
            (iz, iy, _ix, isOuter) => {
              if (isOuter && iy === 1) return iz === 2 ? pal.eyeCore : pal.eyeAmber;
              if (isOuter && iy === 0 && (iz === 1 || iz === 2)) return pal.eyePupil;
              if (isOuter) return pal.eyeAmber;
              return pal.eyeRim;
            },
            'eye_luminous',
            2,
            4,
          );
          // Forward-wrapping corner eye highlight (2x2x2 even-aligned) visible cleanly in FRONT (+Z) & 3/4 views!
          stampEvenEye(
            s < 0 ? -12 : 10,
            12,
            17,
            4,
            (ix, iy, _iz, isFront) => {
              if (isFront && iy === 1) return ix === (s < 0 ? 1 : 0) ? pal.eyeCore : pal.eyeAmber;
              if (isFront && iy === 0 && ix === (s < 0 ? 0 : 1)) return pal.eyeAmber;
              return pal.eyeAmber;
            },
            'eye_luminous',
            2,
            2,
          );
        }
      });

      // 3-4. Twin soaring diamond-crescent pectoral glider wings (`wing_L`, `wing_R`: 3 draws each)
      for (const [bName, s] of [['wing_L', -1], ['wing_R', 1]]) {
        const xMin = Math.min(s * 7, s < 0 ? -40 : 39);
        const xMax = Math.max(s * 7, s < 0 ? -40 : 39);
        part(bName, 'torso', [s * 9, 13, 2], [xMin, 6, -18], [xMax, 28, 17], 'scale', ({ rod, ellipsoid, box }) => {
          // Leading curved swept-up pectoral glider airfoil span (thick & bold, symmetric around x=-0.5!)
          const spans = 12;
          for (let i = 0; i <= spans; i += 1) {
            const u = i / spans;
            const cx = -0.5 + s * (8.5 + u * 29.0);
            const yLift = 12.6 + Math.pow(u, 1.35) * 9.5;
            const zLead = 11.2 - u * 13.0 + Math.sin(u * Math.PI) * 3.0;
            const zTrail = -13.0 + u * 8.5 - Math.sin(u * Math.PI) * 2.2;
            const chord = Math.max(2.6, (zLead - zTrail) * 0.52);
            const zMid = (zLead + zTrail) * 0.5;
            const thick = Math.max(1.8, 3.8 * (1 - u * 0.52));

            ellipsoid(cx, yLift, zMid, 3.6, thick, chord, (x, y, z) => {
              if (y <= yLift - thick * 0.35) {
                return pal.bellyIvory(x, y, z);
              }
              if (z >= zLead - 2.6 || (u > 0.72 && z >= zLead - 3.6)) {
                return pal.azureLit(x, y, z);
              }
              // Clean clustered pelagic chevron markings instead of noisy confetti
              const band = Math.sin(u * 14.0 - (z - zMid) * 0.25);
              if (u > 0.22 && u < 0.78 && band > 0.88 && hash3(Math.floor(x / 3), 0, Math.floor(z / 3), 43) > 0.45) {
                return pal.pelagicSpot(x, y, z);
              }
              return Math.floor((Math.abs(x + 0.5) + z) / 6) % 2 === 0 ? pal.cobaltMid(x, y, z) : pal.cobaltDeep(x, y, z);
            }, 'scale');
          }

          // Gleaming ivory crescent leading edge & falcate wingtip glaze trim
          rod(
            [
              [-0.5 + s * 9.5, 13.2, 12.8, 1.8, 1.6, 2.0],
              [-0.5 + s * 18.0, 14.8, 10.6, 1.8, 1.6, 2.0],
              [-0.5 + s * 27.5, 17.8, 6.2, 1.6, 1.5, 1.8],
              [-0.5 + s * 36.5, 22.0, -1.0, 1.5, 1.4, 1.6],
            ],
            (_x, _y, _z, t) => (t > 0.65 ? pal.pearlEdge : pal.ivoryRim),
            'glaze',
          );
          // Trailing scalloped ivory wing trim arcing back to wing root
          rod(
            [
              [-0.5 + s * 36.5, 21.8, -3.5, 1.4, 1.3, 1.6],
              [-0.5 + s * 27.0, 16.5, -10.0, 1.4, 1.3, 1.6],
              [-0.5 + s * 17.0, 13.6, -13.8, 1.5, 1.3, 1.6],
              [-0.5 + s * 9.8, 12.4, -12.6, 1.5, 1.4, 1.6],
            ],
            pal.pearlEdge,
            'glaze',
          );

          // Blazing seafoam-cyan dorsal stripe runes arcing across wing blade
          rod(
            [
              [-0.5 + s * 10.5, 16.0, 4.0, 1.3, 1.15, 1.5],
              [-0.5 + s * 18.5, 17.5, 2.2, 1.35, 1.2, 1.6],
              [-0.5 + s * 27.5, 19.8, -1.5, 1.25, 1.15, 1.4],
              [-0.5 + s * 34.5, 22.6, -3.0, 1.2, 1.1, 1.3],
            ],
            (_x, _y, _z, t) => (t > 0.35 && t < 0.72 ? pal.runeCore : pal.runeFoam),
            'emissive_rune',
          );
          // Secondary chevron wing rune studs for strong overhead & 3/4 silhouette read
          const xPad0 = s < 0 ? -24 : 20;
          const xPad1 = s < 0 ? -21 : 23;
          box(xPad0, 17, -6, xPad1, 18, -3, pal.runeFoam, 'emissive_rune');
          const xMid0 = s < 0 ? -16 : 12;
          const xMid1 = s < 0 ? -13 : 15;
          box(xMid0, 15, -8, xMid1, 16, -5, pal.runeCore, 'emissive_rune');
        });
      }

      // 5. Long tapering manta whip tail + dorsal pelvic fin crest + cyan nodes (2 draws: scale, emissive_rune)
      part('tail', 'torso', [0, 12, -12], [-8, 6, -42], [7, 22, -10], 'scale', ({ rod, ellipsoid, box }) => {
        rod(
          [
            [-0.5, 12.2, -11.5, 4.2, 3.2, 3.4],
            [-0.5, 11.4, -18.0, 3.0, 2.4, 2.6],
            [-0.5, 11.2, -25.0, 2.2, 1.9, 2.0],
            [-0.5, 12.6, -32.0, 1.7, 1.6, 1.6],
            [-0.5, 14.8, -38.5, 1.35, 1.35, 1.35],
          ],
          (x, y, z, t) => {
            if (y <= 10.6 && t < 0.45) return pal.bellyIvory(x, y, z);
            return t > 0.6 ? pal.cobaltDeep(x, y, z) : pal.cobaltMid(x, y, z);
          },
          'scale',
        );
        // Sculpted small dorsal fin ridge near tail root
        ellipsoid(-0.5, 15.0, -15.5, 1.6, 2.8, 3.4, pal.azureLit, 'scale');
        // Seafoam-cyan dorsal rune nodes trailing along whip tail
        box(-2, 13, -20, 1, 14, -17, pal.runeFoam, 'emissive_rune');
        box(-2, 13, -28, 1, 14, -25, pal.runeCore, 'emissive_rune');
        box(-2, 15, -36, 1, 16, -33, pal.runeFoam, 'emissive_rune');
      });
    },
  });
}

export const ASSET_ENTRY = buildSeaFaunaCreatureEntry({
  id: ASSET_ID,
  name: '蔚蓝海沫蝠鲼滑翔者',
  nameEn: 'Azure Manta-Ray Glider',
  lore: '乘着盐沼海港咸风滑翔的钴蓝巨型蝠鲼。双翼镶嵌洁白釉边与海沫青萤光符纹，卷曲双角护卫着琥珀明瞳，栖息于潮雕珊沙鳍座之上。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['coastal_saltmarsh_harbor', 'coastal_littoral'],
  tier: 3,
  rigCategory: 'winged_drake',
  sizeTier: 'large_tide_glider',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.200, y: 0, z: -1.005 }),
    max: Object.freeze({ x: 1.200, y: 0.720, z: 1.005 }),
  }),
  colliders: Object.freeze([
    Object.freeze({
      id: `col_${ASSET_ID}`,
      kind: 'aabb',
      layerMask: 4,
      isTrigger: false,
      ownerId: ASSET_ID,
      floorId: 0,
      revision: 1,
      tag: 'azure_mantaray_glider_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -1.200, y: 0, z: -1.005 }),
        max: Object.freeze({ x: 1.200, y: 0.720, z: 1.005 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 116,
  declaredVertices: 5800,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'coastal', 'aquatic', 'mantaray', 'glider', 'winged_drake', BIOME_ID, POLITY_ID],
  discoveryMeta: Object.freeze({
    schemaVersion: 1,
    rarityTier: 3,
    provenanceEligible: true,
    familyId: 'fam_sea_mantaray_glider',
    variantId: 'mantaray_cobalt_seafoam',
    biomeTags: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_littoral']),
    climateTags: Object.freeze(['maritime', 'tidal_reef']),
    cultureTags: Object.freeze([POLITY_ID]),
    sourceEventTags: Object.freeze(['harbor_tide_sighting']),
  }),
  combatStats: {
    level: 6,
    maxHp: 135,
    ac: 15,
    speed: 14.0,
    abilities: { STR: 15, DEX: 18, CON: 14, INT: 5, WIS: 13, CHA: 10 },
    actions: ['tide_wing_slash', 'gliding_dive'],
    xpReward: 950,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.04, z: 0.24 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'saddle', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.24, z: 0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#0f2859', eyelidHex: '#1b4e9e' },
    mouth: { bone: 'head', lipHex: '#eaf0f5', backingHex: '#0f2859' },
    overlays: { eyeGlow01: 0.72, eyeGlowHex: '#ffbe2e' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 28, primary: 'scale', secondary: 'glaze', fixed: 'emissive_rune' },
  buildVisual: buildAzureMantarayGliderVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
