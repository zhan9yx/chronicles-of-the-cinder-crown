/**
 * @file src/content/packs/fauna/deep_ocean_and_river_leviathans/crt_coastal_coral_crest_sea_serpent.js
 * Coastal Coral-Crest Sea Serpent (`crt_coastal_coral_crest_sea_serpent`).
 * Biome: `coastal_saltmarsh_harbor` (vs = 0.034m).
 *
 * Coiled turquoise-and-emerald sea-serpent (`slime_elemental` pinned strictly
 * at `minY === 0` post-driver, 4 bones, 12 drawCalls):
 * - Massive figure-S coiled turquoise-and-emerald lower body (`scale`) resting
 *   solidly on a flat-bottomed belly coil wrapped around a barnacle reef-rock
 *   core (`ashlar`), crowned with rose-coral dorsal sail spines (`glaze`) and
 *   pale-aqua bioluminescent flank veins (`emissive_rune`).
 * - Soaring arched muscular neck (`neck_crest`) carrying a dramatic sweeping
 *   rose-coral dorsal fin crest (`glaze`) and lateral gill frills lined with
 *   glowing pale-aqua gill veins (`emissive_rune`).
 * - Whiskered draconic snout (`head`) with elongated curling coral barbels,
 *   swept coral crown horns (`glaze`), upper ivory fangs, and symmetric
 *   even-aligned luminous pale-aqua eyes (`emissive_rune`).
 * - Articulated roaring lower jaw (`jaw`) with curved ivory fangs and chin
 *   barbels (`scale`, `glaze`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildLeviathanCreatureEntry,
  buildLeviathanCreatureRig,
  hash3,
} from './leviathanRigKit.js';

export const ASSET_ID = 'crt_coastal_coral_crest_sea_serpent';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const VOXEL_SIZE_METERS = 0.034;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['scale', 'glaze', 'emissive_rune', 'ashlar', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'pelagic_serpent',
  archetype: 'coiled_sea_dragon',
  intelligenceTier: 'Instinct',
  dignityTier: 'CoastalTidalApex',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.9,
  moodTint: Object.freeze([0.38, 0.98, 0.92]),
});

// Relative to `head` pivot [0, 48, 8]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.272, 0.0, 0.136]),
      max: Object.freeze([-0.136, 0.068, 0.272]),
    }),
    center: Object.freeze([-0.204, 0.034, 0.204]),
    facing: Object.freeze([-0.45, 0.08, 0.88]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#63ffed',
    eyelidHex: '#0f545c',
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
    facing: Object.freeze([0.45, 0.08, 0.88]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#63ffed',
    eyelidHex: '#0f545c',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'special',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: Object.freeze(['guard']),
  idle: 'coil',
  strideHz: 0.92,
  sway: 0.055,
  lateral: 0.025,
  counter: 0.06,
  breathHz: 0.44,
  breath: 0.014,
  curiosity: 0.2,
  windup: 0.4,
  strike: 0.18,
  recovery: 0.44,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'serpent_turquoise_rose_coral',
    look: Object.freeze({ form: 'turquoise_rose', biome: BIOME_ID }),
    summaryZh: '珊冠碧浪海蛟：青翠翡翠鳞躯、玫粉珊鳍长须、礁石盘座与淡青萤光鳃脉',
  }),
  Object.freeze({
    id: 'serpent_cerulean_amber_coral',
    look: Object.freeze({ form: 'cerulean_amber', biome: BIOME_ID }),
    summaryZh: '蔚海金珊海蛟：群青碧鳞长躯、暖橘珊瑚背冠、霜白骨牙与冰青发光鳃纹',
  }),
]);

const P_TURQ = Object.freeze({
  scaleDeep: paint('scale', 0x0c424d, { variance: 0.05 }),
  scaleMid: paint('scale', 0x157d82, { variance: 0.06 }),
  scaleEmerald: paint('scale', 0x22a68a, { variance: 0.05 }),
  scaleBelly: paint('scale', 0xc9e0cf, { variance: 0.04 }),
  coralDeep: paint('glaze', 0xad3858, { variance: 0.05 }),
  coralMid: paint('glaze', 0xe0607c, { variance: 0.05 }),
  coralBright: paint('glaze', 0xf296a0, { variance: 0.04 }),
  ivoryFang: paint('glaze', 0xf0e7d4, { variance: 0.03 }),
  reefDark: paint('ashlar', 0x525d61, { courseH: 3, blockW: 5, plane: 'xz', variance: 0.05 }),
  reefLight: paint('ashlar', 0x879496, { courseH: 3, blockW: 5, plane: 'xz', variance: 0.05 }),
  barnacle: paint('ashlar', 0xcfd4cc, { courseH: 2, blockW: 4, plane: 'xz', variance: 0.04 }),
  aquaDeep: 0x1cd4cf,
  aquaMid: 0x6efce8,
  aquaCore: 0xd9fff8,
  eyePupil: 0x0a2e38,
});

const P_CERULEAN = Object.freeze({
  ...P_TURQ,
  scaleDeep: paint('scale', 0x0e2a54, { variance: 0.05 }),
  scaleMid: paint('scale', 0x1c5794, { variance: 0.06 }),
  scaleEmerald: paint('scale', 0x2f8eb3, { variance: 0.05 }),
  coralDeep: paint('glaze', 0xb3492b, { variance: 0.05 }),
  coralMid: paint('glaze', 0xe37c42, { variance: 0.05 }),
  coralBright: paint('glaze', 0xf2b579, { variance: 0.04 }),
  aquaMid: 0x84ecff,
});

const SERPENT_LIMITS = Object.freeze({
  body_coil: jointLimits('torso', true, { rx: [-0.06, 0.06], ry: [-0.22, 0.22], rz: [-0.06, 0.06], bend: 0.24 }),
  neck_crest: jointLimits('neck', false, { rx: [-0.26, 0.3], ry: [-0.34, 0.34], rz: [-0.16, 0.16], bend: 0.42 }),
  head: jointLimits('head', false, { rx: [-0.3, 0.34], ry: [-0.4, 0.4], rz: [-0.18, 0.18], bend: 0.48 }),
  jaw: jointLimits('jaw', false, { rx: [-0.1, 0.48], ry: [-0.12, 0.12], rz: [-0.08, 0.08], bend: 0.5 }),
});

function attachSeaSerpentMotion(handle) {
  const baseAnimate = handle.animate?.bind(handle);
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    if (baseAnimate) baseAnimate(t, rawClip, params);

    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const sway = Math.sin(t * 1.9);

    // Pin coiled sea-serpent base strictly to grounded rest pivot (minY === 0 post-driver!)
    const base = handle.joints.body_coil;
    if (base) {
      base.position.x = base.pivotLocal.x;
      base.position.y = base.pivotLocal.y;
      base.position.z = base.pivotLocal.z;
      if (clip === 'death') {
        const e = Math.min(1, Math.max(0, actionT / 0.9));
        base.rotation.x = 0.04 * e;
        base.rotation.y = 0;
        base.rotation.z = 0.03 * e;
      } else {
        base.rotation.x = 0;
        base.rotation.y = (clip === 'walk' || clip === 'run' ? 0.16 : 0.07) * sway;
        base.rotation.z = 0;
      }
      base.object3D?.position?.set?.(base.position.x, base.position.y, base.position.z);
      base.object3D?.rotation?.set?.(base.rotation.x, base.rotation.y, base.rotation.z);
    }

    const neck = handle.joints.neck_crest;
    if (neck) {
      const surge = clip === 'attack' || clip === 'attack_charge'
        ? 0.22 * Math.sin(actionT * 5.0)
        : clip === 'special'
          ? -0.18 + 0.12 * Math.sin(actionT * 3.8)
          : clip === 'death'
            ? 0.28 * Math.min(1, Math.max(0, actionT / 0.9))
            : 0.06 * Math.sin(t * 2.0 - 0.5);
      neck.rotation.x = Math.max(-0.26, Math.min(0.3, surge));
      neck.rotation.y = (clip === 'idle' ? 0.12 : 0.18) * Math.sin(t * 1.45);
      neck.rotation.z = 0.05 * Math.cos(t * 1.6);
      neck.object3D?.rotation?.set?.(neck.rotation.x, neck.rotation.y, neck.rotation.z);
    }

    const head = handle.joints.head;
    if (head) {
      head.rotation.x = clip === 'attack' ? -0.14 * Math.sin(actionT * 5.2) : 0.04 * Math.cos(t * 2.2);
      head.rotation.y = 0.14 * Math.sin(t * 1.7 + 0.4);
      head.object3D?.rotation?.set?.(head.rotation.x, head.rotation.y, head.rotation.z);
    }

    const jaw = handle.joints.jaw;
    if (jaw) {
      const open = clip === 'attack' || clip === 'special'
        ? 0.34 * (0.5 + 0.5 * Math.sin(actionT * 5.6))
        : 0.08 * (0.5 + 0.5 * Math.sin(t * 2.3));
      jaw.rotation.x = open;
      jaw.object3D?.rotation?.set?.(jaw.rotation.x, jaw.rotation.y, jaw.rotation.z);
    }
    return true;
  };
}

export function buildCoastalCoralCrestSeaSerpentVisual(ctx = {}) {
  const form = ctx.look?.form || 'turquoise_rose';
  const pal = form === 'cerulean_amber' ? P_CERULEAN : P_TURQ;

  return buildLeviathanCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'slime_elemental',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: SERPENT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachSeaSerpentMotion,
    sculpt(part) {
      // 1. Massive S-coiled emerald-turquoise lower body + barnacle reef stone base + coral dorsal sail + aqua gill veins (4 draws)
      part('body_coil', 'root', [0, 12, 0], [-24, 0, -24], [24, 34, 24], 'scale', ({ sweep, ellipsoid, rod, box }) => {
        // Organic rounded reef rock & barnacle base mound tucked cleanly inside coils (minY === 0 at LOD0 & LOD1)
        ellipsoid(0, 1.4, -1.0, 12.2, 1.8, 11.2, (x, y, z) => (y <= 1 ? pal.reefDark(x, y, z) : pal.reefLight(x, y, z)), 'ashlar');
        box(-8, 0, -8, 8, 1, 6, pal.reefDark, 'ashlar');
        for (const [bx, bz, rx, rz, ry] of [
          [-9, 5, 4.4, 3.8, 2.9],
          [10, -7, 4.6, 4.0, 3.1],
          [-6, -11, 4.0, 3.6, 2.7],
          [7, 7, 3.6, 3.4, 2.5],
        ]) {
          ellipsoid(bx, 1.5, bz, rx, ry, rz, (x, y, z) => (y >= 3 ? pal.barnacle(x, y, z) : pal.reefDark(x, y, z)), 'ashlar');
        }

        // Heavy coiled turquoise-and-emerald serpent loop wrapping organically upward
        sweep(
          [
            { x: -13.5, y: 3.6, z: 7.5, rx: 4.8, ry: 3.6 },
            { x: -15.5, y: 4.4, z: -4.5, rx: 5.8, ry: 4.4 },
            { x: -5.5, y: 5.2, z: -14.0, rx: 6.8, ry: 5.0 },
            { x: 8.5, y: 6.2, z: -12.0, rx: 7.2, ry: 5.4 },
            { x: 14.5, y: 8.2, z: -1.5, rx: 7.4, ry: 5.8 },
            { x: 9.0, y: 12.2, z: 7.5, rx: 7.0, ry: 6.2 },
            { x: 0.0, y: 17.5, z: 5.0, rx: 6.8, ry: 6.4 },
            { x: 0.0, y: 24.5, z: 1.0, rx: 6.4, ry: 6.2 },
            { x: 0.0, y: 30.5, z: 2.5, rx: 6.0, ry: 5.8 },
          ],
          (x, y, z, _u, _v, info) => {
            const t = info?.t ?? 0;
            const ring = Math.floor(t * 20);
            const isBelly = z >= 5.5 && y >= 13 && Math.abs(x) <= 4.5;
            if (isBelly) return ring % 2 === 0 ? pal.scaleBelly(x, y, z) : pal.scaleEmerald(x, y, z);
            if (ring % 2 === 0) return pal.scaleEmerald(x, y, z);
            return hash3(x, y, z) > 0.6 ? pal.scaleDeep(x, y, z) : pal.scaleMid(x, y, z);
          },
          { capStart: true, capEnd: true },
        );

        // Curled ascending tail fluke rising boldly at the front-left coil edge
        rod(
          [
            [-13.5, 3.6, 7.5, 3.8],
            [-8.0, 3.8, 13.5, 3.0],
            [0.0, 6.2, 16.5, 2.4],
            [5.5, 11.2, 15.0, 1.9],
            [4.5, 15.0, 12.5, 1.4],
          ],
          (x, y, z, t) => (t > 0.68 ? pal.coralMid : pal.scaleDeep(x, y, z)),
          'scale',
        );
        // Rose-coral fan tip capping the curled tail
        ellipsoid(4.5, 15.5, 12.0, 1.6, 3.4, 3.2, pal.coralBright, 'glaze');

        // Sculpted rose-coral dorsal spines arching up the lower coil back
        const coilSpines = [
          [0, 15.5, -2.5, 0, 18.5, -8.5],
          [0, 21.5, -5.0, 0, 24.5, -11.5],
          [0, 27.5, -4.5, 0, 30.5, -10.5],
          [14.5, 12.0, -2.0, 18.5, 15.0, -3.5],
        ];
        for (const [x0, y0, z0, x1, y1, z1] of coilSpines) {
          rod([[x0, y0, z0, 2.0], [x1, y1, z1, 1.25]], (_x, _y, _z, t) => (t > 0.55 ? pal.coralBright : pal.coralMid), 'glaze');
        }

        // Bioluminescent pale-aqua flank rune spots glowing around lower coil curve
        for (const [gx, gy, gz] of [
          [-16, 4, -5],
          [-6, 5, -19],
          [12, 8, -12],
          [18, 9, -1],
          [-6, 22, 1],
          [4, 22, 1],
        ]) {
          const sx = Math.floor(gx / 2) * 2;
          const sy = Math.floor(gy / 2) * 2;
          const sz = Math.floor(gz / 2) * 2;
          box(sx, sy, sz, sx + 1, sy + 1, sz + 1, pal.aquaMid, 'emissive_rune');
        }
      });

      // 2. Soaring arched neck + broad rose-coral dorsal crest sail + glowing pale-aqua gill veins (3 draws)
      part('neck_crest', 'body_coil', [0, 30, 2], [-18, 26, -18], [18, 56, 14], 'scale', ({ sweep, rod, box }) => {
        sweep(
          [
            { x: 0, y: 29.0, z: 2.5, rx: 5.8, ry: 5.6 },
            { x: 0, y: 36.5, z: 0.5, rx: 5.4, ry: 5.2 },
            { x: 0, y: 44.0, z: 3.0, rx: 5.2, ry: 5.0 },
            { x: 0, y: 49.0, z: 6.5, rx: 5.0, ry: 4.8 },
          ],
          (x, y, z) => {
            if (z >= 4.5 && Math.abs(x) <= 3.6) return Math.floor(y / 3) % 2 === 0 ? pal.scaleBelly(x, y, z) : pal.scaleEmerald(x, y, z);
            return Math.floor(y / 3) % 2 === 0 ? pal.scaleMid(x, y, z) : pal.scaleDeep(x, y, z);
          },
          { capStart: true, capEnd: true },
        );

        // Sweeping broad rose-coral dorsal fin crest fan running vertically down the arched neck (3 vox thick)
        const crestSpines = [
          [[0, 32.0, -3.5, 2.0], [0, 34.5, -12.5, 1.4]],
          [[0, 38.0, -4.5, 2.1], [0, 41.5, -15.0, 1.4]],
          [[0, 44.0, -2.0, 2.2], [0, 49.5, -13.0, 1.5]],
          [[0, 48.0, 1.5, 2.1], [0, 54.0, -7.5, 1.4]],
        ];
        for (const sp of crestSpines) {
          rod(sp, (_x, _y, _z, t) => (t > 0.6 ? pal.coralBright : pal.coralMid), 'glaze');
        }
        // Translucent-look rose-coral webbing bridging between the spines
        box(-1, 33, -11, 1, 51, -2, (x, y, z) => (z <= -9 ? pal.coralBright(x, y, z) : pal.coralDeep(x, y, z)), 'glaze');

        // Flared lateral sea-serpent gill fins angled rearward cleanly behind snout whiskers
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 4.5, 42.0, 0.5, 2.0, 2.0, 2.4],
              [s * 10.0, 43.0, -3.5, 2.0, 2.2, 2.6],
              [s * 14.0, 41.5, -7.0, 1.6, 1.8, 2.2],
            ],
            (_x, _y, _z, t) => (t > 0.6 ? pal.coralBright : pal.coralMid),
            'glaze',
          );
          rod(
            [
              [s * 4.5, 36.5, -0.5, 1.8, 1.8, 2.2],
              [s * 9.5, 36.5, -4.0, 1.6, 1.8, 2.4],
            ],
            pal.coralDeep,
            'glaze',
          );
          // Glowing pale-aqua gill veins striping both neck flanks
          for (const gy of [36, 42, 46]) {
            box(s < 0 ? -7 : 5, gy, 0, s < 0 ? -6 : 6, gy + 1, 5, (x, y, z) => (z >= 4 ? pal.aquaCore : pal.aquaMid), 'emissive_rune');
          }
          // Glowing lateral gill-fin accent vein
          box(s < 0 ? -12 : 10, 42, -5, s < 0 ? -9 : 11, 43, -2, pal.aquaCore, 'emissive_rune');
        }
      });

      // 3. Whiskered draconic snout + swept coral horns + even-aligned luminous pale-aqua eyes (3 draws)
      part('head', 'neck_crest', [0, 48, 8], [-16, 42, -6], [16, 62, 30], 'scale', ({ sweep, rod, ellipsoid, stampEvenEye }) => {
        // Long aristocratic sea-dragon cranium & tapered snout
        sweep(
          [
            { x: 0, y: 48.0, z: 5.5, rx: 6.2, ry: 5.2 },
            { x: 0, y: 48.5, z: 12.0, rx: 6.6, ry: 5.0 },
            { x: 0, y: 47.6, z: 19.0, rx: 4.6, ry: 3.6 },
            { x: 0, y: 46.8, z: 24.5, rx: 3.4, ry: 2.8 },
          ],
          (x, y, z) => {
            if (y <= 45.2) return pal.scaleBelly(x, y, z);
            if (y >= 52.0 && Math.abs(x) <= 2.6) return pal.scaleEmerald(x, y, z);
            return Math.floor(z / 3) % 2 === 0 ? pal.scaleMid(x, y, z) : pal.scaleDeep(x, y, z);
          },
          { capStart: true, capEnd: true },
        );

        // Swept-back majestic rose-coral crown horns & cheek fins
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 4.2, 52.2, 9.5, 2.0],
              [s * 7.8, 56.5, 3.5, 1.7],
              [s * 9.5, 59.8, -2.5, 1.35],
            ],
            (_x, _y, _z, t) => (t > 0.6 ? pal.coralBright : pal.coralMid),
            'glaze',
          );
          // Secondary coral crown tine
          rod(
            [
              [s * 6.5, 54.5, 5.5, 1.4],
              [s * 10.5, 56.5, 3.5, 1.2],
            ],
            pal.coralBright,
            'glaze',
          );
          // Long sinuous coral-rose dragon whiskers/barbels sweeping from snout corners!
          rod(
            [
              [s * 3.4, 46.2, 22.8, 1.3],
              [s * 7.8, 45.2, 21.5, 1.2],
              [s * 11.8, 44.0, 17.5, 1.1],
              [s * 13.5, 45.6, 12.5, 1.0],
            ],
            (_x, _y, _z, t) => (t > 0.5 ? pal.coralBright : pal.coralMid),
            'glaze',
          );
          // Glowing pale-aqua even-aligned eyes (4x2x4, unmistakable at LOD0 & LOD1!)
          stampEvenEye(
            s < 0 ? -8 : 4,
            48,
            17,
            4,
            (ix, iy, _iz, isFront) => {
              if (isFront && iy === 0 && (ix === 1 || ix === 2)) return pal.eyePupil;
              if (isFront && iy === 1 && ix === (s < 0 ? 2 : 1)) return pal.aquaCore;
              if (isFront) return pal.aquaMid;
              return pal.aquaDeep;
            },
            'eye_luminous',
            4,
            2,
          );
          // Sculpted upper ivory canine fangs descending cleanly under snout lip
          ellipsoid(s * 2.4, 44.2, 22.0, 0.9, 1.6, 0.9, pal.ivoryFang, 'glaze');
        }
        // Central coral snout crest ridge
        rod([[0, 50.0, 19.5, 1.4], [0, 52.2, 23.0, 1.2]], pal.coralBright, 'glaze');
      });

      // 4. Articulated roaring lower dragon jaw with curved ivory fangs (2 draws: scale, glaze)
      part('jaw', 'head', [0, 44, 12], [-8, 39, 10], [8, 46, 26], 'scale', ({ rod, ellipsoid }) => {
        rod(
          [
            [0, 44.0, 12.5, 4.4, 2.2, 2.8],
            [0, 43.2, 18.0, 3.6, 1.9, 2.4],
            [0, 42.6, 22.8, 2.6, 1.5, 2.0],
          ],
          pal.scaleBelly,
          'scale',
        );
        // Curved lower ivory fangs + coral chin barbels
        for (const s of [-1, 1]) {
          ellipsoid(s * 2.0, 44.6, 21.8, 0.85, 1.5, 0.85, pal.ivoryFang, 'glaze');
          rod([[s * 1.8, 42.0, 21.5, 1.0], [s * 3.2, 39.8, 19.5, 0.9]], pal.coralMid, 'glaze');
        }
      });
    },
  });
}

export const ASSET_ENTRY = buildLeviathanCreatureEntry({
  id: ASSET_ID,
  name: '珊冠碧浪海蛟',
  nameEn: 'Coastal Coral-Crest Sea Serpent',
  lore: '盘踞于港湾礁群之间的翡翠长蛟。修长碧青鳞躯盘成巨环，玫瑰珊瑚背帆如烈焰高耸，垂须龙首吞吐潮雾，颈侧淡青鳃脉在暮色浪涛中幽幽明灭。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['coastal_saltmarsh_harbor', 'coastal_littoral'],
  tier: 4,
  rigCategory: 'slime_elemental',
  sizeTier: 'huge_coastal_serpent',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.748, y: 0, z: -0.816 }),
    max: Object.freeze({ x: 0.748, y: 2.074, z: 0.816 }),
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
      tag: 'coral_crest_sea_serpent_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.72, y: 0, z: -0.7 }),
        max: Object.freeze({ x: 0.72, y: 2.02, z: 0.9 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 12,
  tags: ['fauna', 'monster', 'coastal', 'sea_serpent', 'leviathan', 'coral', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 8,
    maxHp: 195,
    ac: 16,
    speed: 11.5,
    abilities: { STR: 19, DEX: 16, CON: 18, INT: 5, WIS: 13, CHA: 11 },
    actions: ['tidal_fang_snap', 'coral_gale_coil'],
    xpReward: 1550,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.42 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'gill_crest', parentBoneId: 'neck_crest', position: Object.freeze({ x: 0, y: 0.4, z: 0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#0c424d', eyelidHex: '#157d82' },
    mouth: { bone: 'head', lipHex: '#c9e0cf', backingHex: '#0c424d' },
    overlays: { eyeGlow01: 0.9, eyeGlowHex: '#6efce8' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'scale', secondary: 'glaze', fixed: 'emissive_rune' },
  buildVisual: buildCoastalCoralCrestSeaSerpentVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
