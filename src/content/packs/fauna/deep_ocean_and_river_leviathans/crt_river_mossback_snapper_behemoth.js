/**
 * @file src/content/packs/fauna/deep_ocean_and_river_leviathans/crt_river_mossback_snapper_behemoth.js
 * River Mossback Snapper Behemoth (`crt_river_mossback_snapper_behemoth`).
 * Biome: `mistfen_willow_mire` (vs = 0.034m).
 *
 * Ancient mossy granite-and-jade giant armored snapping turtle (`quadruped`,
 * 8 meshed bones, 13 drawCalls):
 * - Massive spiked polygonal carapace dome (`stone`) sculpted with three
 *   longitudinal rows of jade-and-granite pyramidal scutes, serrated marginal
 *   skirt spikes, draped emerald moss tufts (`foliage`), and pale-jade ancient
 *   fissure runes (`emissive_rune`).
 * - Thick armored wrinkled neck (`neck`) extending into a broad horned
 *   alligator-snapper skull (`head`) with a fierce hooked ivory snapping beak
 *   (`glaze`) and symmetric even-aligned amber predator eyes (`emissive_rune`).
 * - Sweeping osteoderm-ridged tail draped with hanging river algae fronds
 *   (`tail`: `scale`, `foliage`).
 * - Four sturdy clawed elephantine pillar legs grounded 3 vox thick at y = 0..2
 *   (`leg_FL`, `leg_FR`, `leg_BL`, `leg_BR`: `scale`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildLeviathanCreatureEntry,
  buildLeviathanCreatureRig,
  hash3,
} from './leviathanRigKit.js';

export const ASSET_ID = 'crt_river_mossback_snapper_behemoth';
export const BIOME_ID = 'mistfen_willow_mire';
export const POLITY_ID = 'neutral_mistfen_apothecary_coven';
export const VOXEL_SIZE_METERS = 0.034;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['stone', 'scale', 'foliage', 'glaze', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'chelonian_titan',
  archetype: 'armored_quadruped',
  intelligenceTier: 'Instinct',
  dignityTier: 'RiverAncientBehemoth',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.78,
  moodTint: Object.freeze([1.0, 0.78, 0.24]),
});

// Relative to `head` pivot [0, 16, 23]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.272, 0.0, 0.136]),
      max: Object.freeze([-0.136, 0.068, 0.272]),
    }),
    center: Object.freeze([-0.204, 0.034, 0.204]),
    facing: Object.freeze([-0.55, 0.08, 0.82]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffbe2b',
    eyelidHex: '#253d30',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.136, 0.0, 0.136]),
      max: Object.freeze([0.272, 0.068, 0.272]),
    }),
    center: Object.freeze([0.204, 0.034, 0.204]),
    facing: Object.freeze([0.55, 0.08, 0.82]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffbe2b',
    eyelidHex: '#253d30',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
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
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.72,
  sway: 0.025,
  lateral: 0.015,
  counter: 0.03,
  tailLag: 0.55,
  breathHz: 0.3,
  breath: 0.01,
  curiosity: 0.16,
  windup: 0.48,
  strike: 0.16,
  recovery: 0.52,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'mossback_granite_jade',
    look: Object.freeze({ form: 'granite_jade', biome: BIOME_ID }),
    summaryZh: '苍岩玉背巨鳄龟：灰青花岗棘甲、碧玉边棱、垂藻长尾与钩状象牙巨喙',
  }),
  Object.freeze({
    id: 'mossback_basalt_lichen',
    look: Object.freeze({ form: 'basalt_lichen', biome: BIOME_ID }),
    summaryZh: '玄石苔脊巨鳄龟：深玄岩甲壳、秋苔青绿簇丛、古骨喙尖与炽金瞳火',
  }),
]);

const P_GRANITE = Object.freeze({
  graniteDeep: paint('ashlar', 0x3b4540, { courseH: 4, blockW: 6, plane: 'xz', variance: 0.05 }),
  graniteMid: paint('ashlar', 0x627067, { courseH: 4, blockW: 6, plane: 'xz', variance: 0.05 }),
  graniteLit: paint('ashlar', 0x8d9c90, { courseH: 4, blockW: 6, plane: 'xz', variance: 0.04 }),
  jadeScute: paint('ashlar', 0x2e6e58, { courseH: 3, blockW: 5, plane: 'xz', variance: 0.05 }),
  jadeRidge: paint('ashlar', 0x4b997a, { courseH: 3, blockW: 5, plane: 'xz', variance: 0.04 }),
  plastron: paint('ashlar', 0xaba288, { courseH: 3, blockW: 6, plane: 'xz', variance: 0.04 }),
  hideDeep: paint('scale', 0x1f3028, { variance: 0.05 }),
  hideMid: paint('scale', 0x334f40, { variance: 0.06 }),
  hideLit: paint('scale', 0x52755e, { variance: 0.05 }),
  hideBelly: paint('scale', 0x7e8565, { variance: 0.04 }),
  clawIvory: paint('scale', 0xd6cab0, { variance: 0.03 }),
  mossDeep: paint('plaster', 0x244f28, { variance: 0.06 }),
  mossMid: paint('plaster', 0x407d38, { variance: 0.06 }),
  mossBright: paint('plaster', 0x71b34e, { variance: 0.05 }),
  beakIvory: paint('glaze', 0xece0c5, { variance: 0.03 }),
  beakShade: paint('glaze', 0xb8a888, { variance: 0.04 }),
  runeJade: 0x52f2bf,
  runeCore: 0xd4fff0,
  eyeCore: 0xfff7c2,
  eyeAmber: 0xffba2b,
  eyeRim: 0xc26e12,
});

const P_BASALT = Object.freeze({
  ...P_GRANITE,
  graniteDeep: paint('ashlar', 0x26292b, { courseH: 4, blockW: 6, plane: 'xz', variance: 0.05 }),
  graniteMid: paint('ashlar', 0x43484a, { courseH: 4, blockW: 6, plane: 'xz', variance: 0.05 }),
  graniteLit: paint('ashlar', 0x6b706d, { courseH: 4, blockW: 6, plane: 'xz', variance: 0.04 }),
  jadeScute: paint('ashlar', 0x355c42, { courseH: 3, blockW: 5, plane: 'xz', variance: 0.05 }),
  jadeRidge: paint('ashlar', 0x5a8c60, { courseH: 3, blockW: 5, plane: 'xz', variance: 0.04 }),
  mossBright: paint('plaster', 0x99b348, { variance: 0.05 }),
  runeJade: 0x7cf584,
});

const SNAPPER_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.1, 0.1], ry: [-0.14, 0.14], rz: [-0.08, 0.08], bend: 0.18 }),
  neck: jointLimits('neck', false, { rx: [-0.22, 0.24], ry: [-0.28, 0.28], rz: [-0.12, 0.12], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.26, 0.3], ry: [-0.32, 0.32], rz: [-0.14, 0.14], bend: 0.42 }),
  tail: jointLimits('tail', false, { rx: [-0.16, 0.18], ry: [-0.36, 0.36], rz: [-0.12, 0.12], bend: 0.42 }),
  leg_FL: jointLimits('limb', false, { rx: [-0.28, 0.28], ry: [-0.15, 0.15], rz: [-0.12, 0.12], bend: 0.36 }),
  leg_FR: jointLimits('limb', false, { rx: [-0.28, 0.28], ry: [-0.15, 0.15], rz: [-0.12, 0.12], bend: 0.36 }),
  leg_BL: jointLimits('limb', false, { rx: [-0.28, 0.28], ry: [-0.15, 0.15], rz: [-0.12, 0.12], bend: 0.36 }),
  leg_BR: jointLimits('limb', false, { rx: [-0.28, 0.28], ry: [-0.15, 0.15], rz: [-0.12, 0.12], bend: 0.36 }),
});

function attachSnapperMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const breath = Math.sin(t * 1.4);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      if (name === 'root') continue;

      const isLeft = name.endsWith('L');
      const isFront = name.includes('_F');

      if (clip === 'walk' || clip === 'run') {
        const pace = clip === 'run' ? 3.4 : 1.9;
        const sw = Math.sin(t * pace + (isLeft === isFront ? 0 : Math.PI));
        if (name === 'torso') { r.z = 0.03 * Math.sin(t * pace); p.y = b.y + VS * 0.25 * Math.abs(Math.sin(t * pace)); }
        else if (name.startsWith('leg_')) r.x = (clip === 'run' ? 0.24 : 0.16) * sw;
        else if (name === 'tail') r.y = 0.22 * Math.sin(t * pace - 0.8);
        else if (name === 'neck') r.y = 0.08 * Math.sin(t * pace);
      } else if (clip === 'attack' || clip === 'attack_bite') {
        const ph = (((actionT % 1.1) + 1.1) % 1.1) / 1.1;
        const lunge = ph < 0.45 ? -Math.sin((ph / 0.45) * Math.PI * 0.5) : Math.sin(((ph - 0.45) / 0.55) * Math.PI);
        if (name === 'neck') { p.z = b.z + VS * 2.2 * Math.max(0, lunge); r.x = -0.1 * lunge; }
        else if (name === 'head') r.x = -0.16 * lunge;
      } else if (clip === 'roar' || clip === 'special') {
        if (name === 'neck') r.x = -0.18;
        else if (name === 'head') { r.x = -0.18; r.y = 0.12 * Math.sin(actionT * 5.0); }
        else if (name === 'tail') r.y = 0.25 * Math.sin(actionT * 3.8);
      } else if (clip === 'hit_flinch' || clip === 'stagger') {
        if (name === 'neck') p.z = b.z - VS * 1.4;
        else if (name === 'torso') r.z = 0.05 * Math.sin(actionT * 6.0);
      } else if (clip === 'sleep') {
        if (name === 'neck') p.z = b.z - VS * 2.0;
        else if (name === 'head') r.x = 0.14;
      } else if (clip === 'death') {
        const e = Math.min(1, Math.max(0, actionT / 0.9));
        if (name === 'torso') p.y = b.y - VS * 3.5 * e;
        else if (name === 'neck') r.x = 0.22 * e;
        else if (name === 'head') r.x = 0.2 * e;
      } else {
        if (name === 'neck') r.y = 0.05 * Math.sin(t * 0.9);
        else if (name === 'head') { r.x = 0.03 * breath; r.y = 0.08 * Math.sin(t * 0.9 + 0.4); }
        else if (name === 'tail') r.y = 0.12 * Math.sin(t * 1.2);
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildRiverMossbackSnapperBehemothVisual(ctx = {}) {
  const form = ctx.look?.form || 'granite_jade';
  const pal = form === 'basalt_lichen' ? P_BASALT : P_GRANITE;

  return buildLeviathanCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: SNAPPER_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachSnapperMotion,
    sculpt(part) {
      // 1. Massive spiked polygonal granite-and-jade carapace dome + moss tufts + pale-jade fissure runes (3 draws)
      part('torso', 'root', [0, 14, 0], [-24, 5, -26], [24, 38, 22], 'stone', ({ ellipsoid, box, rod }) => {
        // Thick pale plastron belly plate bridging all 4 legs and neck/tail roots
        ellipsoid(0, 11.2, -1.5, 16.5, 4.6, 17.5, pal.plastron, 'stone');
        // High vaulted granite carapace shell dome with polygonal jade-edge seams
        for (let z = -22; z <= 18; z += 1) {
          const zn = (z + 2) / 20.0;
          if (Math.abs(zn) > 1.0) continue;
          const xMax = Math.sqrt(Math.max(0, 1 - zn * zn)) * 20.5;
          for (let x = -Math.ceil(xMax); x <= Math.ceil(xMax); x += 1) {
            const xn = x / 20.5;
            const r2 = xn * xn + zn * zn;
            if (r2 > 1.0) continue;
            const hTop = 13.5 + Math.pow(1 - r2, 0.58) * 18.2;
            const hexSeam = Math.abs(Math.sin(x * 0.42 + (Math.floor((z + 2) / 8) % 2) * 1.5)) < 0.14
              || Math.abs(((z + 24) % 8) - 0.5) < 0.65;
            for (let y = 11; y <= Math.round(hTop); y += 1) {
              const isShellTop = y >= Math.round(hTop) - 2;
              if (y === 11 && r2 > 0.72) {
                box(x, y, z, x, y + 1, z, pal.jadeScute, 'stone');
              } else if (isShellTop && hexSeam && r2 < 0.85) {
                box(x, y, z, x, y, z, pal.jadeRidge, 'stone');
              } else if (isShellTop) {
                box(x, y, z, x, y, z, r2 > 0.65 ? pal.jadeScute : pal.graniteMid(x, y, z), 'stone');
              } else {
                box(x, y, z, x, y, z, pal.graniteDeep(x, y, z), 'stone');
              }
            }
          }
        }

        // Three iconic longitudinal rows of spiked polygonal pyramidal carapace scute ridges
        const ridgeSpecs = [
          [0, 29.0, 9.0, 4.4],
          [0, 31.8, 0.0, 5.2],
          [0, 29.6, -9.0, 4.8],
          [0, 24.5, -16.0, 3.8],
          [-9.5, 25.0, 6.0, 3.8],
          [9.5, 25.0, 6.0, 3.8],
          [-10.5, 26.8, -3.5, 4.2],
          [10.5, 26.8, -3.5, 4.2],
          [-8.5, 23.0, -12.5, 3.6],
          [8.5, 23.0, -12.5, 3.6],
        ];
        for (const [cx, baseY, cz, h] of ridgeSpecs) {
          rod(
            [
              [cx, baseY - 3.0, cz, 3.4, 2.5, 3.8],
              [cx, baseY + h * 0.5, cz - 0.8, 2.2, 2.2, 2.6],
              [cx, baseY + h, cz - 2.2, 1.3, 1.4, 1.6],
            ],
            (_x, _y, _z, t) => (t > 0.62 ? pal.graniteLit : t > 0.28 ? pal.jadeRidge : pal.graniteMid),
            'stone',
          );
        }

        // Serrated marginal carapace skirt spikes ringing front/flanks/rear
        for (let a = 0; a < 14; a += 1) {
          const ang = (a / 14) * Math.PI * 2;
          if (Math.abs(Math.sin(ang)) > 0.86 && Math.cos(ang) > 0.45) continue; // front neck opening
          const sx = Math.sin(ang) * 18.8;
          const sz = Math.cos(ang) * 17.5 - 2.0;
          const ex = Math.sin(ang) * 22.8;
          const ez = Math.cos(ang) * 21.2 - 2.0;
          rod([[sx, 13.0, sz, 2.1], [ex, 12.6, ez, 1.25]], (_x, _y, _z, t) => (t > 0.55 ? pal.graniteLit : pal.jadeScute), 'stone');
        }

        // Overhanging emerald moss cushions draped organically across shoulders & dorsal carapace
        const mossClusters = [
          [-13.0, 22.0, 4.0, 5.2, 2.6, 5.8],
          [12.5, 21.5, 2.5, 5.0, 2.5, 5.4],
          [-6.0, 28.5, -8.5, 6.2, 2.4, 5.6],
          [6.5, 27.8, -6.0, 5.8, 2.4, 5.2],
          [0.0, 22.5, -18.5, 6.8, 2.6, 4.2],
        ];
        for (const [mx, my, mz, rx, ry, rz] of mossClusters) {
          ellipsoid(mx, my, mz, rx, ry, rz, (x, y, z) => (
            y >= my + 0.8 ? pal.mossBright(x, y, z) : hash3(x, y, z) > 0.5 ? pal.mossMid(x, y, z) : pal.mossDeep(x, y, z)
          ), 'foliage');
        }
        // Hanging trailing algae fringe along carapace side rim
        for (const s of [-1, 1]) {
          for (const z of [-10, -2, 6]) {
            box(s * 18 - (s < 0 ? 1 : 0), 9, z, s * 19 - (s < 0 ? 1 : 0), 14, z + 2, (x, y, z2) => (
              y <= 10 ? pal.mossBright(x, y, z2) : pal.mossMid(x, y, z2)
            ), 'foliage');
          }
        }

        // Pale-jade ancient fissure rune nodes protruding visibly on lateral carapace rim (LOD0 & LOD1 survival)
        for (const s of [-1, 1]) {
          box(s < 0 ? -20 : 18, 13, 3, s < 0 ? -17 : 20, 16, 6, pal.runeJade, 'emissive_rune');
          box(s < 0 ? -19 : 17, 15, -9, s < 0 ? -16 : 19, 18, -6, pal.runeCore, 'emissive_rune');
        }
      });

      // 2. Thick armored wrinkled snapping-turtle neck (1 draw: scale)
      part('neck', 'torso', [0, 14, 14], [-9, 8, 10], [9, 25, 26], 'scale', ({ sweep, rod }) => {
        sweep(
          [
            { x: 0, y: 13.5, z: 12.0, rx: 6.4, ry: 5.2 },
            { x: 0, y: 14.8, z: 18.0, rx: 5.6, ry: 4.8 },
            { x: 0, y: 16.0, z: 23.5, rx: 5.0, ry: 4.6 },
          ],
          (x, y, z) => {
            if (y <= 11.8) return pal.hideBelly(x, y, z);
            if (Math.floor(z / 3) % 2 === 0) return pal.hideMid(x, y, z);
            return pal.hideDeep(x, y, z);
          },
          { capStart: true, capEnd: true },
        );
        // Armored dorsal osteoderm neck bumps
        for (const z of [16, 20]) {
          rod([[0, 19.0, z, 1.8], [0, 21.8, z - 0.8, 1.2]], pal.hideLit, 'scale');
        }
      });

      // 3. Broad horned alligator-snapper skull + fierce hooked ivory beak + glowing amber eyes (3 draws)
      part('head', 'neck', [0, 16, 23], [-10, 8, 18], [10, 27, 38], 'scale', ({ sweep, rod, ellipsoid, stampEvenEye }) => {
        sweep(
          [
            { x: 0, y: 16.0, z: 20.5, rx: 6.4, ry: 5.2 },
            { x: 0, y: 16.5, z: 26.5, rx: 7.2, ry: 5.2 },
            { x: 0, y: 15.8, z: 32.0, rx: 4.8, ry: 4.0 },
          ],
          (x, y, z) => {
            if (y <= 12.8) return pal.hideBelly(x, y, z);
            if (y >= 19.8) return pal.hideLit(x, y, z);
            return hash3(x, y, z) > 0.6 ? pal.hideDeep(x, y, z) : pal.hideMid(x, y, z);
          },
          { capStart: true, capEnd: true },
        );
        // Heavy supraorbital brow shield & smooth crown cap raised above eye plane
        ellipsoid(0, 19.6, 26.5, 4.6, 2.2, 4.2, pal.hideLit, 'scale');
        for (const s of [-1, 1]) {
          rod([[s * 5.6, 18.0, 23.0, 2.0], [s * 8.4, 20.0, 20.0, 1.4]], pal.hideLit, 'scale');
          // Heavy supraorbital brow shield raised above eye plane
          rod([[s * 4.5, 19.6, 25.0, 1.8], [s * 6.4, 19.6, 29.0, 1.6]], pal.hideLit, 'scale');
          // Symmetric even-aligned glowing amber predator eyes (2x2x4, unmistakable at LOD0 & LOD1!)
          stampEvenEye(
            s < 0 ? -8 : 6,
            16,
            30,
            4,
            (ix, iy, _iz, isFront) => {
              if (isFront && iy === 1 && ix === (s < 0 ? 1 : 0)) return pal.eyeCore;
              if (isFront) return pal.eyeAmber;
              return pal.eyeRim;
            },
            'eye_luminous',
            2,
            2,
          );
          stampEvenEye(
            s < 0 ? -6 : 4,
            16,
            31,
            3,
            (ix, iy, _iz, isFront) => (isFront && iy === 1 ? pal.eyeCore : pal.eyeAmber),
            'eye_luminous',
            2,
            2,
          );
        }
        // Fierce curved hooked ivory upper snapping beak
        rod(
          [
            [0, 15.6, 31.0, 3.6, 2.6, 2.8],
            [0, 14.8, 34.8, 2.6, 2.2, 2.2],
            [0, 11.4, 36.6, 1.6, 2.0, 1.6],
          ],
          (_x, _y, _z, t) => (t > 0.65 ? pal.beakShade : pal.beakIvory),
          'glaze',
        );
        // Thick armored lower jaw rising into hooked snapping chin spike
        ellipsoid(0, 11.8, 28.5, 4.4, 2.0, 4.6, pal.hideBelly, 'scale');
        rod(
          [
            [0, 11.8, 31.5, 2.5, 1.8, 2.2],
            [0, 13.0, 34.6, 1.6, 1.7, 1.6],
          ],
          pal.beakIvory,
          'glaze',
        );
      });

      // 4. Sweeping osteoderm-spiked tail draped with hanging emerald river algae (2 draws: scale, foliage)
      part('tail', 'torso', [0, 11, -18], [-8, 0, -44], [8, 20, -14], 'scale', ({ rod, box }) => {
        rod(
          [
            [0, 11.5, -16.5, 4.8, 4.2, 4.2],
            [0, 8.8, -24.0, 3.8, 3.4, 3.6],
            [2.0, 5.5, -31.5, 2.8, 2.6, 2.8],
            [4.2, 3.4, -38.5, 2.0, 2.0, 2.2],
            [5.0, 2.8, -42.0, 1.4, 1.5, 1.6],
          ],
          (x, y, z, t) => (t > 0.72 ? pal.hideDeep(x, y, z) : Math.floor(z / 3) % 2 === 0 ? pal.hideMid(x, y, z) : pal.hideDeep(x, y, z)),
          'scale',
        );
        // Saw-toothed alligator-snapper dorsal tail crest spikes
        const tailSpikes = [
          [0, 14.5, -21.0, 0, 17.5, -22.5],
          [1.0, 11.5, -27.5, 1.2, 14.5, -29.0],
          [3.0, 7.8, -34.5, 3.2, 10.5, -36.0],
        ];
        for (const [x0, y0, z0, x1, y1, z1] of tailSpikes) {
          rod([[x0, y0, z0, 1.6], [x1, y1, z1, 1.1]], pal.hideLit, 'scale');
        }
        // Cascading emerald river algae ribbons draped along the tail ridge & sides
        box(-4, 5, -26, 4, 10, -22, pal.mossMid, 'foliage');
        box(-3, 2, -25, -2, 6, -23, pal.mossBright, 'foliage');
        box(2, 3, -34, 5, 7, -30, pal.mossBright, 'foliage');
      });

      // 5-8. Four sturdy clawed elephantine pillar legs grounded flat at y = 0..2 (1 draw each: scale)
      for (const [legName, s, zBase] of [
        ['leg_FL', -1, 11],
        ['leg_FR', 1, 11],
        ['leg_BL', -1, -13],
        ['leg_BR', 1, -13],
      ]) {
        const xHip = s * 13.5;
        const xFoot = s * 17.5;
        const zFoot = zBase + (zBase > 0 ? 3.5 : -2.5);
        const xLo = Math.min(xHip - 5, xFoot - 6);
        const xHi = Math.max(xHip + 5, xFoot + 6);
        part(legName, 'torso', [xHip, 12, zBase], [xLo, 0, zFoot - 7], [xHi, 16, zFoot + 7], 'scale', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [xHip, 13.0, zBase, 4.6, 4.2, 4.6],
              [s * 16.5, 7.2, zBase + (zBase > 0 ? 1.8 : -1.0), 4.0, 3.8, 4.0],
              [xFoot, 2.4, zFoot, 4.2, 2.4, 4.4],
            ],
            (x, y, z) => (y <= 3 ? pal.hideDeep(x, y, z) : Math.floor(y / 3) % 2 === 0 ? pal.hideMid(x, y, z) : pal.hideLit(x, y, z)),
            'scale',
          );
          // Broad rounded elephantine webbed foot pad (3 vox thick y = 0..2)
          ellipsoid(xFoot, 1.6, zFoot, 4.8, 2.0, 4.8, pal.hideDeep, 'scale');
          box(xFoot - 3, 0, zFoot - 3, xFoot + 3, 2, zFoot + 3, pal.hideDeep, 'scale');
          // Three bold pale ivory curved snapper claws facing forward
          for (const dx of [-2.8, 0, 2.8]) {
            ellipsoid(xFoot + dx, 1.4, zFoot + 4.8, 1.15, 1.15, 1.8, pal.clawIvory, 'scale');
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildLeviathanCreatureEntry({
  id: ASSET_ID,
  name: '苍岩玉背巨鳄龟',
  nameEn: 'River Mossback Snapper Behemoth',
  lore: '沉眠于迷雾柳沼古河道深处的远古巨鳄龟。花岗岩般隆起的背甲遍布碧玉棘棱与青苔幽纹，垂藻长尾如锯，象牙钩喙足以咬碎船龙骨。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['mistfen_willow_mire'],
  tier: 4,
  rigCategory: 'quadruped',
  sizeTier: 'huge_river_behemoth',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.799, y: 0, z: -1.394 }),
    max: Object.freeze({ x: 0.799, y: 1.326, z: 1.394 }),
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
      tag: 'mossback_snapper_behemoth_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.78, y: 0, z: -1.4 }),
        max: Object.freeze({ x: 0.78, y: 1.28, z: 1.25 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'monster', 'river', 'turtle', 'snapper', 'leviathan', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 8,
    maxHp: 225,
    ac: 18,
    speed: 7.5,
    abilities: { STR: 21, DEX: 9, CON: 22, INT: 3, WIS: 13, CHA: 6 },
    actions: ['crushing_snap', 'shell_quake'],
    xpReward: 1600,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.36 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'carapace_crown', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.72, z: 0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#1f3028', eyelidHex: '#334f40' },
    mouth: { bone: 'head', lipHex: '#ece0c5', backingHex: '#1f3028' },
    overlays: { eyeGlow01: 0.78, eyeGlowHex: '#ffba2b' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 22, primary: 'stone', secondary: 'foliage', fixed: 'glaze' },
  buildVisual: buildRiverMossbackSnapperBehemothVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
