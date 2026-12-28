/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/p3f_rimehide_crag_wendigo_brute.js
 * Wave-CR-02 clean rebuild using `megafaunaBeastRigKit.js` (`0.030m/v`).
 *
 * Asset: `c4_it_mon_rimehide_crag_wendigo_brute` (霜脊冻岩雪怪巨兽 / Frostspine Rime-Hide Crag Wendigo Brute)
 * Towering frostpass crag wendigo brute (~2.48m tall x 1.68m wide x 1.12m deep):
 * - Athletic-yet-monstrous hunched V-taper predator torso with gaunt sculpted ribcage,
 *   broad frost-pelted shoulders (`fur`), protruding translucent glacier-blue ice dorsal
 *   spikes (`ice`), and subtle glowing frost-sigil veins (`emissive_rune` ID 18).
 * - Pale bone-bleached stag skull (`ashlar`) crowned with wide sweeping branching antlers,
 *   housing **Style B piercing glacial-cyan `eye_luminous` (ID 33)** eyes inside deep
 *   shadowed `eyelid_skin` (ID 31) sockets, decoupled from body `emissive_rune`.
 * - Long sinewy frost-clawed arms (`arm_L/R_*`) and bent-knee predator legs (`leg_L/R_*`)
 *   with taloned feet grounded solidly at `y = 0..2`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildMegafaunaEntry,
  buildMegafaunaRig,
  computeForwardEyeSockets,
  createMegafaunaExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../../shared/megafaunaBeastRigKit.js';

export const ASSET_ID = 'c4_it_mon_rimehide_crag_wendigo_brute';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_ironthorn_frostpass_garrison';
export const VOXEL_SIZE = 0.03;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
  'ice',
  'emissive_rune',
  'eye_luminous',
  'eyelid_skin',
  'skin_living',
]);

const PAL = Object.freeze({
  furLit: 0xf0f6fc,
  furMain: 0xc8d8e8,
  furMid: 0x94acc2,
  furShade: 0x5c7288,
  boneLit: 0xf2eee4,
  boneMain: 0xd0c8b8,
  boneShade: 0x8f887b,
  antlerBase: 0x5a524a,
  antlerMid: 0x9f9789,
  antlerTip: 0xe6e0d4,
  hideLit: 0x455364,
  hideMain: 0x2f3b49,
  hideDark: 0x1d2530,
  iceBright: 0xe0f8ff,
  iceMain: 0x6cd8fa,
  iceDeep: 0x1e86bc,
  runeGlow: 0x52e2ff,
  runeCore: 0xd8faff,
  fangIvory: 0xf9f5eb,
  mouthDark: 0x1c1720,
  tongueMuted: 0x8f4c62,
  irisHex: 0x66f2ff,
  glintHex: 0xe8ffff,
  lidHex: 0x1c222c,
  browHex: 0x12171f,
});

const TONES = Object.freeze({
  furLit: makeTone('fur', PAL.furLit, 0.015),
  furMain: makeTone('fur', PAL.furMain, 0.016),
  furMid: makeTone('fur', PAL.furMid, 0.016),
  furShade: makeTone('fur', PAL.furShade, 0.015),
  boneLit: makeTone('ashlar', PAL.boneLit, 0.012),
  boneMain: makeTone('ashlar', PAL.boneMain, 0.014),
  boneShade: makeTone('ashlar', PAL.boneShade, 0.014),
  antlerBase: makeTone('ashlar', PAL.antlerBase, 0.016),
  antlerMid: makeTone('ashlar', PAL.antlerMid, 0.015),
  antlerTip: makeTone('ashlar', PAL.antlerTip, 0.012),
  hideLit: makeTone('plaster', PAL.hideLit, 0.012),
  hideMain: makeTone('plaster', PAL.hideMain, 0.012),
  hideDark: makeTone('plaster', PAL.hideDark, 0.010),
  iceBright: makeTone('ashlar', PAL.iceBright, 0.012),
  iceMain: makeTone('ashlar', PAL.iceMain, 0.016),
  iceDeep: makeTone('ashlar', PAL.iceDeep, 0.014),
  runeGlow: makeTone('ashlar', PAL.runeGlow, 0.012),
  runeCore: makeTone('ashlar', PAL.runeCore, 0.010),
  fangIvory: makeTone('ashlar', PAL.fangIvory, 0.010),
  mouthDark: makeTone('plaster', PAL.mouthDark, 0.008),
  tongueMuted: makeTone('plaster', PAL.tongueMuted, 0.010),
});

const frostFur = makeSegmentedShader({
  lit: () => TONES.furLit,
  main: () => TONES.furMain,
  shade: () => TONES.furShade,
  litThreshold: 0.3,
  shadeThreshold: -0.25,
  mat: 'fur',
});

const limbFur = makeSegmentedShader({
  lit: () => TONES.furLit,
  main: () => TONES.furMid,
  shade: () => TONES.furShade,
  litThreshold: 0.36,
  shadeThreshold: -0.26,
  mat: 'fur',
});

const stagBone = makeSegmentedShader({
  lit: () => TONES.boneLit,
  main: () => TONES.boneMain,
  shade: () => TONES.boneShade,
  litThreshold: 0.32,
  shadeThreshold: -0.28,
  mat: 'ashlar',
});

const sinewHide = makeSegmentedShader({
  lit: () => TONES.hideLit,
  main: () => TONES.hideMain,
  shade: () => TONES.hideDark,
  litThreshold: 0.38,
  shadeThreshold: -0.22,
  mat: 'skin_living',
});

const iceSpikeShader = (x, y, z, nx = 0, ny = 0, nz = 0, t = 0) => {
  if (t > 0.66 || ny > 0.52) return { color: TONES.iceBright(x, y, z), mat: 'ice' };
  if (t < 0.24 || ny < -0.35) return { color: TONES.iceDeep(x, y, z), mat: 'ice' };
  return { color: TONES.iceMain(x, y, z), mat: 'ice' };
};

const antlerShader = (x, y, z, nx = 0, ny = 0, nz = 0, t = 0) => {
  if (t > 0.72) return { color: TONES.antlerTip(x, y, z), mat: 'ashlar' };
  if (t < 0.28) return { color: TONES.antlerBase(x, y, z), mat: 'ashlar' };
  return { color: TONES.antlerMid(x, y, z), mat: 'ashlar' };
};

const frostRuneShader = (x, y, z, nx = 0, ny = 0, nz = 0, t = 0) => ({
  color: t > 0.5 ? TONES.runeCore(x, y, z) : TONES.runeGlow(x, y, z),
  mat: 'emissive_rune',
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'skeleton_undead',
  archetype: 'heavy_biped',
  intelligenceTier: 'Instinct',
  dignityTier: 'MindlessUndead',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.1,
  nightGlow: 0.92,
  moodTint: 'glacial_cyan',
});

const HEAD_PIVOT = [0, 62, 5];
const EYE_SPEC = Object.freeze({
  xStartAbs: 2,
  yEven: 62,
  zCornea: 13,
  widthX: 3,
  heightY: 2,
  depthZ: 2,
});

// Style B piercing glacial-cyan `eye_luminous` (ID 33), strictly decoupled from body `emissive_rune` (ID 18)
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
  eyelidHex: '#1c222c',
  lashHex: '#0f1318',
  lipHex: '#1c1720',
  backingHex: '#121016',
  eyeGlow01: 0.92,
  eyeGlowHex: '#66f2ff',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  strideHz: 1.18,
  sway: 0.056,
  lateral: 0.036,
  counter: 0.052,
  tailLag: 0.3,
  crestLag: 0.2,
  breathHz: 0.34,
  breath: 0.002,
  curiosity: 0.2,
  idle: 'guard',
  windup: 0.34,
  strike: 0.16,
  recovery: 0.42,
  availableActions: AVAILABLE_ACTIONS,
  intelligenceTier: 'Low',
  attackStyle: 'club_overhead',
  emergentActions: Object.freeze(['chest_beat_roar', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
});

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.24, 0.26], ry: [-0.28, 0.28], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.26, 0.32], ry: [-0.3, 0.3], rz: [-0.2, 0.2], bend: 0.32 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.34, 0.4], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.44 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.44], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.48 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.58], ry: [-0.05, 0.05], rz: [-0.04, 0.04] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.5, 1.0], ry: [-0.42, 0.42], rz: [-0.55, 0.3] }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.3, 0.22], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  arm_L_hand: jointLimits('arm_L_hand', false, { rx: [-0.5, 0.5], ry: [-0.28, 0.28], rz: [-0.28, 0.28] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.5, 1.0], ry: [-0.42, 0.42], rz: [-0.3, 0.55] }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.3, 0.22], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  arm_R_hand: jointLimits('arm_R_hand', false, { rx: [-0.5, 0.5], ry: [-0.28, 0.28], rz: [-0.28, 0.28] }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.8, 0.7], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.16, 0.94], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_L_foot: jointLimits('leg_L_foot', false, { rx: [-0.44, 0.44], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.8, 0.7], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.16, 0.94], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_R_foot: jointLimits('leg_R_foot', false, { rx: [-0.44, 0.44], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'leg_L_foot']),
      at: Object.freeze([0, -4 * VS, 1.5 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'leg_R_foot']),
      at: Object.freeze([0, -4 * VS, 1.5 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.825, y: 0.0, z: -0.51 }),
  max: Object.freeze({ x: 0.825, y: 2.52, z: 0.57 }),
});

function sculptIceSpike(h, base, mid, tip, rBase, rMid, rTip = 1.25) {
  h.sculptChain(
    [
      { x: base[0], y: base[1], z: base[2], rx: rBase, ry: rBase * 1.08, rz: rBase, p: 2.25 },
      { x: mid[0], y: mid[1], z: mid[2], rx: rMid, ry: rMid * 1.04, rz: rMid, p: 2.2 },
      { x: tip[0], y: tip[1], z: tip[2], rx: rTip, ry: rTip, rz: rTip, p: 2.1 },
    ],
    iceSpikeShader,
    'ice',
  );
}

function sculptWendigoRig(ctx = {}) {
  const vs = ctx.voxelSizeMeters ?? VS;
  const handle = buildMegafaunaRig({
    id: ASSET_ID,
    voxelSizeMeters: vs,
    archetype: 'biped',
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
      // 1. Pelvis: dark sinew predator hips draped in organic hanging frost-pelt loin flaps
      part('pelvis', 'root', [0, 30, -1], [-14, 21, -11], [14, 40, 9], 'skin_living', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 31, z: -6.2, rx: 6.4, ry: 5.4, rz: 3.2, p: 2.1 },
            { x: 0, y: 31, z: -0.5, rx: 9.8, ry: 6.8, rz: 5.0, p: 2.2 },
            { x: 0, y: 32, z: 4.5, rx: 6.6, ry: 5.2, rz: 2.8, p: 2.1 },
          ],
          sinewHide,
          'skin_living',
        );
        // Sculpted ragged tattered frost-fur loin flaps hanging downward over hips & flanks
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 7.8, y: 32.8, z: -0.6, rx: 3.8, ry: 3.8, rz: 4.8, p: 2.2 },
              { x: s * 8.4, y: 27.6, z: -0.8, rx: 3.2, ry: 3.6, rz: 4.2, p: 2.15 },
              { x: s * 8.0, y: 23.8, z: -0.4, rx: 2.2, ry: 2.2, rz: 2.8, p: 2.1 },
            ],
            limbFur,
            'fur',
          );
        }
        h.sculptChain(
          [
            { x: 0, y: 33.0, z: -5.2, rx: 6.8, ry: 3.4, rz: 3.2, p: 2.15 },
            { x: 0, y: 27.8, z: -5.6, rx: 5.2, ry: 3.6, rz: 2.8, p: 2.15 },
            { x: 0, y: 24.4, z: -5.2, rx: 3.4, ry: 2.4, rz: 2.2, p: 2.1 },
          ],
          frostFur,
          'fur',
        );
      });

      // 2. Torso: athletic hunched V-taper predator torso, bone ribcage, frost-pelted shoulders & ice dorsal spikes
      part('torso', 'pelvis', [0, 35, -1], [-22, 31, -18], [22, 70, 14], 'fur', (h) => {
        // Gaunt dark waist flaring aggressively upward into monstrous broad hunched shoulders
        h.sculptChain(
          [
            { x: 0, y: 36.5, z: -1.2, rx: 8.2, ry: 6.4, rz: 6.2, p: 2.25 },
            { x: 0, y: 44.5, z: 0.4, rx: 10.8, ry: 7.4, rz: 7.4, p: 2.3 },
            { x: 0, y: 52.5, z: 2.0, rx: 14.2, ry: 8.4, rz: 8.2, p: 2.35 },
            { x: 0, y: 57.5, z: 3.2, rx: 12.2, ry: 7.2, rz: 6.4, p: 2.3 },
          ],
          sinewHide,
          'skin_living',
        );
        // Layered bone-pale sternum & curved rib arcs across gaunt predator torso (zero flat black patch!)
        h.box(-1, 44, 8, 1, 56, 9, () => TONES.boneMain, 'ashlar');
        // Subtle glowing frost-sigil core tucked along sternum center (decoupled from eye_luminous!)
        h.sculptChain(
          [
            { x: 0, y: 47.0, z: 9.0, rx: 0.9, ry: 1.0, rz: 0.9, p: 2.0 },
            { x: 0, y: 52.2, z: 9.6, rx: 1.0, ry: 1.1, rz: 0.9, p: 2.0 },
          ],
          frostRuneShader,
          'emissive_rune',
        );
        for (const s of [-1, 1]) {
          for (const ry of [43.5, 47.5, 51.5]) {
            h.sculptChain(
              [
                { x: s * 1.4, y: ry, z: 8.6, rx: 1.1, ry: 1.0, rz: 1.0, p: 2.0 },
                { x: s * 6.8, y: ry + 0.6, z: 7.0, rx: 1.15, ry: 1.05, rz: 1.15, p: 2.0 },
              ],
              stagBone,
              'ashlar',
            );
          }
          // Broad frost-pelted predator shoulders & draped shaggy wolf-like mantle tufts
          h.superEllipsoid(s * 12.6, 54.0, 1.4, 6.8, 6.4, 7.2, 2.35, frostFur, 'fur');
          h.ellipsoid(s * 9.8, 57.6, -2.8, 6.0, 4.4, 5.4, frostFur, 'fur');
          // Protruding jagged glacier-blue shoulder ice spikes
          sculptIceSpike(h, [s * 12.4, 58.6, -1.0], [s * 15.8, 63.8, -3.6], [s * 18.2, 67.6, -5.8], 2.5, 1.9, 1.25);
          sculptIceSpike(h, [s * 9.8, 59.8, -4.4], [s * 12.0, 64.6, -7.2], [s * 13.4, 67.8, -9.2], 2.1, 1.65, 1.25);
        }
        // Shaggy frost-white cape fur wrapping across upper hunched back & flanks
        h.superEllipsoid(0, 53.6, -4.6, 12.6, 8.8, 6.2, 2.3, frostFur, 'fur');
        h.sculptChain(
          [
            { x: 0, y: 45.0, z: -5.4, rx: 9.2, ry: 6.4, rz: 3.6, p: 2.25 },
            { x: 0, y: 51.6, z: -6.6, rx: 11.6, ry: 7.4, rz: 4.4, p: 2.25 },
            { x: 0, y: 57.6, z: -2.4, rx: 12.0, ry: 5.8, rz: 5.0, p: 2.25 },
          ],
          frostFur,
          'fur',
        );
        // Tall ice-bound dorsal spikes erupting down the hunched wendigo spine
        sculptIceSpike(h, [0, 59.4, -3.4], [0, 64.6, -7.6], [0, 68.0, -11.4], 2.5, 1.9, 1.25);
        sculptIceSpike(h, [0, 53.2, -6.8], [0, 57.0, -11.2], [0, 59.4, -14.6], 2.2, 1.7, 1.25);
        sculptIceSpike(h, [0, 45.8, -6.8], [0, 48.6, -11.2], [0, 50.2, -14.0], 1.9, 1.5, 1.25);
      });

      // 3. Neck_0: hunched sinewy bull-neck leaning forward into stalking wendigo skull
      part('neck_0', 'torso', [0, 57, 3], [-10, 52, -6], [10, 67, 14], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 55.6, z: -0.2, rx: 7.4, ry: 6.2, rz: 4.6, p: 2.2 },
            { x: 0, y: 59.2, z: 3.8, rx: 6.6, ry: 5.8, rz: 4.4, p: 2.2 },
            { x: 0, y: 62.2, z: 7.4, rx: 5.6, ry: 5.0, rz: 3.6, p: 2.2 },
          ],
          frostFur,
          'fur',
        );
        sculptIceSpike(h, [0, 61.5, -1.6], [0, 64.6, -4.4], [0, 66.2, -6.2], 1.85, 1.45, 1.2);
      });

      // 4. Head: bone-bleached stag skull, sweeping branching antlers & Style B glacial-cyan `eye_luminous` (ID 33)
      part('head', 'neck_0', HEAD_PIVOT, [-22, 55, -14], [22, 85, 20], 'ashlar', (h) => {
        // Deep cranial overlap into neck_0 & torso with dark hide backing
        h.sculptChain(
          [
            { x: 0, y: 62.2, z: -1.2, rx: 5.2, ry: 5.0, rz: 3.2, p: 2.2 },
            { x: 0, y: 63.4, z: 4.4, rx: 6.2, ry: 6.0, rz: 4.6, p: 2.3 },
          ],
          frostFur,
          'fur',
        );
        // Pale bone-bleached stag skull cranium & elongated gaunt predator snout
        h.sculptChain(
          [
            { x: 0, y: 63.8, z: 4.0, rx: 6.0, ry: 5.6, rz: 4.4, p: 2.3 },
            { x: 0, y: 63.4, z: 9.6, rx: 5.4, ry: 4.8, rz: 3.8, p: 2.35 },
            { x: 0, y: 61.8, z: 14.4, rx: 3.8, ry: 3.2, rz: 3.0, p: 2.3 },
            { x: 0, y: 60.8, z: 17.2, rx: 2.8, ry: 2.2, rz: 1.8, p: 2.2 },
          ],
          stagBone,
          'ashlar',
        );
        // Sculpted prominent stag cheekbones & heavy bone brow ridges (keep outer orbital sightline open!)
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 5.2, 60.6, 9.2, 2.0, 1.8, 2.8, 2.3, stagBone, 'ashlar');
          h.box(s * 5, 65, 10, s * 2, 65, 14, () => TONES.boneLit, 'ashlar');
        }
        // Dark hollow stag nasal cavity at snout tip
        h.box(-1, 61, 16, 1, 62, 18, () => TONES.lidHex, 'eyelid_skin');
        // Recessed upper palate shadow + skeletal fangs
        h.box(-2, 59, 14, 2, 59, 16, () => TONES.mouthDark, 'eyelid_skin');
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 2.2, y: 60.0, z: 15.8, rx: 0.9, ry: 0.9, rz: 0.9, p: 2.0 },
              { x: s * 2.4, y: 57.6, z: 16.2, rx: 0.72, ry: 0.78, rz: 0.72, p: 2.0 },
            ],
            () => TONES.fangIvory,
            'ashlar',
          );
          h.point(s * 1, 59, 16, TONES.fangIvory, 'ashlar');
        }

        // Style B piercing glacial-cyan `eye_luminous` (ID 33) inside deep shadowed `eyelid_skin` sockets
        h.placeForwardEyePair({
          ...EYE_SPEC,
          eyeStyle: 'luminous',
          irisHex: PAL.irisHex,
          glintHex: PAL.glintHex,
          lidHex: PAL.lidHex,
          browHex: PAL.browHex,
        });

        // Dramatic sweeping branching stag antlers (`ashlar`, thick enough for 100% LOD1 connectivity!)
        for (const s of [-1, 1]) {
          // Main sweeping antler beam curving out, up, and back
          h.sculptChain(
            [
              { x: s * 4.2, y: 66.8, z: 4.8, rx: 2.1, ry: 2.1, rz: 2.1, p: 2.2 },
              { x: s * 9.8, y: 69.8, z: 2.2, rx: 1.8, ry: 1.8, rz: 1.8, p: 2.15 },
              { x: s * 15.6, y: 74.2, z: -1.4, rx: 1.65, ry: 1.65, rz: 1.65, p: 2.15 },
              { x: s * 19.6, y: 78.8, z: -5.6, rx: 1.45, ry: 1.45, rz: 1.45, p: 2.1 },
              { x: s * 20.4, y: 82.6, z: -8.6, rx: 1.25, ry: 1.25, rz: 1.25, p: 2.05 },
            ],
            antlerShader,
            'ashlar',
          );
          // Forward brow tine
          h.sculptChain(
            [
              { x: s * 8.6, y: 69.6, z: 2.8, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.15 },
              { x: s * 10.6, y: 74.2, z: 6.2, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.1 },
            ],
            antlerShader,
            'ashlar',
          );
          // Mid upward royal tine
          h.sculptChain(
            [
              { x: s * 13.8, y: 73.0, z: 0.2, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.15 },
              { x: s * 14.4, y: 79.4, z: 2.2, rx: 1.28, ry: 1.28, rz: 1.28, p: 2.1 },
            ],
            antlerShader,
            'ashlar',
          );
          // Rear crown ice-rimmed fork tine
          h.sculptChain(
            [
              { x: s * 17.6, y: 76.4, z: -3.4, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.15 },
              { x: s * 17.0, y: 82.4, z: -1.6, rx: 1.25, ry: 1.25, rz: 1.25, p: 2.1 },
            ],
            antlerShader,
            'ashlar',
          );
          // Subtle frosted ice sheen at crown tips
          h.ellipsoid(s * 20.4, 82.6, -8.6, 1.15, 1.15, 1.15, iceSpikeShader, 'ice');
          h.ellipsoid(s * 17.0, 82.4, -1.6, 1.05, 1.05, 1.05, iceSpikeShader, 'ice');
        }
      });

      // 5. Jaw: articulated gaunt fanged lower mandible tucked cleanly below stag skull
      part('jaw', 'head', [0, 58, 7], [-6, 54, 4], [6, 62, 19], 'ashlar', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 58.2, z: 6.4, rx: 3.8, ry: 1.8, rz: 2.2, p: 2.2 },
            { x: 0, y: 57.6, z: 11.2, rx: 3.2, ry: 1.7, rz: 2.4, p: 2.25 },
            { x: 0, y: 57.8, z: 15.2, rx: 2.4, ry: 1.5, rz: 1.8, p: 2.2 },
          ],
          stagBone,
          'ashlar',
        );
        h.box(-1, 58, 9, 1, 58, 12, () => TONES.tongueMuted, 'skin_living');
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 2.0, y: 58.4, z: 14.6, rx: 0.85, ry: 0.85, rz: 0.85, p: 2.0 },
              { x: s * 2.1, y: 60.2, z: 15.0, rx: 0.7, ry: 0.75, rz: 0.7, p: 2.0 },
            ],
            () => TONES.fangIvory,
            'ashlar',
          );
        }
      });

      // 6..11. Long Sinewy Frost-Clawed Predator Arms
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const shX = s * 16;
        const elX = s * 19;
        const wrX = s * 20;

        part(
          `arm_${side}_upper`,
          'torso',
          [shX, 52, 1],
          [Math.min(shX, elX) - 6, 33, -7],
          [Math.max(shX, elX) + 6, 59, 9],
          'fur',
          (h) => {
            h.sculptChain(
              [
                { x: shX, y: 52.5, z: 1.0, rx: 4.8, ry: 5.0, rz: 4.8, p: 2.25 },
                { x: (shX + elX) * 0.5, y: 44.0, z: 2.0, rx: 4.0, ry: 4.2, rz: 4.0, p: 2.2 },
                { x: elX, y: 36.2, z: 3.0, rx: 3.8, ry: 3.8, rz: 3.8, p: 2.2 },
              ],
              limbFur,
              'fur',
            );
            sculptIceSpike(h, [elX + s * 1.4, 39.2, 0.2], [elX + s * 3.4, 37.8, -2.6], [elX + s * 4.8, 36.6, -4.8], 1.85, 1.5, 1.25);
          },
        );

        part(
          `arm_${side}_lower`,
          `arm_${side}_upper`,
          [elX, 36, 3],
          [elX - 8, 17, -6],
          [elX + 8, 41, 13],
          'fur',
          (h) => {
            h.sculptChain(
              [
                { x: elX, y: 36.2, z: 3.0, rx: 3.8, ry: 3.8, rz: 3.8, p: 2.2 },
                { x: wrX, y: 28.0, z: 5.0, rx: 4.2, ry: 4.2, rz: 4.2, p: 2.25 },
                { x: wrX, y: 20.5, z: 7.0, rx: 3.9, ry: 3.9, rz: 3.9, p: 2.25 },
              ],
              limbFur,
              'fur',
            );
            // Jagged glacier-ice forearm bracer spines
            sculptIceSpike(h, [wrX + s * 2.4, 31.4, 4.0], [wrX + s * 4.8, 32.8, 1.8], [wrX + s * 6.4, 33.6, -0.2], 1.9, 1.55, 1.25);
            sculptIceSpike(h, [wrX + s * 2.4, 24.8, 5.8], [wrX + s * 4.6, 25.4, 3.6], [wrX + s * 6.0, 25.8, 1.8], 1.8, 1.45, 1.25);
          },
        );

        part(
          `arm_${side}_hand`,
          `arm_${side}_lower`,
          [wrX, 20, 7],
          [wrX - 6, 9, 1],
          [wrX + 6, 24, 15],
          'skin_living',
          (h) => {
            h.superEllipsoid(wrX, 17.8, 8.0, 3.8, 4.0, 3.8, 2.25, sinewHide, 'skin_living');
            // 3 fierce curved translucent glacier-ice rending talons + inner thumb claw
            for (const dz of [-2, 0, 2]) {
              h.sculptChain(
                [
                  { x: wrX + s * 0.8, y: 15.6, z: 8.2 + dz, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.1 },
                  { x: wrX - s * 0.6, y: 11.4, z: 10.0 + dz, rx: 1.18, ry: 1.18, rz: 1.18, p: 2.05 },
                ],
                iceSpikeShader,
                'ice',
              );
            }
            h.sculptChain(
              [
                { x: wrX - s * 2.0, y: 16.4, z: 9.8, rx: 1.35, ry: 1.35, rz: 1.35, p: 2.1 },
                { x: wrX - s * 3.8, y: 14.0, z: 11.6, rx: 1.15, ry: 1.15, rz: 1.15, p: 2.05 },
              ],
              iceSpikeShader,
              'ice',
            );
          },
        );
      }

      // 12..17. Powerful Bent-Knee Predator Legs & Broad Taloned Feet (flush y = 0..2)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const hipX = s * 8;
        const knX = s * 9;

        part(
          `leg_${side}_upper`,
          'pelvis',
          [hipX, 29, -1],
          [hipX - 6, 12, -9],
          [hipX + 7, 34, 10],
          'fur',
          (h) => {
            h.sculptChain(
              [
                { x: hipX, y: 29.0, z: -1.0, rx: 5.0, ry: 5.2, rz: 5.0, p: 2.25 },
                { x: knX, y: 21.5, z: 1.8, rx: 4.4, ry: 4.4, rz: 4.4, p: 2.25 },
                { x: knX, y: 14.6, z: 3.6, rx: 3.8, ry: 3.8, rz: 3.8, p: 2.25 },
              ],
              limbFur,
              'fur',
            );
          },
        );

        part(
          `leg_${side}_lower`,
          `leg_${side}_upper`,
          [knX, 14, 3],
          [knX - 6, 2, -7],
          [knX + 6, 18, 10],
          'fur',
          (h) => {
            h.sculptChain(
              [
                { x: knX, y: 14.6, z: 3.4, rx: 3.7, ry: 3.7, rz: 3.7, p: 2.25 },
                { x: knX, y: 8.8, z: 0.4, rx: 3.3, ry: 3.4, rz: 3.3, p: 2.25 },
                { x: knX, y: 3.8, z: -0.6, rx: 3.2, ry: 3.0, rz: 3.2, p: 2.25 },
              ],
              (x, y, z, nx, ny, nz) => (y <= 7.5 ? sinewHide(x, y, z, nx, ny, nz) : limbFur(x, y, z, nx, ny, nz)),
              'fur',
            );
            // Ice knee guard spur
            sculptIceSpike(h, [knX, 13.6, 5.2], [knX + s * 1.4, 15.2, 7.0], [knX + s * 2.0, 16.0, 8.0], 1.6, 1.35, 1.2);
          },
        );

        part(
          `leg_${side}_foot`,
          `leg_${side}_lower`,
          [knX, 4, 0],
          [knX - 6, 0, -6],
          [knX + 6, 6, 11],
          'skin_living',
          (h) => {
            h.cylinderY(knX, 0, 3, 1.2, 3.8, 4.4, sinewHide, 'skin_living');
            h.ellipsoid(knX, 3.0, 0.8, 3.4, 1.8, 3.8, sinewHide, 'skin_living');
            // 3 forward translucent glacier-ice talons flush at y = 0..1 (overlapping solid foot base at z = 4)
            for (const tx of [-3, 0, 3]) {
              h.box(knX + tx, 0, 4, knX + tx, 1, 8, () => TONES.iceMain, 'ice');
              h.point(knX + tx, 0, 9, TONES.iceBright, 'ice');
            }
            h.box(knX - 3, 0, 4, knX + 3, 1, 5, sinewHide, 'skin_living');
            // Rear stabilizer talon spur firmly anchored into heel at z = -2
            h.box(knX, 0, -5, knX, 1, -1, () => TONES.iceDeep, 'ice');
          },
        );
      }
    },
    extraAnimate(h, t, clip, actionT) {
      const jaw = h.joints.jaw;
      const isRoar = clip === 'roar' || clip === 'special' || clip === 'attack_bite';
      if (jaw) {
        jaw.rotation.x = isRoar ? 0.42 * (0.5 + 0.5 * Math.sin(actionT * 6.0)) : 0;
        jaw.object3D?.rotation?.set?.(jaw.rotation.x, jaw.rotation.y, jaw.rotation.z);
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
  return sculptWendigoRig(ctx);
}

export function build(ctx = {}) {
  return sculptWendigoRig(ctx);
}

export function createInstance(ctx = {}) {
  return sculptWendigoRig(ctx);
}

const BASE_ENTRY = buildMegafaunaEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '霜脊冻岩雪怪巨兽',
  nameEn: 'Frostspine Rime-Hide Crag Wendigo Brute',
  lore: '栖息于霜脊雪线断崖冰洞中的狂暴双足巨型雪怪，厚实苍白霜毛披覆宽肩长臂，肩背与前臂凝结半透明淡蓝冻岩冰甲棘刺，头顶弯曲暗灰霜角、獠牙巨口，唯烈火与滚油可融裂其护体寒壳。',
  category: 'monster',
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
  tags: ['monster', 'boss', 'ironthorn_frostpass', 'wendigo_brute', 'frost_armor'],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  domain: 'cultures',
  rigCategory: 'biped',
  sizeTier: 'large_beast',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VS,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
