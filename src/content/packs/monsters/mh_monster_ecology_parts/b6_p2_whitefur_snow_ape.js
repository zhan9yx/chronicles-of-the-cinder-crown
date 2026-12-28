/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_whitefur_snow_ape.js
 * Wave-CR-02 clean rebuild using `megafaunaBeastRigKit.js` (`0.026m/v`).
 *
 * Asset: `c6_mhe_whitefur_snow_ape` (白毛雪猿 / Whitefur Glacier Ape)
 * Burly mountain tundra snow ape / yeti (~1.42m tall x 1.24m wide x 1.44m long)
 * built with stacked shaggy snow-white & pale-slate fur masses, wide sculpted
 * slate-skin chest & craggy brow ridge, shaggy yeti sideburns & beard, sharp
 * golden Style A blinkable eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31),
 * frost-banded muscular knuckle-walking arms, and sturdy plantigrade hind feet
 * grounded solidly at `y = 0..2`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  buildMegafaunaEntry,
  buildMegafaunaRig,
  computeForwardEyeSockets,
  createMegafaunaExpressionSpec,
  evenLo,
  makeSegmentedShader,
  makeTone,
} from '../../shared/megafaunaBeastRigKit.js';

export const ASSET_ID = 'c6_mhe_whitefur_snow_ape';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
export const VOXEL_SIZE = 0.026;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'snow',
  'ice',
  'ashlar',
  'skin_living',
  'eye_cornea',
  'eyelid_skin',
]);

const PAL = Object.freeze({
  furLit: 0xf4f7fa,
  furMain: 0xdce4ed,
  furMid: 0xaab9ca,
  furShade: 0x67798e,
  snowLit: 0xf9fcff,
  snowShade: 0xe2eaf2,
  iceBright: 0xd8f5ff,
  iceMain: 0x6bcdf0,
  iceDeep: 0x2c86b3,
  skinLit: 0x526174,
  skinMain: 0x3b4757,
  skinDark: 0x262f3b,
  palmDark: 0x1e242c,
  palmEdge: 0x39424f,
  fangIvory: 0xf8f3e4,
  fangBase: 0xd6cebc,
  mouthDark: 0x2e1a22,
  tongueMuted: 0xb85868,
  irisHex: 0xffc62e,
  pupilHex: 0x140f08,
  glintHex: 0xfffce0,
  lidHex: 0x2f3a48,
  browHex: 0x1e2632,
});

const TONES = Object.freeze({
  furLit: makeTone('fur', PAL.furLit, 0.015),
  furMain: makeTone('fur', PAL.furMain, 0.016),
  furMid: makeTone('fur', PAL.furMid, 0.016),
  furShade: makeTone('fur', PAL.furShade, 0.015),
  snowLit: makeTone('plaster', PAL.snowLit, 0.012),
  snowShade: makeTone('plaster', PAL.snowShade, 0.014),
  iceBright: makeTone('ashlar', PAL.iceBright, 0.012),
  iceMain: makeTone('ashlar', PAL.iceMain, 0.016),
  iceDeep: makeTone('ashlar', PAL.iceDeep, 0.014),
  skinLit: makeTone('plaster', PAL.skinLit, 0.012),
  skinMain: makeTone('plaster', PAL.skinMain, 0.012),
  skinDark: makeTone('plaster', PAL.skinDark, 0.010),
  palmDark: makeTone('plaster', PAL.palmDark, 0.012),
  palmEdge: makeTone('plaster', PAL.palmEdge, 0.012),
  fangIvory: makeTone('ashlar', PAL.fangIvory, 0.010),
  fangBase: makeTone('ashlar', PAL.fangBase, 0.010),
  mouthDark: makeTone('plaster', PAL.mouthDark, 0.008),
  tongueMuted: makeTone('plaster', PAL.tongueMuted, 0.010),
});

const yetiFur = makeSegmentedShader({
  lit: () => TONES.furLit,
  main: () => TONES.furMain,
  shade: () => TONES.furShade,
  belly: () => TONES.furShade,
  dorsal: () => TONES.furLit,
  dorsalHalfW: 6.5,
  litThreshold: 0.24,
  shadeThreshold: -0.24,
  bellyThreshold: -0.44,
  mat: 'fur',
});

const yetiLimbFur = makeSegmentedShader({
  lit: () => TONES.furLit,
  main: () => TONES.furMid,
  shade: () => TONES.furShade,
  litThreshold: 0.34,
  shadeThreshold: -0.26,
  mat: 'fur',
});

const slateSkin = makeSegmentedShader({
  lit: () => TONES.skinLit,
  main: () => TONES.skinMain,
  shade: () => TONES.skinDark,
  litThreshold: 0.36,
  shadeThreshold: -0.24,
  mat: 'skin_living',
});

const snowMantle = makeSegmentedShader({
  lit: () => TONES.snowLit,
  main: () => TONES.snowLit,
  shade: () => TONES.snowShade,
  litThreshold: 0.16,
  shadeThreshold: -0.35,
  mat: 'snow',
});

const iceBracerShader = (x, y, z, nx = 0, ny = 0, nz = 0, t = 0) => {
  if (t > 0.66 || ny > 0.5) return { color: TONES.iceBright(x, y, z), mat: 'ice' };
  if (t < 0.25 || ny < -0.35) return { color: TONES.iceDeep(x, y, z), mat: 'ice' };
  return { color: TONES.iceMain(x, y, z), mat: 'ice' };
};

const padShader = (x, y, z) => ({
  color: y <= 0 ? TONES.palmDark(x, y, z) : TONES.palmEdge(x, y, z),
  mat: 'skin_living',
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'ogre_troll',
  archetype: 'heavy_biped',
  intelligenceTier: 'Low',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'roar',
  'attack',
  'attack_bite',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.25,
  moodTint: Object.freeze([1.0, 0.78, 0.18]),
});

const HEAD_PIVOT = [0, 40, 16];
const EYE_SPEC = Object.freeze({
  xStartAbs: 2,
  yEven: 40,
  zCornea: 27,
  widthX: 3,
  heightY: 2,
  depthZ: 2,
});

const _RAW_EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  ...EYE_SPEC,
  eyeStyle: 'cornea',
  irisHex: PAL.irisHex,
  eyelidHex: PAL.lidHex,
  pupilShape: 'Round',
  nocturnal: false,
});

// Exact VoxelCraftKernel vertex coordinates: voxel [i] spans [i, i+1] and exposed +Z cornea sits at zCornea+1
export const EYE_SOCKETS = Object.freeze(_RAW_EYE_SOCKETS.map((s) => {
  const isL = s.side === 'L';
  const minX = (isL ? -(EYE_SPEC.xStartAbs + EYE_SPEC.widthX - 1) : EYE_SPEC.xStartAbs) - HEAD_PIVOT[0];
  const maxX = (isL ? -EYE_SPEC.xStartAbs + 1 : EYE_SPEC.xStartAbs + EYE_SPEC.widthX) - HEAD_PIVOT[0];
  const minY = EYE_SPEC.yEven - HEAD_PIVOT[1];
  const maxY = EYE_SPEC.yEven + EYE_SPEC.heightY - HEAD_PIVOT[1];
  const minZ = EYE_SPEC.zCornea - HEAD_PIVOT[2];
  const maxZ = EYE_SPEC.zCornea + 1 - HEAD_PIVOT[2];
  const r = (v) => Number((v * VS).toFixed(5));
  return Object.freeze({
    ...s,
    bounds: Object.freeze({
      min: Object.freeze([r(minX), r(minY), r(minZ)]),
      max: Object.freeze([r(maxX), r(maxY), r(maxZ)]),
    }),
    center: Object.freeze([r((minX + maxX) * 0.5), r((minY + maxY) * 0.5), r((minZ + maxZ) * 0.5)]),
  });
}));
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMegafaunaExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#2f3a48',
  lashHex: '#181f28',
  lipHex: '#2b1e24',
  backingHex: '#1c1218',
  eyeGlow01: 0.28,
  eyeGlowHex: '#ffc62e',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'heavy',
  intelligenceTier: 'Medium',
  attackStyle: 'bear_maul',
  emergentActions: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.72,
  sway: 0.06,
  lateral: 0.022,
  counter: 0.052,
  tailLag: 0.34,
  crestLag: 0.16,
  curiosity: 0.24,
  breathHz: 0.56,
  breath: 0.002,
  jawOpen: 0.48,
  windup: 0.32,
  strike: 0.14,
  recovery: 0.38,
  availableActions: AVAILABLE_ACTIONS,
});

const APE_JOINT_LIMITS = Object.freeze({
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-1.35, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-1.35, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 1.25], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 1.25], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  torso: jointLimits('torso', false, { rx: [-0.28, 0.3], ry: [-0.24, 0.24], rz: [-0.16, 0.16], bend: 0.3 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.4], ry: [-0.44, 0.44], rz: [-0.2, 0.2], bend: 0.42 }),
  head: jointLimits('head', false, { rx: [-0.4, 0.44], ry: [-0.5, 0.5], rz: [-0.22, 0.22], bend: 0.46 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.5], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.34], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.32 }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -5 * VS, 1 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -5 * VS, 1 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -3 * VS, 1.5 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -3 * VS, 1.5 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -2 * VS, 11 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.585, y: 0.0, z: -0.741 }),
  max: Object.freeze({ x: 0.585, y: 1.404, z: 0.741 }),
});

export function buildWhitefurSnowApeRig(assetId = ASSET_ID, ctx = {}) {
  const vs = ctx.voxelSizeMeters ?? VS;
  const handle = buildMegafaunaRig({
    id: assetId,
    voxelSizeMeters: vs,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: APE_JOINT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Pelvis: stocky shaggy yeti hindquarters (fully rounded ends)
      part('pelvis', 'root', [0, 19, -11], [-13, 10, -22], [13, 33, -1], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 17.5, z: -18.5, rx: 6.4, ry: 5.8, rz: 4.0, p: 2.15 },
            { x: 0, y: 19.6, z: -12.0, rx: 10.6, ry: 8.8, rz: 6.4, p: 2.25 },
            { x: 0, y: 23.0, z: -5.2, rx: 11.2, ry: 9.2, rz: 4.4, p: 2.2 },
          ],
          yetiFur,
          'fur',
        );
        // Fluffy layered rump & hip skirts
        for (const s of [-1, 1]) {
          h.ellipsoid(s * 8.2, 20.5, -12.5, 4.8, 5.8, 5.6, yetiFur, 'fur');
        }
        h.ellipsoid(0, 26.8, -12.0, 7.6, 2.8, 5.8, snowMantle, 'snow');
      });

      // 2. Tail_0: thick bushy snow-white tuft tail
      part('tail_0', 'pelvis', [0, 19, -18], [-5, 13, -28], [5, 26, -15], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 19.0, z: -17.8, rx: 2.8, ry: 2.6, rz: 2.8, p: 2.1 },
            { x: 0, y: 21.2, z: -22.8, rx: 2.8, ry: 2.5, rz: 2.8, p: 2.1 },
            { x: 0, y: 22.8, z: -25.8, rx: 2.1, ry: 1.9, rz: 2.0, p: 2.0 },
          ],
          yetiFur,
          'fur',
        );
      });

      // 3. Torso: burly yeti dome shoulders, wide sculpted slate-skin chest & layered snow cape
      part('torso', 'pelvis', [0, 25, -4], [-18, 16, -14], [18, 54, 18], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 23.0, z: -9.5, rx: 9.8, ry: 8.6, rz: 4.6, p: 2.2 },
            { x: 0, y: 26.5, z: -3.2, rx: 12.6, ry: 11.2, rz: 6.8, p: 2.3 },
            { x: 0, y: 32.5, z: 3.8, rx: 14.4, ry: 12.6, rz: 7.8, p: 2.35 },
            { x: 0, y: 37.5, z: 10.6, rx: 13.4, ry: 11.0, rz: 6.4, p: 2.35 },
            { x: 0, y: 39.2, z: 14.4, rx: 9.4, ry: 8.2, rz: 3.6, p: 2.25 },
          ],
          yetiFur,
          'fur',
        );
        // Sculpted bare weathered slate-skin pectoral & sternum plate (cleanly framed in white fur)
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 4.6, 32.8, 11.4, 4.8, 4.4, 4.0, 2.35, slateSkin, 'skin_living');
          h.ellipsoid(s * 7.8, 30.8, 10.6, 3.6, 4.6, 3.8, yetiFur, 'fur');
        }
        h.superEllipsoid(0, 28.4, 10.2, 4.4, 3.8, 3.4, 2.25, slateSkin, 'skin_living');
        // Continuous sloped burly yeti shoulder cape bridging smoothly into mid-back (no horizontal crease)
        h.sculptChain(
          [
            { x: 0, y: 31.0, z: -7.5, rx: 10.8, ry: 5.0, rz: 4.8, p: 2.2 },
            { x: 0, y: 39.2, z: -0.6, rx: 12.6, ry: 6.4, rz: 7.4, p: 2.25 },
            { x: 0, y: 44.2, z: 5.8, rx: 11.8, ry: 5.2, rz: 7.6, p: 2.25 },
          ],
          yetiFur,
          'fur',
        );
        h.sculptChunkyMane({
          cx: 0,
          cy: 42.6,
          cz: 4.8,
          rx: 12.0,
          ry: 6.6,
          rz: 9.0,
          tuftCount: 10,
          tuftR: 3.1,
          shadeFn: yetiFur,
          mat: 'fur',
        });
        h.ellipsoid(0, 46.2, 4.2, 9.8, 3.8, 8.2, snowMantle, 'snow');
        h.ellipsoid(0, 41.2, -3.2, 9.2, 3.4, 6.2, snowMantle, 'snow');
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 11.4, 38.4, 6.8, 6.2, 7.0, 6.6, 2.35, yetiFur, 'fur');
          h.ellipsoid(s * 9.8, 44.2, 5.0, 5.0, 3.0, 5.8, snowMantle, 'snow');
          h.sculptChain(
            [
              { x: s * 9.8, y: 45.0, z: 3.2, rx: 2.1, ry: 2.1, rz: 2.2, p: 2.2 },
              { x: s * 12.2, y: 48.2, z: 0.4, rx: 1.5, ry: 1.6, rz: 1.6, p: 2.1 },
            ],
            iceBracerShader,
            'ice',
          );
        }
      });

      // 4. Neck_0: rounded tapered shaggy yeti collar ruff (flatEndCapScore < 0.30)
      part('neck_0', 'torso', [0, 38, 13], [-12, 28, 7], [12, 51, 22], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 37.8, z: 10.6, rx: 7.4, ry: 6.0, rz: 2.8, p: 2.1 },
            { x: 0, y: 39.8, z: 15.0, rx: 8.8, ry: 7.4, rz: 4.4, p: 2.15 },
            { x: 0, y: 40.8, z: 19.2, rx: 5.8, ry: 5.2, rz: 2.8, p: 2.05 },
          ],
          yetiFur,
          'fur',
        );
        h.sculptChunkyMane({
          cx: 0,
          cy: 40.4,
          cz: 13.8,
          rx: 9.0,
          ry: 6.2,
          rz: 3.4,
          tuftCount: 8,
          tuftR: 2.5,
          shadeFn: yetiFur,
          mat: 'fur',
        });
      });

      // 5. Head: dome-crowned shaggy yeti skull, craggy brow ridge, golden Style A eyes & sideburns
      part('head', 'neck_0', HEAD_PIVOT, [-12, 33, 6], [12, 56, 31], 'fur', (h) => {
        // Deep cranial overlap into neck_0 & torso
        h.sculptChain(
          [
            { x: 0, y: 40.2, z: 13.5, rx: 7.6, ry: 6.6, rz: 3.8, p: 2.25 },
            { x: 0, y: 41.6, z: 18.6, rx: 8.2, ry: 7.4, rz: 5.4, p: 2.3 },
            { x: 0, y: 41.0, z: 23.2, rx: 7.0, ry: 6.2, rz: 4.2, p: 2.3 },
            { x: 0, y: 39.6, z: 26.8, rx: 5.6, ry: 4.2, rz: 2.6, p: 2.25 },
          ],
          yetiFur,
          'fur',
        );
        // Thick shaggy yeti dome crown & swept fur crest (distinctly zero dragon ice fin!)
        h.superEllipsoid(0, 47.4, 17.8, 6.2, 4.4, 6.6, 2.3, snowMantle, 'snow');
        h.sculptChain(
          [
            { x: 0, y: 48.2, z: 19.6, rx: 4.2, ry: 3.0, rz: 3.6, p: 2.2 },
            { x: 0, y: 50.8, z: 14.8, rx: 3.4, ry: 2.8, rz: 3.2, p: 2.2 },
            { x: 0, y: 51.4, z: 10.6, rx: 2.4, ry: 2.0, rz: 2.2, p: 2.1 },
          ],
          yetiFur,
          'fur',
        );
        // Fluffy wide yeti sideburn cheeks & small slate ears
        for (const s of [-1, 1]) {
          h.ellipsoid(s * 7.2, 39.8, 19.4, 3.2, 4.8, 3.8, yetiFur, 'fur');
          h.ellipsoid(s * 8.2, 42.6, 17.4, 1.5, 2.0, 1.5, slateSkin, 'skin_living');
        }
        // Sculpted weathered blue-slate yeti face & broad snout
        h.superEllipsoid(0, 40.6, 24.4, 5.5, 4.8, 4.0, 2.35, slateSkin, 'skin_living');
        h.superEllipsoid(0, 39.0, 27.2, 4.5, 2.8, 2.8, 2.3, slateSkin, 'skin_living');
        // Prominent craggy brow ridge
        h.superEllipsoid(0, 43.4, 26.2, 5.8, 1.6, 2.5, 2.4, slateSkin, 'skin_living');
        h.box(-1, 39, 28, 1, 41, 29, () => TONES.skinLit, 'skin_living');
        h.point(-1, 39, 29, TONES.skinDark, 'skin_living');
        h.point(1, 39, 29, TONES.skinDark, 'skin_living');
        // Recessed snarling lip line
        h.box(-3, 37, 26, 3, 37, 28, () => TONES.mouthDark, 'eyelid_skin');
        // Heavy upper ivory canine tusks
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 2.6, y: 37.8, z: 27.8, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.0 },
              { x: s * 2.8, y: 35.4, z: 28.6, rx: 0.75, ry: 0.85, rz: 0.75, p: 2.0 },
            ],
            () => TONES.fangIvory,
            'ashlar',
          );
          h.point(s * 1, 37, 28, TONES.fangBase, 'ashlar');
        }
        // Sharp golden Style A blinkable eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        h.placeForwardEyePair({
          ...EYE_SPEC,
          eyeStyle: 'cornea',
          irisHex: PAL.irisHex,
          pupilHex: PAL.pupilHex,
          glintHex: PAL.glintHex,
          lidHex: PAL.lidHex,
          browHex: PAL.browHex,
          verticalSlit: false,
        });
        // Keep rear eye slice pure irisHex so LOD1 2x2x2 pooling stays bright gold instead of dark pupil
        for (const s of [-1, 1]) {
          for (let dy = 0; dy < EYE_SPEC.heightY; dy += 1) {
            for (let dx = 0; dx < EYE_SPEC.widthX; dx += 1) {
              h.point(s * (EYE_SPEC.xStartAbs + dx), EYE_SPEC.yEven + dy, EYE_SPEC.zCornea - 1, PAL.irisHex, 'eye_cornea');
            }
          }
        }
      });

      // 6. Jaw: articulated wide roaring mandible with lower tusks & thick snow beard
      part('jaw', 'head', [0, 36, 20], [-6, 31, 18], [6, 40, 30], 'skin_living', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 36.2, z: 20.4, rx: 4.5, ry: 2.2, rz: 2.4, p: 2.2 },
            { x: 0, y: 35.4, z: 24.4, rx: 4.1, ry: 2.0, rz: 2.6, p: 2.25 },
            { x: 0, y: 35.2, z: 27.4, rx: 3.4, ry: 1.7, rz: 1.8, p: 2.25 },
          ],
          slateSkin,
          'skin_living',
        );
        // Thick shaggy snow-white yeti beard
        h.ellipsoid(0, 33.4, 24.2, 4.4, 2.2, 3.8, yetiFur, 'fur');
        h.box(-1, 36, 23, 1, 36, 25, () => TONES.tongueMuted, 'skin_living');
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 2.2, y: 36.2, z: 26.8, rx: 0.85, ry: 0.85, rz: 0.85, p: 2.0 },
              { x: s * 2.3, y: 38.0, z: 27.6, rx: 0.7, ry: 0.75, rz: 0.7, p: 2.0 },
            ],
            () => TONES.fangIvory,
            'ashlar',
          );
        }
      });

      // 7. Massive Shaggy Knuckle-Walking Forelimbs with Glacier Ice Bracers (flush y = 0)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'FL' : 'FR';
        const sx = evenLo(s * 14);
        const ex = evenLo(s * 17);
        const fx = evenLo(s * 16);

        part(
          `leg_${side}_upper`,
          'torso',
          [sx, 35, 7],
          [Math.min(sx, ex) - 7, 16, -1],
          [Math.max(sx, ex) + 7, 43, 17],
          'fur',
          (h) => {
            h.sculptChain(
              [
                { x: sx, y: 36.2, z: 7.0, rx: 5.8, ry: 6.0, rz: 5.8, p: 2.3 },
                { x: (sx + ex) * 0.5, y: 27.8, z: 8.4, rx: 5.2, ry: 5.2, rz: 5.2, p: 2.3 },
                { x: ex, y: 19.6, z: 9.6, rx: 4.6, ry: 4.6, rz: 4.8, p: 2.25 },
              ],
              yetiLimbFur,
              'fur',
            );
          },
        );

        part(
          `leg_${side}_lower`,
          `leg_${side}_upper`,
          [ex, 19, 10],
          [Math.min(ex, fx) - 8, 3, 2],
          [Math.max(ex, fx) + 8, 25, 19],
          'fur',
          (h) => {
            h.sculptChain(
              [
                { x: ex, y: 19.8, z: 9.6, rx: 4.8, ry: 4.8, rz: 4.8, p: 2.25 },
                { x: (ex + fx) * 0.5, y: 12.2, z: 11.4, rx: 4.8, ry: 4.8, rz: 4.8, p: 2.3 },
                { x: fx, y: 5.6, z: 12.6, rx: 4.6, ry: 4.0, rz: 4.6, p: 2.3 },
              ],
              yetiLimbFur,
              'fur',
            );
            // Shaggy fur forearm cuff overhanging compact glacier-ice gauntlet band
            h.superEllipsoid(fx, 14.2, 11.0, 5.2, 2.8, 5.0, 2.35, snowMantle, 'snow');
            h.cylinderY(fx + s * 0.8, 8, 12, 12.0, 4.8, 4.6, iceBracerShader, 'ice');
            h.sculptChain(
              [
                { x: fx + s * 3.4, y: 10.6, z: 11.2, rx: 1.8, ry: 1.8, rz: 1.8, p: 2.1 },
                { x: fx + s * 5.4, y: 12.8, z: 9.0, rx: 1.35, ry: 1.35, rz: 1.35, p: 2.1 },
              ],
              iceBracerShader,
              'ice',
            );
          },
        );

        part(
          `paw_${side}`,
          `leg_${side}_lower`,
          [fx, 5, 13],
          [fx - 6, 0, 7],
          [fx + 6, 8, 20],
          'skin_living',
          (h) => {
            h.cylinderY(fx, 0, 5, 12.6, 4.5, 4.4, padShader, 'skin_living');
            h.superEllipsoid(fx, 4.6, 12.4, 4.6, 2.8, 4.2, 2.35, padShader, 'skin_living');
            h.box(fx - 3, 2, 15, fx + 3, 4, 16, () => TONES.iceMain, 'ice');
            for (const kdx of [-2, 0, 2]) {
              h.box(fx + kdx, 0, 16, fx + kdx, 1, 17, () => TONES.fangBase, 'ashlar');
            }
          },
        );
      }

      // 8. Sturdy Wide Plantigrade Hind Legs & Feet (flush y = 0)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'BL' : 'BR';
        const px = evenLo(s * 9);
        const fx = evenLo(s * 10);

        part(
          `leg_${side}_upper`,
          'pelvis',
          [px, 17, -12],
          [px - 6, 7, -19],
          [px + 6, 25, -4],
          'fur',
          (h) => {
            h.sculptChain(
              [
                { x: px, y: 18.2, z: -12.0, rx: 5.0, ry: 5.2, rz: 5.0, p: 2.3 },
                { x: fx, y: 9.6, z: -9.4, rx: 4.0, ry: 4.0, rz: 4.0, p: 2.25 },
              ],
              yetiLimbFur,
              'fur',
            );
          },
        );

        part(
          `leg_${side}_lower`,
          `leg_${side}_upper`,
          [fx, 10, -9],
          [fx - 6, 1, -17],
          [fx + 6, 13, -4],
          'fur',
          (h) => {
            h.sculptChain(
              [
                { x: fx, y: 9.8, z: -9.4, rx: 3.8, ry: 3.8, rz: 3.8, p: 2.25 },
                { x: fx, y: 3.4, z: -12.0, rx: 3.2, ry: 3.2, rz: 3.2, p: 2.25 },
              ],
              yetiLimbFur,
              'fur',
            );
            h.ellipsoid(fx, 5.2, -11.4, 3.8, 1.8, 3.8, snowMantle, 'snow');
          },
        );

        part(
          `paw_${side}`,
          `leg_${side}_lower`,
          [fx, 3, -12],
          [fx - 6, 0, -17],
          [fx + 6, 5, -5],
          'skin_living',
          (h) => {
            h.cylinderY(fx, 0, 2, -11.0, 3.8, 4.5, padShader, 'skin_living');
            h.ellipsoid(fx, 2.2, -11.5, 3.6, 1.8, 3.8, padShader, 'skin_living');
            const hx = fx - s * 4;
            h.box(hx, 0, -10, hx, 1, -8, padShader, 'skin_living');
            for (const dx of [-2, 0, 2]) {
              h.box(fx + dx, 0, -7, fx + dx, 1, -6, () => TONES.fangBase, 'ashlar');
            }
          },
        );
      }
    },
    extraAnimate(h, t, clip, actionT) {
      const jaw = h.joints.jaw;
      const tail = h.joints.tail_0;
      const isRoar = clip === 'roar' || clip === 'special' || clip === 'attack_bite';
      if (jaw) {
        jaw.rotation.x = isRoar ? 0.34 * (0.5 + 0.5 * Math.sin(actionT * 5.8)) : 0;
        jaw.object3D?.rotation?.set?.(jaw.rotation.x, jaw.rotation.y, jaw.rotation.z);
      }
      if (tail && (clip === 'idle' || clip === 'guard' || clip === 'prowl')) {
        tail.rotation.y = 0.22 * Math.sin(t * 2.0);
        tail.object3D?.rotation?.set?.(tail.rotation.x, tail.rotation.y, tail.rotation.z);
      }
    },
  });
  return Object.assign(handle, {
    availableActions: AVAILABLE_ACTIONS,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  });
}

export function buildVisual(ctx = {}) {
  return buildWhitefurSnowApeRig(ASSET_ID, ctx);
}

export function build(ctx = {}) {
  return buildWhitefurSnowApeRig(ASSET_ID, ctx);
}

const APE_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '白毛雪猿',
  nameEn: 'Whitefur Glacier Ape',
  lore: '群居于极寒冰川岩架的高山雪原巨猿，厚重霜白披肩鬃毛覆于宽阔微驼肩背，粗壮指节着地长臂配寒蓝冰晶护腕，咆哮獠牙巨口极具威慑。',
  tags: ['monster', 'ecology', 'primate', 'whitefur_snow_ape', 'ice_knuckle', 'quadruped'],
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  threatRank: 'A',
  habitatBiome: 'glacier_ice_shelf',
  breakableParts: ['frost_armored_knuckles', 'icicle_shoulder_mane'],
  weaknessDamageType: 'fire_slashing',
  voxelSize: VS,
  buildRigFn(opts = {}) {
    return buildWhitefurSnowApeRig(ASSET_ID, { lodLevel: 0, ...opts });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    rigHandle?.animate?.(elapsed, animState);
  },
});

export function createInstance() {
  return APE_ARCHETYPE_INSTANCE;
}

const BASE_ENTRY = buildMegafaunaEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '白毛雪猿',
  nameEn: 'Whitefur Glacier Ape',
  lore: '群居于极寒冰川岩架的高山雪原巨猿，厚重霜白披肩鬃毛覆于宽阔微驼肩背，粗壮指节着地长臂配寒蓝冰晶护腕，咆哮獠牙巨口极具威慑。',
  category: 'creature',
  rigCategory: 'quadruped',
  vs: VS,
  bounds: DEFAULT_BOUNDS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: ['monster', 'ecology', 'primate', 'whitefur_snow_ape', 'ice_knuckle', 'quadruped'],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 1.24, h: 1.42, d: 1.48 }),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 146,
    maxPrimitives: 208,
    sharedMaterialKeys: MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: VS,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    ...BASE_ENTRY.creatureMeta,
    sizeTier: 'large_beast',
    threatRank: 'A',
    habitatBiome: 'glacier_ice_shelf',
    breakableParts: Object.freeze(['frost_armored_knuckles', 'icicle_shoulder_mane']),
    weaknessDamageType: 'fire_slashing',
    plainNamingVerified: true,
    speciesId: 'whitefur_snow_ape',
  }),
  polymorphicInstance: APE_ARCHETYPE_INSTANCE,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
