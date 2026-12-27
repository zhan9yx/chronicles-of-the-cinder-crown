/**
 * @file src/content/packs/fauna/deep_forest_and_fey_creatures/crt_meadow_bloom_dryad_sprite_guardian.js
 * Meadow Bloom Dryad Sprite Guardian (`crt_meadow_bloom_dryad_sprite_guardian`).
 * Biomes: `wildflower_meadow`, `concord_emerald_bough` (vs = 0.03m).
 *
 * Graceful pale-birch & wildflower woodland guardian dryad (`biped`, 6 bones, 12 drawCalls):
 * - Slender pale-birch bark torso & flared layered petal-bark tunic skirt (`timber`)
 *   with blossoming emerald-and-gold leafy shoulder cape mantle (`foliage`) and a
 *   glowing amber-emerald blossom heart core (`emissive_rune`).
 * - Serene carved pale-birch head with braided emerald vine hair crest, marigold &
 *   blossom-coral wildflower crown (`foliage`), and luminous emerald-gold `eye_cornea` eyes.
 * - Slender tapered birch arms wrapped in blossoming leaf wristlets (`timber` + `foliage`)
 *   and flared birch-root feet grounded 3 vox thick at y = 0..2.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildFeyCreatureEntry,
  buildFeyForestCreatureRig,
  hash3,
} from './feyForestRigKit.js';

export const ASSET_ID = 'crt_meadow_bloom_dryad_sprite_guardian';
export const BIOME_ID = 'wildflower_meadow';
export const POLITY_ID = 'concord_emerald_bough';
export const VOXEL_SIZE_METERS = 0.03;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['timber', 'foliage', 'emissive_rune', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'dryad_fey',
  archetype: 'humanoid_spirit',
  intelligenceTier: 'High',
  dignityTier: 'MeadowGuardianSpirit',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.78,
  moodTint: Object.freeze([0.46, 0.98, 0.62]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, 0.12, 0.12]),
      max: Object.freeze([-0.06, 0.21, 0.24]),
    }),
    center: Object.freeze([-0.105, 0.165, 0.18]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#63f2a0',
    eyelidHex: '#9e9280',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.06, 0.12, 0.12]),
      max: Object.freeze([0.15, 0.21, 0.24]),
    }),
    center: Object.freeze([0.105, 0.165, 0.18]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#63f2a0',
    eyelidHex: '#9e9280',
    nocturnal: true,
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
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.05,
  sway: 0.04,
  lateral: 0.015,
  counter: 0.06,
  crestLag: 0.22,
  breathHz: 0.34,
  breath: 0.01,
  curiosity: 0.28,
  windup: 0.4,
  strike: 0.16,
  recovery: 0.48,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'meadow_dryad_spring_gold',
    look: Object.freeze({ form: 'spring_gold', biome: BIOME_ID }),
    summaryZh: '春阳金蕾花灵：苍白桦木身躯、翠绿金叶披肩、编蔓花冠与琥珀翠光心核',
  }),
  Object.freeze({
    id: 'meadow_dryad_blossom_twilight',
    look: Object.freeze({ form: 'blossom_twilight', biome: 'concord_emerald_bough' }),
    summaryZh: '暮花紫堇树灵：月银桦躯、深翠紫藤叶披、柔粉花环与碧玉金光心核',
  }),
]);

const P_SPRING = Object.freeze({
  birchLight: paint('timber', 0xf0ebe0, { plankW: 3, plankLen: 16, variance: 0.04 }),
  birchMain: paint('timber', 0xd6cfc0, { plankW: 3, plankLen: 16, variance: 0.05 }),
  birchShade: paint('timber', 0xa69d8b, { plankW: 3, plankLen: 14, variance: 0.05 }),
  birchRoot: paint('timber', 0x695a48, { plankW: 3, plankLen: 12, variance: 0.06 }),
  barkMark: 0x453d33,
  leafDeep: paint('plaster', 0x1e5c2c, { variance: 0.06 }),
  leafMid: paint('plaster', 0x3b8f42, { variance: 0.06 }),
  leafLit: paint('plaster', 0x76bd4e, { variance: 0.06 }),
  leafGold: paint('plaster', 0xd9c94e, { variance: 0.05 }),
  vineDark: paint('plaster', 0x265429, { variance: 0.05 }),
  petalGold: 0xf7ce46,
  petalCoral: 0xed8296,
  petalCream: 0xfaf2e1,
  heartCore: 0xfff8bf,
  heartAmber: 0xffb830,
  heartEmerald: 0x2be695,
  eyeIris: 0x63f2a0,
  eyePupil: 0x123320,
  eyeGlint: 0xf0fff5,
});

const P_TWILIGHT = Object.freeze({
  ...P_SPRING,
  birchLight: paint('timber', 0xe6e8f0, { plankW: 3, plankLen: 16, variance: 0.04 }),
  birchMain: paint('timber', 0xc7ccd9, { plankW: 3, plankLen: 16, variance: 0.05 }),
  leafMid: paint('plaster', 0x2d7864, { variance: 0.06 }),
  leafLit: paint('plaster', 0x5ab094, { variance: 0.06 }),
  leafGold: paint('plaster', 0xba96db, { variance: 0.05 }),
  petalGold: 0xd1a3f5,
  petalCoral: 0xf29eb8,
});

const DRYAD_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.2, 0.2], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.4, 0.44], ry: [-0.56, 0.56], rz: [-0.28, 0.28], bend: 0.78 }),
  arm_L: jointLimits('limb', false, { rx: [-1.35, 1.0], ry: [-0.7, 0.7], rz: [-0.9, 0.25], bend: 1.35 }),
  arm_R: jointLimits('limb', false, { rx: [-1.35, 1.0], ry: [-0.7, 0.7], rz: [-0.25, 0.9], bend: 1.35 }),
  leg_L: jointLimits('limb', false, { rx: [-0.65, 0.65], ry: [-0.25, 0.25], rz: [-0.2, 0.2], bend: 0.75 }),
  leg_R: jointLimits('limb', false, { rx: [-0.65, 0.65], ry: [-0.25, 0.25], rz: [-0.2, 0.2], bend: 0.75 }),
});

function attachDryadMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const sway = Math.sin(t * 1.9);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;

      if (clip === 'idle' || clip === 'guard') {
        if (name === 'torso') { p.y += VS * 0.4 * sway; r.x = 0.02 * sway; r.y = 0.05 * Math.sin(t * 0.9); }
        else if (name === 'head') { r.x = -0.02 * sway; r.y = 0.1 * Math.sin(t * 1.2); r.z = 0.04 * Math.cos(t * 0.9); }
        else if (name === 'arm_L' || name === 'arm_R') { r.x = -0.1 + 0.05 * sway; r.z = side * (0.14 + 0.05 * sway); }
      } else if (clip === 'walk' || clip === 'run') {
        const pace = clip === 'run' ? 5.6 : 3.4;
        const amp = clip === 'run' ? 0.42 : 0.24;
        const sw = Math.sin(t * pace + (side < 0 ? Math.PI : 0));
        if (name === 'torso') { p.y += VS * 0.65 * Math.abs(Math.sin(t * pace)); r.x = clip === 'run' ? 0.1 : 0.04; r.y = 0.08 * Math.sin(t * pace); }
        else if (name === 'head') { r.x = -0.06; r.y = -0.06 * Math.sin(t * pace); }
        else if (name === 'leg_L' || name === 'leg_R') { r.x = amp * sw; }
        else if (name === 'arm_L' || name === 'arm_R') { r.x = -amp * 0.7 * sw; r.z = side * 0.16; }
      } else if (clip === 'attack' || clip === 'special') {
        const pulse = Math.sin(actionT * 4.5);
        if (name === 'torso') r.x = clip === 'attack' ? 0.12 * pulse : -0.08 + 0.04 * pulse;
        else if (name === 'head') r.x = -0.14;
        else if (name === 'arm_L' || name === 'arm_R') { r.x = -0.82 - 0.18 * pulse; r.z = side * (0.48 + 0.1 * pulse); }
      } else if (clip === 'backstep') {
        const hop = Math.abs(Math.sin(actionT * 4.8));
        if (name === 'torso') { p.y += VS * 1.1 * hop; p.z -= VS * 0.7 * hop; }
        else if (name === 'arm_L' || name === 'arm_R') { r.z = side * (0.28 * hop); }
      } else if (clip === 'hit_flinch' || clip === 'stagger') {
        const wob = Math.sin(actionT * 6.5);
        if (name === 'torso') { r.x = -0.14; r.z = 0.08 * wob; }
        else if (name === 'head') { r.y = 0.15 * wob; }
      } else if (clip === 'sleep') {
        if (name === 'torso') { p.y -= VS * 5.0; r.x = 0.18; }
        else if (name === 'head') r.x = 0.25 + 0.03 * sway;
      } else if (clip === 'death') {
        const fall = Math.min(1, Math.max(0, actionT / 0.85));
        const e = fall * fall * (3 - 2 * fall);
        if (name === 'torso') { r.x = -1.18 * e; p.y -= VS * 12.0 * e; }
        else if (name === 'arm_L' || name === 'arm_R') r.z = side * 0.45 * e;
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildMeadowBloomDryadSpriteGuardianVisual(ctx = {}) {
  const form = ctx.look?.form || 'spring_gold';
  const pal = form === 'blossom_twilight' ? P_TWILIGHT : P_SPRING;

  return buildFeyForestCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: DRYAD_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachDryadMotion,
    sculpt(part) {
      // 1. Torso: graceful pale-birch waist & flared petal skirt + blossoming leaf cape mantle + blossom heart (3 draws)
      part('torso', 'root', [0, 28, 0], [-20, 14, -18], [20, 56, 16], 'timber', ({ ellipsoid, rod, box }) => {
        // Sculpted pale-birch ribcage & graceful flared petal-bark skirt down to y = 16
        const birchCol = (x, y, z) => {
          const lent = hash3(Math.floor(x / 2), y, Math.floor(z / 2), 19) > 0.9 && y % 3 === 0;
          if (lent && y < 44 && Math.abs(x) < 9) return pal.barkMark;
          if (y <= 21) return pal.birchRoot(x, y, z);
          if (z >= 3) return pal.birchLight(x, y, z);
          return z <= -3 ? pal.birchShade(x, y, z) : pal.birchMain(x, y, z);
        };
        // Graceful hourglass torso silhouette + longer scalloped petal-bark skirt down to y = 13
        ellipsoid(0, 44, 0, 7.6, 7.2, 5.8, birchCol, 'timber');
        ellipsoid(0, 35, 0, 6.2, 6.2, 5.2, birchCol, 'timber');
        ellipsoid(0, 26, -0.5, 8.8, 7.6, 6.8, birchCol, 'timber');
        ellipsoid(0, 17.5, -0.5, 11.2, 6.8, 8.6, (x, y, z) => {
          const petalEdge = Math.sin(Math.atan2(z, x) * 6.0) > 0.2 && y <= 16;
          return petalEdge ? pal.birchLight(x, y, z) : y <= 14 ? pal.birchShade(x, y, z) : birchCol(x, y, z);
        }, 'timber');
        // Slender birch neck collar joining torso into head
        box(-3, 48, -3, 3, 54, 4, pal.birchMain, 'timber');

        // Radiant glowing amber-emerald BLOSSOM HEART core cradled cleanly on chest (`emissive_rune`, 2+ vox thick!)
        ellipsoid(0, 44.5, 5.6, 2.5, 3.3, 1.9, (x, y) => {
          const r = Math.hypot(x * 1.05, (y - 44.5) * 0.8);
          if (r <= 1.1) return pal.heartCore;
          if (r <= 2.1) return pal.heartAmber;
          return pal.heartEmerald;
        }, 'emissive_rune');

        // Blossoming emerald-and-gold leafy shoulder cape mantle (`foliage`) draping gently down back!
        const capeCol = (x, y, z) => {
          const wave = Math.sin(x * 0.45 + y * 0.22);
          if (y >= 49 && wave > 0.22) return pal.leafGold(x, y, z);
          if (hash3(x, y, z, 77) > 0.90 && y >= 18) return Math.abs(x) % 2 === 0 ? pal.petalGold : pal.petalCoral;
          if (wave > 0.12 || y >= 47) return pal.leafLit(x, y, z);
          if (wave < -0.4 || y <= 20) return pal.leafDeep(x, y, z);
          return pal.leafMid(x, y, z);
        };
        // Flowing layered cape arcs down the back with soft sloped shawl shoulders (no bulky pauldrons!)
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 4.5, 49.5, -1.5, 2.4],
              [s * 9.0, 48.0, -1.5, 2.4],
              [s * 10.5, 40.0, -5.8, 2.6],
              [s * 11.4, 29.0, -8.2, 2.6],
              [s * 10.2, 18.0, -8.6, 2.2],
            ],
            capeCol,
            'foliage',
          );
          // Delicate wildflower waist vine sash curving round front petals
          rod(
            [
              [s * 6.8, 33.0, -3.0, 1.8],
              [s * 6.6, 32.5, 3.5, 1.8],
              [0, 31.5, 5.2, 1.9],
            ],
            (x, y, z, t) => (t > 0.78 ? pal.petalGold : pal.leafLit(x, y, z)),
            'foliage',
          );
          // Wildflower blossoms tucking waist & skirt hem
          ellipsoid(s * 6.8, 19.5, 5.6, 1.5, 1.5, 1.5, s < 0 ? pal.petalGold : pal.petalCoral, 'foliage');
        }
        // Broad flowing central leafy cape drape
        ellipsoid(0, 40, -6.4, 9.6, 10.8, 3.4, capeCol, 'foliage');
        ellipsoid(0, 24, -8.2, 11.4, 9.8, 3.0, capeCol, 'foliage');
        // Soft low floral collar ruff framing shoulders cleanly
        ellipsoid(0, 50.0, -2.5, 8.2, 2.2, 4.8, capeCol, 'foliage');
      });

      // 2. Serene pale-birch spirit head + braided vine hair crest + wildflower halo wreath + luminous eyes (3 draws)
      part('head', 'torso', [0, 52, 0], [-14, 48, -12], [14, 72, 12], 'timber', ({ ellipsoid, rod, point }) => {
        // Serene carved pale-birch cranium & subtle graceful elfin ears
        ellipsoid(0, 58.0, 0.5, 5.6, 6.2, 5.4, (x, y, z) => (
          z >= 2.5 ? pal.birchLight(x, y, z) : pal.birchMain(x, y, z)
        ), 'timber');
        ellipsoid(0, 53.0, 0.0, 3.2, 3.4, 3.2, pal.birchMain, 'timber');
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 5.0, 58.0, 0.0, 1.4],
              [s * 8.2, 59.5, -1.8, 1.2],
            ],
            pal.birchLight,
            'timber',
          );
          // Even-aligned symmetric luminous emerald-gold spirit eyes flush on face (y=56..57, x=±2..±3, z=4..5)
          for (let y = 56; y <= 57; y += 1) {
            for (let xOff = 2; xOff <= 3; xOff += 1) {
              const col = y === 57 && xOff === 3 ? pal.eyeGlint : y === 56 && xOff === 2 ? pal.eyePupil : pal.eyeIris;
              point(s * xOff, y, 4, col, 'eye_cornea');
              point(s * xOff, y, 5, col, 'eye_cornea');
            }
          }
        }

        // Lush braided emerald vine hair crest raised cleanly above forehead (y >= 62) so brows never occlude LOD1 eyes!
        const hairCol = (x, y, z) => {
          const braid = Math.sin(y * 0.9 + Math.atan2(z, x) * 2.0);
          return braid > 0.25 ? pal.leafLit(x, y, z) : braid < -0.35 ? pal.vineDark(x, y, z) : pal.leafMid(x, y, z);
        };
        ellipsoid(0, 63.2, -1.2, 6.4, 3.8, 5.8, hairCol, 'foliage');
        // Sweeping braided crown crest curving upward into graceful dryad finial!
        rod(
          [
            [0, 64.5, -1.5, 2.8],
            [0, 67.5, -3.5, 2.3],
            [0, 70.0, -5.0, 1.8],
          ],
          (x, y, z, t) => (t > 0.5 ? pal.leafGold(x, y, z) : pal.leafLit(x, y, z)),
          'foliage',
        );
        // Side framing vine braids descending cleanly against back/shoulders
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 4.8, 61.5, -1.5, 2.4],
              [s * 6.5, 55.5, -4.0, 2.2],
              [s * 6.2, 49.5, -5.2, 1.9],
            ],
            hairCol,
            'foliage',
          );
          // Graceful twin wildflower sprout-horns curving gently up out of wreath
          rod(
            [
              [s * 4.5, 64.2, 0.5, 1.7],
              [s * 7.8, 67.2, -0.5, 1.5],
              [s * 8.8, 70.0, -1.5, 1.4],
            ],
            (_x, _y, _z, t) => (t > 0.7 ? pal.petalGold : pal.leafGold),
            'foliage',
          );
        }
        // Colorful marigold, coral & cream wildflower halo blossoms along brow
        ellipsoid(-3.2, 63.6, 4.2, 1.6, 1.5, 1.5, pal.petalGold, 'foliage');
        ellipsoid(0.0, 64.4, 4.6, 1.7, 1.6, 1.5, pal.petalCoral, 'foliage');
        ellipsoid(3.2, 63.6, 4.2, 1.6, 1.5, 1.5, pal.petalCream, 'foliage');
      });

      // 3-4. Graceful slender pale-birch arms + blossoming emerald-and-gold vine cuffs (`timber` + `foliage` = 4 draws)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const ax0 = Math.min(s * 7, s * 22);
        const ax1 = Math.max(s * 7, s * 22);
        part(`arm_${side}`, 'torso', [s * 10, 47, 0], [ax0, 18, -6], [ax1, 52, 10], 'timber', ({ rod, ellipsoid }) => {
          // Slender tapered birch arm (radius >= 2.1 for 100% LOD1 continuity!)
          rod(
            [
              [s * 10.0, 47.0, 0.0, 2.7],
              [s * 13.5, 37.5, 1.0, 2.4],
              [s * 15.0, 28.5, 3.0, 2.25],
              [s * 15.5, 22.0, 4.5, 2.15],
            ],
            (x, y, z) => (z >= 1 ? pal.birchLight(x, y, z) : pal.birchMain(x, y, z)),
            'timber',
          );
          // Graceful open spirit hand palm
          ellipsoid(s * 15.5, 21.0, 5.2, 2.2, 2.5, 2.0, pal.birchLight, 'timber');
          // Blossoming leaf-and-gold vine wristlet & shoulder frond (`foliage`)
          ellipsoid(s * 14.8, 28.0, 3.2, 3.0, 2.8, 2.8, (x, y) => (
            y >= 29 ? pal.leafGold(x, y, 3) : pal.leafLit(x, y, 3)
          ), 'foliage');
          ellipsoid(s * 16.0, 28.8, 5.0, 1.4, 1.4, 1.4, side === 'L' ? pal.petalCoral : pal.petalGold, 'foliage');
        });
      }

      // 5-6. Slender birch-root guardian legs grounded on flared organic roots (`timber`, y = 0..2 rock-solid!)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx0 = Math.min(s * 1, s * 13);
        const lx1 = Math.max(s * 1, s * 13);
        part(`leg_${side}`, 'torso', [s * 5, 21, 0], [lx0, 0, -8], [lx1, 24, 10], 'timber', ({ rod, box }) => {
          rod(
            [
              [s * 5.0, 21.5, 0.0, 3.0],
              [s * 5.5, 11.5, 0.0, 2.7],
              [s * 6.0, 3.0, 0.5, 3.1],
            ],
            (x, y, z) => (y <= 5 ? pal.birchRoot(x, y, z) : z >= 1 ? pal.birchLight(x, y, z) : pal.birchMain(x, y, z)),
            'timber',
          );
          // Graceful tapered birch-root base pad (3 vox thick y = 0..2, slenderer than boxy boots)
          box(s * 4, 0, -4, s * 8, 2, 4, pal.birchRoot, 'timber');
          box(s * 5, 0, 4, s * 7, 2, 7, pal.birchShade, 'timber');
          box(s * 5, 0, -6, s * 7, 2, -4, pal.birchRoot, 'timber');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildFeyCreatureEntry({
  id: ASSET_ID,
  name: '花野白桦花灵守卫',
  nameEn: 'Meadow Bloom Dryad Sprite Guardian',
  lore: '守护百花原野与翡翠枝圣林的优雅树灵守卫，纤细苍白桦躯披挂翠绿与金叶交织的繁花披风，编织藤蔓发冠点缀金盏与珊瑚野花，胸口绽放琥珀翠辉的林心光核。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['wildflower_meadow', 'concord_emerald_bough', 'whispering_forest'],
  tier: 2,
  rigCategory: 'biped',
  sizeTier: 'medium_fey_guardian',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.525, y: 0, z: -0.3 }),
    max: Object.freeze({ x: 0.525, y: 2.16, z: 0.3 }),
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
      tag: 'meadow_dryad_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.45, y: 0, z: -0.30 }),
        max: Object.freeze({ x: 0.45, y: 2.10, z: 0.30 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 108,
  declaredVertices: 5400,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 12,
  tags: ['fauna', 'creature', 'fey', 'dryad', 'meadow', 'guardian', 'biped', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 5,
    maxHp: 92,
    ac: 14,
    speed: 10.5,
    abilities: { STR: 10, DEX: 16, CON: 13, INT: 15, WIS: 17, CHA: 18 },
    actions: ['petal_ward', 'thorn_lash', 'meadow_bloom_heal'],
    xpReward: 560,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.24, z: 0.18 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'blossom_heart', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.49, z: 0.21 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#264a30', eyelidHex: '#9e9280' },
    mouth: { bone: 'head', lipHex: '#8a6b5e', backingHex: '#261e1a' },
    overlays: { eyeGlow01: 0.78, eyeGlowHex: '#63f2a0' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 16, primary: 'foliage', secondary: 'timber', fixed: 'emissive_rune' },
  buildVisual: buildMeadowBloomDryadSpriteGuardianVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
