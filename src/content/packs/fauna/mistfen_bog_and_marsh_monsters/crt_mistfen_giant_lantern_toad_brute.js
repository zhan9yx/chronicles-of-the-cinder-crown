/**
 * @file src/content/packs/fauna/mistfen_bog_and_marsh_monsters/crt_mistfen_giant_lantern_toad_brute.js
 * Mistfen Giant Lantern Toad Brute (`crt_mistfen_giant_lantern_toad_brute`).
 * Biome: `mistfen_willow_mire` (vs = 0.032m).
 *
 * Hulking warty emerald-and-ochre giant swamp toad brute (`quadruped`, 6 meshed bones, 10 drawCalls):
 * - Massive squat wide barrel torso wrapped in mottled warty emerald & mustard-ochre
 *   amphibian hide (`skin_living`), mossy lily-pad back ridge crowned with twin
 *   pale lotus buds (`foliage`), and glowing pale-amber flank lantern-warts
 *   (`emissive_rune`).
 * - Broad blunt amphibian head (`head`) with overhanging warty brow ridges,
 *   bulbous dorsal-lateral golden-amber `eye_cornea` eyes bearing horizontal
 *   slit pupils, wide grimacing ochre-lipped jaw, and a massive puffed glowing
 *   pale-amber lantern throat sac (`emissive_rune`).
 * - Heavy bowed forelegs and coiled powerful haunches ending in broad splayed
 *   webbed marsh frog feet grounded 3 vox thick at y = 0..2.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildMistfenCreatureEntry,
  buildMistfenCreatureRig,
  hash3,
} from './mistfenRigKit.js';

export const ASSET_ID = 'crt_mistfen_giant_lantern_toad_brute';
export const BIOME_ID = 'mistfen_willow_mire';
export const POLITY_ID = 'neutral_mistfen_apothecary_coven';
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['skin_living', 'foliage', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'anuran_titan',
  archetype: 'squat_quadruped',
  intelligenceTier: 'Instinct',
  dignityTier: 'SwampBruteGuardian',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Horizontal',
  nocturnalDilate: true,
  nightGlow: 0.85,
  moodTint: Object.freeze([1.0, 0.82, 0.28]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.384, 0.352, 0.192]),
      max: Object.freeze([-0.256, 0.48, 0.352]),
    }),
    center: Object.freeze([-0.32, 0.416, 0.272]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Horizontal',
    irisHex: '#ffcb38',
    eyelidHex: '#1d4228',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.256, 0.352, 0.192]),
      max: Object.freeze([0.384, 0.48, 0.352]),
    }),
    center: Object.freeze([0.32, 0.416, 0.272]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Horizontal',
    irisHex: '#ffcb38',
    eyelidHex: '#1d4228',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'roar',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'reptile',
  bendSign: 1,
  attackStyle: 'tongue_snap',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.78,
  sway: 0.038,
  lateral: 0.02,
  counter: 0.04,
  crestLag: 0.14,
  breathHz: 0.42,
  breath: 0.024,
  curiosity: 0.16,
  windup: 0.46,
  strike: 0.18,
  recovery: 0.56,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'lantern_toad_emerald_amber',
    look: Object.freeze({ form: 'emerald_amber', biome: BIOME_ID }),
    summaryZh: '灯喉苍翠巨蟾：墨翠瘤皮、赭黄斑腹、浮萍莲背与暖琥珀灯笼喉囊',
  }),
  Object.freeze({
    id: 'lantern_toad_olive_gold',
    look: Object.freeze({ form: 'olive_gold', biome: BIOME_ID }),
    summaryZh: '金瘴橄榄巨蟾：深橄榄重皮、赤金瘤斑、苍苔荷叶脊与炽金萤光喉囊',
  }),
]);

const P_EMERALD = Object.freeze({
  hideDeep: paint('plaster', 0x163822, { variance: 0.06 }),
  hideMid: paint('plaster', 0x296339, { variance: 0.06 }),
  hideBright: paint('plaster', 0x458a4c, { variance: 0.06 }),
  wartOchre: paint('plaster', 0xb8892c, { variance: 0.06 }),
  wartDark: paint('plaster', 0x6b4d1b, { variance: 0.05 }),
  bellyCream: paint('plaster', 0xc4b878, { variance: 0.05 }),
  bellyShade: paint('plaster', 0x948752, { variance: 0.05 }),
  webOlive: paint('plaster', 0x3b6137, { variance: 0.05 }),
  mouthDark: 0x301f22,
  lipOchre: paint('plaster', 0x99793b, { variance: 0.04 }),
  padDeep: paint('plaster', 0x1c4724, { variance: 0.06 }),
  padMid: paint('plaster', 0x327536, { variance: 0.06 }),
  padLit: paint('plaster', 0x63a64b, { variance: 0.05 }),
  lotusPink: 0xe69ca6,
  lotusCream: 0xf7eed7,
  sacDeep: 0xc26e12,
  sacMid: 0xffc63d,
  sacCore: 0xfff5bd,
  sacRib: 0x9e540d,
  eyeIris: 0xffcb38,
  eyePupil: 0x17120c,
  eyeGlint: 0xfffce0,
});

const P_OLIVE = Object.freeze({
  ...P_EMERALD,
  hideDeep: paint('plaster', 0x242e18, { variance: 0.06 }),
  hideMid: paint('plaster', 0x435225, { variance: 0.06 }),
  hideBright: paint('plaster', 0x6c7d36, { variance: 0.06 }),
  wartOchre: paint('plaster', 0xc97b28, { variance: 0.06 }),
  lotusPink: 0xf0c259,
  sacMid: 0xffaa29,
});

const TOAD_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.26, 0.24], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.32], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.56 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
  throat_sac: jointLimits('throat_sac', false, { rx: [-0.22, 0.26], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.28 }),
  tongue: jointLimits('tongue', false, { rx: [-0.25, 0.25], ry: [-0.18, 0.18], rz: [-0.1, 0.1], bend: 0.3 }),
  leg_FL: jointLimits('limb', false, { rx: [-0.62, 0.62], ry: [-0.25, 0.25], rz: [-0.28, 0.28], bend: 0.72 }),
  leg_FR: jointLimits('limb', false, { rx: [-0.62, 0.62], ry: [-0.25, 0.25], rz: [-0.28, 0.28], bend: 0.72 }),
  leg_BL: jointLimits('limb', false, { rx: [-0.72, 0.72], ry: [-0.25, 0.25], rz: [-0.28, 0.28], bend: 0.8 }),
  leg_BR: jointLimits('limb', false, { rx: [-0.72, 0.72], ry: [-0.25, 0.25], rz: [-0.28, 0.28], bend: 0.8 }),
});

function initToadRetractedTongue(handle) {
  if (handle.joints?.tongue) {
    handle.joints.tongue.scale = { x: 0.001, y: 0.001, z: 0.001 };
    if (handle.joints.tongue.object3D?.scale?.set) {
      handle.joints.tongue.object3D.scale.set(0.001, 0.001, 0.001);
    }
  }
}

export function buildMistfenGiantLanternToadBruteVisual(ctx = {}) {
  const form = ctx.look?.form || 'emerald_amber';
  const pal = form === 'olive_gold' ? P_OLIVE : P_EMERALD;

  return buildMistfenCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: TOAD_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: initToadRetractedTongue,
    sculpt(part) {
      // 1. Hulking warty emerald-and-ochre barrel torso + mossy lily-pad ridge + glowing flank warts (3 draws)
      part('torso', 'root', [0, 18, -2], [-24, 6, -26], [24, 46, 22], 'skin_living', ({ superellipsoid, ellipsoid, rod }) => {
        // Wide squat massive amphibian body centered cleanly at x = -0.5!
        superellipsoid(-0.5, 20.5, -2.5, 17.5, 12.6, 18.5, 2.2, (x, y, z, _nx, ny) => {
          if (ny < -0.35 || y <= 13) {
            return hash3(Math.floor(x / 2), y, Math.floor(z / 2), 11) > 0.72 ? pal.bellyShade(x, y, z) : pal.bellyCream(x, y, z);
          }
          const band = Math.sin(z * 0.28 + Math.abs(x) * 0.14);
          if (ny > 0.45 && band > 0.25) return pal.hideBright(x, y, z);
          return band < -0.35 ? pal.hideDeep(x, y, z) : pal.hideMid(x, y, z);
        }, 'skin_living');

        // Muscular wide sloping shoulders bridging into forelegs & neck
        ellipsoid(-0.5, 23.0, 9.5, 16.0, 9.8, 10.5, (x, y, z) => (
          y >= 27 ? pal.hideBright(x, y, z) : pal.hideMid(x, y, z)
        ), 'skin_living');

        // Prominent clustered mustard-ochre toad warts across back & flanks (`skin_living`)
        const warts = [
          [-11.5, 28.0, -7.0, 2.8], [10.5, 28.5, -6.0, 2.9],
          [-14.5, 24.0, 2.5, 2.6], [13.5, 24.5, 2.0, 2.5],
          [-9.5, 26.5, -14.5, 2.5], [8.5, 26.0, -15.0, 2.6],
          [-13.0, 21.0, -12.0, 2.2], [12.0, 21.5, -11.5, 2.2],
          [-6.5, 31.0, -11.0, 2.4], [5.5, 31.2, -10.0, 2.3],
        ];
        for (const [wx, wy, wz, wr] of warts) {
          ellipsoid(wx, wy, wz, wr, wr * 0.72, wr, (x, y, z) => (
            y >= wy + wr * 0.2 ? pal.wartOchre(x, y, z) : pal.wartDark(x, y, z)
          ), 'skin_living');
        }

        // Glowing pale-amber bioluminescent flank lantern-wart glands (symmetric!)
        for (const s of [-1, 1]) {
          ellipsoid(-0.5 + s * 16.5, 21.5, -3.5, 1.8, 2.2, 2.6, (x, y) => (
            Math.abs(y - 21.5) <= 0.8 ? pal.sacCore : pal.sacMid
          ), 'emissive_rune');
          ellipsoid(-0.5 + s * 14.5, 24.5, 7.5, 1.6, 1.9, 2.0, (x, y) => (
            Math.abs(y - 24.5) <= 0.7 ? pal.sacCore : pal.sacMid
          ), 'emissive_rune');
        }

        // Iconic mossy lily-pad back ridge layered smoothly across dorsal humps (`foliage`)
        const padCol = (cx, cz, rx) => (x, y, z) => {
          const r = Math.hypot((x - cx) / rx, (z - cz) / rx);
          if (r > 0.76) return pal.padLit(x, y, z);
          return r < 0.28 ? pal.padDeep(x, y, z) : pal.padMid(x, y, z);
        };
        ellipsoid(-0.5, 33.2, -4.0, 10.6, 2.2, 10.0, padCol(-0.5, -4.0, 10.6), 'foliage');
        ellipsoid(-7.5, 31.8, 4.5, 6.2, 2.0, 6.0, padCol(-7.5, 4.5, 6.2), 'foliage');
        ellipsoid(6.5, 31.8, 4.0, 6.0, 2.0, 5.8, padCol(6.5, 4.0, 5.8), 'foliage');
        // Trailing mossy tufts linking back ridge down behind haunches
        rod(
          [
            [-0.5, 33.0, -11.5, 3.0],
            [-0.5, 27.5, -18.5, 2.6],
            [-0.5, 21.5, -20.5, 2.2],
          ],
          (x, y, z) => (y >= 29 ? pal.padLit(x, y, z) : pal.padDeep(x, y, z)),
          'foliage',
        );
        // Twin pale marsh lotus buds blooming cleanly atop the mossy lily-pad ridge!
        for (const [lx, ly, lz] of [[-5.0, 35.8, -3.5], [4.5, 35.5, 1.5]]) {
          ellipsoid(lx, ly, lz, 2.1, 2.4, 2.1, (_x, y) => (y >= ly + 1.1 ? pal.lotusCream : pal.lotusPink), 'foliage');
        }
      });

      // 2. Broad blunt toad upper head & bulbous horizontal-slit golden eyes (2 draws: skin_living + eye_luminous)
      part('head', 'torso', [0, 24, 12], [-20, 18, 2], [20, 48, 36], 'skin_living', ({ ellipsoid, box, point, rod }) => {
        // Broad squat amphibian skull centered strictly at x = -0.5 for exact LOD1 symmetry!
        ellipsoid(-0.5, 28.0, 18.0, 14.2, 7.6, 10.6, (x, y, z) => {
          if (z >= 18 && y <= 22) return null;
          return y >= 33 ? pal.hideBright(x, y, z) : z >= 25 ? pal.hideMid(x, y, z) : pal.hideDeep(x, y, z);
        }, 'skin_living');
        // Blunt wide frog upper snout extending boldly forward above the articulated jaw line
        ellipsoid(-0.5, 25.5, 23.5, 12.6, 5.2, 8.6, (x, y, z) => {
          if (y <= 22) return null;
          if (y === 23 && z >= 19 && z <= 27 && x >= -7 && x <= 6) return 0x4a1d28;
          return y <= 23.5 ? pal.lipOchre(x, y, z) : pal.hideMid(x, y, z);
        }, 'skin_living');
        // Solid dark crimson rear oral throat bulkhead connecting skull to jaw & tongue
        box(-8, 21, 15, 7, 26, 18, (_x, _y, z) => (z === 18 ? 0x4a1d28 : pal.hideDeep(0, 22, z)), 'skin_living');
        // Heavy rounded emerald eyelid sockets strictly behind/above bulbous golden eyes!
        for (const s of [-1, 1]) {
          const ex = -0.5 + s * 9.5;
          // Recessed rear/lower eyelid housing (never occluding front cornea plane!)
          ellipsoid(ex, 35.5, 18.2, 4.0, 4.2, 3.6, pal.hideDeep, 'skin_living');
          ellipsoid(ex, 40.4, 19.6, 3.6, 1.5, 2.8, pal.hideBright, 'skin_living');
          // Nostril warts near snout tip
          box(Math.round(-0.5 + s * 3.5), 29, 29, Math.round(-0.5 + s * 3.5) + 1, 30, 31, pal.wartDark, 'skin_living');
        }

        // Huge bulbous golden-amber `eye_cornea` toad eyes projecting cleanly forward & lateral!
        // Symmetric around x = -0.5: L = x -12..-9 (LOD1 -6..-5), R = x 8..11 (LOD1 4..5), y = 36..39, z = 20..25!
        for (let y = 36; y <= 39; y += 1) {
          for (let z = 20; z <= 25; z += 1) {
            const isSlit = y === 37 && (z >= 21 || z === 25);
            const isFrontSlit = y === 37 && z >= 23;
            const isGlint = y === 39 && z >= 24;
            const col = isGlint ? pal.eyeGlint : (isSlit && z <= 24) || isFrontSlit ? pal.eyePupil : pal.eyeIris;
            for (let dx = 0; dx < 4; dx += 1) {
              // Keep outer lateral & front dome glowing amber cornea with crisp horizontal slit!
              if (y === 39 && z === 25 && (dx === 0 || dx === 3)) continue;
              point(-12 + dx, y, z, col, 'eye_luminous');
              point(8 + dx, y, z, col, 'eye_luminous');
            }
          }
        }

        // Warty crest ridge linking eyes seamlessly across skull crown
        rod(
          [
            [-6.0, 35.0, 18.0, 2.2],
            [-0.5, 36.2, 16.5, 2.4],
            [5.0, 35.0, 18.0, 2.2],
          ],
          pal.wartOchre,
          'skin_living',
        );
      });

      // 2b. Articulated Lower Toad Jaw (`jaw`) hinged at rear of mouth with dark crimson oral floor (1 draw)
      part('jaw', 'head', [0, 22, 16], [-16, 16, 12], [16, 26, 32], 'skin_living', ({ ellipsoid, box }) => {
        // Rear condyle hinge bridge seated cleanly into skull throat bulkhead
        box(-8, 20, 14, 7, 23, 18, pal.hideDeep, 'skin_living');
        // Broad rounded lower mandible matching closed snout contour with zero seam bleed
        ellipsoid(-0.5, 21.6, 22.8, 12.2, 3.0, 8.2, (x, y, z) => {
          if (y > 22) return null;
          if (y >= 21 && z >= 18 && z <= 27 && x >= -7 && x <= 6) return 0x4a1d28;
          if (y === 22) return pal.lipOchre(x, y, z);
          return y <= 19 ? pal.bellyCream(x, y, z) : pal.hideMid(x, y, z);
        }, 'skin_living');
      });

      // 2c. Articulated Colossal Glowing Lantern Throat Sac (`throat_sac`, `emissive_rune`, 1 draw)
      part('throat_sac', 'jaw', [0, 20, 16], [-14, 8, 10], [14, 24, 32], 'emissive_rune', ({ ellipsoid, box }) => {
        ellipsoid(-0.5, 16.5, 21.0, 10.6, 8.2, 9.6, (x, y, z, nx, ny, nz) => {
          const rib = Math.abs(Math.sin((x + 0.5) * 0.58)) < 0.2 && nz > 0.2;
          if (rib) return pal.sacRib;
          const dist = Math.hypot(nx * 0.85, ny * 0.85, nz - 0.55);
          if (dist < 0.52) return pal.sacCore;
          if (dist < 0.92 || ny > -0.2) return pal.sacMid;
          return pal.sacDeep;
        }, 'emissive_rune');
        // Bridge top of glowing throat sac firmly into jaw/neck underside
        box(-8, 16, 12, 7, 22, 18, pal.sacDeep, 'emissive_rune');
      });

      // 2d. Articulated Elastic Voxel Tongue (`tongue`) parented to head along +Z (retracted at rest, 1 draw)
      part('tongue', 'head', [0, 22, 18], [-6, 20, 18], [6, 26, 28], 'skin_living', ({ point }) => {
        for (let z = 18; z <= 26; z += 1) {
          const isTip = z >= 24;
          const xMin = isTip && z <= 25 ? -3 : -2;
          const xMax = isTip && z <= 25 ? 2 : 1;
          for (let y = 22; y <= 23; y += 1) {
            for (let x = xMin; x <= xMax; x += 1) {
              const col = isTip ? 0xff829c : ((x + z) & 1) === 0 ? 0xd94b6a : 0xe85f7e;
              point(x, y, z, col, 'skin_living');
            }
          }
        }
      });

      // 3-4. Heavy muscular bowed toad forelegs + broad splayed 4-toed webbed hands (`skin_living`, y = 0..2!)
      for (const side of ['FL', 'FR']) {
        const s = side === 'FL' ? -1 : 1;
        const ax0 = Math.min(s * 10, s * 32);
        const ax1 = Math.max(s * 10, s * 32);
        part(`leg_${side}`, 'torso', [s * 15, 20, 9], [ax0, 0, -2], [ax1, 26, 26], 'skin_living', ({ rod, box }) => {
          rod(
            [
              [s * 14.5, 20.5, 9.0, 5.4],
              [s * 22.0, 13.0, 10.0, 4.6],
              [s * 21.5, 4.5, 13.0, 4.4],
            ],
            (x, y, z) => (y >= 15 ? pal.hideBright(x, y, z) : z >= 12 ? pal.hideMid(x, y, z) : pal.hideDeep(x, y, z)),
            'skin_living',
          );
          // Broad grounded webbed frog hand (3 vox thick y = 0..2)
          box(s * 21 - 5, 0, 10, s * 21 + 5, 2, 18, (x, y, z) => (
            z >= 15 ? pal.webOlive(x, y, z) : pal.hideDeep(x, y, z)
          ), 'skin_living');
          for (const ox of [-4.5, 0, 4.5]) {
            box(Math.round(s * 21 + ox) - 1, 0, 17, Math.round(s * 21 + ox) + 1, 1, 22, (_x, _y, z) => (
              z >= 21 ? pal.wartOchre(0, 0, z) : pal.hideMid(0, 0, z)
            ), 'skin_living');
          }
        });
      }

      // 5-6. Massive coiled spring-loaded toad hindlegs + huge splayed webbed frog feet (`skin_living`, y = 0..2!)
      for (const side of ['BL', 'BR']) {
        const s = side === 'BL' ? -1 : 1;
        const lx0 = Math.min(s * 10, s * 34);
        const lx1 = Math.max(s * 10, s * 34);
        part(`leg_${side}`, 'torso', [s * 15, 16, -12], [lx0, 0, -26], [lx1, 28, 12], 'skin_living', ({ rod, ellipsoid, box }) => {
          // Massive coiled muscular thigh haunch with organic smaller ochre warts
          ellipsoid(s * 20.0, 15.0, -14.0, 7.6, 8.8, 9.6, (x, y, z) => (
            y >= 17 ? pal.hideBright(x, y, z) : y >= 11 ? pal.hideMid(x, y, z) : pal.hideDeep(x, y, z)
          ), 'skin_living');
          ellipsoid(s * 21.0, 22.8, -12.0, 2.4, 1.8, 2.4, pal.wartOchre, 'skin_living');
          ellipsoid(s * 18.0, 21.0, -17.5, 2.2, 1.6, 2.2, pal.wartOchre, 'skin_living');
          ellipsoid(s * 24.5, 19.0, -14.5, 2.0, 1.6, 2.0, pal.wartDark, 'skin_living');
          // Folded lower leg plunging forward into huge webbed frog foot
          rod(
            [
              [s * 21.5, 13.5, -14.0, 5.2],
              [s * 24.5, 7.5, -19.0, 4.6],
              [s * 23.5, 3.0, -8.0, 4.2],
            ],
            pal.hideMid,
            'skin_living',
          );
          // Broad splayed webbed marsh hindfoot pad flush on floor y = 0..2!
          box(s * 23 - 6, 0, -12, s * 23 + 6, 2, 2, (x, y, z) => (
            z >= -4 ? pal.webOlive(x, y, z) : pal.hideDeep(x, y, z)
          ), 'skin_living');
          for (const ox of [-5.0, 0, 5.0]) {
            box(Math.round(s * 23 + ox) - 1, 0, 1, Math.round(s * 23 + ox) + 1, 1, 8, (_x, _y, z) => (
              z >= 6 ? pal.wartOchre(0, 0, z) : pal.hideMid(0, 0, z)
            ), 'skin_living');
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildMistfenCreatureEntry({
  id: ASSET_ID,
  name: '雾沼灯喉巨蟾',
  nameEn: 'Mistfen Giant Lantern Toad Brute',
  lore: '蛰伏在迷雾柳沼浅滩的巨型灯喉蟾蜍，宽厚墨翠瘤皮缀满赭黄毒疣与浮萍莲背，颌下膨胀的巨型喉囊如琥珀灯笼般散射幽光，粗壮蹼足能掀翻渡船。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['mistfen_willow_mire'],
  tier: 3,
  rigCategory: 'quadruped',
  sizeTier: 'large_swamp_brute',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.944, y: 0, z: -0.896 }),
    max: Object.freeze({ x: 0.944, y: 1.344, z: 0.896 }),
  }),
  colliders: Object.freeze([
    Object.freeze({
      id: `col_${ASSET_ID}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: ASSET_ID,
      floorId: 0,
      revision: 1,
      tag: 'mistfen_lantern_toad_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.94, y: 0, z: -0.78 }),
        max: Object.freeze({ x: 0.94, y: 1.32, z: 0.92 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 114,
  declaredVertices: 5700,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 12,
  tags: ['fauna', 'creature', 'monster', 'toad', 'swamp', 'quadruped', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 6,
    maxHp: 142,
    ac: 14,
    speed: 8.5,
    abilities: { STR: 19, DEX: 10, CON: 19, INT: 2, WIS: 12, CHA: 6 },
    actions: ['lantern_croak_daze', 'sticky_tongue_lash', 'belly_slam'],
    xpReward: 820,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'lantern_throat', parentBoneId: 'throat_sac', position: Object.freeze({ x: 0, y: -0.1, z: 0.16 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'back_lily', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.56, z: -0.06 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#122618', eyelidHex: '#1d4228' },
    mouth: { bone: 'jaw', lipHex: '#99793b', backingHex: '#301f22' },
    overlays: { eyeGlow01: 0.85, eyeGlowHex: '#ffcb38' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'skin_living', secondary: 'foliage', fixed: 'emissive_rune' },
  buildVisual: buildMistfenGiantLanternToadBruteVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
