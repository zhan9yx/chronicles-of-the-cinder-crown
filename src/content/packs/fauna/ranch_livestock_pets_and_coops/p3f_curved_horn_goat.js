/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_curved_horn_goat.js
 * Wave-CR-01 clean rebuild using `pastoralPackRigKit.js` (`0.024m/v`).
 *
 * Asset: `c8_rnch_curved_horn_goat` (弯角牧羊 / Curved-Horn Ranch Goat)
 * Handsome ranch curved-horn goat (~1.10m tall x 1.14m long) with thick creamy
 * fleece and warm chestnut saddle markings, dramatic wide-curled curved horns
 * (`ashlar`) arcing back-and-out, scruffy goatee beard, woven indigo-crimson
 * collar with hanging brass goat bell (`collar_bell`), golden horizontal-pupil
 * Style A blinkable eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31), and sturdy
 * legs with cloven hooves grounded at `y = 0..2`.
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

export const ASSET_ID = 'c8_rnch_curved_horn_goat';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.024;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
  'fabric',
  'brass',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
]);

const PAL = Object.freeze({
  fleeceLit: 0xf6f0e3,
  fleeceMain: 0xe7dcc6,
  fleeceShade: 0xcabaa0,
  chestnutLit: 0xa45e30,
  chestnutMain: 0x854720,
  chestnutShade: 0x5c2f15,
  beardLit: 0xe8dfd0,
  beardShade: 0xc2b298,
  muzzlePink: 0xc68e88,
  muzzleShade: 0x92605b,
  nostrilDark: 0x2a1c1c,
  earInner: 0xddb6ac,
  hornBase: 0x62503e,
  hornRidge: 0x9d8568,
  hornTip: 0x30251c,
  hoofWall: 0x201c1c,
  hoofSole: 0x151212,
  hoofRim: 0x453d38,
  collarIndigo: 0x2c3e73,
  collarCrimson: 0xab2b36,
  brassMain: 0xe8b83a,
  brassShade: 0xb6861e,
  irisHex: 0xe8ba34,
  pupilHex: 0x14100b,
  glintHex: 0xfff8e2,
  lidHex: 0x4e2d18,
  browHex: 0x361e0f,
});

const TONES = Object.freeze({
  fleeceLit: makeTone('fur', PAL.fleeceLit, 0.018),
  fleeceMain: makeTone('fur', PAL.fleeceMain, 0.02),
  fleeceShade: makeTone('fur', PAL.fleeceShade, 0.018),
  chestnutLit: makeTone('fur', PAL.chestnutLit, 0.02),
  chestnutMain: makeTone('fur', PAL.chestnutMain, 0.02),
  chestnutShade: makeTone('fur', PAL.chestnutShade, 0.018),
  beardLit: makeTone('fur', PAL.beardLit, 0.018),
  beardShade: makeTone('fur', PAL.beardShade, 0.018),
  earInner: makeTone('fur', PAL.earInner, 0.016),
  muzzlePink: makeTone('fur', PAL.muzzlePink, 0.016),
  muzzleShade: makeTone('fur', PAL.muzzleShade, 0.014),
  nostrilDark: makeTone('fur', PAL.nostrilDark, 0.012),
  hornBase: makeTone('ashlar', PAL.hornBase, 0.02),
  hornRidge: makeTone('ashlar', PAL.hornRidge, 0.02),
  hornTip: makeTone('ashlar', PAL.hornTip, 0.015),
  hoofWall: makeTone('ashlar', PAL.hoofWall, 0.016),
  hoofSole: makeTone('ashlar', PAL.hoofSole, 0.012),
  hoofRim: makeTone('ashlar', PAL.hoofRim, 0.016),
  collarIndigo: makeTone('silk', PAL.collarIndigo, 0.018),
  collarCrimson: makeTone('silk', PAL.collarCrimson, 0.018),
  brassMain: makeTone('metal', PAL.brassMain, 0.02),
  brassShade: makeTone('metal', PAL.brassShade, 0.02),
});

const fleeceCoat = makeSegmentedShader({
  lit: () => TONES.fleeceLit,
  main: () => TONES.fleeceMain,
  shade: () => TONES.fleeceShade,
  litThreshold: 0.34,
  shadeThreshold: -0.26,
  mat: 'fur',
});

const chestnutCoat = makeSegmentedShader({
  lit: () => TONES.chestnutLit,
  main: () => TONES.chestnutMain,
  shade: () => TONES.chestnutShade,
  litThreshold: 0.34,
  shadeThreshold: -0.24,
  mat: 'fur',
});

// Thick creamy fleece with warm chestnut saddle blanket & rump accents
const ranchGoatBodyShader = (x, y, z, nx = 0, ny = 0, nz = 0) => {
  const isSaddle = z >= -11 && z <= 2 && y >= 21 && (ny > -0.15 || Math.abs(x) >= 3.5);
  const isRumpTip = z <= -15 && y >= 24;
  if (isSaddle || isRumpTip) return chestnutCoat(x, y, z, nx, ny, nz);
  return fleeceCoat(x, y, z, nx, ny, nz);
};

const ranchHornShader = (x, y, z, _nx, _ny, _nz, t = 0) => {
  if (t >= 0.80) return { color: TONES.hornTip, mat: 'ashlar' };
  const ridge = Math.sin((Math.abs(x) + y * 0.7 - z * 0.6) * 1.45);
  return { color: ridge > 0.2 ? TONES.hornRidge : TONES.hornBase, mat: 'ashlar' };
};

const ranchBrassShader = (_x, y) => ({
  color: y % 2 === 0 ? TONES.brassMain : TONES.brassShade,
  mat: 'brass',
});

export const SPECIES_TAXONOMY = Object.freeze({
  class: 'mammal',
  family: 'bovidae',
  species: 'curved_horn_goat',
  clade: 'ungulate',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.32,
  nightGlow: 0.10,
  moodTint: 'gold',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 25, 9]);
const EYE_CFG = Object.freeze({
  xCorneaAbs: 4,
  yEven: 30,
  zEven: 16,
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
  eyelidHex: '#4e2d18',
  lashHex: '#25170e',
  lipHex: '#92605b',
  backingHex: '#2a1c1c',
  eyeGlowHex: '#e8ba34',
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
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
  strideHz: 1.86,
  sway: 0.032,
  lateral: 0.020,
  counter: 0.030,
  tailLag: 0.38,
  breathHz: 0.46,
  breath: 0.002,
  windup: 0.40,
  strike: 0.24,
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
  head: jointLimits('head', false, { rx: [-0.38, 0.56], ry: [-0.46, 0.46], rz: [-0.20, 0.20], bend: 0.66 }),
  tail: jointLimits('tail', false, { rx: [-0.38, 0.40], ry: [-0.38, 0.38], rz: [-0.24, 0.24], bend: 0.52 }),
  leg_FL: jointLimits('leg_FL', false, { rx: [-0.62, 0.62], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
  leg_FR: jointLimits('leg_FR', false, { rx: [-0.62, 0.62], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
  leg_BL: jointLimits('leg_BL', false, { rx: [-0.62, 0.62], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
  leg_BR: jointLimits('leg_BR', false, { rx: [-0.62, 0.62], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
});

const BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.336, y: 0, z: -0.576 }),
  max: Object.freeze({ x: 0.336, y: 1.128, z: 0.624 }),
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
      // 1. Thick creamy-fleece ranch goat torso with warm chestnut saddle markings
      part('torso', 'root', [0, 20, 0], [-10, 12, -20], [10, 33, 14], 'fur', ({
        ellipsoid,
        sculptChain,
      }) => {
        sculptChain(
          [
            { x: 0, y: 22.4, z: -14.0, rx: 5.5, ry: 5.5, rz: 4.4, p: 2.15 },
            { x: 0, y: 22.6, z: -7.5, rx: 6.7, ry: 6.5, rz: 5.2, p: 2.25 },
            { x: 0, y: 22.4, z: 0.0, rx: 6.8, ry: 6.6, rz: 5.2, p: 2.25 },
            { x: 0, y: 23.2, z: 6.5, rx: 6.4, ry: 6.6, rz: 4.6, p: 2.2 },
            { x: 0, y: 23.2, z: 10.5, rx: 5.2, ry: 5.4, rz: 3.5, p: 2.1 },
          ],
          ranchGoatBodyShader,
          'fur',
        );
        // Fluffy fleece chest apron & withers cap
        ellipsoid(0, 28.4, 4.5, 3.6, 2.5, 4.5, chestnutCoat, 'fur');
        ellipsoid(0, 19.6, 9.8, 3.8, 2.8, 3.2, fleeceCoat, 'fur');
      });

      // 2. Fleece neck + indigo-crimson collar & brass bell + wide-curled horns + goatee + golden Style A eyes
      part('head', 'torso', [...HEAD_PIVOT], [-16, 16, -4], [16, 48, 26], 'fur', ({
        box,
        clearBox,
        cylinderY,
        ellipsoid,
        placeRecessedEyePair,
        point,
        sculptChain,
        sculptPackGear,
        superEllipsoid,
      }) => {
        // Thick fluffy neck overlapping 8v deep into torso chest (zero seam gap)
        sculptChain(
          [
            { x: 0, y: 23.2, z: 2.5, rx: 5.0, ry: 5.2, rz: 3.8, p: 2.15 },
            { x: 0, y: 26.2, z: 8.0, rx: 4.5, ry: 4.7, rz: 3.6, p: 2.15 },
            { x: 0, y: 29.6, z: 12.8, rx: 4.1, ry: 4.3, rz: 3.4, p: 2.1 },
          ],
          fleeceCoat,
          'fur',
        );

        // Woven indigo-crimson collar & flared brass goat bell (`collar_bell` + full wrap band)
        sculptPackGear({
          mode: 'collar_bell',
          torsoTopY: 31,
          torsoBotY: 22,
          zCenter: 9,
          halfW: 5,
          blanketMain: () => TONES.collarIndigo,
          blanketTrim: () => TONES.collarCrimson,
          leatherMain: () => TONES.chestnutMain,
          leatherDark: () => TONES.chestnutShade,
          metalMain: () => TONES.brassMain,
          brassBell: ranchBrassShader,
          blanketMat: 'fabric',
        });
        // Solid wrap-around woven indigo-crimson collar band (prevents fleece poke-through in LOD1)
        for (const s of [-1, 1]) {
          box(s * 5, 22, 8, s * 6, 30, 10, (_x, y, z) => (
            z === 10 || y === 30 ? TONES.collarCrimson : TONES.collarIndigo
          ), 'fabric');
        }
        box(-5, 21, 8, 5, 22, 11, (_x, _y, z) => (
          z === 11 ? TONES.collarCrimson : TONES.collarIndigo
        ), 'fabric');
        // Flared hanging brass meadow bell solidly connected beneath throat
        cylinderY(0, 17, 21, 11, 1.65, 1.65, ranchBrassShader, 'brass');
        point(0, 16, 11, TONES.hornTip, 'ashlar');

        const headCoat = (x, y, z, nx, ny, nz) => {
          const ax = Math.abs(x);
          if (ny > 0.2 && ax <= 1.7 && z >= 13 && z <= 22) {
            return { color: TONES.fleeceLit, mat: 'fur' };
          }
          if (ax <= 1.6 && y >= 31 && z >= 14 && z <= 19) {
            return { color: TONES.fleeceLit, mat: 'fur' };
          }
          return chestnutCoat(x, y, z, nx, ny, nz);
        };

        // Expressive caprine cranium (extends to |x| >= 5 at eye orbit z=16..19)
        superEllipsoid(0, 31.2, 16.2, 5.1, 4.0, 4.1, 2.25, headCoat, 'fur');
        // Fluffy cream poll lock between curled horns
        ellipsoid(0, 34.8, 15.2, 2.4, 1.3, 1.8, fleeceCoat, 'fur');

        // Trim expressive muzzle
        sculptChain(
          [
            { x: 0, y: 30.2, z: 18.2, rx: 4.1, ry: 3.2, rz: 2.9, p: 2.15 },
            { x: 0, y: 29.2, z: 21.8, rx: 2.9, ry: 2.4, rz: 2.5, p: 2.1 },
            { x: 0, y: 28.6, z: 23.6, rx: 2.2, ry: 1.9, rz: 1.8, p: 2.05 },
          ],
          headCoat,
          'fur',
        );

        // Rosy-tan nose pad (`skin_living`) with carved nostrils
        superEllipsoid(0, 28.8, 24.2, 2.0, 1.5, 1.4, 2.0, TONES.muzzlePink, 'skin_living');
        for (const s of [-1, 1]) {
          clearBox(s, 29, 25, s, 29, 26);
          point(s, 29, 24, TONES.nostrilDark, 'skin_living');
        }

        // Scruffy cream-and-tan billy-goat goatee beard
        sculptChain(
          [
            { x: 0, y: 27.0, z: 21.6, rx: 1.95, ry: 1.8, rz: 1.85, p: 2.0 },
            { x: 0, y: 23.8, z: 22.0, rx: 1.65, ry: 2.0, rz: 1.6, p: 2.0 },
            { x: 0, y: 20.8, z: 21.2, rx: 1.0, ry: 1.4, rz: 1.1, p: 2.0 },
          ],
          (x, y) => (y <= 22.5 || Math.abs(x) > 1 ? TONES.beardShade : TONES.beardLit),
          'fur',
        );

        // Dramatic wide-curled curved ranch horns (`ashlar`, LOD1-proof thickness) arcing up, wide out, back & down
        for (const s of [-1, 1]) {
          sculptChain(
            [
              { x: s * 2.4, y: 34.4, z: 14.8, rx: 1.75, ry: 1.85, rz: 1.8, p: 2.35 },
              { x: s * 5.8, y: 40.2, z: 11.4, rx: 1.65, ry: 1.7, rz: 1.65, p: 2.3 },
              { x: s * 10.2, y: 42.8, z: 6.4, rx: 1.5, ry: 1.55, rz: 1.5, p: 2.25 },
              { x: s * 12.6, y: 39.8, z: 2.0, rx: 1.35, ry: 1.4, rz: 1.35, p: 2.25 },
              { x: s * 12.2, y: 34.6, z: 1.0, rx: 1.25, ry: 1.3, rz: 1.25, p: 2.2 },
              { x: s * 10.6, y: 31.2, z: 2.6, rx: 1.1, ry: 1.15, rz: 1.1, p: 2.15 },
            ],
            ranchHornShader,
            'ashlar',
          );
        }

        // Semi-drooping cupped ranch ears below horn bases
        for (const s of [-1, 1]) {
          sculptChain(
            [
              { x: s * 4.5, y: 32.0, z: 13.8, rx: 1.3, ry: 1.3, rz: 1.2, p: 2.1 },
              { x: s * 7.2, y: 31.2, z: 13.8, rx: 1.4, ry: 1.15, rz: 1.25, p: 2.1 },
              { x: s * 9.0, y: 30.0, z: 14.2, rx: 0.95, ry: 0.85, rz: 0.9, p: 2.0 },
            ],
            (_x, _y, z) => (z > 14.1 ? TONES.earInner : TONES.chestnutShade),
            'fur',
          );
        }

        // Golden horizontal-pupil Style A blinkable eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        placeRecessedEyePair(EYE_CFG);
      });

      // 3. Pert short tufted ranch goat tail
      part('tail', 'torso', [0, 23, -17], [-4, 19, -24], [4, 32, -13], 'fur', ({ sculptChain }) => {
        sculptChain(
          [
            { x: 0, y: 23.2, z: -15.5, rx: 2.0, ry: 1.9, rz: 1.9, p: 2.05 },
            { x: 0, y: 26.2, z: -19.0, rx: 1.6, ry: 1.75, rz: 1.6, p: 2.0 },
            { x: 0, y: 29.0, z: -20.5, rx: 1.1, ry: 1.3, rz: 1.15, p: 2.0 },
          ],
          (_x, _y, z) => (z <= -18.5 ? TONES.chestnutMain : TONES.fleeceMain),
          'fur',
        );
      });

      // 4. Four sturdy ranch goat legs aligned on even xHip (+/-4) for symmetric LOD1 survival
      const legs = [
        { id: 'FL', xHip: -4, zHip: 7, kneeZOff: 0.8, fetlockZOff: 0.0, hoofZOff: 0.6 },
        { id: 'FR', xHip: 4, zHip: 7, kneeZOff: 0.8, fetlockZOff: 0.0, hoofZOff: 0.6 },
        { id: 'BL', xHip: -4, zHip: -11, kneeZOff: -1.8, fetlockZOff: -0.3, hoofZOff: 0.5 },
        { id: 'BR', xHip: 4, zHip: -11, kneeZOff: -1.8, fetlockZOff: -0.3, hoofZOff: 0.5 },
      ];

      for (const leg of legs) {
        part(
          `leg_${leg.id}`,
          'torso',
          [leg.xHip, 17, leg.zHip],
          [leg.xHip - 4, 0, leg.zHip - 6],
          [leg.xHip + 4, 23, leg.zHip + 6],
          'fur',
          ({ sculptUngulateLeg }) => {
            sculptUngulateLeg({
              xHip: leg.xHip,
              zHip: leg.zHip,
              hipY: 18.2,
              kneeY: 9.2,
              fetlockY: 4.0,
              kneeZOff: leg.kneeZOff,
              fetlockZOff: leg.fetlockZOff,
              hoofZOff: leg.hoofZOff,
              rHip: [2.4, 2.6],
              rMidUpper: [1.85, 2.0],
              rKnee: [1.65, 1.78],
              rCannon: [1.3, 1.35],
              rFetlock: [1.45, 1.52],
              hoofH: 2,
              hoofRx: 1.6,
              hoofRz: 1.7,
              cloven: true,
              coatShade: (x, y, z, nx, ny, nz) => (
                y <= 11.5 && y >= 7.5 ? chestnutCoat(x, y, z, nx, ny, nz) : fleeceCoat(x, y, z, nx, ny, nz)
              ),
              sockShade: () => TONES.fleeceMain,
              sockTopY: 7.0,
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
  name: '弯角牧羊',
  nameEn: 'Curved-Horn Ranch Goat',
  lore: 'Cream-fleeced ranch billy goat with chestnut saddle markings, dramatic wide-curled horns, scruffy goatee, and a brass bell on an indigo-crimson collar.',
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
  tags: ['fauna', 'livestock', 'caprid', 'goat'],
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

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
