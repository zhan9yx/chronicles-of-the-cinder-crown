/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_obsidian_magmaape.js
 * Wave-CR-02 clean rebuild using `megafaunaBeastRigKit.js` (`0.030m/v`).
 *
 * Asset: `c8_end_obsidian_magmaape` (黑曜熔拳猿 / Obsidian Magma-Fist Ape)
 * Colossal bipedal volcanic obsidian gorilla boss (~1.95m tall x 1.86m wide x 1.56m deep):
 * - Towering hunched basalt-obsidian armored torso & sculpted pauldrons (`stone`/`ashlar`)
 *   riven by crisp blazing orange-gold magma seams (`emissive_rune` ID 18).
 * - Fierce horned volcanic brow framing **Style B blazing molten-gold `eye_luminous`
 *   (ID 33)** eyes in crisp `eyelid_skin` (ID 31) sockets, decoupled from body magma runes!
 * - Huge hulking magma-knuckled arms (`arm_L/R_upper`, `arm_L/R_lower`, `fist_L/R`)
 *   in menacing gorilla posture and thick pillar legs grounded solidly at `y = 0..4`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  buildMegafaunaEntry,
  buildMegafaunaRig,
  computeForwardEyeSockets,
  createMegafaunaExpressionSpec,
  evenLo,
  makeSegmentedShader,
  makeTone,
} from '../../shared/megafaunaBeastRigKit.js';

export const ASSET_ID = 'c8_end_obsidian_magmaape';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
export const VOXEL_SIZE = 0.03;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'fur',
  'emissive_rune',
  'eye_luminous',
  'eyelid_skin',
  'skin_living',
]);

const PAL = Object.freeze({
  obsidianDark: 0x1b1a22,
  obsidianMid: 0x343242,
  obsidianRim: 0x67657d,
  basaltLit: 0x4f4d61,
  basaltMain: 0x2c2a36,
  basaltShade: 0x17161e,
  furCharcoal: 0x282730,
  furSlate: 0x3f3e4b,
  furShadow: 0x18171e,
  chestCrimson: 0x84241b,
  chestDeep: 0x4e1410,
  magmaRed: 0xd92c1e,
  magmaOrange: 0xf97316,
  magmaGold: 0xfde047,
  fangIvory: 0xf6e6b8,
  fangBase: 0xcab486,
  mouthDark: 0x261214,
  tongueMuted: 0x9c2c2c,
  irisHex: 0xffc824,
  glintHex: 0xfff8c2,
  lidHex: 0x28222a,
  browHex: 0x18151b,
});

const TONES = Object.freeze({
  obsDark: makeTone('ashlar', PAL.obsidianDark, 0.015),
  obsMid: makeTone('ashlar', PAL.obsidianMid, 0.016),
  obsRim: makeTone('ashlar', PAL.obsidianRim, 0.015),
  basaltLit: makeTone('ashlar', PAL.basaltLit, 0.015),
  basaltMain: makeTone('ashlar', PAL.basaltMain, 0.016),
  basaltShade: makeTone('ashlar', PAL.basaltShade, 0.014),
  furCharcoal: makeTone('fur', PAL.furCharcoal, 0.016),
  furSlate: makeTone('fur', PAL.furSlate, 0.016),
  furShadow: makeTone('fur', PAL.furShadow, 0.014),
  chestCrimson: makeTone('plaster', PAL.chestCrimson, 0.015),
  chestDeep: makeTone('plaster', PAL.chestDeep, 0.014),
  magmaRed: makeTone('ashlar', PAL.magmaRed, 0.012),
  magmaOrange: makeTone('ashlar', PAL.magmaOrange, 0.014),
  magmaGold: makeTone('ashlar', PAL.magmaGold, 0.010),
  fangIvory: makeTone('ashlar', PAL.fangIvory, 0.010),
  fangBase: makeTone('ashlar', PAL.fangBase, 0.010),
  mouthDark: makeTone('plaster', PAL.mouthDark, 0.008),
  tongueMuted: makeTone('plaster', PAL.tongueMuted, 0.010),
});

const basaltFur = makeSegmentedShader({
  lit: () => TONES.furSlate,
  main: () => TONES.furCharcoal,
  shade: () => TONES.furShadow,
  litThreshold: 0.34,
  shadeThreshold: -0.24,
  mat: 'fur',
});

const obsidianPlate = makeSegmentedShader({
  lit: () => TONES.obsRim,
  main: () => TONES.obsMid,
  shade: () => TONES.obsDark,
  litThreshold: 0.42,
  shadeThreshold: -0.18,
  mat: 'ashlar',
});

const stoneArmor = makeSegmentedShader({
  lit: () => TONES.basaltLit,
  main: () => TONES.basaltMain,
  shade: () => TONES.basaltShade,
  litThreshold: 0.38,
  shadeThreshold: -0.22,
  mat: 'stone',
});

const crimsonChest = makeSegmentedShader({
  lit: () => TONES.chestCrimson,
  main: () => TONES.chestCrimson,
  shade: () => TONES.chestDeep,
  litThreshold: 0.25,
  shadeThreshold: -0.35,
  mat: 'skin_living',
});

const magmaVein = (x, y, z, nx = 0, ny = 0, nz = 0, t = 0) => {
  if (t > 0.65) return { color: TONES.magmaGold(x, y, z), mat: 'emissive_rune' };
  if (t > 0.28) return { color: TONES.magmaOrange(x, y, z), mat: 'emissive_rune' };
  return { color: TONES.magmaRed(x, y, z), mat: 'emissive_rune' };
};

const magmaSpire = (x, y, z, nx = 0, ny = 0, nz = 0, t = 0) => {
  if (t > 0.72) return { color: TONES.magmaGold(x, y, z), mat: 'emissive_rune' };
  if (t > 0.42) return { color: TONES.magmaOrange(x, y, z), mat: 'emissive_rune' };
  if (t > 0.22) return { color: TONES.obsRim(x, y, z), mat: 'ashlar' };
  return { color: TONES.obsDark(x, y, z), mat: 'ashlar' };
};

const footShader = (x, y, z) => ({
  color: y <= 0 ? TONES.obsDark(x, y, z) : y >= 3 ? TONES.furCharcoal(x, y, z) : TONES.obsMid(x, y, z),
  mat: y >= 3 ? 'fur' : 'ashlar',
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'ogre_troll',
  archetype: 'heavy_biped',
  intelligenceTier: 'Low',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
  'attack_stomp',
  'attack_charge',
  'attack_bite',
  'roar',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: false,
  nightGlow: 0.9,
  moodTint: Object.freeze([1.0, 0.78, 0.14]),
});

const HEAD_PIVOT = [0, 51, 20];
const EYE_SPEC = Object.freeze({
  xStartAbs: 2,
  yEven: 50,
  zCornea: 31,
  widthX: 3,
  heightY: 2,
  depthZ: 2,
});

// Style B luminous eyes: eye_luminous (ID 33), strictly decoupled from body emissive_rune (ID 18)
export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  ...EYE_SPEC,
  eyeStyle: 'luminous',
  irisHex: PAL.irisHex,
  eyelidHex: PAL.lidHex,
  pupilShape: 'GlowingCore',
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMegafaunaExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#28222a',
  lashHex: '#141117',
  lipHex: '#2e1616',
  backingHex: '#1a0c0e',
  eyeGlow01: 0.9,
  eyeGlowHex: '#ffc824',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'humanoid',
  intelligenceTier: 'High',
  attackStyle: 'bear_maul',
  emergentActions: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'colossal_boss',
  idle: 'guard',
  strideHz: 1.18,
  sway: 0.048,
  stanceRoll: 0.028,
  bob: 0.012,
  headBob: 0.022,
  jawOpen: 0.56,
  breathHz: 0.5,
  breath: 0.002,
  windup: 0.42,
  strike: 0.16,
  recovery: 0.46,
  availableActions: AVAILABLE_ACTIONS,
});

const MAGMAAPE_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.2, 0.24], ry: [-0.26, 0.26], rz: [-0.18, 0.18], bend: 0.28 }),
  neck: jointLimits('neck', false, { rx: [-0.32, 0.36], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.42 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.42], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.46 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.58], ry: [0, 0], rz: [0, 0] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.45, 0.95], ry: [-0.4, 0.4], rz: [-0.52, 0.32] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.45, 0.95], ry: [-0.4, 0.4], rz: [-0.32, 0.52] }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.72, 0.65], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.72, 0.65], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
});

const SOLE_Y_M = Number((-4 * VS).toFixed(5));
const SOLE_Z_M = Number((2 * VS).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-2 * VS).toFixed(5)), Number((11 * VS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'magma_fist_l',
      bone: 'fist_L',
      at: Object.freeze([0, Number((-5 * VS).toFixed(5)), Number((2 * VS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'magma_fist_r',
      bone: 'fist_R',
      at: Object.freeze([0, Number((-5 * VS).toFixed(5)), Number((2 * VS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

export const DEFAULT_BOUNDS = Object.freeze({
  width: 1.89,
  height: 1.95,
  depth: 1.56,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.8, y: 1.92, z: 1.5 }),
    offset: Object.freeze({ x: 0, y: 0.96, z: 0.08 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 135000,
  maxTriangles: 95000,
  maxDrawCalls: 36,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([2.35, 1.68, 2.55]),
  targetOffset: Object.freeze([0, 0.96, 0.08]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'volcanic_chasm_apex_brawler',
  variantClassification: 'elemental_subspecies',
  habitatBiome: 'basalt_lava_chasm',
  threatTier: 'SS',
  weaknessDamageType: 'ice_bludgeoning',
  sizeTier: 'large_beast',
  bodySizeM: 1.95,
  rigCategory: 'biped',
  habitatMedium: 'terrestrial',
  dietType: 'omnivore',
  circadianHabit: 'diurnal',
  sculptMode: 'obsidian_magma_brawler',
});

function sculptMagmaApeRig(ctx = {}) {
  const vs = ctx.voxelSizeMeters ?? VS;
  const handle = buildMegafaunaRig({
    id: ASSET_ID,
    voxelSizeMeters: vs,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: MAGMAAPE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Pelvis: heavy basalt-armored gorilla hips with rounded back & front overlap
      part('pelvis', 'root', [0, 24, -10], [-16, 14, -20], [16, 36, 0], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 23, z: -15.5, rx: 8.6, ry: 7.4, rz: 4.0, p: 2.2 },
            { x: 0, y: 25, z: -9.8, rx: 11.8, ry: 8.6, rz: 6.2, p: 2.3 },
            { x: 0, y: 28, z: -4.2, rx: 10.6, ry: 8.0, rz: 4.0, p: 2.25 },
          ],
          basaltFur,
          'fur',
        );
        // Sculpted rear obsidian belt plate with clean magma center line
        h.superEllipsoid(0, 29.6, -13.6, 5.4, 3.6, 3.2, 2.35, obsidianPlate, 'ashlar');
        h.box(-1, 29, -17, 1, 31, -16, () => TONES.magmaOrange, 'emissive_rune');
      });

      // 2. Torso: towering hunched basalt-obsidian barrel chest, crimson pecs, magma fissures & shoulder plumes
      part('torso', 'pelvis', [0, 31, -5], [-24, 21, -14], [24, 65, 20], 'stone', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 27.5, z: -9.5, rx: 10.4, ry: 8.2, rz: 4.4, p: 2.25 },
            { x: 0, y: 33.0, z: -2.0, rx: 13.6, ry: 11.4, rz: 7.2, p: 2.35 },
            { x: 0, y: 40.5, z: 5.2, rx: 16.2, ry: 12.6, rz: 7.8, p: 2.4 },
            { x: 0, y: 47.0, z: 12.2, rx: 14.0, ry: 10.4, rz: 6.4, p: 2.35 },
            { x: 0, y: 49.0, z: 15.8, rx: 9.8, ry: 7.6, rz: 3.6, p: 2.25 },
          ],
          stoneArmor,
          'stone',
        );
        // Sculpted crimson muscular chest core split by blazing geometric magma fissure
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 6.0, 39.2, 11.6, 6.2, 5.6, 4.4, 2.4, crimsonChest, 'skin_living');
          h.superEllipsoid(s * 4.4, 31.8, 7.6, 4.4, 3.8, 4.0, 2.35, crimsonChest, 'skin_living');
          // Blazing chest diagonal magma crack framing pectorals + lower rib fissure
          h.sculptChain(
            [
              { x: s * 1.2, y: 35.8, z: 15.0, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.0 },
              { x: s * 5.8, y: 41.2, z: 14.8, rx: 0.9, ry: 0.9, rz: 0.9, p: 2.0 },
              { x: s * 9.8, y: 46.2, z: 13.0, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.0 },
            ],
            magmaVein,
            'emissive_rune',
          );
          h.sculptChain(
            [
              { x: s * 1.2, y: 33.4, z: 13.2, rx: 0.95, ry: 0.95, rz: 0.95, p: 2.0 },
              { x: s * 6.0, y: 31.8, z: 10.6, rx: 0.95, ry: 0.95, rz: 0.95, p: 2.0 },
            ],
            magmaVein,
            'emissive_rune',
          );
          // Diagonal dorsal magma veins tying spine seam to shoulder pauldrons
          h.sculptChain(
            [
              { x: s * 1.6, y: 47.2, z: -2.0, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.0 },
              { x: s * 6.8, y: 43.4, z: -4.2, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.0 },
              { x: s * 10.4, y: 39.2, z: -3.8, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.0 },
            ],
            magmaVein,
            'emissive_rune',
          );
        }
        // Central glowing furnace sternum seam
        h.sculptChain(
          [
            { x: 0, y: 30.2, z: 11.2, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.0 },
            { x: 0, y: 37.8, z: 15.2, rx: 1.35, ry: 1.35, rz: 1.2, p: 2.0 },
            { x: 0, y: 43.2, z: 15.6, rx: 1.15, ry: 1.15, rz: 1.1, p: 2.0 },
          ],
          magmaVein,
          'emissive_rune',
        );

        // Stepped obsidian dorsal hump plates riven by glowing magma seams
        h.superEllipsoid(0, 44.5, -1.8, 7.6, 4.4, 5.2, 2.35, obsidianPlate, 'ashlar');
        h.superEllipsoid(0, 51.8, 4.8, 8.8, 4.8, 5.4, 2.35, obsidianPlate, 'ashlar');
        h.superEllipsoid(0, 55.6, 11.2, 7.2, 4.2, 4.6, 2.35, obsidianPlate, 'ashlar');
        h.sculptChain(
          [
            { x: 0, y: 42.5, z: -6.5, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.0 },
            { x: 0, y: 50.8, z: 0.4, rx: 1.3, ry: 1.3, rz: 1.2, p: 2.0 },
            { x: 0, y: 56.2, z: 6.4, rx: 1.3, ry: 1.3, rz: 1.2, p: 2.0 },
            { x: 0, y: 58.6, z: 11.6, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.0 },
          ],
          magmaVein,
          'emissive_rune',
        );

        // Towering obsidian shoulder pauldrons & twin blazing magma-plume dorsal horns
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 14.0, 47.0, 8.8, 6.2, 6.4, 6.2, 2.4, obsidianPlate, 'ashlar');
          // Glowing magma pauldron seam
          h.sculptChain(
            [
              { x: s * 11.0, y: 52.0, z: 8.8, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.0 },
              { x: s * 16.5, y: 49.0, z: 9.8, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.0 },
              { x: s * 18.8, y: 45.2, z: 8.8, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.0 },
            ],
            magmaVein,
            'emissive_rune',
          );
          // Primary swept volcanic horn spire
          h.sculptChain(
            [
              { x: s * 11.8, y: 51.4, z: 8.6, rx: 2.8, ry: 2.8, rz: 2.8, p: 2.2 },
              { x: s * 16.8, y: 56.8, z: 4.8, rx: 2.1, ry: 2.1, rz: 2.1, p: 2.15 },
              { x: s * 20.6, y: 61.6, z: 1.4, rx: 1.45, ry: 1.45, rz: 1.45, p: 2.1 },
            ],
            magmaSpire,
            'ashlar',
          );
          // Secondary rear magma crest spike
          h.sculptChain(
            [
              { x: s * 9.8, y: 50.0, z: 3.4, rx: 2.2, ry: 2.2, rz: 2.2, p: 2.2 },
              { x: s * 14.2, y: 54.6, z: -1.4, rx: 1.45, ry: 1.45, rz: 1.45, p: 2.1 },
            ],
            magmaSpire,
            'ashlar',
          );
        }
      });

      // 3. Neck: armored volcanic bull-neck overlapping deeply into torso and head
      part('neck', 'torso', [0, 48, 16], [-12, 39, 9], [12, 62, 26], 'stone', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 47.0, z: 11.8, rx: 9.6, ry: 7.8, rz: 4.0, p: 2.25 },
            { x: 0, y: 49.5, z: 17.0, rx: 8.8, ry: 7.4, rz: 4.6, p: 2.25 },
            { x: 0, y: 51.0, z: 22.0, rx: 7.6, ry: 6.4, rz: 3.4, p: 2.2 },
          ],
          stoneArmor,
          'stone',
        );
        h.superEllipsoid(0, 56.4, 17.2, 4.8, 3.6, 4.4, 2.35, obsidianPlate, 'ashlar');
        h.box(-1, 58, 15, 1, 59, 19, () => TONES.magmaOrange, 'emissive_rune');
      });

      // 4. Head: fierce horned volcanic obsidian skull + Style B blazing molten-gold `eye_luminous` (ID 33)
      part('head', 'neck', HEAD_PIVOT, [-14, 42, 11], [14, 66, 36], 'ashlar', (h) => {
        // Deep cranial overlap into neck & torso
        h.sculptChain(
          [
            { x: 0, y: 50.4, z: 15.2, rx: 7.6, ry: 6.4, rz: 3.8, p: 2.25 },
            { x: 0, y: 51.8, z: 21.0, rx: 8.4, ry: 7.2, rz: 5.4, p: 2.35 },
            { x: 0, y: 50.8, z: 26.8, rx: 7.2, ry: 6.2, rz: 4.4, p: 2.35 },
            { x: 0, y: 48.6, z: 30.8, rx: 5.8, ry: 4.4, rz: 2.6, p: 2.3 },
          ],
          obsidianPlate,
          'ashlar',
        );
        // Sculpted flared volcanic cheekbones & heavy angry brow
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 6.4, 49.0, 25.0, 3.2, 3.6, 3.6, 2.3, stoneArmor, 'stone');
          // Twin curved obsidian volcanic crown horns with fiery glowing tips
          h.sculptChain(
            [
              { x: s * 5.2, y: 56.2, z: 24.4, rx: 2.4, ry: 2.4, rz: 2.4, p: 2.2 },
              { x: s * 8.6, y: 60.4, z: 21.0, rx: 1.8, ry: 1.8, rz: 1.8, p: 2.15 },
              { x: s * 11.4, y: 63.4, z: 17.8, rx: 1.35, ry: 1.35, rz: 1.35, p: 2.1 },
            ],
            magmaSpire,
            'ashlar',
          );
        }
        // Heavy jagged basalt sagittal crest with blazing core line
        h.superEllipsoid(0, 58.6, 24.6, 3.4, 3.0, 5.2, 2.35, obsidianPlate, 'ashlar');
        h.box(0, 60, 22, 0, 61, 27, () => TONES.magmaOrange, 'emissive_rune');
        // Heavy overhanging angry volcanic brow bar
        h.superEllipsoid(0, 53.2, 29.0, 6.2, 1.5, 2.8, 2.4, obsidianPlate, 'ashlar');
        // Broad ape nasal ridge + dark nostrils
        h.box(-1, 49, 31, 1, 50, 32, () => TONES.obsRim, 'ashlar');
        h.point(-1, 49, 32, TONES.obsDark, 'ashlar');
        h.point(1, 49, 32, TONES.obsDark, 'ashlar');
        // Snarling upper mouth shadow + fierce ivory volcanic fangs
        h.box(-4, 46, 29, 4, 46, 31, () => TONES.mouthDark, 'eyelid_skin');
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 3.0, y: 47.0, z: 30.8, rx: 1.05, ry: 1.05, rz: 1.05, p: 2.0 },
              { x: s * 3.2, y: 44.0, z: 31.4, rx: 0.78, ry: 0.85, rz: 0.78, p: 2.0 },
            ],
            () => TONES.fangIvory,
            'ashlar',
          );
          h.point(s * 1, 46, 31, TONES.fangBase, 'ashlar');
        }
        // Style B blazing molten-gold `eye_luminous` (ID 33) framed in crisp `eyelid_skin` (ID 31)
        h.placeForwardEyePair({
          ...EYE_SPEC,
          eyeStyle: 'luminous',
          irisHex: PAL.irisHex,
          glintHex: PAL.glintHex,
          lidHex: PAL.lidHex,
          browHex: PAL.browHex,
        });
      });

      // 5. Jaw: articulated heavy volcanic mandible with lower fangs & magma-tipped chin beard
      part('jaw', 'head', [0, 46, 23], [-7, 40, 21], [7, 49, 34], 'ashlar', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 45.6, z: 23.2, rx: 4.8, ry: 2.4, rz: 2.6, p: 2.25 },
            { x: 0, y: 44.8, z: 27.2, rx: 4.4, ry: 2.2, rz: 2.8, p: 2.3 },
            { x: 0, y: 44.6, z: 30.4, rx: 3.6, ry: 1.9, rz: 2.0, p: 2.3 },
          ],
          obsidianPlate,
          'ashlar',
        );
        h.box(-1, 45, 25, 1, 45, 28, () => TONES.tongueMuted, 'skin_living');
        // Ember-tipped volcanic chin spike
        h.sculptChain(
          [
            { x: 0, y: 43.2, z: 29.2, rx: 2.2, ry: 1.8, rz: 2.0, p: 2.15 },
            { x: 0, y: 41.2, z: 27.2, rx: 1.35, ry: 1.35, rz: 1.35, p: 2.1 },
          ],
          magmaSpire,
          'ashlar',
        );
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 2.4, y: 45.6, z: 30.0, rx: 0.9, ry: 0.9, rz: 0.9, p: 2.0 },
              { x: s * 2.5, y: 47.6, z: 30.6, rx: 0.72, ry: 0.78, rz: 0.72, p: 2.0 },
            ],
            () => TONES.fangIvory,
            'ashlar',
          );
        }
      });

      // 6. Ears (`ear_L`, `ear_R`) seated firmly inside head temples
      for (const [sideName, sx] of [['L', -1], ['R', 1]]) {
        const ex = sx * 8;
        part(
          `ear_${sideName}`,
          'head',
          [ex, 52, 22],
          [Math.min(ex, ex + sx * 4) - 2, 48, 19],
          [Math.max(ex, ex + sx * 4) + 2, 56, 26],
          'stone',
          (h) => {
            h.sculptChain(
              [
                { x: ex, y: 52, z: 22.4, rx: 2.0, ry: 2.4, rz: 2.0, p: 2.2 },
                { x: ex + sx * 2.4, y: 53, z: 21.8, rx: 1.5, ry: 1.8, rz: 1.5, p: 2.15 },
              ],
              stoneArmor,
              'stone',
            );
          },
        );
      }

      // 7. Huge Hulking Magma-Knuckled Gorilla Arms hanging in menacing posture (`arm_L/R_*`, `fist_L/R`)
      for (const [sideName, sx] of [['L', -1], ['R', 1]]) {
        const shX = sx * 16;
        const shY = 44;
        const shZ = 8;
        const elX = sx * 22;
        const elY = 27;
        const elZ = 12;
        const wrX = sx * 23;
        const wrY = 12;
        const wrZ = 17;
        const fiX = sx * 23;
        const fiY = 8;
        const fiZ = 20;

        part(
          `arm_${sideName}_upper`,
          'torso',
          [shX, shY, shZ],
          [Math.min(shX, elX) - 7, elY - 6, shZ - 7],
          [Math.max(shX, elX) + 7, shY + 7, elZ + 7],
          'fur',
          (h) => {
            h.sculptChain(
              [
                { x: shX, y: shY, z: shZ, rx: 5.6, ry: 5.8, rz: 5.6, p: 2.3 },
                { x: (shX + elX) * 0.5, y: 35.5, z: 10.0, rx: 5.0, ry: 5.0, rz: 5.0, p: 2.3 },
                { x: elX, y: elY, z: elZ, rx: 4.8, ry: 4.8, rz: 4.8, p: 2.3 },
              ],
              basaltFur,
              'fur',
            );
            // Sculpted obsidian bicep plate + clean glowing fissure
            h.superEllipsoid(elX + sx * 1.4, 34.0, 10.6, 3.6, 5.2, 4.4, 2.35, obsidianPlate, 'ashlar');
            h.sculptChain(
              [
                { x: elX + sx * 3.8, y: 37.5, z: 10.4, rx: 0.9, ry: 0.9, rz: 0.9, p: 2.0 },
                { x: elX + sx * 4.4, y: 31.8, z: 11.2, rx: 0.9, ry: 0.9, rz: 0.9, p: 2.0 },
              ],
              magmaVein,
              'emissive_rune',
            );
          },
        );

        part(
          `arm_${sideName}_lower`,
          `arm_${sideName}_upper`,
          [elX, elY, elZ],
          [Math.min(elX, wrX) - 8, wrY - 5, elZ - 9],
          [Math.max(elX, wrX) + 8, elY + 6, wrZ + 7],
          'ashlar',
          (h) => {
            h.sculptChain(
              [
                { x: elX, y: elY, z: elZ, rx: 4.8, ry: 4.8, rz: 4.8, p: 2.3 },
                { x: (elX + wrX) * 0.5, y: 19.5, z: 14.5, rx: 5.4, ry: 5.0, rz: 5.4, p: 2.35 },
                { x: wrX, y: wrY, z: wrZ, rx: 5.2, ry: 4.6, rz: 5.2, p: 2.35 },
              ],
              obsidianPlate,
              'ashlar',
            );
            // Clean continuous magma lava channel running down outer forearm gauntlet
            h.sculptChain(
              [
                { x: elX + sx * 3.8, y: elY - 1, z: elZ + 1.5, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.0 },
                { x: wrX + sx * 4.4, y: 20.0, z: 15.2, rx: 1.15, ry: 1.15, rz: 1.15, p: 2.0 },
                { x: wrX + sx * 4.2, y: wrY + 1.5, z: wrZ + 1.8, rx: 1.15, ry: 1.15, rz: 1.15, p: 2.0 },
              ],
              magmaVein,
              'emissive_rune',
            );
            // Bold glowing magma wrist cuff ring
            h.sculptChain(
              [
                { x: wrX - sx * 3.8, y: wrY + 2.8, z: wrZ + 2.8, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.0 },
                { x: wrX, y: wrY + 2.4, z: wrZ + 4.4, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.0 },
                { x: wrX + sx * 4.2, y: wrY + 2.0, z: wrZ + 1.8, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.0 },
              ],
              magmaVein,
              'emissive_rune',
            );
            // Rear volcanic elbow spur
            h.sculptChain(
              [
                { x: elX, y: elY + 0.5, z: elZ - 2.4, rx: 2.4, ry: 2.2, rz: 2.2, p: 2.2 },
                { x: elX + sx * 3.6, y: elY + 3.2, z: elZ - 6.8, rx: 1.45, ry: 1.45, rz: 1.45, p: 2.1 },
              ],
              magmaSpire,
              'ashlar',
            );
          },
        );

        part(
          `fist_${sideName}`,
          `arm_${sideName}_lower`,
          [wrX, wrY, wrZ],
          [fiX - 10, 2, fiZ - 8],
          [fiX + 10, wrY + 4, fiZ + 10],
          'ashlar',
          (h) => {
            h.superEllipsoid(fiX, fiY, fiZ, 5.4, 5.0, 5.6, 2.35, obsidianPlate, 'ashlar');
            // Bold blazing cross-fissures across gauntlet knuckles (zero noisy speckles!)
            h.sculptChain(
              [
                { x: fiX + sx * 4.0, y: fiY + 2.8, z: fiZ - 2.4, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.0 },
                { x: fiX + sx * 4.6, y: fiY + 0.5, z: fiZ + 1.2, rx: 1.25, ry: 1.25, rz: 1.25, p: 2.0 },
                { x: fiX + sx * 3.6, y: fiY - 2.4, z: fiZ + 3.4, rx: 1.05, ry: 1.05, rz: 1.05, p: 2.0 },
              ],
              magmaVein,
              'emissive_rune',
            );
            h.sculptChain(
              [
                { x: fiX - 2.4, y: fiY + 1.0, z: fiZ + 4.4, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.0 },
                { x: fiX + 2.4, y: fiY + 0.4, z: fiZ + 4.4, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.0 },
              ],
              magmaVein,
              'emissive_rune',
            );
            // 3 thick forward/outward glowing volcanic knuckle horns
            for (const kz of [-3, 0, 3]) {
              h.sculptChain(
                [
                  { x: fiX + sx * 3.8, y: fiY + 1.2, z: fiZ + kz, rx: 1.65, ry: 1.65, rz: 1.65, p: 2.15 },
                  { x: fiX + sx * 7.2, y: fiY + 3.4, z: fiZ + kz + 1.4, rx: 1.25, ry: 1.25, rz: 1.25, p: 2.1 },
                ],
                magmaSpire,
                'ashlar',
              );
            }
          },
        );
      }

      // 8. Thick Pillar Gorilla Legs (`leg_L/R_*`, `foot_L/R`) grounded solidly at y = 0..4
      for (const [sideName, sx] of [['L', -1], ['R', 1]]) {
        const hipX = sx * 9;
        const hipY = 23;
        const hipZ = -10;
        const kneeX = sx * 10;
        const kneeY = 13;
        const kneeZ = -7;
        const footX = sx * 10;
        const footZ = -9;

        part(
          `leg_${sideName}_upper`,
          'pelvis',
          [hipX, hipY, hipZ],
          [Math.min(hipX, kneeX) - 6, kneeY - 5, hipZ - 6],
          [Math.max(hipX, kneeX) + 6, hipY + 6, kneeZ + 6],
          'fur',
          (h) => {
            h.sculptChain(
              [
                { x: hipX, y: hipY + 1, z: hipZ, rx: 5.0, ry: 5.2, rz: 5.0, p: 2.3 },
                { x: kneeX, y: kneeY, z: kneeZ, rx: 4.2, ry: 4.2, rz: 4.2, p: 2.3 },
              ],
              basaltFur,
              'fur',
            );
          },
        );

        part(
          `leg_${sideName}_lower`,
          `leg_${sideName}_upper`,
          [kneeX, kneeY, kneeZ],
          [kneeX - 6, 3, footZ - 6],
          [kneeX + 6, kneeY + 5, kneeZ + 6],
          'stone',
          (h) => {
            h.sculptChain(
              [
                { x: kneeX, y: kneeY, z: kneeZ, rx: 4.0, ry: 4.0, rz: 4.0, p: 2.3 },
                { x: footX, y: 4.0, z: footZ, rx: 3.8, ry: 3.4, rz: 3.8, p: 2.3 },
              ],
              stoneArmor,
              'stone',
            );
            // Volcanic obsidian shin plate
            h.superEllipsoid(footX, 9.2, footZ + 2.8, 3.2, 4.0, 2.2, 2.35, obsidianPlate, 'ashlar');
          },
        );

        part(
          `foot_${sideName}`,
          `leg_${sideName}_lower`,
          [footX, 4, footZ],
          [footX - 6, 0, footZ - 6],
          [footX + 6, 6, footZ + 8],
          'ashlar',
          (h) => {
            h.cylinderY(footX, 0, 4, footZ + 1.0, 4.2, 5.0, footShader, 'ashlar');
            h.superEllipsoid(footX, 3.2, footZ + 0.6, 3.8, 2.0, 4.2, 2.3, footShader, 'ashlar');
            // 3 heavy obsidian-sheathed ape toes resting cleanly at y = 0..1
            for (const ox of [-3, 0, 3]) {
              h.box(footX + ox, 0, footZ + 5, footX + ox, 1, footZ + 6, () => TONES.obsRim, 'ashlar');
            }
          },
        );
      }
    },
    extraAnimate(h, t, clip, actionT) {
      const isRoar = clip === 'roar' || clip === 'special';
      const isSlam = clip === 'attack_stomp' || clip === 'special';
      const isSwipeL = clip === 'attack_claw_l';
      const isSwipeR = clip === 'attack_claw_r';
      const isBite = clip === 'attack_bite';
      const isCharge = clip === 'attack_charge' || clip === 'run';

      const jaw = h.joints.jaw;
      if (jaw) {
        jaw.rotation.x = isRoar || isBite || isSlam
          ? 0.44 * (0.5 + 0.5 * Math.sin(actionT * 6.0))
          : 0;
        jaw.object3D?.rotation?.set?.(jaw.rotation.x, jaw.rotation.y, jaw.rotation.z);
      }
      for (const side of ['L', 'R']) {
        const isL = side === 'L';
        const phase = isL ? 0 : Math.PI;
        const up = h.joints[`arm_${side}_upper`];
        const lo = h.joints[`arm_${side}_lower`];
        const fi = h.joints[`fist_${side}`];
        const ear = h.joints[`ear_${side}`];
        if (up) {
          if (isRoar) {
            up.rotation.x = -0.68 - 0.2 * Math.sin(actionT * 8.0 + phase);
            up.rotation.z = isL ? 0.28 : -0.28;
          } else if (isSlam) {
            up.rotation.x = -0.85 * Math.sin(actionT * 5.2);
          } else if ((isL && isSwipeL) || (!isL && isSwipeR)) {
            up.rotation.x = -0.78 * Math.sin(actionT * 6.2);
            up.rotation.y = (isL ? -0.35 : 0.35) * Math.sin(actionT * 6.2);
          } else if (isCharge) {
            up.rotation.x = 0.4 * Math.sin(actionT * 5.5 + phase);
          } else {
            up.rotation.x = 0.05 * Math.sin(t * 1.8 + phase);
          }
          up.object3D?.rotation?.set?.(up.rotation.x, up.rotation.y, up.rotation.z);
        }
        if (lo) {
          lo.rotation.x = isRoar || isSlam ? -0.38 : -0.1;
          lo.object3D?.rotation?.set?.(lo.rotation.x, lo.rotation.y, lo.rotation.z);
        }
        if (fi) {
          fi.rotation.x = isSlam ? 0.22 * Math.sin(actionT * 5.2) : 0.04 * Math.sin(t * 1.8);
          fi.object3D?.rotation?.set?.(fi.rotation.x, fi.rotation.y, fi.rotation.z);
        }
        if (ear) {
          const s = isL ? -1 : 1;
          ear.rotation.z = s * (isRoar ? -0.16 : 0.04 * Math.sin(t * 2.1));
          ear.object3D?.rotation?.set?.(ear.rotation.x, ear.rotation.y, ear.rotation.z);
        }
      }
    },
  });
  handle.groundOffsetY = 0;
  return Object.assign(handle, {
    availableActions: AVAILABLE_ACTIONS,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  });
}

export function build(ctx = {}) {
  return sculptMagmaApeRig(ctx);
}

export function buildVisual(ctx = {}) {
  return sculptMagmaApeRig(ctx);
}

export function createInstance(config = {}) {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    packId: PACK_ID,
    name: ASSET_ENTRY.name,
    nameEn: ASSET_ENTRY.nameEn,
    category: ASSET_ENTRY.category,
    subCategory: ASSET_ENTRY.subCategory,
    bounds: DEFAULT_BOUNDS,
    colliders: COLLIDERS,
    config,
    buildRigFn() {
      return build({ lodLevel: 0 });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      handle?.animate?.(elapsed, animState);
    },
  });
}

const BASE_ENTRY = buildMegafaunaEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '黑曜熔拳猿',
  nameEn: 'Obsidian Magma-Fist Ape',
  lore: '横行火山熔岩洞的暴烈巨猿亚种，双臂裹满冷却黑曜石与赤红岩浆，冰刃急冻脆化拳壳后猛击前臂可碎黑曜甲。',
  category: 'creature',
  rigCategory: 'biped',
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
  tags: ['monster', 'subspecies', 'endgame', 'obsidian_magmaape', 'magma_ape', 'biped'],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  subCategory: 'endgame_subspecies_ape',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: CREATURE_META,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
