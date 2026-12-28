/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_goat.js
 * Wave-CR-01 clean rebuild using `pastoralPackRigKit.js` (`0.024m/v`).
 *
 * Asset: `c4_wildlife_goat` (荒野山羊 / Wild Mountain Goat)
 * Agile alpine/meadow billy goat (~1.14m tall x 1.24m long) with crisp cream-and-
 * slate coat, dark dorsal stripe, sculpted goatee chin beard, swept-back ridged
 * keratin horns (`ashlar`), alert cupped ears, golden horizontal-pupil Style A
 * blinkable eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31), short upright tail,
 * and crisp kneed/hocked legs with cloven hooves grounded at `y = 0..2`.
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

export const ASSET_ID = 'c4_wildlife_goat';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE = 0.024;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;
export const RANKS = Object.freeze(['adult']);
export const FORMS = Object.freeze(['base', 'scimitar_horn']);

const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
]);

const PAL = Object.freeze({
  creamLit: 0xf4efe4,
  creamMain: 0xe3dac8,
  creamShade: 0xc2b8a4,
  slateLit: 0x7b7f88,
  slateMain: 0x565a64,
  slateShade: 0x3b3e47,
  dorsalDark: 0x262830,
  beardLit: 0xe9e2d2,
  beardShade: 0xc7beaa,
  noseDark: 0x382f31,
  noseShade: 0x221c1e,
  earInner: 0xd8bcb2,
  hornBase: 0x584e44,
  hornRidge: 0x90806e,
  hornTip: 0x26211d,
  hoofWall: 0x1f1d20,
  hoofSole: 0x141214,
  hoofRim: 0x423e42,
  irisHex: 0xe6b82e,
  pupilHex: 0x14100b,
  glintHex: 0xfff8e2,
  lidHex: 0x3b3d46,
  browHex: 0x262830,
});

const TONES = Object.freeze({
  creamLit: makeTone('fur', PAL.creamLit, 0.018),
  creamMain: makeTone('fur', PAL.creamMain, 0.02),
  creamShade: makeTone('fur', PAL.creamShade, 0.018),
  slateLit: makeTone('fur', PAL.slateLit, 0.018),
  slateMain: makeTone('fur', PAL.slateMain, 0.02),
  slateShade: makeTone('fur', PAL.slateShade, 0.018),
  dorsalDark: makeTone('fur', PAL.dorsalDark, 0.015),
  beardLit: makeTone('fur', PAL.beardLit, 0.018),
  beardShade: makeTone('fur', PAL.beardShade, 0.018),
  earInner: makeTone('fur', PAL.earInner, 0.016),
  noseDark: makeTone('fur', PAL.noseDark, 0.014),
  noseShade: makeTone('fur', PAL.noseShade, 0.012),
  hornBase: makeTone('ashlar', PAL.hornBase, 0.02),
  hornRidge: makeTone('ashlar', PAL.hornRidge, 0.02),
  hornTip: makeTone('ashlar', PAL.hornTip, 0.015),
  hoofWall: makeTone('ashlar', PAL.hoofWall, 0.016),
  hoofSole: makeTone('ashlar', PAL.hoofSole, 0.012),
  hoofRim: makeTone('ashlar', PAL.hoofRim, 0.016),
});

const creamCoat = makeSegmentedShader({
  lit: () => TONES.creamLit,
  main: () => TONES.creamMain,
  shade: () => TONES.creamShade,
  dorsal: () => TONES.dorsalDark,
  dorsalHalfW: 1.2,
  litThreshold: 0.34,
  shadeThreshold: -0.26,
  mat: 'fur',
});

const slateCoat = makeSegmentedShader({
  lit: () => TONES.slateLit,
  main: () => TONES.slateMain,
  shade: () => TONES.slateShade,
  dorsal: () => TONES.dorsalDark,
  dorsalHalfW: 1.2,
  litThreshold: 0.36,
  shadeThreshold: -0.24,
  mat: 'fur',
});

// Crisp alpine cream-and-slate patterned coat with dark dorsal spine stripe
const goatBodyShader = (x, y, z, nx = 0, ny = 0, nz = 0) => {
  if (ny > 0.56 && Math.abs(x) <= 1.25) return { color: TONES.dorsalDark, mat: 'fur' };
  const isSlateZone = z >= 3 || (z <= -13 && y >= 22) || (ny < -0.58 && z > -12);
  if (isSlateZone) return slateCoat(x, y, z, nx, ny, nz);
  return creamCoat(x, y, z, nx, ny, nz);
};

const goatHornShader = (_x, y, z, _nx, _ny, _nz, t = 0) => {
  if (t >= 0.80) return { color: TONES.hornTip, mat: 'ashlar' };
  const ridge = Math.sin((y * 0.9 - z * 0.8) * 1.45);
  return { color: ridge > 0.2 ? TONES.hornRidge : TONES.hornBase, mat: 'ashlar' };
};

export const SPECIES_TAXONOMY = Object.freeze({
  class: 'mammal',
  family: 'bovidae',
  species: 'mountain_goat',
  clade: 'ungulate',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.34,
  nightGlow: 0.10,
  moodTint: 'gold',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 26, 10]);
const EYE_CFG = Object.freeze({
  xCorneaAbs: 4,
  yEven: 32,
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
  eyelidHex: '#3b3d46',
  lashHex: '#1f2128',
  lipHex: '#382f31',
  backingHex: '#1e1819',
  eyeGlowHex: '#e6b82e',
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'backstep',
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
  strideHz: 1.92,
  sway: 0.024,
  lateral: 0.014,
  counter: 0.022,
  tailLag: 0.36,
  breathHz: 0.48,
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
  head: jointLimits('head', false, { rx: [-0.40, 0.56], ry: [-0.44, 0.44], rz: [-0.20, 0.20], bend: 0.66 }),
  tail: jointLimits('tail', false, { rx: [-0.38, 0.40], ry: [-0.36, 0.36], rz: [-0.24, 0.24], bend: 0.52 }),
  leg_FL: jointLimits('leg_FL', false, { rx: [-0.62, 0.62], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
  leg_FR: jointLimits('leg_FR', false, { rx: [-0.62, 0.62], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
  leg_BL: jointLimits('leg_BL', false, { rx: [-0.62, 0.62], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
  leg_BR: jointLimits('leg_BR', false, { rx: [-0.62, 0.62], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
});

const BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.24, y: 0, z: -0.60 }),
  max: Object.freeze({ x: 0.24, y: 1.176, z: 0.648 }),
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
      // 1. Agile trim caprine torso with flat athletic ribcage & cream-and-slate coat
      part('torso', 'root', [0, 21, 0], [-10, 12, -22], [10, 34, 16], 'fur', ({
        ellipsoid,
        sculptChain,
      }) => {
        sculptChain(
          [
            { x: 0, y: 23.0, z: -15.5, rx: 5.2, ry: 5.4, rz: 4.5, p: 2.15 },
            { x: 0, y: 23.2, z: -9.0, rx: 6.2, ry: 6.2, rz: 5.2, p: 2.2 },
            { x: 0, y: 22.8, z: -1.0, rx: 6.4, ry: 6.6, rz: 5.4, p: 2.25 },
            { x: 0, y: 23.8, z: 7.0, rx: 6.2, ry: 6.8, rz: 4.8, p: 2.25 },
            { x: 0, y: 24.0, z: 11.5, rx: 5.0, ry: 5.6, rz: 3.6, p: 2.1 },
          ],
          goatBodyShader,
          'fur',
        );
        // Subtle crisp alpine withers ridge & dorsal stripe anchor
        ellipsoid(0, 29.0, 6.0, 3.2, 2.8, 4.8, (x, y, z, nx, ny, nz) => (
          Math.abs(x) <= 1.2 ? TONES.dorsalDark : slateCoat(x, y, z, nx, ny, nz)
        ), 'fur');
      });

      // 2. Alert upright neck + angular wedge head + goatee + swept scimitar horns + golden Style A eyes
      part('head', 'torso', [...HEAD_PIVOT], [-10, 18, -4], [10, 49, 28], 'fur', ({
        clearBox,
        ellipsoid,
        placeRecessedEyePair,
        point,
        sculptChain,
        superEllipsoid,
      }) => {
        // Upright rising goat neck overlapping 8v deep into torso chest (zero seam gap)
        sculptChain(
          [
            { x: 0, y: 24.2, z: 3.5, rx: 4.8, ry: 5.2, rz: 3.8, p: 2.15 },
            { x: 0, y: 27.6, z: 9.0, rx: 4.3, ry: 4.6, rz: 3.6, p: 2.15 },
            { x: 0, y: 31.2, z: 13.8, rx: 4.0, ry: 4.2, rz: 3.4, p: 2.1 },
          ],
          (x, y, z, nx, ny, nz) => (
            ny > 0.52 && Math.abs(x) <= 1.2 ? TONES.dorsalDark : slateCoat(x, y, z, nx, ny, nz)
          ),
          'fur',
        );

        const headCoat = (x, y, z, nx, ny, nz) => {
          const ax = Math.abs(x);
          if (ny > 0.25 && ax <= 1.6 && z >= 14 && z <= 23) {
            return { color: TONES.creamLit, mat: 'fur' };
          }
          if (ax <= 1.4 && y >= 33 && z >= 15 && z <= 20) {
            return { color: TONES.creamLit, mat: 'fur' };
          }
          return slateCoat(x, y, z, nx, ny, nz);
        };

        // Refined caprine cranium (extends to |x| >= 5 at eye orbit z=16..19)
        superEllipsoid(0, 32.6, 16.8, 5.1, 4.0, 4.2, 2.25, headCoat, 'fur');

        // Trim tapered alpine muzzle
        sculptChain(
          [
            { x: 0, y: 31.8, z: 18.8, rx: 4.2, ry: 3.3, rz: 3.0, p: 2.15 },
            { x: 0, y: 30.8, z: 22.6, rx: 2.8, ry: 2.5, rz: 2.6, p: 2.1 },
            { x: 0, y: 30.2, z: 24.8, rx: 2.1, ry: 2.0, rz: 1.9, p: 2.05 },
          ],
          headCoat,
          'fur',
        );

        // Dark nose pad (`skin_living`) with crisp nostrils
        superEllipsoid(0, 30.4, 25.4, 1.9, 1.5, 1.4, 2.0, TONES.noseDark, 'skin_living');
        for (const s of [-1, 1]) {
          clearBox(s, 30, 26, s, 30, 27);
          point(s, 30, 25, TONES.noseShade, 'skin_living');
        }

        // Sculpted pointed goatee chin beard hanging under jaw
        sculptChain(
          [
            { x: 0, y: 28.6, z: 22.6, rx: 1.8, ry: 1.8, rz: 1.8, p: 2.0 },
            { x: 0, y: 25.4, z: 23.0, rx: 1.45, ry: 1.9, rz: 1.5, p: 2.0 },
            { x: 0, y: 22.4, z: 22.4, rx: 0.9, ry: 1.4, rz: 1.0, p: 2.0 },
          ],
          (_x, y) => (y <= 24 ? TONES.beardShade : TONES.beardLit),
          'fur',
        );

        // Dramatic swept-back ridged keratin scimitar horns (`ashlar`, LOD1-proof thickness)
        for (const s of [-1, 1]) {
          sculptChain(
            [
              { x: s * 2.4, y: 35.6, z: 15.2, rx: 1.65, ry: 1.85, rz: 1.8, p: 2.3 },
              { x: s * 3.0, y: 40.4, z: 12.2, rx: 1.5, ry: 1.7, rz: 1.65, p: 2.25 },
              { x: s * 4.0, y: 44.2, z: 7.4, rx: 1.35, ry: 1.5, rz: 1.45, p: 2.2 },
              { x: s * 4.8, y: 46.2, z: 2.0, rx: 1.25, ry: 1.35, rz: 1.3, p: 2.15 },
              { x: s * 5.2, y: 45.6, z: -2.0, rx: 1.05, ry: 1.15, rz: 1.1, p: 2.1 },
            ],
            goatHornShader,
            'ashlar',
          );
        }

        // Alert cupped lateral ears pointing outward and slightly up
        for (const s of [-1, 1]) {
          sculptChain(
            [
              { x: s * 4.4, y: 34.0, z: 14.2, rx: 1.25, ry: 1.35, rz: 1.2, p: 2.1 },
              { x: s * 6.8, y: 35.2, z: 13.8, rx: 1.3, ry: 1.25, rz: 1.15, p: 2.1 },
              { x: s * 8.6, y: 36.2, z: 13.6, rx: 0.9, ry: 0.95, rz: 0.85, p: 2.0 },
            ],
            (_x, _y, z) => (z > 13.9 ? TONES.earInner : TONES.slateShade),
            'fur',
          );
        }
        // Subtle forehead tuft linking horn bases cleanly
        ellipsoid(0, 36.2, 16.0, 2.2, 1.2, 1.6, () => TONES.creamLit, 'fur');

        // Golden horizontal-pupil Style A blinkable eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        placeRecessedEyePair(EYE_CFG);
      });

      // 3. Pert short upright alpine goat tail
      part('tail', 'torso', [0, 24, -18], [-4, 20, -26], [4, 34, -14], 'fur', ({ sculptChain }) => {
        sculptChain(
          [
            { x: 0, y: 24.4, z: -16.5, rx: 1.9, ry: 1.9, rz: 1.8, p: 2.05 },
            { x: 0, y: 27.6, z: -20.2, rx: 1.45, ry: 1.65, rz: 1.5, p: 2.0 },
            { x: 0, y: 30.8, z: -21.8, rx: 1.0, ry: 1.25, rz: 1.1, p: 2.0 },
          ],
          (_x, _y, z, _nx, ny) => (ny < -0.15 || z > -18.5 ? TONES.creamMain : TONES.dorsalDark),
          'fur',
        );
      });

      // 4. Four agile kneed/hocked goat legs aligned on even xHip (+/-4) for symmetric LOD1 survival
      const legs = [
        { id: 'FL', xHip: -4, zHip: 8, kneeZOff: 0.8, fetlockZOff: 0.0, hoofZOff: 0.6 },
        { id: 'FR', xHip: 4, zHip: 8, kneeZOff: 0.8, fetlockZOff: 0.0, hoofZOff: 0.6 },
        { id: 'BL', xHip: -4, zHip: -12, kneeZOff: -1.8, fetlockZOff: -0.3, hoofZOff: 0.5 },
        { id: 'BR', xHip: 4, zHip: -12, kneeZOff: -1.8, fetlockZOff: -0.3, hoofZOff: 0.5 },
      ];

      for (const leg of legs) {
        part(
          `leg_${leg.id}`,
          'torso',
          [leg.xHip, 18, leg.zHip],
          [leg.xHip - 4, 0, leg.zHip - 6],
          [leg.xHip + 4, 24, leg.zHip + 6],
          'fur',
          ({ sculptUngulateLeg }) => {
            sculptUngulateLeg({
              xHip: leg.xHip,
              zHip: leg.zHip,
              hipY: 19.0,
              kneeY: 9.8,
              fetlockY: 4.2,
              kneeZOff: leg.kneeZOff,
              fetlockZOff: leg.fetlockZOff,
              hoofZOff: leg.hoofZOff,
              rHip: [2.25, 2.5],
              rMidUpper: [1.75, 1.95],
              rKnee: [1.55, 1.7],
              rCannon: [1.28, 1.32],
              rFetlock: [1.42, 1.48],
              hoofH: 2,
              hoofRx: 1.55,
              hoofRz: 1.65,
              cloven: true,
              coatShade: leg.zHip > 0 ? slateCoat : creamCoat,
              sockShade: () => TONES.slateShade,
              sockTopY: 10.5,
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
  name: '荒野山羊',
  nameEn: 'Wild Mountain Goat',
  lore: 'Agile alpine billy goat with a crisp cream-and-slate coat, swept ridged scimitar horns, pointed chin beard, and golden horizontal pupils.',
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
  tags: ['fauna', 'wildlife', 'caprid', 'goat'],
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
