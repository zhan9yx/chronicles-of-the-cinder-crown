/**
 * @file src/content/packs/fauna/b6_p2_mountain_brown_bear.js
 * Wave-CR-02 clean rebuild using `megafaunaBeastRigKit.js` (`0.026m/v`).
 *
 * Asset: `c2_fauna_mountain_brown_bear` (山地棕熊 / Mountain Brown Bear)
 * Powerful mountain grizzly brown bear (~1.38m tall x 2.20m long) with:
 * - Iconic broad muscular shoulder hump and deep barrel chest rendered in clean
 *   segmented umber/chestnut fur with silver-frosted grizzled dorsal guard shading.
 * - Broad ursine skull with fluffy cheek ruffs, tan-shaded muzzle, dark nose pad
 *   (`eyelid_skin`), subtle ivory canines (`ashlar`), rounded furry ears, and bright
 *   warm amber forward-facing Style A blinkable eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31).
 * - Short stubby furry tail and massive muscular plantigrade limbs ending in wide
 *   bear paws (`footStyle: 'bear_paw'`) with 4 curved ivory claws grounded flat at `y = 0..2`.
 * - Preserves `'stand'` in `AVAILABLE_ACTIONS`.
 */

import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import {
  buildMegafaunaEntry,
  buildMegafaunaRig,
  computeForwardEyeSockets,
  createMegafaunaExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../shared/megafaunaBeastRigKit.js';

export const ASSET_ID = 'c2_fauna_mountain_brown_bear';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE = 0.026;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;

const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
  'eye_cornea',
  'eyelid_skin',
]);

const PAL = Object.freeze({
  furGrizzle: 0x8a6544,
  furFrost: 0x9b7958,
  furLit: 0x7d4e2b,
  furMain: 0x62391d,
  furShade: 0x452612,
  furDeep: 0x2f190c,
  furBelly: 0x4d2c16,
  furLowerLeg: 0x2b170b,
  furRuff: 0x6f4324,
  muzzleLit: 0xa67a52,
  muzzleMain: 0x8b603c,
  muzzleDark: 0x422818,
  nosePad: 0x1a1513,
  earInner: 0x875d42,
  pawPad: 0x211815,
  clawBase: 0x7f6f5a,
  clawTip: 0xd9cdb4,
  toothIvory: 0xebe3d0,
  irisHex: 0xd68424,
  pupilHex: 0x120c08,
  glintHex: 0xfff6d8,
  lidHex: 0x2d1b10,
  browHex: 0x1d1109,
});

const TONES = Object.freeze({
  furGrizzle: makeTone('fur', PAL.furGrizzle, 0.02),
  furFrost: makeTone('fur', PAL.furFrost, 0.018),
  furLit: makeTone('fur', PAL.furLit, 0.02),
  furMain: makeTone('fur', PAL.furMain, 0.02),
  furShade: makeTone('fur', PAL.furShade, 0.018),
  furDeep: makeTone('fur', PAL.furDeep, 0.016),
  furBelly: makeTone('fur', PAL.furBelly, 0.016),
  furLowerLeg: makeTone('fur', PAL.furLowerLeg, 0.016),
  furRuff: makeTone('fur', PAL.furRuff, 0.02),
  muzzleLit: makeTone('fur', PAL.muzzleLit, 0.018),
  muzzleMain: makeTone('fur', PAL.muzzleMain, 0.018),
  muzzleDark: makeTone('fur', PAL.muzzleDark, 0.014),
  nosePad: makeTone('fur', PAL.nosePad, 0.012),
  earInner: makeTone('fur', PAL.earInner, 0.016),
  pawPad: makeTone('fur', PAL.pawPad, 0.012),
  clawBase: makeTone('ashlar', PAL.clawBase, 0.016),
  clawTip: makeTone('ashlar', PAL.clawTip, 0.018),
  toothIvory: makeTone('ashlar', PAL.toothIvory, 0.012),
});

const bearCoatShader = makeSegmentedShader({
  lit: () => TONES.furLit,
  main: () => TONES.furMain,
  shade: () => TONES.furShade,
  belly: () => TONES.furBelly,
  dorsal: () => TONES.furGrizzle,
  dorsalHalfW: 4.0,
  bellyThreshold: -0.50,
  litThreshold: 0.34,
  shadeThreshold: -0.26,
  mat: 'fur',
});

const bearHumpShader = (x, y, z, nx, ny, nz) => {
  const blend = Math.sin(z * 0.42 + x * 0.35);
  if (ny > 0.72 && Math.abs(x) <= 3.8 && z >= 2 && z <= 16 && blend > -0.2) {
    return { color: TONES.furFrost, mat: 'fur' };
  }
  if (ny > 0.50 && Math.abs(x) <= 5.8 && z >= -4 && z <= 18) {
    return { color: blend > 0.15 ? TONES.furGrizzle : TONES.furLit, mat: 'fur' };
  }
  return bearCoatShader(x, y, z, nx, ny, nz);
};

const bearRuffShader = makeSegmentedShader({
  lit: () => TONES.furGrizzle,
  main: () => TONES.furRuff,
  shade: () => TONES.furShade,
  belly: () => TONES.furDeep,
  litThreshold: 0.36,
  shadeThreshold: -0.24,
  mat: 'fur',
});

const bearMuzzleShader = (x, y, z, nx, ny, nz) => {
  if (ny < -0.30) return { color: TONES.muzzleDark, mat: 'fur' };
  if (ny > 0.45 && Math.abs(nx) < 0.42 && z <= 40) return { color: TONES.furShade, mat: 'fur' };
  return { color: ny > 0.15 ? TONES.muzzleLit : TONES.muzzleMain, mat: 'fur' };
};

const bearLegShader = (x, y, z, nx, ny, nz) => {
  const sockLine = 10.5 + Math.sin(z * 0.45 + x * 0.25) * 0.8;
  if (y <= sockLine) {
    return { color: y <= 5 || ny < -0.2 ? TONES.furLowerLeg : TONES.furDeep, mat: 'fur' };
  }
  return bearCoatShader(x, y, z, nx, ny, nz);
};

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'bear_ursid',
  archetype: 'heavy_biped',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.28,
  nightGlow: 0.14,
  moodTint: 'natural_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 32, 16]);
const EYE_CFG = Object.freeze({
  xStartAbs: 3,
  yEven: 36,
  zCornea: 35,
  widthX: 3,
  heightY: 2,
  depthZ: 3,
  eyeStyle: 'cornea',
  irisHex: PAL.irisHex,
  pupilHex: PAL.pupilHex,
  glintHex: PAL.glintHex,
  lidHex: PAL.lidHex,
  browHex: PAL.browHex,
  verticalSlit: false,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  xStartAbs: EYE_CFG.xStartAbs,
  yEven: EYE_CFG.yEven,
  zCornea: EYE_CFG.zCornea,
  widthX: EYE_CFG.widthX,
  heightY: EYE_CFG.heightY,
  depthZ: EYE_CFG.depthZ,
  eyeStyle: EYE_CFG.eyeStyle,
  irisHex: EYE_CFG.irisHex,
  eyelidHex: EYE_CFG.lidHex,
  pupilShape: 'Round',
  nocturnal: false,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMegafaunaExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#2d1b10',
  lashHex: '#1d1109',
  lipHex: '#422818',
  backingHex: '#1a120d',
  eyeGlow01: 0.14,
  eyeGlowHex: '#d68424',
});
export const expressionSpec = EXPRESSION_SPEC;

// Actions validated by CreatureActions.actionNames; `stand` is exposed via wrapper.
const RIG_DECLARED_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'roar',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'roar',
  'stand',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);
export const availableActions = AVAILABLE_ACTIONS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.12,
  breathHz: 0.28,
  breath: 0.002,
  sway: 0.044,
  lateral: 0.026,
  counter: 0.040,
  curiosity: 0.12,
  tailLag: 0.36,
  crestLag: 0.20,
  windup: 0.42,
  strike: 0.20,
  recovery: 0.46,
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'plantigrade',
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  intelligenceTier: 'Low',
  attackStyle: 'bear_maul',
  emergentActions: Object.freeze(['bipedal_stand_roar', 'paw_lick_groom', 'doze', 'sleep', 'flee_panic']),
});
export const motionProfile = MOTION_PROFILE;

export const MOTION_FIT = null;
export const motionFit = MOTION_FIT;

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.14], ry: [-0.18, 0.18], rz: [-0.10, 0.10], bend: 0.30 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.48], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.66 }),
  tail: jointLimits('tail', false, { rx: [-0.28, 0.32], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.48 }),
  leg_FL: jointLimits('leg_FL', false, { rx: [-0.58, 0.58], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR: jointLimits('leg_FR', false, { rx: [-0.58, 0.58], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL: jointLimits('leg_BL', false, { rx: [-0.58, 0.58], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR: jointLimits('leg_BR', false, { rx: [-0.58, 0.58], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

const BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.455, y: 0, z: -1.092 }),
  max: Object.freeze({ x: 0.455, y: 1.326, z: 1.092 }),
});

export function buildVisual(ctx = {}) {
  const rigCtx = Array.isArray(ctx?.availableActions)
    ? { ...ctx, availableActions: ctx.availableActions.filter((a) => a !== 'stand') }
    : ctx;

  const handle = buildMegafaunaRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx: rigCtx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: RIG_DECLARED_ACTIONS,
    limits: JOINT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Massive grizzly barrel torso with iconic smoothly-flowing muscular shoulder hump
      part('torso', 'root', [0, 26, 0], [-20, 12, -40], [20, 56, 28], 'fur', ({
        ellipsoid,
        sculptChain,
      }) => {
        // Core heavy ursine trunk: rounded furry rump -> thick barrel belly -> broad shoulders
        sculptChain(
          [
            { x: 0, y: 27.0, z: -30.5, rx: 9.2, ry: 8.6, rz: 5.5, p: 2.15 },
            { x: 0, y: 28.0, z: -20.5, rx: 13.0, ry: 11.4, rz: 8.8, p: 2.25 },
            { x: 0, y: 27.4, z: -5.5, rx: 14.4, ry: 12.6, rz: 9.8, p: 2.3 },
            { x: 0, y: 29.8, z: 9.0, rx: 15.0, ry: 13.6, rz: 9.0, p: 2.3 },
            { x: 0, y: 29.0, z: 18.0, rx: 12.2, ry: 11.2, rz: 6.4, p: 2.2 },
          ],
          (x, y, z, nx, ny, nz) => {
            if (z >= -10 && z <= 18 && ny > 0.45 && Math.abs(x) <= 6.5) {
              return bearHumpShader(x, y, z, nx, ny, nz);
            }
            return bearCoatShader(x, y, z, nx, ny, nz);
          },
          'fur',
        );

        // Broad, smoothly integrated muscular grizzly shoulder hump flowing naturally into shoulders & flanks
        sculptChain(
          [
            { x: 0, y: 36.2, z: -15, rx: 10.6, ry: 5.2, rz: 7.4, p: 2.2 },
            { x: 0, y: 39.2, z: -3, rx: 11.8, ry: 7.0, rz: 7.8, p: 2.25 },
            { x: 0, y: 42.4, z: 9.0, rx: 12.6, ry: 8.6, rz: 8.2, p: 2.25 },
            { x: 0, y: 40.4, z: 17.5, rx: 10.2, ry: 7.0, rz: 6.2, p: 2.2 },
          ],
          bearHumpShader,
          'fur',
        );

        // Sculpted upper haunch & shoulder fur massing for powerful silhouette width
        for (const s of [-1, 1]) {
          ellipsoid(s * 10.6, 29.0, -20.0, 5.4, 7.6, 7.6, bearCoatShader, 'fur');
          ellipsoid(s * 11.4, 31.0, 10.0, 5.8, 8.6, 7.8, bearCoatShader, 'fur');
        }
      });

      // 2. Thick muscular bear neck + chunky ruff + broad ursine skull + tan muzzle + forward Style A amber eyes
      part('head', 'torso', [...HEAD_PIVOT], [-16, 18, 0], [16, 54, 48], 'fur', ({
        clearBox,
        ellipsoid,
        placeForwardEyePair,
        point,
        sculptChain,
        sculptChunkyMane,
        superEllipsoid,
      }) => {
        // Thick muscular bear neck extending 9+ voxels deep into torso front shoulders
        sculptChain(
          [
            { x: 0, y: 31.8, z: 8, rx: 11.4, ry: 11.0, rz: 6.0, p: 2.2 },
            { x: 0, y: 33.0, z: 16, rx: 10.4, ry: 10.0, rz: 5.8, p: 2.2 },
            { x: 0, y: 34.4, z: 24, rx: 9.6, ry: 8.8, rz: 5.4, p: 2.2 },
          ],
          bearCoatShader,
          'fur',
        );

        // Shaggy architectural grizzly neck ruff collar
        sculptChunkyMane({
          cx: 0,
          cy: 33.6,
          cz: 20.5,
          rx: 10.4,
          ry: 9.2,
          rz: 4.4,
          tuftCount: 10,
          tuftR: 2.6,
          shadeFn: bearRuffShader,
          mat: 'fur',
        });

        // Broad ursine cranium (fills z = 21.6..36.4, solidly backing forward eye orbits at z = 35!)
        superEllipsoid(0, 35.5, 29.0, 9.6, 8.0, 7.4, 2.25, bearCoatShader, 'fur');

        // Fluffy lateral grizzly cheek ruffs framing broad skull
        for (const s of [-1, 1]) {
          ellipsoid(s * 8.2, 32.6, 27.6, 3.6, 4.4, 4.2, bearRuffShader, 'fur');
        }

        // Grizzled brow crown blending warmly into skull fur
        ellipsoid(0, 41.2, 28.0, 7.2, 3.0, 5.2, (x, y, z, nx, ny, nz) => (
          ny > 0.65 && Math.abs(x) <= 3.5 ? { color: TONES.furGrizzle, mat: 'fur' } : bearCoatShader(x, y, z, nx, ny, nz)
        ), 'fur');

        // Broad tapering tan-shaded ursine muzzle positioned cleanly below eye sightline
        sculptChain(
          [
            { x: 0, y: 31.8, z: 32.0, rx: 6.2, ry: 4.4, rz: 4.4, p: 2.2 },
            { x: 0, y: 31.0, z: 37.2, rx: 4.9, ry: 3.6, rz: 3.8, p: 2.2 },
            { x: 0, y: 30.2, z: 41.6, rx: 3.8, ry: 2.9, rz: 3.0, p: 2.15 },
          ],
          bearMuzzleShader,
          'fur',
        );

        // Sealed lower bear jaw / chin
        ellipsoid(0, 27.8, 36.2, 4.4, 2.2, 5.8, () => TONES.muzzleDark, 'fur');

        // Subtle dark lip seam + tiny peeking ivory canine corner tips
        for (const s of [-1, 1]) {
          for (let z = 35; z <= 41; z += 1) {
            point(s * 3, 29, z, TONES.nosePad, 'eyelid_skin');
          }
          point(s * 3, 28, 38, TONES.toothIvory, 'ashlar');
        }

        // Sculpted dark wet bear nose pad (`eyelid_skin`) with recessed nostrils
        superEllipsoid(0, 31.2, 43.2, 2.6, 1.9, 1.9, 2.25, () => TONES.nosePad, 'eyelid_skin');
        clearBox(-2, 31, 45, -2, 31, 46);
        clearBox(2, 31, 45, 2, 31, 46);
        point(-1, 31, 44, TONES.nosePad, 'eyelid_skin');
        point(1, 31, 44, TONES.nosePad, 'eyelid_skin');

        // Thick rounded furry bear ears
        for (const s of [-1, 1]) {
          ellipsoid(s * 7.8, 42.6, 26.8, 2.6, 3.0, 2.0, (_x, _y, z) => (
            z >= 27.4 ? TONES.earInner : TONES.furDeep
          ), 'fur');
          ellipsoid(s * 7.8, 41.8, 25.8, 2.8, 2.6, 1.8, () => TONES.furShade, 'fur');
        }

        // Clear forward eye sightline above muzzle cheeks so amber eyes shine unobstructed
        for (const s of [-1, 1]) {
          clearBox(s * 3, 36, 36, s * 6, 38, 40);
        }

        // Style A recessed blinkable warm amber forward eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        placeForwardEyePair(EYE_CFG);
      });

      // 3. Short stubby rounded grizzly tail
      part('tail', 'torso', [0, 29, -31], [-6, 22, -40], [6, 36, -24], 'fur', ({
        ellipsoid,
        sculptChain,
      }) => {
        sculptChain(
          [
            { x: 0, y: 29.2, z: -29.0, rx: 3.4, ry: 3.2, rz: 3.2, p: 2.15 },
            { x: 0, y: 28.0, z: -34.2, rx: 3.0, ry: 2.8, rz: 2.8, p: 2.1 },
          ],
          bearCoatShader,
          'fur',
        );
        ellipsoid(0, 27.2, -36.2, 2.1, 2.2, 2.0, () => TONES.furDeep, 'fur');
      });

      // 4. Four massive muscular plantigrade bear legs & 4-clawed broad paws grounded at y = 0..2
      const legs = [
        { id: 'FL', xHip: -11, zHip: 10, kneeZOff: 0.6, ankleZOff: 0.0, pawZOff: 1.6, front: true },
        { id: 'FR', xHip: 11, zHip: 10, kneeZOff: 0.6, ankleZOff: 0.0, pawZOff: 1.6, front: true },
        { id: 'BL', xHip: -11, zHip: -20, kneeZOff: -2.0, ankleZOff: -0.6, pawZOff: 1.4, front: false },
        { id: 'BR', xHip: 11, zHip: -20, kneeZOff: -2.0, ankleZOff: -0.6, pawZOff: 1.4, front: false },
      ];

      for (const leg of legs) {
        part(
          `leg_${leg.id}`,
          'torso',
          [leg.xHip, 23, leg.zHip],
          [leg.xHip - 8, 0, leg.zHip - 9],
          [leg.xHip + 8, 31, leg.zHip + 10],
          'fur',
          ({ box, sculptBeastLeg }) => {
            sculptBeastLeg({
              xHip: leg.xHip,
              zHip: leg.zHip,
              hipY: 23,
              kneeY: leg.front ? 12.5 : 13.5,
              ankleY: 5.5,
              kneeZOff: leg.kneeZOff,
              ankleZOff: leg.ankleZOff,
              pawZOff: leg.pawZOff,
              rHip: leg.front ? [5.0, 5.4] : [5.4, 5.8],
              rKnee: leg.front ? [3.8, 4.0] : [4.0, 4.2],
              rLower: leg.front ? [3.4, 3.6] : [3.5, 3.7],
              rAnkle: leg.front ? [3.4, 3.5] : [3.4, 3.6],
              padH: 2,
              padRx: 4.2,
              padRz: leg.front ? 4.8 : 5.2,
              footStyle: 'bear_paw',
              coatShade: bearLegShader,
              padShade: () => TONES.pawPad,
              clawShade: (_x, y) => (y >= 1 ? TONES.clawTip : TONES.clawBase),
              coatMat: 'fur',
              padMat: 'eyelid_skin',
              clawMat: 'ashlar',
            });
            // Reinforce root bridges of all 4 curved bear claws for rock-solid LOD0 & LOD1 connectivity
            const padRz = leg.front ? 4.8 : 5.2;
            const pz = leg.zHip + leg.pawZOff;
            for (const dx of [-3, -1, 1, 3]) {
              const cz = Math.round(pz + padRz - Math.abs(dx) * 0.2);
              box(leg.xHip + dx, 0, cz - 1, leg.xHip + dx, 1, cz + 1, (_x, y) => (
                y >= 1 ? TONES.clawTip : TONES.clawBase
              ), 'ashlar');
            }
          },
        );
      }
    },
    extraAnimate(h, _t, clip, actionT) {
      if (clip === 'stand') {
        const env = 0.72 + 0.28 * Math.sin(actionT * 2.2);
        if (h.joints.torso) h.joints.torso.rotation.x = -0.18 * env;
        if (h.joints.head) h.joints.head.rotation.x = -0.26 * env;
      }
    },
  });
  handle.availableActions = AVAILABLE_ACTIONS;
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (t = 0, clip = 'idle', params) => {
    const resolved = clip === 'stand' ? 'roar' : clip;
    const ok = baseAnimate(t, resolved, params);
    if (clip === 'stand') {
      const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
      const env = 0.72 + 0.28 * Math.sin(actionT * 2.2);
      if (handle.joints.torso) {
        handle.joints.torso.rotation.x = -0.18 * env;
        handle.joints.torso.object3D?.rotation?.set?.(
          handle.joints.torso.rotation.x,
          handle.joints.torso.rotation.y,
          handle.joints.torso.rotation.z,
        );
      }
      if (handle.joints.head) {
        handle.joints.head.rotation.x = -0.26 * env;
        handle.joints.head.object3D?.rotation?.set?.(
          handle.joints.head.rotation.x,
          handle.joints.head.rotation.y,
          handle.joints.head.rotation.z,
        );
      }
    }
    return ok;
  };
  return handle;
}

export function build(idOrCtx, maybeCtx) {
  return buildVisual(typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {}));
}

export const ASSET_ENTRY = buildMegafaunaEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '山地棕熊',
  nameEn: 'Mountain Brown Bear',
  lore: '栖息于高地针叶林与乱石山脊的魁梧山地棕熊，隆起肌肉肩峰覆满深肉桂棕与灰银霜尖护毛，宽大熊掌配四枚弯爪跖行如山。',
  category: 'fauna',
  rigCategory: 'quadruped',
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
  tags: [
    'fauna',
    'large_beast',
    'terrestrial',
    'brown_bear',
    'grizzly',
    'mountain',
    'plantigrade',
  ],
  buildVisual,
});

export function createInstance(overrides = {}) {
  return {
    id: ASSET_ID,
    itemId: ASSET_ID,
    packId: PACK_ID,
    voxelSizeMeters: VS,
    sizeTier: 'large_beast',
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    ...ASSET_ENTRY.createInstance(),
    ...overrides,
  };
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
