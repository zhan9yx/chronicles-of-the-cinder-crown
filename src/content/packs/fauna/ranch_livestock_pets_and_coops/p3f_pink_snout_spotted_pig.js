/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_pink_snout_spotted_pig.js
 * Wave CR-01 Rebuild | Pastoral Pack Rig Kit (`vs = 0.022m`)
 * Asset: `c8_rnch_pink_snout_spotted_pig` (粉鼻黑花猪 / Pink-Snout Spotted Pig)
 *
 * Charming ranch pink-snout spotted pig (~0.64m tall x 1.08m long): rosy-cream
 * pigskin marked with crisp charcoal-slate organic saddle & hip patches,
 * prominent flat rosy snout disk with dark nostrils, cute drooping lop ears
 * over brow, curly spiral tail, and neat cloven trotters grounded at y = 0..2.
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

export const ASSET_ID = 'c8_rnch_pink_snout_spotted_pig';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.022;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'skin_living',
  'fur',
  'ashlar',
  'eye_cornea',
  'eyelid_skin',
]);

// Palette: rosy-cream ranch pigskin with crisp charcoal-slate organic patches
const TONE = Object.freeze({
  skinLit: makeTone('fur', 0xf3cabf, 0.014),
  skinMain: makeTone('fur', 0xe5aea2, 0.015),
  skinShade: makeTone('fur', 0xc5857a, 0.015),
  skinBelly: makeTone('fur', 0xf6dbd2, 0.014),
  spotLit: makeTone('fur', 0x4d4f56, 0.02),
  spotMain: makeTone('fur', 0x36383e, 0.02),
  spotShade: makeTone('fur', 0x26272c, 0.018),
  snoutLit: makeTone('fur', 0xec9fa4, 0.014),
  snoutMain: makeTone('fur', 0xdc838a, 0.015),
  snoutRim: makeTone('fur', 0xba656d, 0.013),
  earInner: makeTone('fur', 0xd48d88, 0.014),
  nostril: makeTone('fur', 0x34191e, 0.01),
  mouthCrease: makeTone('fur', 0x6e373c, 0.012),
  hoofWall: makeTone('fur', 0x443733, 0.014),
  hoofSole: makeTone('fur', 0x29201d, 0.012),
  hoofRim: makeTone('fur', 0x67544d, 0.013),
  cleftFur: makeTone('fur', 0x36383e, 0.012),
});

const EYE_IRIS_HEX = 0xd49a4c;
const EYE_PUPIL_HEX = 0x16100d;
const EYE_GLINT_HEX = 0xfff9e8;
const EYE_LID_HEX = 0xb8766e;
const EYE_BROW_HEX = 0x4a4c52;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.14,
  nightGlow: 0.04,
  moodTint: 'warm_amber',
  nearLodMode: 'style_a_recessed',
  farLodMode: 'option1_micro_iris',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createPastoralExpressionSpec({
  vs: Math.min(VS, 0.02),
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#b8766e',
  lashHex: '#342420',
  lipHex: '#a36064',
  backingHex: '#281818',
  eyeGlowHex: '#d49a4c',
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = Object.freeze([0, 18, 12]);
const EYE_X_ABS = 6;
const EYE_Y_EVEN = 18;
const EYE_Z_EVEN = 16;

export const EYE_SOCKETS = computeEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  xCorneaAbs: EYE_X_ABS,
  yEven: EYE_Y_EVEN,
  zEven: EYE_Z_EVEN,
  widthZ: 3,
  heightY: 2,
  depthX: 2,
  irisHex: EYE_IRIS_HEX,
  eyelidHex: EYE_LID_HEX,
  pupilShape: 'Round',
  facingX: 1,
  facingZ: 0,
  nocturnal: false,
});
export const eyeSockets = EYE_SOCKETS;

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
  strideHz: 1.85,
  sway: 0.036,
  lateral: 0.024,
  counter: 0.026,
  tailLag: 0.35,
  breathHz: 0.48,
  breath: 0.002,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});
export const motionProfile = MOTION_PROFILE;

const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.12, 0.12], ry: [-0.16, 0.16], rz: [-0.08, 0.08], bend: 0.22 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.48], ry: [-0.38, 0.38], rz: [-0.16, 0.16], bend: 0.56 }),
  tail: jointLimits('tail', false, { rx: [-0.28, 0.34], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.52 }),
  leg_FL: jointLimits('leg_FL', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.45 }),
  leg_FR: jointLimits('leg_FR', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.45 }),
  leg_BL: jointLimits('leg_BL', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.45 }),
  leg_BR: jointLimits('leg_BR', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.45 }),
});

// Asymmetric crisp charcoal-slate saddle & hip patches (zero confetti speckle)
function isSpottedPigPatch(x, y, z) {
  const saddle = ((z - 2.0) / 6.8) ** 2 + ((y - 22.8) / 5.4) ** 2 + ((x - 4.2) / 7.2) ** 2;
  const hip = ((z + 11.5) / 5.6) ** 2 + ((y - 19.6) / 5.4) ** 2 + ((x + 5.2) / 6.0) ** 2;
  const topRump = ((z + 4.5) / 4.2) ** 2 + ((y - 25.0) / 3.4) ** 2 + ((x + 1.0) / 4.2) ** 2;
  return saddle < 1.0 || hip < 1.0 || topRump < 1.0;
}

const pinkSkinShader = makeSegmentedShader({
  lit: TONE.skinLit,
  main: TONE.skinMain,
  shade: TONE.skinShade,
  belly: TONE.skinBelly,
  bellyThreshold: -0.52,
  litThreshold: 0.4,
  shadeThreshold: -0.22,
  mat: 'skin_living',
});

const spotFurShader = makeSegmentedShader({
  lit: TONE.spotLit,
  main: TONE.spotMain,
  shade: TONE.spotShade,
  litThreshold: 0.42,
  shadeThreshold: -0.24,
  mat: 'fur',
});

function spottedBodyShader(x, y, z, nx = 0, ny = 0, nz = 0) {
  if (isSpottedPigPatch(x, y, z)) {
    return spotFurShader(x, y, z, nx, ny, nz);
  }
  return pinkSkinShader(x, y, z, nx, ny, nz);
}

function spottedHeadShader(x, y, z, nx = 0, ny = 0, nz = 0) {
  if (z >= 21.0 && y <= 19.0 && ny < 0.48) {
    return { color: ny < -0.35 ? TONE.snoutRim(x, y, z) : TONE.snoutMain(x, y, z), mat: 'skin_living' };
  }
  // Cute charcoal crown-left spot behind the ear
  const crownSpot = ((x + 4.5) / 4.2) ** 2 + ((y - 23.0) / 3.4) ** 2 + ((z - 13.5) / 4.2) ** 2;
  if (crownSpot < 1.0) {
    return spotFurShader(x, y, z, nx, ny, nz);
  }
  return pinkSkinShader(x, y, z, nx, ny, nz);
}

const pigLegShader = makeSegmentedShader({
  lit: TONE.skinMain,
  main: TONE.skinShade,
  shade: TONE.skinShade,
  litThreshold: 0.45,
  shadeThreshold: -0.3,
  mat: 'skin_living',
});

export function buildVisual(ctx = {}) {
  return buildPastoralRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Plump rounded ranch pig barrel with crisp charcoal-slate saddle & hip patches
      part('torso', 'root', [0, 16, -1], [-12, 6, -22], [12, 30, 18], 'skin_living', ({
        superEllipsoid,
        sculptChain,
      }) => {
        sculptChain(
          [
            { x: 0, y: 16.4, z: -18.2, rx: 4.5, ry: 4.2, rz: 3.0, p: 2.0 },
            { x: 0, y: 17.2, z: -11.6, rx: 9.0, ry: 8.8, rz: 6.8, p: 2.1 },
            { x: 0, y: 17.2, z: -1.0, rx: 9.8, ry: 9.4, rz: 8.0, p: 2.15 },
            { x: 0, y: 18.2, z: 8.0, rx: 9.2, ry: 9.0, rz: 6.6, p: 2.15 },
            { x: 0, y: 17.2, z: 12.6, rx: 6.8, ry: 6.0, rz: 3.4, p: 2.05 },
          ],
          spottedBodyShader,
          'skin_living',
        );

        // Soft rounded shoulder & ham bulges hugging articulated leg roots
        for (const s of [-1, 1]) {
          superEllipsoid(s * 6.0, 14.4, 8.5, 3.6, 4.4, 4.2, 2.1, spottedBodyShader, 'skin_living');
          superEllipsoid(s * 6.2, 14.8, -11.2, 3.9, 4.8, 4.6, 2.1, spottedBodyShader, 'skin_living');
        }
      });

      // 2. Thick sculpted pig neck (tucked strictly inside torso chest to prevent coplanar LOD1 z-fight),
      //    prominent softly-rounded rosy snout disk with twin recessed nostrils, drooping lop ears & Style A eyes
      part('head', 'torso', [...HEAD_PIVOT], [-12, 8, 4], [12, 32, 28], 'skin_living', ({
        point,
        clearBox,
        ellipsoid,
        superEllipsoid,
        sculptChain,
        placeRecessedEyePair,
      }) => {
        sculptChain(
          [
            { x: 0, y: 17.2, z: 8.4, rx: 6.2, ry: 5.8, rz: 3.6, p: 2.05 },
            { x: 0, y: 18.2, z: 12.6, rx: 6.8, ry: 6.2, rz: 4.2, p: 2.1 },
            { x: 0, y: 19.0, z: 16.2, rx: 7.3, ry: 6.6, rz: 4.6, p: 2.1 },
            { x: 0, y: 18.0, z: 19.6, rx: 4.9, ry: 4.1, rz: 3.0, p: 2.1 },
            { x: 0, y: 16.9, z: 22.3, rx: 4.0, ry: 3.2, rz: 2.2, p: 2.15 },
          ],
          spottedHeadShader,
          'skin_living',
        );

        // Chubby rosy cheeks keeping eyes visible cleanly from side and front 3/4
        for (const s of [-1, 1]) {
          ellipsoid(s * 4.2, 15.6, 15.5, 2.9, 2.7, 3.3, spottedHeadShader, 'skin_living');
        }

        // Prominent softly-rounded rosy snout disk with beveled rim & dark nostrils
        superEllipsoid(0, 16.9, 23.5, 3.9, 3.0, 1.3, 2.05, (x, y, z) => {
          const rNorm = Math.hypot(x / 3.8, (y - 16.9) / 2.9);
          if (rNorm > 0.72) return { color: TONE.snoutRim(x, y, z), mat: 'skin_living' };
          return { color: y >= 17.3 ? TONE.snoutLit(x, y, z) : TONE.snoutMain(x, y, z), mat: 'skin_living' };
        }, 'skin_living');

        for (const s of [-1, 1]) {
          clearBox(s * 1, 17, 25, s * 1, 17, 26);
          point(s * 1, 17, 24, TONE.nostril, 'skin_living');
          point(s * 2, 17, 24, TONE.snoutRim, 'skin_living');
        }
        // Gentle curved mouth crease below snout disk
        for (let x = -2; x <= 2; x += 1) {
          point(x, 14, 23, TONE.mouthCrease, 'skin_living');
          point(x, 14, 22, TONE.mouthCrease, 'skin_living');
        }
        for (const s of [-1, 1]) {
          point(s * 3, 14, 22, TONE.mouthCrease, 'skin_living');
          point(s * 3, 15, 21, TONE.mouthCrease, 'skin_living');
        }

        // Cute drooping lop ears framing the brow (right ear tip charmingly charcoal-spotted)
        for (const s of [-1, 1]) {
          const isSpottedEar = s > 0;
          sculptChain(
            [
              { x: s * 5.2, y: 23.4, z: 14.0, rx: 1.8, ry: 2.0, rz: 2.0, p: 2.0 },
              { x: s * 7.8, y: 26.2, z: 15.2, rx: 1.9, ry: 1.9, rz: 2.1, p: 2.0 },
              { x: s * 9.0, y: 25.4, z: 17.8, rx: 1.7, ry: 1.5, rz: 2.0, p: 2.0 },
              { x: s * 8.6, y: 23.2, z: 19.6, rx: 1.4, ry: 1.3, rz: 1.5, p: 2.0 },
            ],
            (x, y, z, _nx, ny, nz) => {
              if (isSpottedEar && z >= 17.6) {
                return { color: TONE.spotMain(x, y, z), mat: 'fur' };
              }
              if (nz > 0.25 && ny < 0.3 && z >= 15.8) {
                return { color: TONE.earInner(x, y, z), mat: 'skin_living' };
              }
              return { color: y >= 24.5 ? TONE.skinLit(x, y, z) : TONE.skinShade(x, y, z), mat: 'skin_living' };
            },
            'skin_living',
          );
        }

        // Style A recessed warm amber eyes (`eye_cornea` + `eyelid_skin`)
        placeRecessedEyePair({
          xCorneaAbs: EYE_X_ABS,
          yEven: EYE_Y_EVEN,
          zEven: EYE_Z_EVEN,
          widthZ: 3,
          heightY: 2,
          depthX: 2,
          irisHex: EYE_IRIS_HEX,
          pupilHex: EYE_PUPIL_HEX,
          glintHex: EYE_GLINT_HEX,
          lidHex: EYE_LID_HEX,
          browHex: EYE_BROW_HEX,
          horizontalPupil: false,
        });
      });

      // 3. Cute curly spiral pig tail rooted cleanly into the rounded rump
      part('tail', 'torso', [0, 18, -17], [-6, 13, -28], [6, 26, -13], 'skin_living', ({
        sculptChain,
      }) => {
        sculptChain(
          [
            { x: 0, y: 17.8, z: -16.0, rx: 1.7, ry: 1.7, rz: 1.7, p: 2.0 },
            { x: 0.2, y: 19.0, z: -19.8, rx: 1.45, ry: 1.45, rz: 1.45, p: 2.0 },
            { x: 1.9, y: 20.8, z: -22.2, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.0 },
            { x: 0.8, y: 23.2, z: -22.6, rx: 1.25, ry: 1.25, rz: 1.25, p: 2.0 },
            { x: -1.5, y: 23.0, z: -22.0, rx: 1.25, ry: 1.25, rz: 1.25, p: 2.0 },
            { x: -1.6, y: 20.6, z: -21.4, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.0 },
            { x: -0.2, y: 19.8, z: -23.0, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.0 },
          ],
          (x, y, z, _nx, _ny, _nz, t) => ({
            color: t > 0.65 ? TONE.snoutRim(x, y, z) : TONE.skinShade(x, y, z),
            mat: 'skin_living',
          }),
          'skin_living',
        );
      });

      // 4. Neat kneed/hocked legs ending in dark cloven trotters grounded flat at y = 0..2
      const legs = [
        { name: 'leg_FL', x: -6, z: 8, hipY: 12, kneeY: 6, kneeZOff: 1.0, front: true },
        { name: 'leg_FR', x: 6, z: 8, hipY: 12, kneeY: 6, kneeZOff: 1.0, front: true },
        { name: 'leg_BL', x: -6, z: -11, hipY: 12.5, kneeY: 6.5, kneeZOff: -1.4, front: false },
        { name: 'leg_BR', x: 6, z: -11, hipY: 12.5, kneeY: 6.5, kneeZOff: -1.4, front: false },
      ];
      for (const leg of legs) {
        part(
          leg.name,
          'torso',
          [leg.x, leg.hipY, leg.z],
          [leg.x - 4, 0, leg.z - 5],
          [leg.x + 4, leg.hipY + 5, leg.z + 5],
          'skin_living',
          ({ sculptUngulateLeg }) => {
            sculptUngulateLeg({
              xHip: leg.x,
              zHip: leg.z,
              hipY: leg.hipY,
              kneeY: leg.kneeY,
              fetlockY: 3.5,
              kneeZOff: leg.kneeZOff,
              fetlockZOff: -0.2,
              hoofZOff: 0.4,
              rHip: leg.front ? [2.3, 2.5] : [2.5, 2.8],
              rMidUpper: leg.front ? [1.85, 2.0] : [2.0, 2.2],
              rKnee: [1.65, 1.8],
              rCannon: [1.3, 1.4],
              rFetlock: [1.45, 1.55],
              hoofH: 2,
              hoofRx: 1.65,
              hoofRz: 1.8,
              cloven: true,
              coatShade: pigLegShader,
              hoofWall: TONE.hoofWall,
              hoofSole: TONE.hoofSole,
              hoofRim: TONE.hoofRim,
              cleftColor: TONE.cleftFur,
              hoofMat: 'ashlar',
              coatMat: 'skin_living',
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
  name: '粉鼻黑花猪',
  nameEn: 'Pink-Snout Spotted Pig',
  lore: 'A plump homestead pig with rosy skin, charcoal saddle patches, drooping ears, and a cheerful pink snout.',
  vs: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.231, y: 0.0, z: -0.539 }),
    max: Object.freeze({ x: 0.231, y: 0.638, z: 0.539 }),
  }),
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: ['fauna', 'livestock', 'ranch', 'swine', 'pig', 'quadruped'],
  buildVisual,
});

export function createInstance() {
  return ASSET_ENTRY.createInstance();
}

export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
