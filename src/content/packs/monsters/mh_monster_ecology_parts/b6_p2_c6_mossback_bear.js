/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_c6_mossback_bear.js
 * Wave-CR-02 clean rebuild using `megafaunaBeastRigKit.js` (`0.028m/v`).
 *
 * Asset: `c6_mhe_mossback_bear` (苔背岩熊 / Mossback Boulder Bear)
 * Ancient forest ecology guardian bear (~1.42m tall x 2.20m long) with:
 * - Dark bark-brown shaggy ursine body (`fur`) featuring the signature pale cream-buff
 *   throat blaze weakpoint.
 * - Angular weathered granite crag boulders (`stone`) fused organically onto its broad
 *   dorsal ridge and shoulder hump, draped with a lush sculpted emerald moss mantle
 *   and overhanging moss fronds (`foliage`).
 * - Fierce ursine skull with tan snout, wet black nose pad (`eyelid_skin`), pale curved
 *   canine fangs (`ashlar`), brow moss wisps, rounded ears, and warm golden forward-facing
 *   Style A blinkable eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31).
 * - Stone-callused outer forearms and massive plantigrade bear paws (`footStyle: 'bear_paw'`)
 *   grounded solidly at `y = 0..2`.
 */

import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildMegafaunaEntry,
  buildMegafaunaRig,
  computeForwardEyeSockets,
  createMegafaunaExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../../shared/megafaunaBeastRigKit.js';

export const ASSET_ID = 'c6_mhe_mossback_bear';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
export const VOXEL_SIZE = 0.028;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;

const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'stone',
  'foliage',
  'ashlar',
  'eye_cornea',
  'eyelid_skin',
]);

const PAL = Object.freeze({
  barkLit: 0x5c402c,
  barkMain: 0x422d1f,
  barkShade: 0x2c1d14,
  barkDeep: 0x20150e,
  barkRuff: 0x5a3e2b,
  throatLit: 0xe3d6be,
  throatMain: 0xcab898,
  snoutTan: 0x7c5d45,
  snoutDark: 0x35251a,
  nosePad: 0x171514,
  earInner: 0x6b4b38,
  rockLit: 0x868f99,
  rockMain: 0x5f6770,
  rockShade: 0x41474f,
  mossLit: 0x529238,
  mossMain: 0x356b26,
  mossDeep: 0x1f451b,
  mossTip: 0x67a844,
  pawPad: 0x262322,
  clawBase: 0x685f52,
  clawTip: 0xd9d1c0,
  toothIvory: 0xf2ebd9,
  irisHex: 0xe6a828,
  pupilHex: 0x120d08,
  glintHex: 0xfff8dc,
  lidHex: 0x2e2118,
  browHex: 0x1d140e,
});

const TONES = Object.freeze({
  barkLit: makeTone('fur', PAL.barkLit, 0.02),
  barkMain: makeTone('fur', PAL.barkMain, 0.02),
  barkShade: makeTone('fur', PAL.barkShade, 0.018),
  barkDeep: makeTone('fur', PAL.barkDeep, 0.014),
  barkRuff: makeTone('fur', PAL.barkRuff, 0.02),
  throatLit: makeTone('fur', PAL.throatLit, 0.016),
  throatMain: makeTone('fur', PAL.throatMain, 0.018),
  snoutTan: makeTone('fur', PAL.snoutTan, 0.018),
  snoutDark: makeTone('fur', PAL.snoutDark, 0.014),
  nosePad: makeTone('fur', PAL.nosePad, 0.012),
  earInner: makeTone('fur', PAL.earInner, 0.014),
  rockLit: makeTone('ashlar', PAL.rockLit, 0.022),
  rockMain: makeTone('ashlar', PAL.rockMain, 0.02),
  rockShade: makeTone('ashlar', PAL.rockShade, 0.018),
  mossLit: makeTone('plaster', PAL.mossLit, 0.022),
  mossMain: makeTone('plaster', PAL.mossMain, 0.02),
  mossDeep: makeTone('plaster', PAL.mossDeep, 0.018),
  mossTip: makeTone('plaster', PAL.mossTip, 0.02),
  pawPad: makeTone('fur', PAL.pawPad, 0.012),
  clawBase: makeTone('ashlar', PAL.clawBase, 0.016),
  clawTip: makeTone('ashlar', PAL.clawTip, 0.018),
  toothIvory: makeTone('ashlar', PAL.toothIvory, 0.012),
});

const bearBarkShader = makeSegmentedShader({
  lit: () => TONES.barkLit,
  main: () => TONES.barkMain,
  shade: () => TONES.barkShade,
  belly: () => TONES.barkDeep,
  bellyThreshold: -0.50,
  litThreshold: 0.36,
  shadeThreshold: -0.24,
  mat: 'fur',
});

const bearRuffShader = makeSegmentedShader({
  lit: () => TONES.barkRuff,
  main: () => TONES.barkLit,
  shade: () => TONES.barkShade,
  belly: () => TONES.throatMain,
  litThreshold: 0.36,
  shadeThreshold: -0.24,
  mat: 'fur',
});

const cragRockShader = (x, y, z, nx = 0, ny = 0) => {
  const strata = Math.sin(y * 0.85 + z * 0.25 + x * 0.20);
  if (ny > 0.42 || strata > 0.55) return { color: TONES.rockLit, mat: 'stone' };
  if (ny < -0.20 || strata < -0.45) return { color: TONES.rockShade, mat: 'stone' };
  return { color: Math.abs(nx) > 0.65 ? TONES.rockShade : TONES.rockMain, mat: 'stone' };
};

const mossShader = (x, y, z, _nx = 0, ny = 0) => {
  const swell = Math.sin(x * 0.55 + z * 0.45);
  if (ny > 0.68 && swell > 0.15) return { color: TONES.mossTip, mat: 'foliage' };
  if (ny > 0.28 || swell > 0.35) return { color: TONES.mossLit, mat: 'foliage' };
  if (ny < -0.25 || y < 38) return { color: TONES.mossDeep, mat: 'foliage' };
  return { color: TONES.mossMain, mat: 'foliage' };
};

const snoutShader = (x, y, z, _nx, ny) => {
  if (ny < -0.28) return { color: TONES.snoutDark, mat: 'fur' };
  return { color: z >= 33 ? TONES.snoutTan : TONES.barkLit, mat: 'fur' };
};

const makeMossBearLegShader = (zHip, isFront) => (x, y, z, nx, ny, nz) => {
  // Stone-callused armor plates along outer & front forearms on forelimbs
  if (isFront && y >= 7 && y <= 18 && z >= zHip + 1 && Math.abs(nx) < 0.78) {
    return cragRockShader(x, y, z, nx, ny);
  }
  if (y <= 5) return { color: TONES.barkDeep, mat: 'fur' };
  if (y >= 17 && isFront && z >= zHip && Math.sin(x * 0.7 + y * 0.4) > 0.55) {
    return { color: TONES.mossDeep, mat: 'foliage' };
  }
  return bearBarkShader(x, y, z, nx, ny, nz);
};

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'bear_ursid',
  archetype: 'heavy_biped',
  intelligenceTier: 'Low',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.26,
  nightGlow: 0.16,
  moodTint: 'natural_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 30, 15]);
const EYE_CFG = Object.freeze({
  xStartAbs: 3,
  yEven: 32,
  zCornea: 32,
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
  eyelidHex: '#2e2118',
  lashHex: '#1d140e',
  lipHex: '#35251a',
  backingHex: '#17120e',
  eyeGlow01: 0.18,
  eyeGlowHex: '#e6a828',
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'roar',
  'attack',
  'special',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_stomp',
  'attack_charge',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);
export const availableActions = AVAILABLE_ACTIONS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'prowl',
  strideHz: 1.08,
  tailLag: 0.34,
  sway: 0.042,
  lateral: 0.024,
  counter: 0.036,
  breathHz: 0.30,
  breath: 0.002,
  curiosity: 0.14,
  windup: 0.42,
  strike: 0.20,
  recovery: 0.44,
  intelligenceTier: 'Low',
  attackStyle: 'bear_maul',
  emergentActions: Object.freeze(['bipedal_stand_roar', 'paw_lick_groom', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'plantigrade',
  eyeSockets: EYE_SOCKETS,
});
export const motionProfile = MOTION_PROFILE;

export const MOTION_FIT = null;
export const motionFit = MOTION_FIT;

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.12], ry: [-0.18, 0.18], rz: [-0.10, 0.10], bend: 0.26 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.46], ry: [-0.40, 0.40], rz: [-0.18, 0.18], bend: 0.64 }),
  tail: jointLimits('tail', false, { rx: [-0.26, 0.30], ry: [-0.34, 0.34], rz: [-0.16, 0.16], bend: 0.44 }),
  leg_FL: jointLimits('leg_FL', false, { rx: [-0.56, 0.56], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR: jointLimits('leg_FR', false, { rx: [-0.56, 0.56], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL: jointLimits('leg_BL', false, { rx: [-0.56, 0.56], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR: jointLimits('leg_BR', false, { rx: [-0.56, 0.56], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

const BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.462, y: 0, z: -1.078 }),
  max: Object.freeze({ x: 0.462, y: 1.4, z: 1.078 }),
});

export function buildVisual(ctx = {}) {
  return buildMegafaunaRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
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
      // 1. Dark bark-brown bear torso + cream-buff throat blaze + weathered mossy crag boulders & emerald moss mantle
      part('torso', 'root', [0, 24, 0], [-20, 12, -36], [20, 56, 26], 'fur', ({
        ellipsoid,
        sculptChain,
        superEllipsoid,
      }) => {
        // Core heavy forest bear barrel with smoothly tapered rump & chest
        sculptChain(
          [
            { x: 0, y: 25.0, z: -27.5, rx: 8.8, ry: 8.2, rz: 5.0, p: 2.15 },
            { x: 0, y: 26.0, z: -17.5, rx: 12.2, ry: 10.6, rz: 8.0, p: 2.25 },
            { x: 0, y: 25.4, z: -4.5, rx: 13.4, ry: 11.4, rz: 9.0, p: 2.3 },
            { x: 0, y: 27.6, z: 8.5, rx: 14.2, ry: 12.4, rz: 8.6, p: 2.3 },
            { x: 0, y: 27.0, z: 17.0, rx: 11.4, ry: 10.4, rz: 6.0, p: 2.2 },
          ],
          (x, y, z, nx, ny, nz) => {
            // Signature cream-buff throat/brisket weakpoint blaze
            if (z >= 14.5 && y >= 17.5 && y <= 27.5 && Math.abs(x) <= 5.2 && nz > 0.2) {
              return { color: Math.abs(x) <= 2.5 ? TONES.throatLit : TONES.throatMain, mat: 'fur' };
            }
            return bearBarkShader(x, y, z, nx, ny, nz);
          },
          'fur',
        );

        // Powerful broad shoulder & haunch muscle swells
        for (const s of [-1, 1]) {
          ellipsoid(s * 10.2, 27.2, -17.5, 5.0, 6.8, 7.0, bearBarkShader, 'fur');
          ellipsoid(s * 11.0, 29.0, 9.0, 5.4, 7.8, 7.4, bearBarkShader, 'fur');
        }

        // Fused weathered granite crag boulders rising naturally along dorsal ridge & shoulder hump
        // (angular rocky crag peaks deliberately poking through the moss mantle!)
        superEllipsoid(0, 38.0, 7.5, 11.4, 6.6, 10.0, 2.55, cragRockShader, 'stone');
        superEllipsoid(-3.4, 42.4, 9.2, 6.4, 6.0, 6.2, 2.65, cragRockShader, 'stone');
        superEllipsoid(4.6, 40.8, 4.4, 5.8, 5.4, 5.6, 2.65, cragRockShader, 'stone');
        superEllipsoid(0.8, 44.6, 7.6, 4.4, 4.6, 4.2, 2.6, cragRockShader, 'stone');
        // Swept rocky saddle linking shoulders smoothly to lower back ridge
        superEllipsoid(0, 35.6, -6.2, 9.8, 5.2, 8.8, 2.5, cragRockShader, 'stone');
        superEllipsoid(2.6, 38.2, -11.0, 5.2, 4.6, 5.0, 2.6, cragRockShader, 'stone');
        superEllipsoid(-3.2, 36.6, -14.2, 4.8, 3.8, 4.8, 2.55, cragRockShader, 'stone');
        // Flanking granite shoulder slabs hugging torso sides
        for (const s of [-1, 1]) {
          superEllipsoid(s * 9.8, 33.6, 6.5, 4.2, 4.6, 7.4, 2.45, cragRockShader, 'stone');
        }

        // Broken draped emerald moss mantle (`foliage`) nestled around boulder ledges & crevices
        // (leaves angular granite rock peaks visibly piercing upward!)
        for (const [mx, my, mz, rx, ry, rz] of [
          [-6.8, 41.2, 10.2, 4.8, 2.8, 5.2],
          [6.8, 40.2, 7.2, 4.8, 2.8, 5.4],
          [-2.0, 40.8, 0.2, 6.6, 2.8, 5.6],
          [4.2, 39.8, -2.5, 5.2, 2.4, 4.8],
          [-4.8, 38.6, -8.5, 5.0, 2.4, 5.2],
          [3.6, 38.8, -14.5, 4.2, 2.2, 4.2],
          [-1.2, 41.2, 15.2, 5.8, 2.6, 4.2],
          [-9.6, 37.4, 9.5, 3.0, 3.6, 4.2],
          [10.0, 36.6, 4.0, 3.0, 3.4, 4.0],
          [0.0, 37.4, -17.2, 5.4, 2.0, 3.6],
        ]) {
          ellipsoid(mx, my, mz, rx, ry, rz, mossShader, 'foliage');
        }
        // Asymmetric moss crown tufts seated beside the tallest granite crag peak (~50v = 1.40m)
        ellipsoid(-4.2, 46.8, 9.6, 3.6, 2.4, 3.6, mossShader, 'foliage');
        ellipsoid(4.2, 44.6, 4.0, 3.2, 2.0, 3.2, mossShader, 'foliage');
      });

      // 2. Thick shaggy neck + ruff + fierce ursine skull + pale fangs + brow moss + forward Style A golden eyes
      part('head', 'torso', [...HEAD_PIVOT], [-16, 16, 0], [16, 50, 46], 'fur', ({
        clearBox,
        ellipsoid,
        placeForwardEyePair,
        point,
        sculptChain,
        sculptChunkyMane,
        superEllipsoid,
      }) => {
        // Thick muscular bear neck overlapping 9+ voxels deep into torso front shoulders
        sculptChain(
          [
            { x: 0, y: 29.6, z: 7, rx: 10.6, ry: 10.2, rz: 5.5, p: 2.2 },
            { x: 0, y: 30.8, z: 15, rx: 9.6, ry: 9.2, rz: 5.4, p: 2.2 },
            { x: 0, y: 31.8, z: 22.5, rx: 8.8, ry: 8.2, rz: 5.0, p: 2.2 },
          ],
          (x, y, z, nx, ny, nz) => {
            if (ny < -0.35 && Math.abs(x) <= 4.5 && z <= 22) {
              return { color: Math.abs(x) <= 2.2 ? TONES.throatLit : TONES.throatMain, mat: 'fur' };
            }
            return bearBarkShader(x, y, z, nx, ny, nz);
          },
          'fur',
        );

        // Shaggy bark-brown protective neck ruff
        sculptChunkyMane({
          cx: 0,
          cy: 31.0,
          cz: 19.0,
          rx: 9.6,
          ry: 8.4,
          rz: 4.0,
          tuftCount: 10,
          tuftR: 2.4,
          shadeFn: bearRuffShader,
          mat: 'fur',
        });

        // Mossy patch bridging nape directly onto shoulder boulder mantle
        ellipsoid(0, 38.8, 17.8, 5.4, 2.2, 4.4, mossShader, 'foliage');

        // Broad ursine cranium (backs forward eyes solidly at z = 32!)
        superEllipsoid(0, 32.2, 26.8, 8.8, 7.4, 6.8, 2.25, bearBarkShader, 'fur');

        // Bushy side cheek ruffs & asymmetric moss tuft behind ear (zero flat headband!)
        for (const s of [-1, 1]) {
          ellipsoid(s * 7.6, 29.8, 25.5, 3.2, 3.8, 3.8, bearRuffShader, 'fur');
        }
        ellipsoid(-3.2, 38.0, 24.4, 3.2, 1.8, 2.6, mossShader, 'foliage');

        // Lowered tapering tan-bark snout cleanly beneath eye sightline
        sculptChain(
          [
            { x: 0, y: 29.4, z: 29.5, rx: 5.8, ry: 4.1, rz: 4.2, p: 2.2 },
            { x: 0, y: 28.4, z: 34.8, rx: 4.6, ry: 3.4, rz: 3.6, p: 2.2 },
            { x: 0, y: 27.8, z: 38.8, rx: 3.5, ry: 2.7, rz: 2.8, p: 2.15 },
          ],
          snoutShader,
          'fur',
        );

        // Sealed lower jaw & chin
        ellipsoid(0, 25.6, 33.8, 4.2, 2.0, 5.4, () => TONES.snoutDark, 'fur');

        // Dark mouth line & fierce pale protruding canine fangs (`ashlar`)
        for (const s of [-1, 1]) {
          for (let z = 32; z <= 38; z += 1) {
            point(s * 3, 27, z, TONES.nosePad, 'eyelid_skin');
          }
          // Prominent upper & lower interlocking fangs at snout corners
          point(s * 3, 26, 35, TONES.toothIvory, 'ashlar');
          point(s * 3, 25, 35, TONES.toothIvory, 'ashlar');
          point(s * 3, 27, 36, TONES.toothIvory, 'ashlar');
        }

        // Wet black bear nose pad (`eyelid_skin`)
        superEllipsoid(0, 28.8, 40.4, 2.4, 1.8, 1.8, 2.25, () => TONES.nosePad, 'eyelid_skin');
        clearBox(-2, 29, 42, -2, 29, 43);
        clearBox(2, 29, 42, 2, 29, 43);
        point(-1, 29, 41, TONES.nosePad, 'eyelid_skin');
        point(1, 29, 41, TONES.nosePad, 'eyelid_skin');

        // Thick rounded furry bear ears
        for (const s of [-1, 1]) {
          ellipsoid(s * 7.2, 38.8, 24.8, 2.4, 2.8, 1.9, (_x, _y, z) => (
            z >= 25.4 ? TONES.earInner : TONES.barkDeep
          ), 'fur');
          ellipsoid(s * 7.2, 38.0, 23.8, 2.6, 2.4, 1.7, () => TONES.barkShade, 'fur');
        }

        // Clear forward eye sightline above snout cheeks
        for (const s of [-1, 1]) {
          clearBox(s * 3, 32, 33, s * 6, 34, 37);
        }

        // Style A recessed blinkable warm golden forward eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        placeForwardEyePair(EYE_CFG);
      });

      // 3. Short mossy stub tail
      part('tail', 'torso', [0, 26, -28], [-6, 19, -38], [6, 32, -22], 'fur', ({
        ellipsoid,
        sculptChain,
      }) => {
        sculptChain(
          [
            { x: 0, y: 26.8, z: -26.0, rx: 3.2, ry: 3.0, rz: 3.0, p: 2.15 },
            { x: 0, y: 25.6, z: -31.0, rx: 2.8, ry: 2.6, rz: 2.6, p: 2.1 },
          ],
          bearBarkShader,
          'fur',
        );
        ellipsoid(0, 27.6, -29.2, 2.4, 1.4, 2.2, mossShader, 'foliage');
        ellipsoid(0, 24.8, -33.0, 1.9, 2.0, 1.8, () => TONES.barkDeep, 'fur');
      });

      // 4. Four massive stone-callused plantigrade bear limbs & 4-clawed paws grounded at y = 0..2
      const legs = [
        { id: 'FL', xHip: -10, zHip: 9, kneeZOff: 0.6, ankleZOff: 0.0, pawZOff: 1.4, front: true },
        { id: 'FR', xHip: 10, zHip: 9, kneeZOff: 0.6, ankleZOff: 0.0, pawZOff: 1.4, front: true },
        { id: 'BL', xHip: -10, zHip: -18, kneeZOff: -1.8, ankleZOff: -0.5, pawZOff: 1.2, front: false },
        { id: 'BR', xHip: 10, zHip: -18, kneeZOff: -1.8, ankleZOff: -0.5, pawZOff: 1.2, front: false },
      ];

      for (const leg of legs) {
        part(
          `leg_${leg.id}`,
          'torso',
          [leg.xHip, 21, leg.zHip],
          [leg.xHip - 8, 0, leg.zHip - 9],
          [leg.xHip + 8, 29, leg.zHip + 9],
          'fur',
          ({ box, sculptBeastLeg }) => {
            sculptBeastLeg({
              xHip: leg.xHip,
              zHip: leg.zHip,
              hipY: 21,
              kneeY: leg.front ? 11.5 : 12.5,
              ankleY: 5,
              kneeZOff: leg.kneeZOff,
              ankleZOff: leg.ankleZOff,
              pawZOff: leg.pawZOff,
              rHip: leg.front ? [4.6, 5.0] : [5.0, 5.4],
              rKnee: leg.front ? [3.6, 3.8] : [3.8, 4.0],
              rLower: leg.front ? [3.2, 3.4] : [3.3, 3.5],
              rAnkle: [3.2, 3.3],
              padH: 2,
              padRx: 3.9,
              padRz: leg.front ? 4.4 : 4.8,
              footStyle: 'bear_paw',
              coatShade: makeMossBearLegShader(leg.zHip, leg.front),
              padShade: () => TONES.pawPad,
              clawShade: (_x, y) => (y >= 1 ? TONES.clawTip : TONES.clawBase),
              coatMat: 'fur',
              padMat: 'eyelid_skin',
              clawMat: 'ashlar',
            });
            // Reinforce root bridges of all 4 curved bear claws for solid connectivity at LOD0 & LOD1
            const padRz = leg.front ? 4.4 : 4.8;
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
  });
}

export function build(idOrCtx, maybeCtx) {
  return buildVisual(typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {}));
}

export const ASSET_ENTRY = buildMegafaunaEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '苔背岩熊',
  nameEn: 'Mossback Boulder Bear',
  lore: '栖息于溪谷瀑布与古林断崖的重装巨熊怪物，厚实拱背融合森绿苔藓岩甲与风化花岗岩峰，淡黄咽喉毛与粗壮石茧四肢配弯爪撼石裂地。',
  category: 'monster',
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
    'monster',
    'ecology',
    'ursine',
    'mossback_bear',
    'heavy_forepaw',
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
    trophicTier: 4,
    circadianHabit: 'diurnal',
    magicStoneTier: 'B',
    ...ASSET_ENTRY.createInstance(),
    ...overrides,
  };
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
