/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_cattle.js
 * Wave-CR-01 clean rebuild using `pastoralPackRigKit.js` (`0.028m/v`).
 *
 * Asset: `c4_wildlife_cattle` (荒原黄牛 / Wildlife Cattle)
 * Sturdy wild/pasture highland cattle (~1.42m tall x 2.15m long) with warm
 * russet-chestnut and cream-ivory patched hide, sculpted dewlap and broad square
 * chest, upturned crescent ivory-tipped horns (`ashlar`), broad pink-tan moist
 * muzzle (`skin_living`) with recessed nostrils, hanging tufted tail, sturdy
 * kneed/hocked legs, cloven hooves grounded at `y = 0..2`, and Style A blinkable
 * amber eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31). No tack.
 */

import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildPastoralEntry,
  buildPastoralRig,
  computeEyeSockets,
  createPastoralExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../../shared/pastoralPackRigKit.js';

export const ASSET_ID = 'c4_wildlife_cattle';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE = 0.028;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;
const VS = VOXEL_SIZE;

export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['graze', 'herd_cluster', 'startle_trot']);

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
]);

const PAL = Object.freeze({
  russetLit: 0xba743c,
  russetMain: 0x995226,
  russetShade: 0x6f391a,
  chestnutDark: 0x4f2713,
  spineDark: 0x3b1c0e,
  creamLit: 0xf2e7d2,
  creamMain: 0xe4d5bc,
  creamShade: 0xc8b498,
  muzzlePink: 0xd49892,
  muzzleShade: 0xa66e69,
  nostrilDark: 0x2c1c1b,
  earInner: 0xd9b0a2,
  hornBase: 0x8d7a61,
  hornIvory: 0xe3d6bc,
  hornTip: 0x2a231e,
  hoofWall: 0x241f1c,
  hoofSole: 0x171412,
  hoofRim: 0x4a3f36,
  irisHex: 0xdfa848,
  pupilHex: 0x14100b,
  glintHex: 0xfff8e2,
  lidHex: 0x522d17,
  browHex: 0x3b1f10,
});

const TONES = Object.freeze({
  russetLit: makeTone('fur', PAL.russetLit, 0.02),
  russetMain: makeTone('fur', PAL.russetMain, 0.022),
  russetShade: makeTone('fur', PAL.russetShade, 0.02),
  chestnutDark: makeTone('fur', PAL.chestnutDark, 0.018),
  spineDark: makeTone('fur', PAL.spineDark, 0.016),
  creamLit: makeTone('fur', PAL.creamLit, 0.018),
  creamMain: makeTone('fur', PAL.creamMain, 0.018),
  creamShade: makeTone('fur', PAL.creamShade, 0.018),
  earInner: makeTone('fur', PAL.earInner, 0.016),
  muzzlePink: makeTone('fur', PAL.muzzlePink, 0.016),
  muzzleShade: makeTone('fur', PAL.muzzleShade, 0.016),
  nostrilDark: makeTone('fur', PAL.nostrilDark, 0.012),
  hornBase: makeTone('ashlar', PAL.hornBase, 0.02),
  hornIvory: makeTone('ashlar', PAL.hornIvory, 0.018),
  hornTip: makeTone('ashlar', PAL.hornTip, 0.015),
  hoofWall: makeTone('ashlar', PAL.hoofWall, 0.016),
  hoofSole: makeTone('ashlar', PAL.hoofSole, 0.012),
  hoofRim: makeTone('ashlar', PAL.hoofRim, 0.016),
});

const baseRussetShader = makeSegmentedShader({
  lit: () => TONES.russetLit,
  main: () => TONES.russetMain,
  shade: () => TONES.russetShade,
  belly: () => TONES.creamMain,
  dorsal: () => TONES.spineDark,
  dorsalHalfW: 1.7,
  bellyThreshold: -0.50,
  litThreshold: 0.36,
  shadeThreshold: -0.24,
  mat: 'fur',
});

// Cohesive organic pastoral patches (cream saddle/flank sweep + chestnut shoulders/croup)
const cattleCoatShader = (x, y, z, nx = 0, ny = 0, nz = 0) => {
  if (ny < -0.52) return { color: TONES.creamMain, mat: 'fur' };
  const ax = Math.abs(x);
  const creamBand =
    (z > -16 && z < 4 && y > 21 && y < 38 && Math.sin(z * 0.22 + y * 0.14) > -0.25 && ax > 2.5) ||
    (z > -28 && z < -18 && y > 31 && ax < 6.5);
  if (creamBand) {
    return { color: ny > 0.35 ? TONES.creamLit : (ny < -0.18 ? TONES.creamShade : TONES.creamMain), mat: 'fur' };
  }
  const wave = Math.sin(z * 0.19 + y * 0.12) * 2.2;
  const darkPatch = (z > 3 + wave * 0.5 && z < 15 && y > 25 + wave && ax > 4.2) || (z < -17 + wave * 0.4 && y < 31 && y > 22);
  if (darkPatch && ny <= 0.45) {
    return { color: ny < -0.18 ? TONES.spineDark : TONES.chestnutDark, mat: 'fur' };
  }
  return baseRussetShader(x, y, z, nx, ny, nz);
};

const cattleHornShader = (_x, y, _z, _nx, _ny, _nz, t = 0) => {
  if (t >= 0.76 || y >= 48) return { color: TONES.hornTip, mat: 'ashlar' };
  if (t <= 0.24) return { color: TONES.hornBase, mat: 'ashlar' };
  return { color: TONES.hornIvory, mat: 'ashlar' };
};

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.22,
  nightGlow: 0.10,
  moodTint: 'warm_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 33, 16]);
const EYE_CFG = Object.freeze({
  xCorneaAbs: 6,
  yEven: 36,
  zEven: 26,
  widthZ: 3,
  heightY: 2,
  depthX: 2,
  irisHex: PAL.irisHex,
  pupilHex: PAL.pupilHex,
  glintHex: PAL.glintHex,
  lidHex: PAL.lidHex,
  browHex: PAL.browHex,
  horizontalPupil: true,
});

export const EYE_SOCKETS = computeEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  xCorneaAbs: EYE_CFG.xCorneaAbs,
  yEven: EYE_CFG.yEven,
  zEven: EYE_CFG.zEven,
  widthZ: EYE_CFG.widthZ,
  heightY: EYE_CFG.heightY,
  depthX: EYE_CFG.depthX,
  irisHex: EYE_CFG.irisHex,
  eyelidHex: EYE_CFG.lidHex,
  pupilShape: 'HorizontalRect',
  facingX: 1,
  facingZ: 0,
  nocturnal: false,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createPastoralExpressionSpec({
  vs: Math.min(VS, 0.02),
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#522d17',
  lashHex: '#261810',
  lipHex: '#a66e69',
  backingHex: '#2c1c1b',
  eyeGlowHex: '#dfa848',
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'backstep',
  'graze',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);
export const availableActions = AVAILABLE_ACTIONS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.32,
  sway: 0.034,
  lateral: 0.020,
  counter: 0.028,
  tailLag: 0.62,
  breathHz: 0.32,
  breath: 0.002,
  windup: 0.40,
  strike: 0.22,
  recovery: 0.48,
  anatomicalPreset: 'ungulate',
  attackStyle: 'horn_butt',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});
export const motionProfile = MOTION_PROFILE;

export const MOTION_FIT = null;
export const motionFit = MOTION_FIT;

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.10, 0.10], ry: [-0.16, 0.16], rz: [-0.08, 0.08], bend: 0.22 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.56], ry: [-0.44, 0.44], rz: [-0.18, 0.18], bend: 0.66 }),
  tail: jointLimits('tail', false, { rx: [-0.34, 0.38], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.58 }),
  leg_FL: jointLimits('leg_FL', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.10, 0.10] }),
  leg_FR: jointLimits('leg_FR', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.10, 0.10] }),
  leg_BL: jointLimits('leg_BL', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.10, 0.10] }),
  leg_BR: jointLimits('leg_BR', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.10, 0.10] }),
});

const BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.448, y: 0, z: -1.064 }),
  max: Object.freeze({ x: 0.448, y: 1.456, z: 1.148 }),
});

export function buildVisual(ctx = {}) {
  return buildPastoralRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Sturdy square-chested pasture cattle torso with patched hide & sculpted cream dewlap (no tack)
      part('torso', 'root', [0, 26, 0], [-14, 12, -32], [14, 46, 24], 'fur', ({
        ellipsoid,
        sculptChain,
        superEllipsoid,
      }) => {
        sculptChain(
          [
            { x: 0, y: 29, z: -24, rx: 8.2, ry: 7.8, rz: 6.0, p: 2.2 },
            { x: 0, y: 29, z: -16, rx: 10.4, ry: 9.6, rz: 7.6, p: 2.35 },
            { x: 0, y: 28.5, z: -3, rx: 11.2, ry: 10.4, rz: 8.6, p: 2.35 },
            { x: 0, y: 30.2, z: 9.5, rx: 11.4, ry: 10.8, rz: 8.0, p: 2.4 },
            { x: 0, y: 29.0, z: 18, rx: 9.6, ry: 9.4, rz: 5.8, p: 2.25 },
          ],
          cattleCoatShader,
          'fur',
        );

        // Smooth shoulder withers crest & broad flowing backline (zero stepped ring)
        ellipsoid(0, 38.0, 8.0, 6.0, 4.4, 9.6, (x, y, z, nx, ny, nz) => (
          Math.abs(x) <= 1.8 && ny > 0.45
            ? { color: TONES.spineDark, mat: 'fur' }
            : cattleCoatShader(x, y, z, nx, ny, nz)
        ), 'fur');
        ellipsoid(0, 37.0, -5, 5.0, 2.9, 11.2, cattleCoatShader, 'fur');

        // Flowing cream brisket dewlap fold beneath square chest
        sculptChain(
          [
            { x: 0, y: 22.0, z: 9, rx: 3.1, ry: 3.8, rz: 3.8, p: 2.1 },
            { x: 0, y: 18.6, z: 15.5, rx: 2.5, ry: 3.9, rz: 3.8, p: 2.1 },
            { x: 0, y: 20.4, z: 21.0, rx: 2.2, ry: 3.4, rz: 3.2, p: 2.1 },
          ],
          (_x, y) => ({ color: y < 18.5 ? TONES.creamShade : TONES.creamMain, mat: 'fur' }),
          'fur',
        );
      });

      // 2. Overlapping muscular neck + bovine head + cream blaze + upturned horns + pink-tan muzzle + Style A eyes
      part('head', 'torso', [...HEAD_PIVOT], [-18, 20, 6], [18, 53, 41], 'fur', ({
        clearBox,
        ellipsoid,
        placeRecessedEyePair,
        point,
        sculptChain,
        superEllipsoid,
      }) => {
        // Muscular neck overlapping 9v deep into torso chest (zero seam gap)
        sculptChain(
          [
            { x: 0, y: 31.0, z: 8, rx: 8.2, ry: 8.4, rz: 5.6, p: 2.2 },
            { x: 0, y: 32.8, z: 15, rx: 7.4, ry: 7.6, rz: 5.4, p: 2.2 },
            { x: 0, y: 34.4, z: 21.5, rx: 6.6, ry: 6.8, rz: 5.0, p: 2.2 },
          ],
          (x, y, z, nx, ny, nz) => (
            ny < -0.52 ? TONES.creamMain : baseRussetShader(x, y, z, nx, ny, nz)
          ),
          'fur',
        );
        // Cream throat dewlap continuity
        sculptChain(
          [
            { x: 0, y: 25.5, z: 11, rx: 2.4, ry: 3.2, rz: 3.8, p: 2.0 },
            { x: 0, y: 27.5, z: 18, rx: 2.1, ry: 2.8, rz: 3.2, p: 2.0 },
          ],
          () => TONES.creamMain,
          'fur',
        );

        // Head coat shader with crisp cream forehead blaze tapering down nasal bridge
        const headCoat = (x, y, z, nx, ny, nz) => {
          const ax = Math.abs(x);
          const blazeHalf = z < 29 ? 2.4 : 1.7;
          if (ny > 0.25 && ax <= blazeHalf && z >= 23 && z <= 35) {
            return { color: ny > 0.65 ? TONES.creamLit : TONES.creamMain, mat: 'fur' };
          }
          if (ny < -0.52) return { color: TONES.creamShade, mat: 'fur' };
          return {
            color: ax > 4.8 ? TONES.chestnutDark : (ny > 0.3 ? TONES.russetLit : TONES.russetMain),
            mat: 'fur',
          };
        };

        // Wide-browed cranium (extends to |x| >= 7 at eye orbit z=26..29)
        superEllipsoid(0, 35.4, 26.5, 7.2, 5.5, 5.8, 2.35, headCoat, 'fur');
        // Shaggy curly poll tuft between horn bases
        ellipsoid(0, 40.4, 24.5, 4.4, 2.2, 2.8, (x) => (
          Math.abs(x) <= 1.5 ? TONES.creamLit : TONES.chestnutDark
        ), 'fur');

        // Tapered muzzle bridge
        sculptChain(
          [
            { x: 0, y: 34.8, z: 28, rx: 6.4, ry: 4.8, rz: 4.2, p: 2.25 },
            { x: 0, y: 33.2, z: 33, rx: 4.8, ry: 3.9, rz: 3.8, p: 2.2 },
            { x: 0, y: 31.8, z: 36.4, rx: 4.2, ry: 3.1, rz: 3.0, p: 2.2 },
          ],
          headCoat,
          'fur',
        );

        // Broad moist pink-tan bovine nose pad (`skin_living`) with recessed flared nostrils
        superEllipsoid(0, 31.6, 37.6, 4.2, 2.9, 2.5, 2.2, (_x, y, z) => (
          z >= 39 || y <= 30 ? TONES.muzzleShade : TONES.muzzlePink
        ), 'skin_living');
        for (const s of [-1, 1]) {
          clearBox(s * 2, 32, 39, s * 3, 33, 40);
          point(s * 2, 32, 38, TONES.nostrilDark, 'skin_living');
          point(s * 3, 32, 38, TONES.nostrilDark, 'skin_living');
        }
        ellipsoid(0, 29.4, 36.0, 3.2, 1.6, 2.5, TONES.creamShade, 'fur');

        // Upturned crescent ivory-tipped bovine horns (`ashlar`, LOD1-proof thickness)
        for (const s of [-1, 1]) {
          sculptChain(
            [
              { x: s * 4.8, y: 39.2, z: 24.4, rx: 2.3, ry: 2.2, rz: 2.2, p: 2.3 },
              { x: s * 9.8, y: 40.4, z: 24.8, rx: 2.0, ry: 1.95, rz: 1.95, p: 2.25 },
              { x: s * 13.4, y: 43.8, z: 26.2, rx: 1.7, ry: 1.7, rz: 1.7, p: 2.2 },
              { x: s * 13.8, y: 47.8, z: 27.4, rx: 1.4, ry: 1.45, rz: 1.4, p: 2.15 },
              { x: s * 12.8, y: 50.4, z: 28.0, rx: 1.15, ry: 1.2, rz: 1.15, p: 2.1 },
            ],
            cattleHornShader,
            'ashlar',
          );
        }

        // Cupped wide lateral ears seated below horns
        for (const s of [-1, 1]) {
          sculptChain(
            [
              { x: s * 6.0, y: 36.4, z: 23.6, rx: 1.9, ry: 1.9, rz: 1.7, p: 2.1 },
              { x: s * 9.4, y: 35.8, z: 23.6, rx: 2.0, ry: 1.6, rz: 1.8, p: 2.1 },
              { x: s * 12.0, y: 34.8, z: 24.0, rx: 1.3, ry: 1.0, rz: 1.3, p: 2.0 },
            ],
            (_x, _y, z) => (z > 24.0 ? TONES.earInner : TONES.chestnutDark),
            'fur',
          );
        }

        // Style A recessed blinkable amber eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        placeRecessedEyePair(EYE_CFG);
      });

      // 3. Long tufted hanging bovine switch tail
      part('tail', 'torso', [0, 30, -26], [-4, 10, -38], [4, 34, -22], 'fur', ({ ellipsoid, sculptChain }) => {
        sculptChain(
          [
            { x: 0, y: 30.2, z: -24.5, rx: 2.0, ry: 1.9, rz: 2.0, p: 2.1 },
            { x: 0, y: 26.2, z: -30.5, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.0 },
            { x: 0, y: 20.0, z: -32.2, rx: 1.15, ry: 1.2, rz: 1.15, p: 2.0 },
            { x: 0, y: 15.0, z: -32.0, rx: 1.1, ry: 1.15, rz: 1.1, p: 2.0 },
          ],
          () => TONES.russetShade,
          'fur',
        );
        ellipsoid(0, 12.8, -31.8, 1.9, 2.7, 1.9, () => TONES.spineDark, 'fur');
      });

      // 4. Four sturdy kneed/hocked bovine legs with subtle cream socks & cloven hooves at y = 0..2
      const legs = [
        { id: 'FL', xHip: -7.2, zHip: 12, kneeZOff: 1.1, fetlockZOff: 0.0, hoofZOff: 0.7 },
        { id: 'FR', xHip: 7.2, zHip: 12, kneeZOff: 1.1, fetlockZOff: 0.0, hoofZOff: 0.7 },
        { id: 'BL', xHip: -7.2, zHip: -19, kneeZOff: -2.2, fetlockZOff: -0.4, hoofZOff: 0.6 },
        { id: 'BR', xHip: 7.2, zHip: -19, kneeZOff: -2.2, fetlockZOff: -0.4, hoofZOff: 0.6 },
      ];

      for (const leg of legs) {
        part(
          `leg_${leg.id}`,
          'torso',
          [leg.xHip, 22, leg.zHip],
          [leg.xHip - 6, 0, leg.zHip - 6],
          [leg.xHip + 6, 28, leg.zHip + 6],
          'fur',
          ({ sculptUngulateLeg }) => {
            sculptUngulateLeg({
              xHip: leg.xHip,
              zHip: leg.zHip,
              hipY: 23.0,
              kneeY: 11.5,
              fetlockY: 4.8,
              kneeZOff: leg.kneeZOff,
              fetlockZOff: leg.fetlockZOff,
              hoofZOff: leg.hoofZOff,
              rHip: [3.3, 3.6],
              rMidUpper: [2.5, 2.7],
              rKnee: [2.2, 2.4],
              rCannon: [1.65, 1.75],
              rFetlock: [1.95, 2.0],
              hoofH: 2,
              hoofRx: 2.35,
              hoofRz: 2.45,
              cloven: true,
              coatShade: baseRussetShader,
              sockShade: () => TONES.creamMain,
              sockTopY: 8.5,
              hoofWall: () => TONES.hoofWall,
              hoofSole: () => TONES.hoofSole,
              hoofRim: () => TONES.hoofRim,
              hoofMat: 'ashlar',
              coatMat: 'fur',
            });
          },
        );
      }
    },
  });
}

export function build(idOrCtx, maybeCtx) {
  return buildVisual(typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {}));
}

export const ASSET_ENTRY = buildPastoralEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '荒原黄牛',
  nameEn: 'Wildlife Cattle',
  lore: 'Pasture-hardened russet and cream-patched bullock with upturned ivory-tipped horns, deep brisket dewlap, and sturdy cloven hooves.',
  vs: VS,
  bounds: BOUNDS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: ['fauna', 'wildlife', 'bovid', 'cattle'],
  buildVisual,
});

export function createInstance(overrides = {}) {
  return {
    id: ASSET_ID,
    itemId: ASSET_ID,
    packId: PACK_ID,
    voxelSizeMeters: VS,
    ...ASSET_ENTRY.createInstance(),
    ...overrides,
  };
}

export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
