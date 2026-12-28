/**
 * @file src/content/packs/fauna/reef_and_abyssal_sea_fauna/crt_sea_abyssal_lantern_drake.js
 * Abyssal Lantern Sea-Drake (`crt_sea_abyssal_lantern_drake`).
 * Biome: `deepwell_salt_karst_darkriver` (vs = 0.032m).
 *
 * Bioluminescent deep-cavern darkriver angler-drake (`quadruped`, 8 solid
 * bones + root, 14 drawCalls):
 * - Sleek midnight-indigo amphibious body (`torso`: `scale`) crowned with a
 *   tall ribbed dorsal sail fin (`glaze`) and pulsing pale-cyan lateral
 *   photophore spots (`emissive_rune`).
 * - Fierce cavernous angler-drake head (`head`) with flared lateral bony
 *   gill-fin frills (`glaze`), upper needle-sharp translucent fangs (`glaze`),
 *   a thick curved bony forehead illicium lure-stalk (`glaze`, 6-connected
 *   solidly at LOD0 & LOD1!) dangling a blazing pale-cyan angler lantern bulb
 *   (`emissive_rune`), and glowing aqua eyes (`emissive_rune`).
 * - Deep hinged lower angler jaw (`jaw`) lined with upturned needle fangs
 *   (`glaze`).
 * - Long serpentine darkriver rudder-tail (`tail`) with broad scalloped caudal
 *   swimming fin blade (`scale`, `glaze`).
 * - Four muscular sprawling webbed amphibious legs (`leg_FL/FR/BL/BR`: `scale`)
 *   grounded flat 3 vox thick at y = 0..2 (`minY === 0` at LOD0 & LOD1).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildSeaFaunaCreatureEntry,
  buildSeaFaunaCreatureRig,
  hash3,
} from './seaFaunaRigKit.js';

export const ASSET_ID = 'crt_sea_abyssal_lantern_drake';
export const BIOME_ID = 'deepwell_salt_karst_darkriver';
export const POLITY_ID = 'commonwealth_copperanvil';
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['scale', 'glaze', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'abyssal_amphibian_drake',
  archetype: 'angler_quadruped',
  intelligenceTier: 'Instinct',
  dignityTier: 'DarkriverApexHunter',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.96,
  moodTint: Object.freeze([0.24, 0.96, 1.0]),
});

// Relative to `head` pivot [0, 14, 13]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.256, 0.000, 0.320]),
      max: Object.freeze([-0.128, 0.064, 0.480]),
    }),
    center: Object.freeze([-0.192, 0.032, 0.400]),
    facing: Object.freeze([-0.48, 0.08, 0.87]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#3ef7ff',
    eyelidHex: '#151e40',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.128, 0.000, 0.320]),
      max: Object.freeze([0.256, 0.064, 0.480]),
    }),
    center: Object.freeze([0.192, 0.032, 0.400]),
    facing: Object.freeze([0.48, 0.08, 0.87]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#3ef7ff',
    eyelidHex: '#151e40',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'attack_bite',
  'roar',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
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
  strideHz: 1.12,
  sway: 0.038,
  lateral: 0.024,
  counter: 0.044,
  tailLag: 0.56,
  breathHz: 0.42,
  breath: 0.015,
  curiosity: 0.26,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.40,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'lantern_drake_indigo_cyan',
    look: Object.freeze({ form: 'indigo_cyan', biome: BIOME_ID }),
    summaryZh: '渊灯靛鳞海龙：午夜靛蓝两栖鳞皮、骨柄苍青灯笼、肋状背帆与水青双瞳',
  }),
  Object.freeze({
    id: 'lantern_drake_abyss_violet',
    look: Object.freeze({ form: 'abyss_violet', biome: BIOME_ID }),
    summaryZh: '幽紫冰灯海龙：暗渊紫靛玄鳞、绯白骨鳍、炽白冰蓝引灯与电青明瞳',
  }),
]);

const P_INDIGO = Object.freeze({
  scaleDeep: paint('scale', 0x101633, { variance: 0.05 }),
  scaleMid: paint('scale', 0x1e2c5c, { variance: 0.06 }),
  scaleLit: paint('scale', 0x354d8f, { variance: 0.05 }),
  bellySlate: paint('scale', 0x325870, { variance: 0.04 }),
  bellyPale: paint('scale', 0x5c8da3, { variance: 0.04 }),
  clawBone: paint('scale', 0xcad6e3, { variance: 0.03 }),
  finDark: paint('glaze', 0x1d3f63, { variance: 0.05 }),
  finMid: paint('glaze', 0x3f7ca3, { variance: 0.05 }),
  finRay: paint('glaze', 0xa8e0f0, { variance: 0.04 }),
  stalkBone: paint('glaze', 0xb0c9db, { variance: 0.04 }),
  fangPearl: paint('glaze', 0xe8f3f7, { variance: 0.03 }),
  cyanGlow: 0x2ce8ff,
  cyanCore: 0xd9ffff,
  cyanDeep: 0x0c8ea8,
  eyePupil: 0x082330,
});

const P_VIOLET = Object.freeze({
  ...P_INDIGO,
  scaleDeep: paint('scale', 0x1c1233, { variance: 0.05 }),
  scaleMid: paint('scale', 0x33215e, { variance: 0.06 }),
  scaleLit: paint('scale', 0x543c8c, { variance: 0.05 }),
  finDark: paint('glaze', 0x452254, { variance: 0.05 }),
  finMid: paint('glaze', 0x7e4c8f, { variance: 0.05 }),
  finRay: paint('glaze', 0xd6b0e6, { variance: 0.04 }),
  cyanGlow: 0x52ffec,
  cyanCore: 0xe3fffb,
});

const DRAKE_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.10, 0.10], ry: [-0.18, 0.18], rz: [-0.08, 0.08], bend: 0.22 }),
  head: jointLimits('head', false, { rx: [-0.26, 0.28], ry: [-0.34, 0.34], rz: [-0.14, 0.14], bend: 0.42 }),
  jaw: jointLimits('jaw', false, { rx: [-0.08, 0.52], ry: [-0.08, 0.08], rz: [-0.06, 0.06], bend: 0.54 }),
  tail: jointLimits('tail', false, { rx: [-0.18, 0.20], ry: [-0.44, 0.44], rz: [-0.14, 0.14], bend: 0.48 }),
  leg_FL: jointLimits('limb', false, { rx: [-0.30, 0.30], ry: [-0.18, 0.18], rz: [-0.14, 0.14], bend: 0.38 }),
  leg_FR: jointLimits('limb', false, { rx: [-0.30, 0.30], ry: [-0.18, 0.18], rz: [-0.14, 0.14], bend: 0.38 }),
  leg_BL: jointLimits('limb', false, { rx: [-0.30, 0.30], ry: [-0.18, 0.18], rz: [-0.14, 0.14], bend: 0.38 }),
  leg_BR: jointLimits('limb', false, { rx: [-0.30, 0.30], ry: [-0.18, 0.18], rz: [-0.14, 0.14], bend: 0.38 }),
});

function attachLanternDrakeMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const bob = Math.sin(t * 2.0);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      if (name === 'root') continue;

      const isLeft = name.endsWith('L');
      const isFront = name.includes('_F');

      if (clip === 'walk' || clip === 'run' || clip === 'prowl') {
        const pace = clip === 'run' ? 4.8 : clip === 'prowl' ? 2.0 : 2.8;
        const sw = Math.sin(t * pace + (isLeft === isFront ? 0 : Math.PI));
        if (name === 'torso') { r.y = 0.08 * Math.sin(t * pace); p.y = b.y + VS * 0.25 * Math.abs(Math.sin(t * pace)); }
        else if (name.startsWith('leg_')) r.x = (clip === 'run' ? 0.28 : 0.20) * sw;
        else if (name === 'tail') r.y = 0.30 * Math.sin(t * pace - 0.8);
        else if (name === 'head') r.x = 0.07 * Math.cos(t * pace);
      } else if (clip === 'attack' || clip === 'attack_bite') {
        const lunge = Math.sin(actionT * 5.6);
        if (name === 'head') { r.x = -0.22 * lunge; p.z = b.z + VS * 1.4 * Math.max(0, lunge); }
        else if (name === 'jaw') r.x = 0.46 * (0.5 + 0.5 * lunge);
        else if (name === 'tail') r.y = 0.28 * Math.sin(actionT * 4.4);
      } else if (clip === 'roar' || clip === 'special') {
        if (name === 'head') { r.x = -0.22; r.y = 0.16 * Math.sin(actionT * 4.2); }
        else if (name === 'jaw') r.x = 0.42;
        else if (name === 'tail') r.y = 0.34 * Math.sin(actionT * 4.0);
      } else if (clip === 'hit_flinch' || clip === 'stagger') {
        if (name === 'torso') r.z = 0.06 * Math.sin(actionT * 6.8);
        else if (name === 'head') r.y = 0.18 * Math.sin(actionT * 7.2);
      } else if (clip === 'death') {
        const e = Math.min(1, Math.max(0, actionT / 0.85));
        if (name === 'torso') p.y = b.y - VS * 2.2 * e;
        else if (name === 'head') r.x = 0.24 * e;
        else if (name === 'jaw') r.x = 0.32 * e;
      } else {
        // Gentle angler lantern sway enticing deep-cavern prey!
        if (name === 'head') { r.x = 0.05 * bob; r.y = 0.12 * Math.sin(t * 1.35); }
        else if (name === 'jaw') r.x = 0.08 * (0.5 + 0.5 * bob);
        else if (name === 'tail') r.y = 0.20 * Math.sin(t * 1.4 - 0.5);
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildAbyssalLanternDrakeVisual(ctx = {}) {
  const form = ctx.look?.form || 'indigo_cyan';
  const pal = form === 'abyss_violet' ? P_VIOLET : P_INDIGO;

  return buildSeaFaunaCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: DRAKE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachLanternDrakeMotion,
    sculpt(part) {
      // 1. Sleek midnight-indigo amphibious body + ribbed dorsal sail fin + cyan photophores (3 draws)
      part('torso', 'root', [0, 12, 0], [-14, 5, -17], [13, 31, 17], 'scale', ({ sweep, rod, box }) => {
        sweep(
          [
            { x: -0.5, y: 11.4, z: -15.0, rx: 6.8, ry: 5.6 },
            { x: -0.5, y: 12.2, z: -6.0, rx: 8.8, ry: 6.6 },
            { x: -0.5, y: 13.0, z: 4.0, rx: 9.6, ry: 7.2 },
            { x: -0.5, y: 13.6, z: 12.5, rx: 8.2, ry: 6.4 },
            { x: -0.5, y: 13.8, z: 16.0, rx: 6.6, ry: 5.6 },
          ],
          (x, y, z) => {
            if (y <= 8.6) return Math.floor(z / 3) % 2 === 0 ? pal.bellyPale(x, y, z) : pal.bellySlate(x, y, z);
            const n = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 29);
            if (y >= 16.8 && n > 0.62) return pal.scaleLit(x, y, z);
            return Math.floor(z / 4) % 2 === 0 ? pal.scaleMid(x, y, z) : pal.scaleDeep(x, y, z);
          },
          { capStart: true, capEnd: true },
        );

        // Tall ribbed dorsal sail fin arcing along spine (`glaze` membrane + pale bone rays, >= 2 vox thick!)
        const finZ = [10, 5, 0, -5, -10, -14];
        for (let i = 0; i < finZ.length; i += 1) {
          const z = finZ[i];
          const h = 11.0 - Math.abs(i - 2) * 1.4;
          const yBase = 17.5 + (i < 2 ? 1.2 : 0);
          rod(
            [
              [-0.5, yBase - 1.0, z, 1.8, 1.6, 1.8],
              [-0.5, yBase + h * 0.55, z - 1.2, 1.35, 1.4, 1.4],
              [-0.5, yBase + h, z - 2.6, 1.05, 1.15, 1.15],
            ],
            pal.finRay,
            'glaze',
          );
          if (i < finZ.length - 1) {
            const zNext = finZ[i + 1];
            const hNext = 11.0 - Math.abs(i - 1) * 1.4;
            const yMid = yBase + Math.min(h, hNext) * 0.42;
            box(-1, yBase - 1, zNext, 0, yMid, z, (x, y) => (
              y >= yMid - 2 ? pal.finMid(x, y, z) : pal.finDark(x, y, z)
            ), 'glaze');
          }
        }

        // Bioluminescent pale-cyan lateral photophore lines along flanks (even-aligned for LOD1!)
        for (const s of [-1, 1]) {
          for (const pz of [-10, -4, 2, 8]) {
            const px = Math.abs(pz) > 6 ? 7 : 8;
            box(s < 0 ? -(px + 2) : px, 12, pz, s < 0 ? -(px + 1) : px + 1, 13, pz + 1, (x, y, z) => (
              pz === 2 || pz === 8 ? pal.cyanCore : hash3(x, y, z) > 0.5 ? pal.cyanCore : pal.cyanGlow
            ), 'emissive_rune');
          }
        }
      });

      // 2. Fierce abyssal angler-drake head + gill frills + curved bony forehead lure-stalk + lantern bulb + aqua eyes (3 draws)
      part('head', 'torso', [0, 14, 13], [-14, 7, 10], [13, 35, 39], 'scale', ({ ellipsoid, rod, box, stampEvenEye }) => {
        // Thick muscular arched neck collar into skull centered at x=-0.5
        ellipsoid(-0.5, 14.5, 15.5, 7.6, 5.8, 5.4, pal.scaleMid, 'scale');
        // Broad fierce cavernous angler skull with heavy brow ridge
        ellipsoid(-0.5, 15.8, 22.0, 8.2, 5.0, 7.4, (x, y, z) => {
          if (y >= 18.8) return pal.scaleLit(x, y, z);
          return Math.floor(z / 3) % 2 === 0 ? pal.scaleMid(x, y, z) : pal.scaleDeep(x, y, z);
        }, 'scale');
        // Tapered hooked upper snout overhanging the fangs (shifted clear above jaw to prevent LOD1 Z-fighting!)
        ellipsoid(-0.5, 14.8, 29.0, 5.8, 3.0, 5.0, (x, y, z) => (y >= 16 ? pal.scaleLit(x, y, z) : pal.scaleMid(x, y, z)), 'scale');

        // Flared lateral ribbed gill-fin frills framing both cheeks
        for (const s of [-1, 1]) {
          for (const [dy, dz, span] of [[3.2, -1.5, 4.5], [0.2, -0.5, 5.2], [-2.5, 0.5, 3.8]]) {
            rod(
              [
                [-0.5 + s * 6.8, 15.2 + dy, 16.5 + dz, 1.5, 1.4, 1.6],
                [-0.5 + s * (6.8 + span), 16.0 + dy, 13.0 + dz, 1.15, 1.2, 1.3],
              ],
              (_x, _y, _z, t) => (t > 0.45 ? pal.finRay : pal.finMid),
              'glaze',
            );
          }
          // Heavy supraorbital brow ridges raised >= 2 vox above eyes y=14..15
          rod(
            [
              [-0.5 + s * 4.5, 18.6, 19.5, 1.8, 1.6, 2.0],
              [-0.5 + s * 7.2, 19.0, 23.5, 1.7, 1.6, 1.8],
              [-0.5 + s * 8.2, 17.6, 20.5, 1.5, 1.4, 1.5],
            ],
            pal.scaleLit,
            'scale',
          );
        }

        // Translucent long curved upper angler needle fangs cleanly inside upper snout rim
        for (const [fx, fz, len] of [[4.8, 25.5, 3.0], [4.0, 29.0, 3.4], [2.2, 32.0, 2.8]]) {
          for (const s of [-1, 1]) {
            rod(
              [
                [-0.5 + s * fx, 13.0, fz, 1.1, 1.1, 1.1],
                [-0.5 + s * fx, 13.0 - len, fz + 0.5, 0.72, 0.9, 0.72],
              ],
              pal.fangPearl,
              'glaze',
            );
          }
        }

        // Iconic curved bony forehead illicium lure-stalk topped at y=33 (even pair 32..33 -> 0% LOD1 Y drift!)
        rod(
          [
            [-0.5, 19.2, 22.0, 2.2, 2.0, 2.2],
            [-0.5, 25.0, 22.5, 1.7, 1.7, 1.7],
            [-0.5, 30.2, 25.5, 1.55, 1.55, 1.55],
            [-0.5, 31.8, 30.0, 1.45, 1.45, 1.45],
            [-0.5, 29.8, 33.8, 1.4, 1.4, 1.4],
            [-0.5, 26.2, 34.4, 1.4, 1.4, 1.4],
          ],
          (_x, _y, _z, t) => (t > 0.65 ? pal.finRay : pal.stalkBone),
          'glaze',
        );
        // Blazing pale-cyan angler lantern bulb overlapping stalk tip solidly (`emissive_rune`, 4x4x4!)
        ellipsoid(-0.5, 24.4, 34.4, 2.8, 2.8, 2.8, (_x, y, _z, nx, ny, nz) => {
          const r2 = nx * nx + ny * ny + nz * nz;
          if (r2 < 0.35 || y <= 23.0) return pal.cyanCore;
          return y >= 26.2 ? pal.cyanDeep : pal.cyanGlow;
        }, 'emissive_rune');
        box(-2, 24, 32, 1, 25, 35, pal.cyanCore, 'emissive_rune');

        // Stamp symmetric glowing aqua eyes LAST (4x2x5, proud forward zFront=27, exact L/R parity!)
        for (const s of [-1, 1]) {
          stampEvenEye(
            s < 0 ? -8 : 4,
            14,
            27,
            5,
            (ix, iy, _iz, isFront) => {
              if (isFront && iy === 0 && (ix === (s < 0 ? 1 : 2))) return pal.eyePupil;
              if (isFront && iy === 1) return ix === (s < 0 ? 2 : 1) ? pal.cyanCore : pal.cyanGlow;
              if (isFront) return pal.cyanGlow;
              return pal.cyanDeep;
            },
            'eye_luminous',
            4,
            2,
          );
        }
      });

      // 3. Deep hinged cavernous lower angler jaw separated 2 vox below upper jaw (`y <= 10`, ZERO LOD1 Z-fighting!)
      part('jaw', 'head', [0, 9, 15], [-8, 4, 13], [7, 13, 33], 'scale', ({ sweep, rod }) => {
        sweep(
          [
            { x: -0.5, y: 8.6, z: 16.0, rx: 6.2, ry: 2.1 },
            { x: -0.5, y: 7.8, z: 21.5, rx: 5.4, ry: 2.0 },
            { x: -0.5, y: 7.4, z: 27.0, rx: 4.4, ry: 1.9 },
            { x: -0.5, y: 8.0, z: 30.8, rx: 3.2, ry: 1.9 },
          ],
          (x, y, z) => (y <= 6.8 ? pal.bellyPale(x, y, z) : pal.scaleMid(x, y, z)),
          { capStart: true, capEnd: true },
        );
        // Bold upturned lower translucent fangs inset strictly clear of upper snout plane
        for (const [fx, fz, len] of [[3.8, 24.5, 2.4], [3.2, 27.8, 2.6], [1.6, 30.2, 2.8]]) {
          for (const s of [-1, 1]) {
            rod(
              [
                [-0.5 + s * fx, 8.8, fz, 0.95, 0.95, 0.95],
                [-0.5 + s * fx, 8.8 + len, fz - 0.3, 0.72, 0.8, 0.72],
              ],
              pal.fangPearl,
              'glaze',
            );
          }
        }
      });

      // 4. Long serpentine darkriver rudder-tail with sculpted crescent caudal swimming fluke (2 draws: scale, glaze)
      part('tail', 'torso', [0, 11, -13], [-14, 4, -46], [13, 24, -10], 'scale', ({ sweep, rod, ellipsoid }) => {
        sweep(
          [
            { x: -0.5, y: 11.2, z: -12.5, rx: 6.0, ry: 4.8 },
            { x: 1.5, y: 10.4, z: -20.0, rx: 4.4, ry: 4.0 },
            { x: 4.8, y: 9.8, z: -28.0, rx: 3.2, ry: 3.6 },
            { x: 8.0, y: 11.2, z: -35.5, rx: 2.3, ry: 3.6 },
            { x: 9.6, y: 12.8, z: -41.0, rx: 1.7, ry: 3.8 },
          ],
          (x, y, z) => (y <= 7.8 ? pal.bellySlate(x, y, z) : Math.floor(z / 4) % 2 === 0 ? pal.scaleMid(x, y, z) : pal.scaleDeep(x, y, z)),
          { capStart: true, capEnd: true },
        );

        // Tall dorsal tail-fin crest sweeping gracefully into a tapered crescent caudal fluke
        rod(
          [
            [0.5, 15.6, -15.5, 1.5, 1.5, 1.6],
            [2.2, 16.4, -22.5, 1.4, 1.5, 1.6],
            [5.4, 16.8, -29.5, 1.35, 1.6, 1.6],
            [8.4, 18.6, -36.5, 1.3, 1.6, 1.7],
            [9.8, 21.0, -42.5, 1.15, 1.5, 1.7],
          ],
          pal.finRay,
          'glaze',
        );
        // Sculpted flared crescent caudal fluke blade (no blocky rectangle!)
        ellipsoid(9.6, 13.4, -40.8, 1.5, 6.2, 3.2, (x, y, z) => (
          y >= 17.5 || y <= 9.2 || z <= -42.6 ? pal.finRay(x, y, z) : pal.finMid(x, y, z)
        ), 'glaze');
        rod(
          [
            [8.2, 8.2, -36.5, 1.2, 1.3, 1.5],
            [9.6, 6.4, -42.5, 1.15, 1.3, 1.6],
          ],
          pal.finDark,
          'glaze',
        );
      });

      // 5-8. Four muscular sprawling webbed amphibious legs aligned to even LOD1 X pairs (-20..+19 -> 0% drift!)
      for (const [legName, s, zBase] of [
        ['leg_FL', -1, 10],
        ['leg_FR', 1, 10],
        ['leg_BL', -1, -11],
        ['leg_BR', 1, -11],
      ]) {
        const xHip = -0.5 + s * 8.2;
        const xKnee = -0.5 + s * 13.2;
        const xFoot = -0.5 + s * 15.5;
        const zFoot = zBase + (zBase > 0 ? 3.5 : -2.5);
        const xLo = s < 0 ? -20 : 4;
        const xHi = s < 0 ? -5 : 19;
        part(legName, 'torso', [s * 8, 11, zBase], [xLo, 0, zFoot - 6], [xHi, 16, zFoot + 8], 'scale', ({ rod, ellipsoid, box }) => {
          rod(
            [
              [xHip, 11.4, zBase, 3.6, 3.4, 3.6],
              [xKnee, 7.2, zBase + (zBase > 0 ? 1.8 : -1.2), 3.1, 2.9, 3.1],
              [xFoot, 2.2, zFoot, 3.3, 2.1, 3.4],
            ],
            (x, y, z) => (y <= 3 ? pal.scaleDeep(x, y, z) : Math.floor(y / 3) % 2 === 0 ? pal.scaleMid(x, y, z) : pal.scaleLit(x, y, z)),
            'scale',
          );
          // Broad webbed amphibious paddling foot grounded flat y = 0..2
          ellipsoid(xFoot, 1.5, zFoot, 3.9, 1.9, 4.1, pal.scaleDeep, 'scale');
          box(s < 0 ? -20 : 12, 0, zFoot - 3, s < 0 ? -13 : 19, 2, zFoot + 3, pal.scaleDeep, 'scale');
          // Three pale bone claws
          for (const dx of [-2.2, 0, 2.2]) {
            rod(
              [
                [xFoot + dx, 1.4, zFoot + 2.6, 0.95, 0.95, 1.15],
                [xFoot + dx, 0.9, zFoot + 4.9, 0.78, 0.85, 0.95],
              ],
              pal.clawBone,
              'scale',
            );
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildSeaFaunaCreatureEntry({
  id: ASSET_ID,
  name: '渊灯靛鳞海龙',
  nameEn: 'Abyssal Lantern Sea-Drake',
  lore: '栖息于深井盐喀斯特暗河的发光两栖海龙。午夜靛蓝鳞躯背生肋状海帆，额前弧形骨柄高悬苍青引灯，与水青双瞳和透明针牙在幽暗地河中交相映照。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['deepwell_salt_karst_darkriver', 'underdark_mycelium_cavern'],
  tier: 3,
  rigCategory: 'quadruped',
  sizeTier: 'large_darkriver_predator',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.640, y: 0, z: -1.312 }),
    max: Object.freeze({ x: 0.640, y: 1.088, z: 1.312 }),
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
      tag: 'abyssal_lantern_drake_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.640, y: 0, z: -1.312 }),
        max: Object.freeze({ x: 0.640, y: 1.088, z: 1.312 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'subterranean', 'darkriver', 'aquatic', 'lantern_drake', 'bioluminescent', BIOME_ID, POLITY_ID],
  discoveryMeta: Object.freeze({
    schemaVersion: 1,
    rarityTier: 3,
    provenanceEligible: true,
    familyId: 'fam_sea_abyssal_lantern_drake',
    variantId: 'lantern_drake_indigo_cyan',
    biomeTags: Object.freeze(['deepwell_salt_karst_darkriver', 'underdark_mycelium_cavern']),
    climateTags: Object.freeze(['subterranean', 'karst_river']),
    cultureTags: Object.freeze([POLITY_ID]),
    sourceEventTags: Object.freeze(['darkriver_beacon_sighting']),
  }),
  combatStats: {
    level: 8,
    maxHp: 185,
    ac: 16,
    speed: 10.5,
    abilities: { STR: 18, DEX: 15, CON: 17, INT: 4, WIS: 14, CHA: 8 },
    actions: ['lure_ambush_bite', 'abyssal_flash'],
    xpReward: 1350,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.36 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'lantern_lure', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.34, z: 0.68 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#101633', eyelidHex: '#1e2c5c' },
    mouth: { bone: 'head', lipHex: '#e8f3f7', backingHex: '#101633' },
    overlays: { eyeGlow01: 0.96, eyeGlowHex: '#2ce8ff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 22, primary: 'scale', secondary: 'glaze', fixed: 'emissive_rune' },
  buildVisual: buildAbyssalLanternDrakeVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
