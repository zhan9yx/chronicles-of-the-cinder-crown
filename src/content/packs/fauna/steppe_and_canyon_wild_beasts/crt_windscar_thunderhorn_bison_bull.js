/**
 * @file src/content/packs/fauna/steppe_and_canyon_wild_beasts/crt_windscar_thunderhorn_bison_bull.js
 * Windscar Thunderhorn Bison Bull (`crt_windscar_thunderhorn_bison_bull`).
 * Biome: `steppe_windgrass_plateau` (vs = 0.03m).
 *
 * Massive shaggy umber-and-ochre prairie bison bull (`quadruped`, 7 bones, 13 drawCalls):
 * - Unmistakable front-heavy silhouette: towering woolly golden-ochre shoulder
 *   hump and thick layered shaggy cape (`fur`) sloping sharply to sleeker
 *   dark-umber hindquarters.
 * - Broad low-slung charging bison skull crowned by thick curly forehead wool,
 *   heavy hanging chin beard (`fur`), wide curved dark crescent horns (`scale`),
 *   and symmetric lateral amber-gold `eye_cornea` eyes surviving LOD1 crisply.
 * - Heavy shaggy front forearm pantaloons transitioning to sturdy lower legs
 *   and cloven dark-slate ungulate hooves (`ashlar`) grounded flat at y = 0..2.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildSteppeBeastEntry,
  buildSteppeBeastRig,
} from './steppeBeastsRigKit.js';

export const ASSET_ID = 'crt_windscar_thunderhorn_bison_bull';
export const BIOME_ID = 'steppe_windgrass_plateau';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const VOXEL_SIZE_METERS = 0.03;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'scale', 'ashlar', 'eye_cornea', 'eyelid_skin']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'bovid_steppe_megafauna',
  archetype: 'heavy_quadruped',
  intelligenceTier: 'Instinct',
  dignityTier: 'PrairieThunderhornBull',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.88, 0.58, 0.18]),
});

// head pivot [0, 37, 24]; recessed Option-B cornea at x=±7 (heavy bison brow at x=±8), y=38..39, z=30..31
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-7 * VS, 1 * VS, 6 * VS]),
      max: Object.freeze([-6 * VS, 3 * VS, 8 * VS]),
    }),
    center: Object.freeze([-6.5 * VS, 2 * VS, 7 * VS]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f2ab2e',
    eyelidHex: '#261810',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([7 * VS, 1 * VS, 6 * VS]),
      max: Object.freeze([8 * VS, 3 * VS, 8 * VS]),
    }),
    center: Object.freeze([7.5 * VS, 2 * VS, 7 * VS]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f2ab2e',
    eyelidHex: '#261810',
    nocturnal: false,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'graze',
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
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'horn_butt',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.92,
  sway: 0.024,
  lateral: 0.012,
  counter: 0.022,
  tailLag: 0.72,
  crestLag: 0.18,
  breathHz: 0.3,
  breath: 0.011,
  curiosity: 0.18,
  windup: 0.44,
  strike: 0.18,
  recovery: 0.5,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'bison_umber_ochre_bull',
    look: Object.freeze({ form: 'umber_ochre', biome: BIOME_ID }),
    summaryZh: '风痕雷角野牛王：深褐厚毛臀躯、金赭高耸肩鬃、长须与乌黑弯角',
  }),
  Object.freeze({
    id: 'bison_ash_copper_elder',
    look: Object.freeze({ form: 'ash_copper', biome: 'windscar_prairie' }),
    summaryZh: '霜灰赤铜老野牛：灰褐长毛后躯、锈铜肩披、苍锋巨角与深须',
  }),
]);

const P_UMBER = Object.freeze({
  umberAbyss: paint('fur', 0x24160e, { variance: 0.05 }),
  umberDeep: paint('fur', 0x3a2315, { variance: 0.06 }),
  umberMain: paint('fur', 0x543420, { variance: 0.06 }),
  ochreShade: paint('fur', 0x7d4c23, { variance: 0.06 }),
  ochreMain: paint('fur', 0xa66b2d, { variance: 0.05 }),
  ochreLit: paint('fur', 0xc98d42, { variance: 0.04 }),
  noseWet: 0x1c1412,
  hornBase: paint('ashlar', 0x2b2623, { variance: 0.04 }),
  hornMid: paint('ashlar', 0x453e38, { variance: 0.04 }),
  hornTip: paint('ashlar', 0x7c7469, { variance: 0.04 }),
  hoofDark: paint('ashlar', 0x262220, { variance: 0.04 }),
  hoofRim: paint('ashlar', 0x4a433d, { variance: 0.04 }),
  eyeIris: 0xf2ab2e,
  eyePupil: 0x170f0a,
  eyeGlint: 0xfff5d6,
});

const P_COPPER = Object.freeze({
  ...P_UMBER,
  umberDeep: paint('fur', 0x332b26, { variance: 0.06 }),
  umberMain: paint('fur', 0x52453d, { variance: 0.06 }),
  ochreShade: paint('fur', 0x73351d, { variance: 0.06 }),
  ochreMain: paint('fur', 0x9e4b28, { variance: 0.05 }),
  ochreLit: paint('fur', 0xbf6937, { variance: 0.04 }),
  hornTip: paint('ashlar', 0x999288, { variance: 0.04 }),
});

const BISON_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.08, 0.08], bend: 0.24 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.42], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.52 }),
  tail: jointLimits('tail', false, { rx: [-0.32, 0.36], ry: [-0.46, 0.46], rz: [-0.2, 0.2], bend: 0.54 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.48, 0.48], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.48, 0.48], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.48, 0.48], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.48, 0.48], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.78, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.78, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.78, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.78, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
});

function buildBisonProfile() {
  return anatomicalProfile([
    { z: -27, cy: 33.5, rx: 6.5, ryTop: 7.2, ryBot: 6.5, station: ANATOMY_STATIONS.muscular_croup },
    { z: -17, cy: 34.5, rx: 10.6, ryTop: 10.6, ryBot: 9.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -5, cy: 35.5, rx: 11.4, ryTop: 12.2, ryBot: 11.0, station: ANATOMY_STATIONS.tucked_flank },
    { z: 8, cy: 38.5, rx: 13.8, ryTop: 17.5, ryBot: 14.5, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 18, cy: 39.5, rx: 13.4, ryTop: 16.5, ryBot: 14.0, station: ANATOMY_STATIONS.withers_crest },
    { z: 25, cy: 36.5, rx: 9.8, ryTop: 11.0, ryBot: 11.0, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawClovenHoof(point, cylinderY, cx, cz, pal) {
  cylinderY(cx, 0, 3, cz + 0.5, 4.1, 3.6, (x, y, z) => (
    y <= 1 && z >= cz + 2.6 ? pal.hoofRim(x, y, z) : pal.hoofDark(x, y, z)
  ), 'ashlar');
  // Subtle dark front cleft seam dividing twin cloven toes
  for (let y = 0; y <= 2; y += 1) {
    point(cx, y, cz + 4.0, pal.umberAbyss, 'fur');
  }
}

function attachBisonMotion(handle) {
  const baseAnimate = handle.animate?.bind(handle);
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    if (baseAnimate) baseAnimate(t, rawClip, params);
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const head = handle.joints.head;
    const torso = handle.joints.torso;
    const tail = handle.joints.tail;
    if (clip === 'graze') {
      if (torso) torso.rotation.x = 0;
      if (head) head.rotation.x = 0.34 + 0.05 * Math.sin(t * 2.0);
    } else if (clip === 'attack' || clip === 'attack_charge') {
      if (head) head.rotation.x = 0.24 * Math.sin(actionT * 5.2);
      if (torso) torso.rotation.x = 0.08 * Math.sin(actionT * 5.2);
    } else if (clip === 'roar' || clip === 'special') {
      if (head) head.rotation.x = -0.2 + 0.08 * Math.sin(actionT * 5.8);
    } else if (clip === 'idle' || clip === 'guard') {
      if (head) head.rotation.y = 0.1 * Math.sin(t * 0.75);
      if (tail) tail.rotation.y = 0.22 * Math.sin(t * 2.1);
    }
    torso?.object3D?.rotation?.set?.(torso.rotation.x, torso.rotation.y, torso.rotation.z);
    head?.object3D?.rotation?.set?.(head.rotation.x, head.rotation.y, head.rotation.z);
    tail?.object3D?.rotation?.set?.(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    return true;
  };
}

export function buildWindscarThunderhornBisonBullVisual(ctx = {}) {
  const form = ctx.look?.form || 'umber_ochre';
  const pal = form === 'ash_copper' ? P_COPPER : P_UMBER;
  const profile = buildBisonProfile();

  return buildSteppeBeastRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: BISON_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachBisonMotion,
    sculpt(part) {
      // 1. Massive front-heavy shaggy bison torso with towering golden-ochre shoulder hump & dark-umber rump (1 draw: fur)
      part('torso', 'root', [0, 36, 0], [-18, 16, -30], [18, 66, 28], 'fur', ({ loft, ellipsoid, rod }) => {
        loft(
          profile,
          -26,
          24,
          (x, y, z, v) => {
            const clump = Math.sin(z * 0.42 + x * 0.35) * 0.5 + 0.5;
            const inCape = z >= 1.5 - Math.abs(x) * 0.28 + Math.sin(y * 0.45) * 1.6;
            if (inCape) {
              if (v > 0.36) return { color: clump > 0.45 ? pal.ochreLit(x, y, z) : pal.ochreMain(x, y, z), mat: 'fur' };
              if (v < -0.35) return { color: pal.umberAbyss(x, y, z), mat: 'fur' };
              return { color: clump > 0.5 ? pal.ochreMain(x, y, z) : pal.ochreShade(x, y, z), mat: 'fur' };
            }
            if (v < -0.35) return { color: pal.umberAbyss(x, y, z), mat: 'fur' };
            if (v > 0.2) return { color: pal.umberMain(x, y, z), mat: 'fur' };
            return { color: clump > 0.5 ? pal.umberMain(x, y, z) : pal.umberDeep(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Organic sloping bison shoulder hump blending smoothly from neck ridge back into spine (no helmet dome!)
        for (let z = -6; z <= 22; z += 1) {
          const u = (z + 6) / 28; // 0 = mid-spine, 1 = neck crest
          const arch = Math.sin(Math.pow(u, 0.85) * Math.PI);
          const peakY = 44.5 + arch * 14.5;
          const halfW = 5.5 + arch * 7.8;
          const humpRy = 4.2 + arch * 6.5;
          ellipsoid(0, peakY - humpRy * 0.55, z, halfW, humpRy, 2.0, (x, y, zz) => {
            const clump = Math.sin(zz * 0.36 + x * 0.32) * 0.5 + 0.5;
            if (y >= peakY - 4.2) return clump > 0.42 ? pal.ochreLit(x, y, zz) : pal.ochreMain(x, y, zz);
            if (zz <= 0) return pal.umberMain(x, y, zz);
            return clump > 0.5 ? pal.ochreMain(x, y, zz) : pal.ochreShade(x, y, zz);
          }, 'fur');
        }

        // Continuous overlapping shaggy wool shoulder cape curtain draping cleanly over flanks (zero comb gaps or poke-through!)
        for (const s of [-1, 1]) {
          for (let z = 0; z <= 22; z += 2) {
            const wave = Math.sin(z * 0.58 + (s > 0 ? 0.8 : 0)) * 2.0;
            const len = (z >= 14 ? 20.5 : z <= 4 ? 24.5 : 22.0) + wave;
            const edgeX = s * (13.8 + Math.sin(z * 0.25) * 0.9);
            rod(
              [
                [s * 11.4, 39.5, z, 3.1],
                [edgeX, 32.0, z - 0.3, 3.2],
                [edgeX * 0.94, len, z - 0.6, 2.4],
              ],
              (_x, y, zz, t) => {
                if (t > 0.72) return pal.umberAbyss;
                if (t > 0.42 || zz <= 4) return pal.ochreShade;
                return Math.sin(zz * 0.4 + y * 0.3) > 0.2 ? pal.ochreLit : pal.ochreMain;
              },
              'fur',
            );
          }
          // Heavy dark chest apron dewlap beard hanging between forelegs
          rod(
            [
              [s * 5.2, 33.0, 22.5, 4.0],
              [s * 4.4, 25.0, 23.2, 3.4],
              [s * 3.4, 18.5, 22.6, 2.6],
            ],
            (_x, _y, _z, t) => (t > 0.55 ? pal.umberAbyss : pal.umberDeep),
            'fur',
          );
        }
      });

      // 2. Massive low-slung charging bison skull + curly forehead wool + beard + wide curved horns + recessed eyes
      part('head', 'torso', [0, 37, 24], [-26, 14, 18], [26, 56, 46], 'fur', ({ ellipsoid, rod, recessedLateralEyes }) => {
        // Thick muscular low-slung neck
        ellipsoid(0, 38.0, 24.5, 9.6, 10.6, 6.8, pal.ochreShade, 'fur');
        // Broad woolly dark bison cranium
        ellipsoid(0, 37.5, 29.8, 8.8, 9.6, 7.6, (x, y, z) => (
          y >= 41 ? pal.umberDeep(x, y, z) : pal.umberMain(x, y, z)
        ), 'fur');
        // Huge curly woolly forehead crown cap
        ellipsoid(0, 44.8, 30.2, 8.4, 5.4, 6.8, (x, y, z) => (
          Math.sin(x * 0.8 + z * 0.7) > 0.2 ? pal.ochreShade(x, y, z) : pal.umberAbyss(x, y, z)
        ), 'fur');
        // Broad sloped bison muzzle & dark damp nose pad
        ellipsoid(0, 30.5, 35.8, 5.8, 5.6, 5.2, (x, y, z) => (
          z >= 39.2 && y <= 32.5 ? pal.noseWet : pal.umberDeep(x, y, z)
        ), 'fur');

        // Iconic heavy shaggy bison chin beard hanging down dramatically
        for (const ox of [-2.4, 0, 2.4]) {
          rod(
            [
              [ox, 27.5, 35.5 - Math.abs(ox) * 0.4, 2.3],
              [ox * 0.85, 21.5, 34.8, 2.0],
              [ox * 0.65, 16.5, 33.8, 1.6],
            ],
            (_x, _y, _z, t) => (t > 0.55 ? pal.umberAbyss : pal.umberDeep),
            'fur',
          );
        }

        // Small rounded hairy bison ears tucked behind horns
        for (const s of [-1, 1]) {
          ellipsoid(s * 10.6, 38.2, 26.8, 2.2, 2.2, 2.6, pal.umberAbyss, 'fur');
          // Wide sweeping curved dark-obsidian crescent horns (`scale`, 3 vox tapering to 1.6!)
          rod(
            [
              [s * 7.5, 41.2, 28.0, 2.6],
              [s * 13.5, 40.5, 28.5, 2.3],
              [s * 19.0, 42.2, 30.8, 2.05],
              [s * 22.0, 46.8, 33.2, 1.8],
              [s * 21.2, 51.8, 34.0, 1.55],
            ],
            (_x, _y, _z, t) => (t > 0.7 ? pal.hornTip : t > 0.35 ? pal.hornMid : pal.hornBase),
            'scale',
          );
        }

        // Recessed Option-B amber-gold bison eyes tucked deep beneath shaggy overhanging brow (x=±7, brow at x=±8)
        recessedLateralEyes({
          xCornea: 7,
          yEven: 38,
          zEven: 30,
          irisHex: pal.eyeIris,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          eyelidHex: 0x261810,
          browHex: pal.umberAbyss,
          browMat: 'fur',
        });
      });

      // 3. Slender hanging rump tail with thick dark tassel tuft (1 draw: fur)
      part('tail', 'torso', [0, 33, -26], [-6, 14, -38], [6, 36, -22], 'fur', ({ rod, ellipsoid }) => {
        rod(
          [
            [0, 33.0, -25.5, 2.0],
            [0, 27.5, -29.0, 1.7],
            [0, 21.0, -30.8, 1.6],
          ],
          pal.umberMain,
          'fur',
        );
        ellipsoid(0, 18.0, -31.2, 2.4, 3.4, 2.2, pal.umberAbyss, 'fur');
      });

      // 4-11. True 2-segment articulated bison legs (`upper -> lower`) socketed deep INSIDE torso!
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 15], [false, -17]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * (front ? 8.0 : 6.8);
          const pivotX = s * (front ? 8 : 7);
          const kneeY = front ? 16 : 17;
          const kneeZ = zBase + (front ? 0.4 : -2.0);

          part(`leg_${tag}_upper`, 'torso', [pivotX, 31, zBase], [pivotX - 7, kneeY - 3, zBase - 8], [pivotX + 7, 36, zBase + 8], 'fur', ({ limb, ellipsoid }) => {
            ellipsoid(xHip, 31.5, zBase, front ? 4.4 : 3.8, 4.0, 4.4, (x, y, z) => pal.umberDeep(x, y, z), 'fur');
            limb(
              [
                { x: xHip, y: 32.5, z: zBase, rxLat: front ? 4.6 : 3.8, rxMed: 3.8, rFront: front ? 4.8 : 4.2, rBack: front ? 5.0 : 4.4 },
                { x: xHip, y: 23.5, z: zBase + (front ? 0.5 : -1.8), rxLat: front ? 4.2 : 3.2, rxMed: front ? 3.6 : 2.8, rFront: front ? 4.2 : 3.4, rBack: front ? 4.4 : 3.5 },
                { x: xHip, y: kneeY, z: kneeZ, rxLat: 2.9, rxMed: 2.7, rFront: 3.0, rBack: 3.1 },
              ],
              (x, y, z) => ({
                color: front && y >= 18 ? pal.umberDeep(x, y, z) : y >= 22 ? pal.umberMain(x, y, z) : pal.umberAbyss(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
          });

          part(`leg_${tag}_lower`, `leg_${tag}_upper`, [pivotX, kneeY, Math.round(kneeZ)], [pivotX - 7, 0, zBase - 8], [pivotX + 7, kneeY + 4, zBase + 8], 'fur', ({ limb, point, cylinderY }) => {
            limb(
              [
                { x: xHip, y: kneeY + 2, z: kneeZ, rxLat: 2.9, rxMed: 2.7, rFront: 3.0, rBack: 3.0 },
                { x: xHip, y: 10.5, z: zBase + (front ? 0.2 : -1.2), rxLat: 2.8, rxMed: 2.6, rFront: 2.9, rBack: 2.9 },
                { x: xHip, y: 4.0, z: zBase + 0.4, rxLat: 2.9, rxMed: 2.7, rFront: 3.1, rBack: 2.9 },
              ],
              (x, y, z) => ({ color: pal.umberAbyss(x, y, z), mat: 'fur' }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawClovenHoof(point, cylinderY, xHip, zBase, pal);
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildSteppeBeastEntry({
  id: ASSET_ID,
  name: '风痕雷角野牛王',
  nameEn: 'Windscar Thunderhorn Bison Bull',
  lore: '成群游荡于风草高原的庞然公牛。高耸如丘的金赭绒毛肩峰披垂厚重长须，后躯收束为深褐短绒，宽阔乌黑弯角如新月般向外横张，铁蹄撼动草原黄土。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['steppe_windgrass_plateau', 'windscar_prairie'],
  tier: 3,
  rigCategory: 'quadruped',
  sizeTier: 'huge_steppe_megafauna',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.705, y: 0, z: -1.11 }),
    max: Object.freeze({ x: 0.705, y: 1.92, z: 1.11 }),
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
      tag: 'thunderhorn_bison_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.66, y: 0, z: -1.05 }),
        max: Object.freeze({ x: 0.66, y: 1.88, z: 1.25 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 116,
  declaredVertices: 5700,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 17,
  tags: ['fauna', 'creature', 'bison', 'bull', 'steppe', 'megafauna', 'ungulate', BIOME_ID],
  combatStats: {
    level: 6,
    maxHp: 148,
    ac: 14,
    speed: 13.0,
    abilities: { STR: 22, DEX: 10, CON: 20, INT: 3, WIS: 11, CHA: 8 },
    actions: ['thunderhorn_gore', 'stampede_charge'],
    xpReward: 780,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.28, z: 0.36 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'horns', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.32, z: 0.14 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#24160e', eyelidHex: '#3a2315' },
    mouth: { bone: 'head', lipHex: '#3a2315', backingHex: '#1c1412' },
    overlays: { eyeGlow01: 0.12, eyeGlowHex: '#e0962b' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'fur', secondary: 'scale', fixed: 'ashlar' },
  buildVisual: buildWindscarThunderhornBisonBullVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
