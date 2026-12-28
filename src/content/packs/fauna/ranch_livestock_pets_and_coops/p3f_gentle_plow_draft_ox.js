/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_gentle_plow_draft_ox.js
 * Wave-CR-01 clean rebuild using `pastoralPackRigKit.js` (`0.028m/v`).
 *
 * Asset: `c8_rnch_gentle_plow_draft_ox` (温顺挽耕牛 / Gentle Plow Draft Ox)
 * Warm dun-umber homestead draft ox (~1.42m tall x 1.90m long) with crisp cream
 * face blaze, sturdy forward-curved ivory horns (`ashlar`), carved oak plow yoke
 * (`plow_yoke`) with leather harness and prominent hanging brass cowbell (`brass`),
 * tufted tail, heavy kneed/hocked legs, cloven hooves grounded at `y = 0..2`, and
 * Style A blinkable amber eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31).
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

export const ASSET_ID = 'c8_rnch_gentle_plow_draft_ox';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.028;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
  'timber',
  'iron',
  'brass',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
]);

const PAL = Object.freeze({
  dunLit: 0xc89a64,
  dunMain: 0x9e7244,
  dunShade: 0x6e4b2a,
  dunDorsal: 0x54381e,
  creamLit: 0xf4ebd8,
  creamMain: 0xe6d8be,
  creamShade: 0xc8b698,
  muzzlePink: 0xd8a69e,
  muzzleShade: 0xa8766f,
  nostrilDark: 0x2c1c1a,
  earInner: 0xdcb4a4,
  hornBase: 0x8e7c64,
  hornIvory: 0xe4d7bc,
  hornTip: 0x352c22,
  hoofWall: 0x24201c,
  hoofSole: 0x161412,
  hoofRim: 0x4c4238,
  oakMain: 0x946534,
  oakDark: 0x5f3d1d,
  leatherMain: 0x6e4224,
  leatherDark: 0x462815,
  ironMain: 0x666d79,
  brassMain: 0xe4b43e,
  brassShade: 0xb28220,
  irisHex: 0xe2b438,
  pupilHex: 0x14100b,
  glintHex: 0xfff8e2,
  lidHex: 0x52351f,
  browHex: 0x3a2414,
});

const TONES = Object.freeze({
  dunLit: makeTone('fur', PAL.dunLit, 0.02),
  dunMain: makeTone('fur', PAL.dunMain, 0.022),
  dunShade: makeTone('fur', PAL.dunShade, 0.02),
  dunDorsal: makeTone('fur', PAL.dunDorsal, 0.016),
  creamLit: makeTone('fur', PAL.creamLit, 0.018),
  creamMain: makeTone('fur', PAL.creamMain, 0.018),
  creamShade: makeTone('fur', PAL.creamShade, 0.018),
  earInner: makeTone('fur', PAL.earInner, 0.016),
  muzzlePink: makeTone('fur', PAL.muzzlePink, 0.016),
  muzzleShade: makeTone('fur', PAL.muzzleShade, 0.016),
  nostrilDark: makeTone('fur', PAL.nostrilDark, 0.012),
  hornBase: makeTone('ashlar', PAL.hornBase, 0.02),
  hornIvory: makeTone('ashlar', PAL.hornIvory, 0.018),
  hornTip: makeTone('ashlar', PAL.hornTip, 0.016),
  hoofWall: makeTone('ashlar', PAL.hoofWall, 0.016),
  hoofSole: makeTone('ashlar', PAL.hoofSole, 0.012),
  hoofRim: makeTone('ashlar', PAL.hoofRim, 0.016),
  oakMain: makeTone('timber', PAL.oakMain, 0.02),
  oakDark: makeTone('timber', PAL.oakDark, 0.02),
  leatherMain: makeTone('fur', PAL.leatherMain, 0.018),
  leatherDark: makeTone('fur', PAL.leatherDark, 0.016),
  ironMain: makeTone('metal', PAL.ironMain, 0.02),
  brassMain: makeTone('metal', PAL.brassMain, 0.02),
  brassShade: makeTone('metal', PAL.brassShade, 0.02),
});

const draftOxCoat = makeSegmentedShader({
  lit: () => TONES.dunLit,
  main: () => TONES.dunMain,
  shade: () => TONES.dunShade,
  belly: () => TONES.creamMain,
  dorsal: () => TONES.dunDorsal,
  dorsalHalfW: 1.8,
  bellyThreshold: -0.50,
  litThreshold: 0.34,
  shadeThreshold: -0.24,
  mat: 'fur',
});

const oxHornShader = (_x, _y, _z, _nx, _ny, _nz, t = 0) => {
  if (t >= 0.78) return { color: TONES.hornTip, mat: 'ashlar' };
  if (t <= 0.25) return { color: TONES.hornBase, mat: 'ashlar' };
  return { color: TONES.hornIvory, mat: 'ashlar' };
};

const oxBrassShader = (_x, y) => ({
  color: y % 2 === 0 ? TONES.brassMain : TONES.brassShade,
  mat: 'brass',
});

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
  nightGlow: 0.06,
  moodTint: 'gentle_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 32, 13]);
const EYE_CFG = Object.freeze({
  xCorneaAbs: 6,
  yEven: 34,
  zEven: 22,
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
  eyelidHex: '#52351f',
  lashHex: '#261a12',
  lipHex: '#a8766f',
  backingHex: '#2c1c1a',
  eyeGlowHex: '#e2b438',
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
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
  strideHz: 1.22,
  sway: 0.036,
  lateral: 0.022,
  counter: 0.024,
  tailLag: 0.60,
  breathHz: 0.30,
  breath: 0.002,
  windup: 0.42,
  strike: 0.24,
  recovery: 0.50,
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
  head: jointLimits('head', false, { rx: [-0.36, 0.54], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.64 }),
  tail: jointLimits('tail', false, { rx: [-0.34, 0.38], ry: [-0.46, 0.46], rz: [-0.24, 0.24], bend: 0.58 }),
  leg_FL: jointLimits('leg_FL', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.10, 0.10] }),
  leg_FR: jointLimits('leg_FR', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.10, 0.10] }),
  leg_BL: jointLimits('leg_BL', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.10, 0.10] }),
  leg_BR: jointLimits('leg_BR', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.10, 0.10] }),
});

const SADDLE_SEAT = Object.freeze({ y: 1.12, z: -0.05, parentBoneId: 'torso' });

const BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.448, y: 0, z: -0.952 }),
  max: Object.freeze({ x: 0.448, y: 1.428, z: 0.98 }),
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
    saddleSeat: SADDLE_SEAT,
    sculpt(part) {
      // 1. Stocky homestead draft ox torso with carved oak plow yoke, leather harness & prominent brass cowbell
      part('torso', 'root', [0, 26, 0], [-16, 12, -30], [16, 48, 22], 'fur', ({
        box,
        cylinderY,
        ellipsoid,
        point,
        sculptChain,
        sculptPackGear,
        superEllipsoid,
      }) => {
        sculptChain(
          [
            { x: 0, y: 28.5, z: -22, rx: 8.6, ry: 8.0, rz: 6.0, p: 2.2 },
            { x: 0, y: 28.8, z: -13, rx: 10.8, ry: 9.8, rz: 7.4, p: 2.35 },
            { x: 0, y: 28.5, z: -1, rx: 11.4, ry: 10.4, rz: 7.8, p: 2.35 },
            { x: 0, y: 29.8, z: 9, rx: 11.6, ry: 10.8, rz: 7.4, p: 2.4 },
            { x: 0, y: 28.8, z: 16, rx: 9.6, ry: 9.2, rz: 5.6, p: 2.25 },
          ],
          draftOxCoat,
          'fur',
        );

        // Smooth yoke-ready withers hump
        ellipsoid(0, 37.8, 8.0, 6.8, 4.2, 8.8, (x, y, z, nx, ny, nz) => (
          Math.abs(x) <= 1.8 && ny > 0.45
            ? { color: TONES.dunDorsal, mat: 'fur' }
            : draftOxCoat(x, y, z, nx, ny, nz)
        ), 'fur');
        ellipsoid(0, 36.8, -5, 5.2, 2.6, 9.6, draftOxCoat, 'fur');

        // Gentle cream brisket dewlap
        sculptChain(
          [
            { x: 0, y: 21.8, z: 7, rx: 3.1, ry: 3.5, rz: 3.4, p: 2.1 },
            { x: 0, y: 19.0, z: 13, rx: 2.5, ry: 3.5, rz: 3.6, p: 2.1 },
            { x: 0, y: 20.6, z: 18, rx: 2.2, ry: 3.0, rz: 2.8, p: 2.1 },
          ],
          () => TONES.creamMain,
          'fur',
        );

        // Carved oak plow yoke across the broad shoulders
        sculptPackGear({
          mode: 'plow_yoke',
          torsoTopY: 41,
          torsoBotY: 20,
          zCenter: 10,
          halfW: 10,
          blanketMain: () => TONES.leatherMain,
          blanketTrim: () => TONES.brassMain,
          leatherMain: () => TONES.leatherMain,
          leatherDark: () => TONES.leatherDark,
          woodMain: () => TONES.oakMain,
          woodDark: () => TONES.oakDark,
          metalMain: () => TONES.ironMain,
          brassBell: oxBrassShader,
        });

        // Warm leather saddle pad cushioning yoke crossbar on withers
        box(-8, 40, 8, 8, 41, 12, TONES.leatherDark, 'fur');

        // Fitted shoulder draft harness traces + forward belly cinch + brass buckles
        for (const s of [-1, 1]) {
          box(s * 10, 22, 9, s * 12, 37, 11, TONES.leatherDark, 'fur');
          box(s * 11, 27, 4, s * 12, 29, 12, TONES.leatherMain, 'fur');
          box(s * 10, 20, 3, s * 12, 36, 4, TONES.leatherDark, 'fur');
          point(s * 12, 28, 10, TONES.brassMain, 'brass');
          point(s * 12, 28, 4, TONES.brassMain, 'brass');
        }
        // Leather belly cinch linking yoke harness underneath front ribcage
        box(-10, 18, 3, 10, 19, 4, TONES.leatherDark, 'fur');

        // Prominent flared hanging brass homestead cowbell clearly visible from front & side
        box(-2, 19, 11, 2, 23, 16, TONES.leatherDark, 'fur');
        cylinderY(0, 15, 19, 15, 2.1, 2.1, oxBrassShader, 'brass');
        point(0, 14, 15, TONES.ironMain, 'iron'); // bell clapper
      });

      // 2. Short thick neck + gentle broad head + cream blaze + forward-curved horns + Style A eyes
      part('head', 'torso', [...HEAD_PIVOT], [-16, 18, 4], [16, 52, 36], 'fur', ({
        clearBox,
        ellipsoid,
        placeRecessedEyePair,
        point,
        sculptChain,
        superEllipsoid,
      }) => {
        // Thick muscular draft neck overlapping 9v into torso chest (zero seam gap)
        sculptChain(
          [
            { x: 0, y: 30.8, z: 5, rx: 8.2, ry: 8.4, rz: 5.4, p: 2.2 },
            { x: 0, y: 32.5, z: 12, rx: 7.4, ry: 7.6, rz: 5.2, p: 2.2 },
            { x: 0, y: 33.8, z: 18, rx: 6.6, ry: 6.8, rz: 4.8, p: 2.2 },
          ],
          draftOxCoat,
          'fur',
        );
        // Cream throat fold blending seamlessly down into brisket
        sculptChain(
          [
            { x: 0, y: 25.0, z: 8, rx: 2.4, ry: 3.0, rz: 3.6, p: 2.0 },
            { x: 0, y: 27.0, z: 15, rx: 2.0, ry: 2.8, rz: 3.0, p: 2.0 },
          ],
          () => TONES.creamMain,
          'fur',
        );

        const headCoat = (x, y, z, nx, ny, nz) => {
          const ax = Math.abs(x);
          const blazeW = z < 25 ? 2.6 : 1.9;
          if (ny > 0.2 && ax <= blazeW && z >= 19 && z <= 31) {
            return { color: ny > 0.65 ? TONES.creamLit : TONES.creamMain, mat: 'fur' };
          }
          if (ny < -0.5) return { color: TONES.creamShade, mat: 'fur' };
          return {
            color: ax > 4.6 ? TONES.dunShade : (ny > 0.32 ? TONES.dunLit : TONES.dunMain),
            mat: 'fur',
          };
        };

        // Broad gentle cranium (extends to |x| >= 7 at eye orbit z=22..25)
        superEllipsoid(0, 34.4, 22.5, 7.2, 5.4, 5.6, 2.35, headCoat, 'fur');
        // Cream-dusted forehead tuft
        ellipsoid(0, 39.2, 20.5, 4.2, 2.0, 2.6, (x) => (
          Math.abs(x) <= 2 ? TONES.creamLit : TONES.dunShade
        ), 'fur');

        // Compact sloping muzzle bridge
        sculptChain(
          [
            { x: 0, y: 33.8, z: 24, rx: 6.2, ry: 4.6, rz: 4.0, p: 2.25 },
            { x: 0, y: 32.2, z: 28.5, rx: 4.8, ry: 3.8, rz: 3.5, p: 2.2 },
            { x: 0, y: 31.0, z: 31.6, rx: 4.2, ry: 3.0, rz: 2.8, p: 2.2 },
          ],
          headCoat,
          'fur',
        );

        // Broad calm rosy-tan muzzle (`skin_living`) with carved nostrils
        superEllipsoid(0, 30.8, 32.8, 4.1, 2.8, 2.4, 2.2, (_x, y, z) => (
          z >= 34 || y <= 29 ? TONES.muzzleShade : TONES.muzzlePink
        ), 'skin_living');
        for (const s of [-1, 1]) {
          clearBox(s * 2, 31, 34, s * 3, 32, 35);
          point(s * 2, 31, 33, TONES.nostrilDark, 'skin_living');
          point(s * 3, 31, 33, TONES.nostrilDark, 'skin_living');
        }
        ellipsoid(0, 28.6, 31.4, 3.1, 1.5, 2.3, TONES.creamShade, 'fur');

        // Sturdy forward-curved ivory draft-ox horns (`ashlar`, LOD1-proof thickness)
        for (const s of [-1, 1]) {
          sculptChain(
            [
              { x: s * 4.8, y: 38.4, z: 20.6, rx: 2.35, ry: 2.2, rz: 2.2, p: 2.3 },
              { x: s * 9.5, y: 39.6, z: 22.8, rx: 2.05, ry: 1.95, rz: 1.95, p: 2.25 },
              { x: s * 11.6, y: 42.6, z: 25.6, rx: 1.75, ry: 1.7, rz: 1.7, p: 2.2 },
              { x: s * 10.6, y: 46.6, z: 27.4, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.15 },
              { x: s * 9.6, y: 49.4, z: 28.0, rx: 1.15, ry: 1.2, rz: 1.15, p: 2.1 },
            ],
            oxHornShader,
            'ashlar',
          );
        }

        // Broad calm lateral ears below horn bases
        for (const s of [-1, 1]) {
          sculptChain(
            [
              { x: s * 6.0, y: 35.4, z: 19.6, rx: 1.9, ry: 1.8, rz: 1.7, p: 2.1 },
              { x: s * 9.2, y: 34.8, z: 19.6, rx: 2.0, ry: 1.6, rz: 1.8, p: 2.1 },
              { x: s * 11.8, y: 33.8, z: 20.0, rx: 1.3, ry: 1.0, rz: 1.2, p: 2.0 },
            ],
            (_x, _y, z) => (z > 20.0 ? TONES.earInner : TONES.dunShade),
            'fur',
          );
        }

        // Style A recessed blinkable amber eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        placeRecessedEyePair(EYE_CFG);
      });

      // 3. Tufted hanging draft-ox tail
      part('tail', 'torso', [0, 29, -22], [-4, 10, -34], [4, 33, -18], 'fur', ({ ellipsoid, sculptChain }) => {
        sculptChain(
          [
            { x: 0, y: 29.5, z: -21.5, rx: 2.0, ry: 1.9, rz: 2.0, p: 2.1 },
            { x: 0, y: 25.5, z: -27.5, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.0 },
            { x: 0, y: 19.5, z: -29.2, rx: 1.15, ry: 1.15, rz: 1.15, p: 2.0 },
            { x: 0, y: 15.0, z: -29.0, rx: 1.1, ry: 1.15, rz: 1.1, p: 2.0 },
          ],
          () => TONES.dunShade,
          'fur',
        );
        ellipsoid(0, 12.8, -28.8, 1.9, 2.7, 1.9, () => TONES.dunDorsal, 'fur');
      });

      // 4. Four heavy kneed/hocked draft legs & wide cloven hooves grounded at y = 0..2
      const legs = [
        { id: 'FL', xHip: -7.2, zHip: 10, kneeZOff: 1.0, fetlockZOff: 0.0, hoofZOff: 0.7 },
        { id: 'FR', xHip: 7.2, zHip: 10, kneeZOff: 1.0, fetlockZOff: 0.0, hoofZOff: 0.7 },
        { id: 'BL', xHip: -7.2, zHip: -16, kneeZOff: -2.2, fetlockZOff: -0.4, hoofZOff: 0.6 },
        { id: 'BR', xHip: 7.2, zHip: -16, kneeZOff: -2.2, fetlockZOff: -0.4, hoofZOff: 0.6 },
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
              hipY: 22.8,
              kneeY: 11.4,
              fetlockY: 4.8,
              kneeZOff: leg.kneeZOff,
              fetlockZOff: leg.fetlockZOff,
              hoofZOff: leg.hoofZOff,
              rHip: [3.4, 3.7],
              rMidUpper: [2.6, 2.85],
              rKnee: [2.35, 2.5],
              rCannon: [1.75, 1.85],
              rFetlock: [2.05, 2.15],
              hoofH: 2,
              hoofRx: 2.45,
              hoofRz: 2.55,
              cloven: true,
              coatShade: draftOxCoat,
              sockShade: () => TONES.dunShade,
              sockTopY: 8.0,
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
  name: '温顺挽耕牛',
  nameEn: 'Gentle Plow Draft Ox',
  lore: 'Warm dun-umber homestead draft ox fitted with a carved oak plow yoke, leather traces, and a prominent brass cowbell.',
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
  saddleSeat: SADDLE_SEAT,
  tags: ['fauna', 'livestock', 'bovid', 'draft_ox', 'mount'],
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
