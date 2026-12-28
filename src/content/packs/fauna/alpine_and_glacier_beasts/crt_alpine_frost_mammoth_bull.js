/**
 * @file src/content/packs/fauna/alpine_and_glacier_beasts/crt_alpine_frost_mammoth_bull.js
 * Alpine Frost Mammoth Bull (`crt_alpine_frost_mammoth_bull`).
 * Biomes: `alpine_snowpeak`, `marches_ironthorn` (vs = 0.035m).
 *
 * Towering shaggy wooly alpine mammoth (`quadruped`, 8 bones, 12 drawCalls):
 * - Massive high-domed wooly torso wrapped in layered deep-umber, chestnut, and
 *   russet fur skirt locks (`fur`) beneath a wind-drifted alpine `snow` mantle.
 * - High-domed shaggy cranium with modest rounded ears, snow-dusted topknot,
 *   symmetric amber-gold `eye_cornea` eyes, and sweeping curved 3-4 vox thick
 *   aged-ivory tusks (`glaze`).
 * - Independently articulated muscular ringed `trunk` curving downward, forward,
 *   and curling upward into a dual-lobe grasping tip.
 * - Heavy elephantine pillar legs with flared grounded footpads and contrasting
 *   ivory front toenails (`fur`, y = 0..2 flat grounded).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildAlpineBeastEntry,
  buildAlpineBeastRig,
  hash3,
} from './alpineBeastsRigKit.js';

export const ASSET_ID = 'crt_alpine_frost_mammoth_bull';
export const BIOME_ID = 'alpine_snowpeak';
export const POLITY_ID = 'marches_ironthorn';
export const VOXEL_SIZE_METERS = 0.035;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'glaze', 'snow', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'proboscidean_megafauna',
  archetype: 'heavy_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'AlpineMegafaunaBull',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.92, 0.68, 0.24]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.385, 0.21, 0.175]),
      max: Object.freeze([-0.245, 0.35, 0.315]),
    }),
    center: Object.freeze([-0.315, 0.28, 0.245]),
    facing: Object.freeze([-0.86, 0, 0.5]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#d99a32',
    eyelidHex: '#4a301e',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.245, 0.21, 0.175]),
      max: Object.freeze([0.385, 0.35, 0.315]),
    }),
    center: Object.freeze([0.315, 0.28, 0.245]),
    facing: Object.freeze([0.86, 0, 0.5]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#d99a32',
    eyelidHex: '#4a301e',
    nocturnal: false,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'roar',
  'graze',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'tusk_gore',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.72,
  sway: 0.022,
  lateral: 0.012,
  counter: 0.02,
  tailLag: 0.65,
  crestLag: 0.2,
  breathHz: 0.28,
  breath: 0.01,
  curiosity: 0.18,
  windup: 0.48,
  strike: 0.2,
  recovery: 0.56,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'mammoth_umber_frost_bull',
    look: Object.freeze({ form: 'umber_frost', biome: BIOME_ID }),
    summaryZh: '霜岭巨牙猛犸公牛：浓褐长绒披毛、雪冠驼峰与双弧象牙巨獠',
  }),
  Object.freeze({
    id: 'mammoth_russet_ironthorn',
    look: Object.freeze({ form: 'russet_ironthorn', biome: POLITY_ID }),
    summaryZh: '赤绒铁棘猛犸公牛：锈褐厚毛、薄霜脊披与暖金苍古长獠',
  }),
]);

const P_UMBER = Object.freeze({
  furAbyss: paint('fur', 0x261810, { variance: 0.06 }),
  furDeep: paint('fur', 0x3b2416, { variance: 0.06 }),
  furMain: paint('fur', 0x5c3a24, { variance: 0.06 }),
  furRusset: paint('fur', 0x7c4e2e, { variance: 0.06 }),
  furWarm: paint('fur', 0x996942, { variance: 0.05 }),
  furFrost: paint('fur', 0xbab4ab, { variance: 0.04 }),
  snowLit: paint('plaster', 0xeaf0f5, { variance: 0.03 }),
  snowShade: paint('plaster', 0xcad6e3, { variance: 0.04 }),
  tuskRoot: paint('glaze', 0x9e8b6a, { variance: 0.04 }),
  tuskMid: paint('glaze', 0xd6c7a5, { variance: 0.03 }),
  tuskTip: paint('glaze', 0xf0e9d8, { variance: 0.02 }),
  hoofPad: paint('fur', 0x2b211b, { variance: 0.04 }),
  nailIvory: 0xd4c7ae,
  eyeIris: 0xd99a32,
  eyePupil: 0x1a110a,
  eyeGlint: 0xfff3cf,
});

const P_RUSSET = Object.freeze({
  ...P_UMBER,
  furAbyss: paint('fur', 0x2b150e, { variance: 0.06 }),
  furDeep: paint('fur', 0x4a2315, { variance: 0.06 }),
  furMain: paint('fur', 0x753920, { variance: 0.06 }),
  furRusset: paint('fur', 0x99502a, { variance: 0.06 }),
  furWarm: paint('fur', 0xb57242, { variance: 0.05 }),
  snowLit: paint('plaster', 0xe2e9ef, { variance: 0.03 }),
});

const MAMMOTH_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.08, 0.08], bend: 0.24 }),
  head: jointLimits('head', false, { rx: [-0.32, 0.36], ry: [-0.34, 0.34], rz: [-0.16, 0.16], bend: 0.45 }),
  trunk: jointLimits('tail', false, { rx: [-0.55, 0.55], ry: [-0.42, 0.42], rz: [-0.24, 0.24], bend: 0.65 }),
  tail: jointLimits('tail', false, { rx: [-0.28, 0.32], ry: [-0.38, 0.38], rz: [-0.18, 0.18], bend: 0.48 }),
});

function buildMammothProfile() {
  return anatomicalProfile([
    { z: -28, cy: 36.0, rx: 10.5, ryTop: 10.5, ryBot: 10.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -18, cy: 39.0, rx: 16.0, ryTop: 14.0, ryBot: 15.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -4, cy: 40.5, rx: 17.5, ryTop: 16.5, ryBot: 16.0, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 10, cy: 44.0, rx: 18.0, ryTop: 18.0, ryBot: 17.5, station: ANATOMY_STATIONS.withers_crest },
    { z: 22, cy: 45.0, rx: 14.5, ryTop: 14.5, ryBot: 14.5, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawMammothHoof(point, cylinderY, cx, cz, pal, front) {
  cylinderY(cx, 0, 5, cz, front ? 6.1 : 5.6, front ? 5.2 : 4.9, (x, y, z) => (
    y <= 1 ? pal.hoofPad(x, y, z) : pal.furAbyss(x, y, z)
  ), 'fur');
  // Four distinct ivory-bone front toenails along the front rim (y = 0..2)
  const nails = [-3.6, -1.2, 1.2, 3.6];
  for (const nx of nails) {
    const nz = cz + (front ? 5.6 : 5.0) - Math.abs(nx) * 0.25;
    for (let y = 0; y <= 2; y += 1) {
      point(cx + nx, y, nz, pal.nailIvory, 'fur');
      point(cx + nx, y, nz + 0.6, pal.nailIvory, 'fur');
      point(cx + nx + (nx < 0 ? 1 : -1), y, nz, pal.nailIvory, 'fur');
    }
  }
}

function drawSweepingTusk(rod, s, pal) {
  rod(
    [
      [s * 6.5, 42.0, 27.0, 3.05],
      [s * 10.5, 34.0, 32.5, 2.75],
      [s * 15.8, 26.5, 39.5, 2.5],
      [s * 21.0, 25.0, 47.0, 2.25],
      [s * 22.4, 32.0, 53.0, 2.05],
      [s * 18.8, 41.5, 55.2, 1.85],
      [s * 13.8, 48.0, 53.2, 1.6],
    ],
    (_x, _y, _z, t) => {
      if (t < 0.16) return pal.tuskRoot;
      if (t > 0.72) return pal.tuskTip;
      return pal.tuskMid;
    },
    'glaze',
  );
}

function attachMammothMotion(handle) {
  const baseAnimate = handle.animate?.bind(handle);
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    if (baseAnimate) baseAnimate(t, rawClip, params);
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const breath = Math.sin(t * 1.6);

    const trunk = handle.joints.trunk;
    const head = handle.joints.head;
    const torso = handle.joints.torso;
    const tail = handle.joints.tail;
    if (trunk) {
      trunk.rotation.x = 0;
      trunk.rotation.y = 0;
      trunk.rotation.z = 0;
      if (clip === 'roar' || clip === 'special') {
        trunk.rotation.x = -0.52 + 0.08 * Math.sin(actionT * 5.2);
        trunk.rotation.y = 0.18 * Math.sin(actionT * 2.8);
      } else if (clip === 'graze') {
        trunk.rotation.x = 0.28 + 0.08 * Math.sin(t * 2.0);
        trunk.rotation.y = 0.24 * Math.sin(t * 1.2);
      } else if (clip === 'attack' || clip === 'attack_charge') {
        trunk.rotation.x = -0.38 * Math.sin(actionT * 4.5);
        trunk.rotation.y = 0.22 * Math.cos(actionT * 4.5);
      } else if (clip === 'sleep') {
        trunk.rotation.x = 0.2;
      } else {
        trunk.rotation.x = 0.08 * Math.sin(t * 1.3);
        trunk.rotation.y = 0.18 * Math.sin(t * 0.9);
        trunk.rotation.z = 0.06 * Math.cos(t * 0.9);
      }
      trunk.object3D?.rotation?.set?.(trunk.rotation.x, trunk.rotation.y, trunk.rotation.z);
    }
    if (head && torso) {
      if (clip === 'roar' || clip === 'special') {
        head.rotation.x = -0.24 + 0.05 * Math.sin(actionT * 4.8);
        torso.rotation.x = -0.06;
      } else if (clip === 'graze') {
        torso.rotation.x = 0;
        head.rotation.x = 0.3 + 0.04 * breath;
      } else if (clip === 'idle' || clip === 'guard') {
        head.rotation.y = 0.1 * Math.sin(t * 0.7);
        head.rotation.x = 0.03 * breath;
      }
      head.object3D?.rotation?.set?.(head.rotation.x, head.rotation.y, head.rotation.z);
      torso.object3D?.rotation?.set?.(torso.rotation.x, torso.rotation.y, torso.rotation.z);
    }
    if (tail && clip !== 'death') {
      tail.rotation.y = 0.18 * Math.sin(t * 1.9);
      tail.object3D?.rotation?.set?.(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    }
    return true;
  };
}

export function buildAlpineFrostMammothBullVisual(ctx = {}) {
  const form = ctx.look?.form || 'umber_frost';
  const pal = form === 'russet_ironthorn' ? P_RUSSET : P_UMBER;
  const profile = buildMammothProfile();

  return buildAlpineBeastRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: MAMMOTH_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachMammothMotion,
    sculpt(part) {
      // 1. Massive high-shouldered wooly torso + flush continuous snow-dusted dorsal coat + lush shaggy skirt (2 draws)
      part('torso', 'root', [0, 38, 0], [-22, 14, -32], [22, 68, 26], 'fur', ({ loft, ellipsoid, rod }) => {
        loft(
          profile,
          -27,
          21,
          (x, y, z, v) => {
            const clump = Math.sin(z * 0.34 + x * 0.25) * 0.5 + 0.5;
            // Flush continuous alpine snow dusting draped organically over the top fur contour (no stacked discs!)
            const driftEdge = 0.62 + Math.sin(z * 0.24) * 0.08 + Math.cos(x * 0.32) * 0.06;
            if (v > driftEdge && z >= -22 && z <= 18 && Math.abs(x) <= 11.5) {
              return { color: v > driftEdge + 0.14 ? pal.snowLit(x, y, z) : pal.snowShade(x, y, z), mat: 'snow' };
            }
            if (v < -0.38) return { color: clump > 0.5 ? pal.furAbyss(x, y, z) : pal.furDeep(x, y, z), mat: 'fur' };
            if (v > 0.46 && Math.abs(x) <= 13) {
              return { color: hash3(x >> 1, y >> 1, z >> 1, 41) > 0.48 ? pal.furFrost(x, y, z) : pal.furWarm(x, y, z), mat: 'fur' };
            }
            if (v > 0.25) return { color: clump > 0.55 ? pal.furRusset(x, y, z) : pal.furMain(x, y, z), mat: 'fur' };
            return { color: clump > 0.45 ? pal.furMain(x, y, z) : pal.furDeep(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Towering woolly shoulder hump dome dusted seamlessly with drifted alpine snow along its crest
        ellipsoid(0, 56, 10, 14.5, 9.5, 13.0, (x, y, z) => {
          const humpDrift = 62.2 + Math.sin(z * 0.32) * 1.1 + Math.cos(x * 0.28) * 1.0;
          if (y >= humpDrift && Math.abs(x) <= 10.5 && z >= 0 && z <= 19) {
            return { color: y >= humpDrift + 1.4 ? pal.snowLit(x, y, z) : pal.snowShade(x, y, z), mat: 'snow' };
          }
          if (y >= 60.0) return { color: pal.furFrost(x, y, z), mat: 'fur' };
          return { color: y >= 56 ? pal.furWarm(x, y, z) : pal.furRusset(x, y, z), mat: 'fur' };
        }, 'fur');

        // Lush overlapping shaggy wool skirt curtain draping both flanks (natural staggered locks, zero comb teeth!)
        for (const s of [-1, 1]) {
          for (let z = -20; z <= 18; z += 4) {
            const wave = Math.sin(z * 0.55 + (s > 0 ? 0.6 : 0)) * 2.2;
            const len = (z >= 8 ? 22 : z <= -14 ? 23 : 20.5) + wave;
            const swayX = s * (15.2 + (z >= 4 ? 1.4 : 0));
            rod(
              [
                [s * 13.5, 34.0, z, 3.6],
                [swayX, 27.5, z + 0.4, 3.3],
                [swayX * 0.96, len, z - 0.3, 2.7],
              ],
              (x, y, zz, t) => (t > 0.68 ? pal.furAbyss(x, y, zz) : t > 0.32 ? pal.furDeep(x, y, zz) : pal.furMain(x, y, zz)),
              'fur',
            );
          }
          // Heavy bearded chest apron fringe hanging between forelegs
          rod(
            [
              [s * 7.5, 36.0, 20.5, 4.0],
              [s * 6.5, 28.0, 22.0, 3.4],
              [s * 5.0, 21.5, 21.5, 2.6],
            ],
            (_x, _y, _z, t) => (t > 0.6 ? pal.furAbyss : pal.furMain),
            'fur',
          );
        }
      });

      // 2. High-domed shaggy cranium + rounded ears + flush snow brow + symmetric eyes + SWEEPING IVORY TUSKS (4 draws)
      part('head', 'torso', [0, 48, 20], [-28, 18, 8], [28, 72, 60], 'fur', ({ ellipsoid, rod, bridge, placeSymmetricEyePair }) => {
        // Thick muscular neck-to-skull bridge
        ellipsoid(0, 48.0, 20.5, 11.2, 11.6, 8.8, pal.furMain, 'fur');
        // Tall domed woolly mammoth head & forehead crest
        ellipsoid(0, 52.0, 25.5, 10.6, 12.6, 9.6, (x, y, z) => (
          y >= 59 ? pal.furWarm(x, y, z) : z >= 29 ? pal.furRusset(x, y, z) : pal.furMain(x, y, z)
        ), 'fur');
        // Shaggy crown dome with flush wind-blown snow dusting (no disc overhang!)
        ellipsoid(0, 62.5, 24.5, 8.4, 5.4, 7.6, (x, y, z) => {
          const cap = 65.2 + Math.cos(x * 0.35) * 0.9;
          if (y >= cap && Math.abs(x) <= 6.8) {
            return { color: y >= cap + 1.0 ? pal.snowLit(x, y, z) : pal.snowShade(x, y, z), mat: 'snow' };
          }
          return { color: pal.furRusset(x, y, z), mat: 'fur' };
        }, 'fur');
        // Lower cheek jowls & heavy ivory tusk sheaths wrapping base of tusks
        ellipsoid(0, 42.5, 27.5, 8.6, 6.4, 7.4, pal.furDeep, 'fur');

        // Modest furry alpine ears tucked cleanly behind temples (2+ vox thick!)
        for (const s of [-1, 1]) {
          ellipsoid(s * 11.8, 51.0, 20.5, 3.0, 6.6, 4.4, (x, y, z) => (
            z >= 21.5 ? pal.furAbyss(x, y, z) : pal.furDeep(x, y, z)
          ), 'fur');
          bridge(s * 8, 51, 21, s * 11, 51, 21, 'fur', pal.furMain, 1);

          // Heavy dark tusk socket collar anchoring curved tusk firmly into cheek
          ellipsoid(s * 6.5, 42.0, 28.5, 3.8, 3.8, 4.4, pal.furAbyss, 'fur');
          drawSweepingTusk(rod, s, pal);
        }

        // Expressive symmetric lateral amber-gold eyes (even-aligned for clean LOD1!)
        placeSymmetricEyePair({
          xEven: 8,
          yEven: 50,
          zEven: 28,
          width: 2,
          height: 2,
          depth: 3,
          face: 'x',
          irisHex: pal.eyeIris,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          mat: 'eye_cornea',
        });
      });

      // 3. Articulated ringed muscular mammoth trunk reaching proudly forward with curled grasping tip (1 draw)
      part('trunk', 'head', [0, 44, 30], [-8, 8, 26], [8, 50, 56], 'fur', ({ rod, ellipsoid }) => {
        rod(
          [
            [0, 45.0, 29.0, 5.4],
            [0, 38.0, 35.5, 4.6],
            [0, 28.5, 40.0, 3.9],
            [0, 19.0, 43.0, 3.3],
            [0, 13.0, 46.5, 2.8],
            [0, 12.5, 50.5, 2.4],
            [0, 17.5, 52.0, 2.0],
          ],
          (x, y, z, t) => {
            const ring = Math.floor(t * 20) % 2 === 0;
            if (t > 0.85) return pal.furAbyss(x, y, z);
            if (ring) return pal.furDeep(x, y, z);
            return z >= 42 ? pal.furRusset(x, y, z) : pal.furMain(x, y, z);
          },
          'fur',
        );
        // Bifurcated upper prehensile trunk lip tip
        ellipsoid(0, 19.0, 52.2, 2.2, 1.7, 1.9, pal.furAbyss, 'fur');
      });

      // 4. Shaggy winter mammoth tail with bold flared dark bristle tuft (1 draw)
      part('tail', 'torso', [0, 36, -26], [-6, 14, -40], [6, 40, -22], 'fur', ({ rod, ellipsoid }) => {
        rod(
          [
            [0, 36.0, -25.0, 2.4],
            [0, 29.5, -29.5, 2.0],
            [0, 22.0, -32.5, 1.8],
          ],
          (x, y, z) => (y >= 29 ? pal.furMain(x, y, z) : pal.furDeep(x, y, z)),
          'fur',
        );
        ellipsoid(0, 19.0, -33.2, 2.8, 3.8, 2.5, pal.furAbyss, 'fur');
      });

      // 5-8. Massive grounded elephantine pillar legs with ivory front toenails (4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 13], [false, -17]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * 10;
          const xLo = xHip - 8;
          const xHi = xHip + 8;
          part(`leg_${tag}`, 'torso', [xHip, 32, zBase], [xLo, 0, zBase - 9], [xHi, 42, zBase + 9], 'fur', ({ limb, point, cylinderY }) => {
            limb(
              [
                { x: xHip, y: 38, z: zBase, rxLat: 6.8, rxMed: 5.8, rFront: 6.8, rBack: 7.2 },
                { x: xHip, y: 26, z: zBase + (front ? 0.5 : -1.5), rxLat: 5.8, rxMed: 5.2, rFront: 5.8, rBack: 6.0 },
                { x: xHip, y: 15, z: zBase + (front ? 0.2 : -1.2), rxLat: 5.2, rxMed: 4.8, rFront: 5.2, rBack: 5.3 },
                { x: xHip, y: 5, z: zBase, rxLat: 5.1, rxMed: 4.8, rFront: 5.3, rBack: 5.0 },
              ],
              (x, y, z) => ({
                color: y >= 24 ? pal.furMain(x, y, z) : y >= 10 ? pal.furDeep(x, y, z) : pal.furAbyss(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawMammothHoof(point, cylinderY, xHip, zBase, pal, front);
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildAlpineBeastEntry({
  id: ASSET_ID,
  name: '霜峰长毛巨猛犸',
  nameEn: 'Alpine Frost Mammoth Bull',
  lore: '漫步于雪峰冰原与铁棘北境的巍峨猛犸公牛，深褐厚绒裙毛下积满苍白山雪，高耸驼峰与粗壮柱蹄撼动冻土，双弧苍古象牙长獠与灵巧卷鼻威震群山。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['alpine_snowpeak', 'marches_ironthorn', 'glacier_tundra'],
  tier: 4,
  rigCategory: 'quadruped',
  sizeTier: 'colossal_megafauna',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.8575, y: 0, z: -1.61 }),
    max: Object.freeze({ x: 0.8575, y: 2.38, z: 1.61 }),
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
      tag: 'alpine_mammoth_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.84, y: 0, z: -1.20 }),
        max: Object.freeze({ x: 0.84, y: 2.35, z: 1.80 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 12,
  tags: ['fauna', 'creature', 'mammoth', 'megafauna', 'alpine', 'snowpeak', 'quadruped', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 9,
    maxHp: 240,
    ac: 16,
    speed: 10.5,
    abilities: { STR: 26, DEX: 8, CON: 23, INT: 4, WIS: 12, CHA: 10 },
    actions: ['tusk_gore_sweep', 'glacier_stomp', 'frost_trumpet'],
    xpReward: 1650,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.56, z: 0.35 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'trunk_tip', parentBoneId: 'trunk', position: Object.freeze({ x: 0, y: -0.95, z: 0.62 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'saddle', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.98, z: 0.14 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#261810', eyelidHex: '#4a301e' },
    mouth: { bone: 'head', lipHex: '#3b2416', backingHex: '#1f120b' },
    overlays: { eyeGlow01: 0.14, eyeGlowHex: '#d99a32' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'fur', secondary: 'glaze', fixed: 'snow' },
  buildVisual: buildAlpineFrostMammothBullVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
