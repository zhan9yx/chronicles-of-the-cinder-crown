/**
 * @file src/content/packs/fauna/reef_and_abyssal_sea_fauna/crt_sea_reef_plated_crocodilian.js
 * Reef Plated Crocodilian (`crt_sea_reef_plated_crocodilian`).
 * Biome: `mistfen_willow_mire` (vs = 0.032m).
 *
 * Low-slung armored estuarine crocodile (`quadruped`, 8 solid bones + root,
 * 14 drawCalls):
 * - Broad muscular moss-olive barrel (`torso`: `scale`) armored with
 *   interlocking raised bronze dorsal osteoderm scute rows (`brass`).
 * - Broad flattened crocodilian skull (`head`) with heavy armored brow ridges,
 *   bronze temporal shield crests (`brass`), flared upturned nostril boss,
 *   interlocking jagged ivory upper teeth (`glaze`), and fierce glowing amber
 *   slit eyes (`emissive_rune`).
 * - Articulated lower mandible (`jaw`) lined with bold upturned ivory fangs
 *   (`glaze`).
 * - Long sweeping S-curved estuarine tail (`tail`) transitioning from double
 *   bronze dorsal scutes into a tall serrated paddle keel (`scale`, `brass`).
 * - Four clawed webbed sprawling reptilian legs (`leg_FL/FR/BL/BR`: `scale`)
 *   grounded flat 3 vox thick at y = 0..2 (`minY === 0` at LOD0 & LOD1).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildSeaFaunaCreatureEntry,
  buildSeaFaunaCreatureRig,
  hash3,
} from './seaFaunaRigKit.js';

export const ASSET_ID = 'crt_sea_reef_plated_crocodilian';
export const BIOME_ID = 'mistfen_willow_mire';
export const POLITY_ID = 'neutral_mistfen_apothecary_coven';
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['scale', 'brass', 'glaze', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'crocodilian_apex',
  archetype: 'armored_quadruped',
  intelligenceTier: 'Instinct',
  dignityTier: 'EstuarineApexPredator',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.86,
  moodTint: Object.freeze([1.0, 0.72, 0.14]),
});

// Relative to `head` pivot [0, 9, 15]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.256, 0.096, 0.160]),
      max: Object.freeze([-0.128, 0.160, 0.288]),
    }),
    center: Object.freeze([-0.192, 0.128, 0.224]),
    facing: Object.freeze([-0.46, 0.22, 0.86]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#ffaa1d',
    eyelidHex: '#2c3d28',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.128, 0.096, 0.160]),
      max: Object.freeze([0.256, 0.160, 0.288]),
    }),
    center: Object.freeze([0.192, 0.128, 0.224]),
    facing: Object.freeze([0.46, 0.22, 0.86]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#ffaa1d',
    eyelidHex: '#2c3d28',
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
  attackStyle: 'tail_whip',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.88,
  sway: 0.032,
  lateral: 0.024,
  counter: 0.038,
  tailLag: 0.6,
  breathHz: 0.34,
  breath: 0.012,
  curiosity: 0.18,
  windup: 0.42,
  strike: 0.18,
  recovery: 0.46,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'croc_moss_bronze',
    look: Object.freeze({ form: 'moss_bronze', biome: BIOME_ID }),
    summaryZh: '苔青铜甲礁鳄：苔藓橄榄鳞躯、互锁古铜脊甲、锯齿象牙巨吻与炽琥珀竖瞳',
  }),
  Object.freeze({
    id: 'croc_jade_verdigris',
    look: Object.freeze({ form: 'jade_verdigris', biome: BIOME_ID }),
    summaryZh: '碧沼铜锈礁鳄：深潭翡翠鳄皮、青绿锈金背甲、苍骨利齿与烈金竖瞳',
  }),
]);

const P_MOSS = Object.freeze({
  hideDeep: paint('scale', 0x22301d, { variance: 0.05 }),
  hideMid: paint('scale', 0x3b5230, { variance: 0.06 }),
  hideLit: paint('scale', 0x5c7542, { variance: 0.05 }),
  bellyScute: paint('scale', 0xb3a87b, { variance: 0.04 }),
  bellyShade: paint('scale', 0x857c56, { variance: 0.04 }),
  clawIvory: paint('scale', 0xd6cab0, { variance: 0.03 }),
  bronzeDeep: paint('metal', 0x5e4120, { variance: 0.05 }),
  bronzeMid: paint('metal', 0x946831, { variance: 0.05 }),
  bronzeLit: paint('metal', 0xc9964f, { variance: 0.04 }),
  toothIvory: paint('glaze', 0xf0e8d5, { variance: 0.03 }),
  toothRoot: paint('glaze', 0xc2b293, { variance: 0.04 }),
  eyeCore: 0xfff5bd,
  eyeAmber: 0xffa81c,
  eyeRim: 0xb8520b,
  eyePupil: 0x1a0c04,
});

const P_JADE = Object.freeze({
  ...P_MOSS,
  hideDeep: paint('scale', 0x182b27, { variance: 0.05 }),
  hideMid: paint('scale', 0x2a5248, { variance: 0.06 }),
  hideLit: paint('scale', 0x457d6a, { variance: 0.05 }),
  bronzeDeep: paint('metal', 0x355748, { variance: 0.05 }),
  bronzeMid: paint('metal', 0x5c8c72, { variance: 0.05 }),
  bronzeLit: paint('metal', 0x96b888, { variance: 0.04 }),
  eyeAmber: 0xffbe2b,
});

const CROC_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.08, 0.08], ry: [-0.18, 0.18], rz: [-0.08, 0.08], bend: 0.22 }),
  head: jointLimits('head', false, { rx: [-0.22, 0.24], ry: [-0.32, 0.32], rz: [-0.12, 0.12], bend: 0.38 }),
  jaw: jointLimits('jaw', false, { rx: [-0.06, 0.50], ry: [-0.06, 0.06], rz: [-0.05, 0.05], bend: 0.52 }),
  tail: jointLimits('tail', false, { rx: [-0.14, 0.16], ry: [-0.46, 0.46], rz: [-0.12, 0.12], bend: 0.52 }),
  leg_FL: jointLimits('limb', false, { rx: [-0.30, 0.30], ry: [-0.18, 0.18], rz: [-0.14, 0.14], bend: 0.38 }),
  leg_FR: jointLimits('limb', false, { rx: [-0.30, 0.30], ry: [-0.18, 0.18], rz: [-0.14, 0.14], bend: 0.38 }),
  leg_BL: jointLimits('limb', false, { rx: [-0.30, 0.30], ry: [-0.18, 0.18], rz: [-0.14, 0.14], bend: 0.38 }),
  leg_BR: jointLimits('limb', false, { rx: [-0.30, 0.30], ry: [-0.18, 0.18], rz: [-0.14, 0.14], bend: 0.38 }),
});

function attachCrocMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const breath = Math.sin(t * 1.5);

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
        const pace = clip === 'run' ? 4.4 : clip === 'prowl' ? 1.8 : 2.5;
        const sw = Math.sin(t * pace + (isLeft === isFront ? 0 : Math.PI));
        if (name === 'torso') { r.y = 0.08 * Math.sin(t * pace); p.y = b.y + VS * 0.2 * Math.abs(Math.sin(t * pace)); }
        else if (name.startsWith('leg_')) r.x = (clip === 'run' ? 0.26 : 0.18) * sw;
        else if (name === 'tail') r.y = 0.32 * Math.sin(t * pace - 0.8);
        else if (name === 'head') r.y = -0.09 * Math.sin(t * pace);
      } else if (clip === 'attack' || clip === 'special') {
        const whip = Math.sin(actionT * 5.2);
        if (name === 'torso') r.y = -0.14 * whip;
        else if (name === 'tail') r.y = 0.44 * whip;
        else if (name === 'jaw') r.x = 0.28 * (0.5 + 0.5 * Math.sin(actionT * 4.8));
        else if (name === 'head') r.y = 0.18 * whip;
      } else if (clip === 'attack_bite' || clip === 'roar') {
        const snap = Math.max(0, Math.sin(actionT * 5.8));
        if (name === 'head') r.x = -0.16 * snap;
        else if (name === 'jaw') r.x = 0.44 * snap;
        else if (name === 'tail') r.y = 0.24 * Math.sin(actionT * 4.2);
      } else if (clip === 'hit_flinch' || clip === 'stagger') {
        if (name === 'torso') r.z = 0.06 * Math.sin(actionT * 6.5);
        else if (name === 'head') r.y = 0.16 * Math.sin(actionT * 7.0);
      } else if (clip === 'death') {
        const e = Math.min(1, Math.max(0, actionT / 0.9));
        if (name === 'torso') r.z = 0.06 * e;
        else if (name === 'jaw') r.x = 0.30 * e;
        else if (name === 'tail') r.y = 0.22 * e;
      } else {
        if (name === 'head') { r.x = 0.025 * breath; r.y = 0.07 * Math.sin(t * 0.9); }
        else if (name === 'jaw') r.x = 0.06 * (0.5 + 0.5 * breath);
        else if (name === 'tail') r.y = 0.16 * Math.sin(t * 1.15);
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildReefPlatedCrocodilianVisual(ctx = {}) {
  const form = ctx.look?.form || 'moss_bronze';
  const pal = form === 'jade_verdigris' ? P_JADE : P_MOSS;

  return buildSeaFaunaCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: CROC_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachCrocMotion,
    sculpt(part) {
      // 1. Low-slung moss-olive barrel with interlocking bronze dorsal osteoderm scutes (2 draws: scale, brass)
      part('torso', 'root', [0, 9, 0], [-14, 3, -18], [13, 20, 18], 'scale', ({ sweep, ellipsoid, box }) => {
        sweep(
          [
            { x: -0.5, y: 8.6, z: -16.5, rx: 8.2, ry: 5.2 },
            { x: -0.5, y: 9.2, z: -8.0, rx: 10.6, ry: 6.2 },
            { x: -0.5, y: 9.6, z: 2.0, rx: 11.4, ry: 6.4 },
            { x: -0.5, y: 9.6, z: 11.0, rx: 9.8, ry: 5.8 },
            { x: -0.5, y: 9.2, z: 16.5, rx: 7.8, ry: 5.0 },
          ],
          (x, y, z) => {
            if (y <= 5.8) {
              return Math.floor(z / 3) % 2 === 0 ? pal.bellyScute(x, y, z) : pal.bellyShade(x, y, z);
            }
            const band = Math.floor(z / 4) % 2;
            const n = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 11);
            if (y >= 13.0 && n > 0.65) return pal.hideLit(x, y, z);
            return band === 0 ? pal.hideMid(x, y, z) : pal.hideDeep(x, y, z);
          },
          { capStart: true, capEnd: true },
        );

        // Interlocking raised bronze osteoderm scute rows separated by moss-olive hide channels for crisp LOD1 read!
        for (let z = -12; z <= 12; z += 6) {
          const widthFactor = 1.0 - Math.pow(z / 17.5, 2) * 0.30;
          for (const xFrac of [-0.72, -0.22, 0.22, 0.72]) {
            const sx = -0.5 + xFrac * 9.0 * widthFactor;
            const ridgeH = Math.abs(xFrac) < 0.3 ? 3.2 : 2.6;
            const sy = 15.0 - Math.abs(xFrac) * 2.4;
            ellipsoid(sx, sy, z, 1.85, ridgeH, 1.9, (_x, y) => (
              y >= sy + ridgeH * 0.45 ? pal.bronzeLit : y >= sy ? pal.bronzeMid : pal.bronzeDeep
            ), 'brass');
          }
          // Lateral flank bronze buckle armor studs linking flanks seamlessly
          for (const s of [-1, 1]) {
            const ax = s < 0 ? -Math.round(10.0 * widthFactor) : Math.round(7.0 * widthFactor);
            box(ax, 10, z - 1, ax + 1, 12, z + 1, pal.bronzeMid, 'brass');
          }
        }
        // Broad neck-guard bronze collar shield
        ellipsoid(-0.5, 14.2, 13.5, 5.8, 2.3, 2.6, (_x, y) => (y >= 15.5 ? pal.bronzeLit : pal.bronzeMid), 'brass');
      });

      // 2. Heavy armored crocodilian skull + jagged ivory upper teeth + bronze crests + glowing amber slit eyes (4 draws)
      part('head', 'torso', [0, 9, 15], [-12, 5, 11], [11, 19, 41], 'scale', ({ sweep, ellipsoid, box, rod, stampEvenEye }) => {
        // Broad armored hind-skull cranial table centered at x=-0.5
        ellipsoid(-0.5, 10.6, 18.0, 8.8, 4.4, 6.6, (x, y, z) => (
          y >= 13.2 ? pal.hideLit(x, y, z) : Math.floor((x + 0.5) / 3) % 2 === 0 ? pal.hideMid(x, y, z) : pal.hideDeep(x, y, z)
        ), 'scale');

        // Long broad flattened upper snout tapering toward rounded flared nostril boss
        sweep(
          [
            { x: -0.5, y: 9.8, z: 21.0, rx: 7.4, ry: 3.1 },
            { x: -0.5, y: 9.4, z: 27.5, rx: 5.8, ry: 2.6 },
            { x: -0.5, y: 9.2, z: 33.5, rx: 4.8, ry: 2.3 },
            { x: -0.5, y: 9.6, z: 38.0, rx: 4.4, ry: 2.6 },
          ],
          (x, y, z) => {
            if (y <= 7.8) return pal.hideDeep(x, y, z);
            return z > 35 && y >= 11 ? pal.hideLit(x, y, z) : pal.hideMid(x, y, z);
          },
          { capStart: true, capEnd: true },
        );

        // Raised twin nostril bosses at snout apex
        for (const s of [-1, 1]) {
          ellipsoid(-0.5 + s * 2.2, 11.4, 37.8, 1.5, 1.4, 1.7, pal.hideLit, 'scale');
        }

        // Bronze cranial armor shield plates & temporal horn crests
        for (const s of [-1, 1]) {
          rod(
            [
              [-0.5 + s * 4.5, 13.8, 14.5, 2.0, 1.6, 2.0],
              [-0.5 + s * 6.2, 14.5, 17.8, 1.8, 1.6, 1.8],
              [-0.5 + s * 5.2, 13.6, 22.0, 1.6, 1.4, 1.6],
            ],
            (_x, _y, _z, t) => (t < 0.5 ? pal.bronzeLit : pal.bronzeMid),
            'brass',
          );
        }
        // Central bronze nasal ridge keel running straight down the snout bridge
        for (let z = 20; z <= 34; z += 4) {
          box(-2, 12, z, 1, 13, z + 2, pal.bronzeMid, 'brass');
        }

        // Heavy protruding turret brow sockets cradling fierce amber slit eyes
        for (const s of [-1, 1]) {
          ellipsoid(-0.5 + s * 5.2, 12.6, 20.5, 3.2, 2.6, 3.0, pal.hideDeep, 'scale');
          // Raised brow crest strictly >= 2 vox above eye row y=12..13
          box(s < 0 ? -8 : 3, 15, 18, s < 0 ? -4 : 7, 16, 22, pal.bronzeLit, 'brass');
        }

        // Jagged ivory upper fangs interlocking downward along both snout flanks
        for (const [fz, fx, len] of [
          [24, 5.8, 2.4],
          [28, 5.2, 3.2],
          [32, 4.4, 2.6],
          [36, 3.8, 3.0],
        ]) {
          for (const s of [-1, 1]) {
            rod(
              [
                [-0.5 + s * fx, 8.2, fz, 1.1, 1.1, 1.1],
                [-0.5 + s * fx, 8.2 - len, fz, 0.72, 0.9, 0.72],
              ],
              (_x, _y, _z, t) => (t > 0.3 ? pal.toothIvory : pal.toothRoot),
              'glaze',
            );
          }
        }

        // Stamp symmetric even-aligned glowing amber slit eyes LAST (4x2x4, exact L/R parity!)
        for (const s of [-1, 1]) {
          stampEvenEye(
            s < 0 ? -8 : 4,
            12,
            23,
            4,
            (ix, iy, _iz, isFront) => {
              if (isFront && iy === 1) return ix === (s < 0 ? 2 : 1) ? pal.eyeCore : pal.eyeAmber;
              if (isFront && iy === 0 && (ix === (s < 0 ? 1 : 2))) return pal.eyePupil;
              if (isFront) return pal.eyeAmber;
              return pal.eyeAmber;
            },
            'eye_luminous',
            4,
            2,
          );
        }
      });

      // 3. Articulated lower mandible studded with upturned jagged ivory fangs (2 draws: scale, glaze)
      part('jaw', 'head', [0, 6, 16], [-8, 3, 14], [7, 10, 39], 'scale', ({ sweep, rod }) => {
        sweep(
          [
            { x: -0.5, y: 6.2, z: 16.0, rx: 6.6, ry: 2.0 },
            { x: -0.5, y: 5.8, z: 22.5, rx: 5.8, ry: 1.9 },
            { x: -0.5, y: 5.6, z: 29.5, rx: 4.6, ry: 1.8 },
            { x: -0.5, y: 5.8, z: 36.2, rx: 3.6, ry: 1.7 },
          ],
          (x, y, z) => (y <= 5.0 ? pal.bellyScute(x, y, z) : pal.hideMid(x, y, z)),
          { capStart: true, capEnd: true },
        );
        for (const [fz, fx, len] of [
          [26, 4.8, 2.6],
          [30, 4.1, 2.8],
          [34, 3.4, 2.6],
        ]) {
          for (const s of [-1, 1]) {
            rod(
              [
                [-0.5 + s * fx, 6.8, fz, 1.0, 1.0, 1.0],
                [-0.5 + s * fx, 6.8 + len, fz, 0.72, 0.85, 0.72],
              ],
              pal.toothIvory,
              'glaze',
            );
          }
        }
      });

      // 4. Sweeping S-curved armored estuarine tail with double->single bronze osteoderm paddle keel (2 draws: scale, brass)
      part('tail', 'torso', [0, 8, -15], [-16, 2, -48], [15, 20, -12], 'scale', ({ sweep, rod }) => {
        sweep(
          [
            { x: -0.5, y: 8.2, z: -14.5, rx: 7.4, ry: 4.8 },
            { x: -2.0, y: 7.4, z: -22.5, rx: 5.6, ry: 4.6 },
            { x: -5.2, y: 6.8, z: -30.5, rx: 3.8, ry: 4.8 },
            { x: -8.6, y: 7.6, z: -38.0, rx: 2.6, ry: 5.0 },
            { x: -10.8, y: 9.2, z: -44.8, rx: 1.8, ry: 3.6 },
          ],
          (x, y, z) => {
            if (y <= 5.0) return pal.bellyScute(x, y, z);
            return Math.floor(z / 4) % 2 === 0 ? pal.hideMid(x, y, z) : pal.hideDeep(x, y, z);
          },
          { capStart: true, capEnd: true },
        );

        // Sawtooth double-row bronze tail scutes merging into tall single rudder blade
        const scutePts = [
          [-0.5, 13.0, -17.0, 2.8],
          [-2.0, 12.2, -23.0, 2.4],
          [-5.2, 12.0, -29.5, 2.0],
          [-8.4, 13.0, -36.5, 1.5],
          [-10.4, 13.4, -42.5, 1.2],
        ];
        for (let i = 0; i < scutePts.length; i += 1) {
          const [cx, cy, cz, spread] = scutePts[i];
          if (i < 2) {
            for (const s of [-1, 1]) {
              rod(
                [
                  [cx + s * spread, cy - 1.2, cz, 1.4, 1.4, 1.6],
                  [cx + s * spread, cy + 2.6, cz - 1.0, 0.9, 1.2, 1.0],
                ],
                (_x, _y, _z, t) => (t > 0.5 ? pal.bronzeLit : pal.bronzeMid),
                'brass',
              );
            }
          } else {
            rod(
              [
                [cx, cy - 1.2, cz, 1.4, 1.5, 1.8],
                [cx, cy + 3.4, cz - 1.2, 0.95, 1.3, 1.1],
              ],
              (_x, _y, _z, t) => (t > 0.4 ? pal.bronzeLit : pal.bronzeMid),
              'brass',
            );
          }
        }
      });

      // 5-8. Four wide sprawling muscular webbed clawed reptilian legs grounded 3 vox thick at y = 0..2, aligned to even LOD1 pairs (1 draw each: scale)
      for (const [legName, s, zBase] of [
        ['leg_FL', -1, 10],
        ['leg_FR', 1, 10],
        ['leg_BL', -1, -11],
        ['leg_BR', 1, -11],
      ]) {
        const xHip = -0.5 + s * 9.5;
        const xKnee = -0.5 + s * 15.0;
        const xFoot = -0.5 + s * 17.5;
        const zFoot = zBase + (zBase > 0 ? 4.0 : -3.0);
        // Align outer grid X edges precisely to even-pair boundary (-22 on L, +21 on R) -> 0.00% LOD0->LOD1 drift!
        const xLo = s < 0 ? -22 : 4;
        const xHi = s < 0 ? -5 : 21;
        part(legName, 'torso', [s * 9, 9, zBase], [xLo, 0, zFoot - 6], [xHi, 14, zFoot + 8], 'scale', ({ rod, ellipsoid, box }) => {
          rod(
            [
              [xHip, 9.2, zBase, 3.8, 3.4, 3.8],
              [xKnee, 6.2, zBase + (zBase > 0 ? 1.8 : -1.2), 3.4, 3.0, 3.4],
              [xFoot, 2.2, zFoot, 3.6, 2.2, 3.8],
            ],
            (x, y, z) => (y <= 3 ? pal.hideDeep(x, y, z) : Math.floor(y / 2) % 2 === 0 ? pal.hideMid(x, y, z) : pal.hideLit(x, y, z)),
            'scale',
          );
          // Broad webbed estuarine paddle foot grounded flat y = 0..2
          ellipsoid(xFoot, 1.5, zFoot, 4.0, 1.9, 4.2, pal.hideDeep, 'scale');
          box(s < 0 ? -22 : 14, 0, zFoot - 3, s < 0 ? -15 : 21, 2, zFoot + 3, pal.hideDeep, 'scale');
          // Three curved ivory claws splayed forward
          for (const dx of [-2.4, 0, 2.4]) {
            rod(
              [
                [xFoot + dx, 1.4, zFoot + 2.8, 1.0, 1.0, 1.2],
                [xFoot + dx, 0.9, zFoot + 5.2, 0.78, 0.85, 0.95],
              ],
              pal.clawIvory,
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
  name: '苔青铜甲礁鳄',
  nameEn: 'Reef Plated Crocodilian',
  lore: '潜伏于迷雾柳沼与入海河口礁滩的披甲巨鳄。低矮厚实的苔绿鳞甲上覆满互锁古铜脊板，锯齿长吻与宽蹼利爪蓄势待发，琥珀竖瞳在昏暗泥泽中熠熠生辉。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['mistfen_willow_mire', 'coastal_saltmarsh_harbor'],
  tier: 3,
  rigCategory: 'quadruped',
  sizeTier: 'large_estuarine_predator',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.704, y: 0, z: -1.392 }),
    max: Object.freeze({ x: 0.704, y: 0.576, z: 1.392 }),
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
      tag: 'reef_plated_crocodilian_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.704, y: 0, z: -1.392 }),
        max: Object.freeze({ x: 0.704, y: 0.576, z: 1.392 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'estuarine', 'aquatic', 'crocodilian', 'armored', 'quadruped', BIOME_ID, POLITY_ID],
  discoveryMeta: Object.freeze({
    schemaVersion: 1,
    rarityTier: 3,
    provenanceEligible: true,
    familyId: 'fam_sea_reef_crocodilian',
    variantId: 'croc_moss_bronze',
    biomeTags: Object.freeze(['mistfen_willow_mire', 'coastal_saltmarsh_harbor']),
    climateTags: Object.freeze(['wetland', 'estuarine']),
    cultureTags: Object.freeze([POLITY_ID]),
    sourceEventTags: Object.freeze(['estuary_ambush_sighting']),
  }),
  combatStats: {
    level: 7,
    maxHp: 175,
    ac: 16,
    speed: 9.0,
    abilities: { STR: 19, DEX: 12, CON: 18, INT: 2, WIS: 12, CHA: 5 },
    actions: ['tail_lash', 'armored_death_roll'],
    xpReward: 1200,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.12, z: 0.44 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'back', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.30, z: 0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#22301d', eyelidHex: '#3b5230' },
    mouth: { bone: 'head', lipHex: '#f0e8d5', backingHex: '#22301d' },
    overlays: { eyeGlow01: 0.86, eyeGlowHex: '#ffaa1d' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 22, primary: 'scale', secondary: 'brass', fixed: 'glaze' },
  buildVisual: buildReefPlatedCrocodilianVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
