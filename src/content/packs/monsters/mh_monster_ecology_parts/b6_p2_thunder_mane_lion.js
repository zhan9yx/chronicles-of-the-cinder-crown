/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_thunder_mane_lion.js
 * Wave-CR-02 clean rebuild using `megafaunaBeastRigKit.js` (`0.026m/v`).
 *
 * Asset: `c6_mhe_thunder_mane_lion` (雷鬃山狮 / Thunder-Mane Crag Lion)
 * Storm-charged apex feline predator (~1.24m tall x 2.38m long) with sleek
 * silver-slate & storm-ivory muscular body, dramatic spiky chunky indigo-blue
 * & golden-amber sculpted thunder mane (`sculptChunkyMane`) wrapping deeply
 * backward over chest/withers on the `head` bone (`seamGapMeters === 0`),
 * crackling cyan `emissive_rune` mane tips & tail-tuft spark (body ONLY),
 * roaring fanged jaws (`skin_living` + ivory `ashlar` canines), bright golden
 * vertical-slit Style A eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31),
 * sweeping electric-tufted tail, and thick feline paws grounded at `y = 0..3`.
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

export const ASSET_ID = 'c6_mhe_thunder_mane_lion';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
export const VOXEL_SIZE = 0.026;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;

const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
  'emissive_rune',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
]);

const PAL = Object.freeze({
  stormLit: 0xc2cad8,
  stormMain: 0x8e99ad,
  stormShade: 0x5d687c,
  stormDorsal: 0x3b4458,
  ivoryBelly: 0xe3e4e8,
  maneIndigo: 0x2a3b6b,
  maneDeep: 0x1a2648,
  maneGold: 0xdfa026,
  maneGoldBright: 0xf4c442,
  arcCyan: 0x58e4ff,
  arcCore: 0xbaf6ff,
  noseDark: 0x1f222a,
  padDark: 0x1e222b,
  earInner: 0x6b7488,
  oralDark: 0x3a1824,
  tongueRed: 0xc65d6e,
  clawIvory: 0xeee9dc,
  clawTip: 0xf9f6ef,
  irisHex: 0xffc632,
  pupilHex: 0x140e0a,
  glintHex: 0xfff8dc,
  lidHex: 0x232938,
  browHex: 0x1b2130,
});

const TONES = Object.freeze({
  stormLit: makeTone('fur', PAL.stormLit, 0.018),
  stormMain: makeTone('fur', PAL.stormMain, 0.02),
  stormShade: makeTone('fur', PAL.stormShade, 0.018),
  stormDorsal: makeTone('fur', PAL.stormDorsal, 0.016),
  ivoryBelly: makeTone('fur', PAL.ivoryBelly, 0.014),
  maneIndigo: makeTone('fur', PAL.maneIndigo, 0.02),
  maneDeep: makeTone('fur', PAL.maneDeep, 0.018),
  maneGold: makeTone('fur', PAL.maneGold, 0.018),
  maneGoldBright: makeTone('fur', PAL.maneGoldBright, 0.016),
  arcCyan: makeTone('silk', PAL.arcCyan, 0.01),
  arcCore: makeTone('silk', PAL.arcCore, 0.008),
  noseDark: makeTone('plaster', PAL.noseDark, 0.012),
  padDark: makeTone('plaster', PAL.padDark, 0.012),
  earInner: makeTone('fur', PAL.earInner, 0.014),
  oralDark: makeTone('plaster', PAL.oralDark, 0.012),
  tongueRed: makeTone('plaster', PAL.tongueRed, 0.014),
  clawIvory: makeTone('ashlar', PAL.clawIvory, 0.012),
  clawTip: makeTone('ashlar', PAL.clawTip, 0.01),
});

const stormCoatShader = makeSegmentedShader({
  lit: () => TONES.stormLit,
  main: () => TONES.stormMain,
  shade: () => TONES.stormShade,
  belly: () => TONES.ivoryBelly,
  dorsal: () => TONES.stormDorsal,
  dorsalHalfW: 1.9,
  bellyThreshold: -0.48,
  litThreshold: 0.36,
  shadeThreshold: -0.24,
  mat: 'fur',
});

const thunderBodyShader = (x, y, z, nx, ny, nz) => {
  // Clean bold storm-indigo sculpted chevron stripes (2-3v wide -> silky crisp at LOD0 & LOD1!)
  if (Math.abs(nx) > 0.52 && ny > -0.22 && ny < 0.45) {
    const k = Math.abs(y - 28) * 0.45;
    if ((z >= -18 - k && z <= -15.5 - k) || (z >= -6 + k && z <= -3.5 + k) || (z >= 4 - k && z <= 6.5 - k)) {
      return { color: TONES.stormDorsal, mat: 'fur' };
    }
  }
  return stormCoatShader(x, y, z, nx, ny, nz);
};

const thunderManeShader = (x, y, z, _nx, ny, nz, t = 0) => {
  const ang = Math.atan2(y - 32, x);
  const spoke = Math.sin(ang * 6.0 + z * 0.2);
  if (t > 0.88 && spoke > 0.2) return { color: TONES.arcCyan, mat: 'emissive_rune' };
  if (spoke > 0.35 || (ny > 0.5 && z < 14)) {
    return { color: ny > 0.2 ? TONES.maneGoldBright : TONES.maneGold, mat: 'fur' };
  }
  if (ny < -0.32 || nz < -0.4) return { color: TONES.maneDeep, mat: 'fur' };
  return { color: TONES.maneIndigo, mat: 'fur' };
};

const clawShader = (_x, y, _z, _nx, _ny, _nz, t = 0) => ({
  color: t > 0.68 || y === 0 ? TONES.clawTip : TONES.clawIvory,
  mat: 'ashlar',
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'cat_felid',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Medium',
  dignityTier: 'ApexRegal',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.45,
  moodTint: 'predator_gold',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 30, 19]);
const EYE_CFG = Object.freeze({
  xStartAbs: 3,
  yEven: 34,
  zCornea: 30,
  widthX: 3,
  heightY: 2,
  depthZ: 3,
  eyeStyle: 'cornea',
  irisHex: PAL.irisHex,
  pupilHex: PAL.pupilHex,
  glintHex: PAL.glintHex,
  lidHex: PAL.lidHex,
  browHex: PAL.browHex,
  verticalSlit: true,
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
  pupilShape: 'VerticalSlit',
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMegafaunaExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#232938',
  lashHex: '#151924',
  lipHex: '#29303e',
  backingHex: '#140e0a',
  eyeGlow01: 0.45,
  eyeGlowHex: '#ffc632',
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'attack',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_charge',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);
export const availableActions = AVAILABLE_ACTIONS;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'canid',
  intelligenceTier: 'Medium',
  attackStyle: 'feline_pounce_rake',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'prowl',
  hearing: 'cat',
  strideHz: 1.9,
  sway: 0.056,
  lateral: 0.024,
  counter: 0.048,
  tailLag: 0.56,
  crestLag: 0.2,
  breathHz: 0.5,
  breath: 0.002,
  curiosity: 0.36,
  windup: 0.25,
  strike: 0.11,
  recovery: 0.3,
});
export const motionProfile = MOTION_PROFILE;

export const MOTION_FIT = null;
export const motionFit = MOTION_FIT;

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.1, 0.1], bend: 0.25 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.44], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.6 }),
  tail: jointLimits('tail', false, { rx: [-0.34, 0.42], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.62 }),
  leg_FL: jointLimits('leg_FL', false, { rx: [-0.62, 0.62], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_FR: jointLimits('leg_FR', false, { rx: [-0.62, 0.62], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BL: jointLimits('leg_BL', false, { rx: [-0.62, 0.62], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BR: jointLimits('leg_BR', false, { rx: [-0.62, 0.62], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
});

export const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.377, y: 0, z: -1.183 }),
  max: Object.freeze({ x: 0.377, y: 1.274, z: 1.183 }),
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'alpine_storm_predator',
  polityId: 'neutral_thunder_crags',
  sizeTier: 'large_beast',
  bodySizeM: 2.38,
  rigCategory: 'quadruped',
  habitatMedium: 'terrestrial',
  dietType: 'predator',
  sculptMode: 'thunder_mane_lion',
  voxelSizeMeters: VS,
});

export function buildVisual(ctx = {}) {
  return buildMegafaunaRig({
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
      // 1. Sleek silver-slate & storm-ivory muscular lion torso with tucked waist
      part('torso', 'root', [0, 25, 0], [-18, 12, -28], [18, 46, 24], 'fur', ({
        ellipsoid,
        sculptChain,
        superEllipsoid,
      }) => {
        sculptChain(
          [
            { x: 0, y: 26.8, z: -20, rx: 7.2, ry: 7.0, rz: 5.0, p: 2.1 },
            { x: 0, y: 27.6, z: -13, rx: 8.6, ry: 8.2, rz: 6.2, p: 2.15 },
            { x: 0, y: 27.0, z: -4, rx: 7.4, ry: 6.8, rz: 6.0, p: 2.15 },
            { x: 0, y: 28.0, z: 6, rx: 9.2, ry: 8.8, rz: 6.6, p: 2.2 },
            { x: 0, y: 29.2, z: 14, rx: 10.2, ry: 9.8, rz: 6.4, p: 2.2 },
            { x: 0, y: 29.2, z: 18, rx: 8.2, ry: 8.2, rz: 4.8, p: 2.1 },
          ],
          thunderBodyShader,
          'fur',
        );

        // Rounded anterior chest boss tapering cleanly inside thunder mane (zero flat end cap)
        ellipsoid(0, 28.8, 18.8, 7.0, 6.8, 4.0, () => TONES.stormShade, 'fur');

        // Muscular silver-slate shoulders & athletic hind haunches
        for (const s of [-1, 1]) {
          superEllipsoid(s * 8.2, 27.8, 12.6, 3.6, 5.8, 5.2, 2.2, thunderBodyShader, 'fur');
          superEllipsoid(s * 7.6, 26.4, -14.5, 3.6, 5.4, 5.0, 2.15, thunderBodyShader, 'fur');
        }

        // Subtle dorsal storm-indigo fur crest running from shoulders toward rump
        sculptChain(
          [
            { x: 0, y: 35.6, z: -15, rx: 1.8, ry: 1.4, rz: 3.4, p: 2.15 },
            { x: 0, y: 34.4, z: -4, rx: 1.6, ry: 1.3, rz: 4.2, p: 2.15 },
            { x: 0, y: 37.8, z: 8, rx: 2.4, ry: 2.0, rz: 4.4, p: 2.2 },
          ],
          () => TONES.maneIndigo,
          'fur',
        );
      });

      // 2. Regal storm lion head + DRAMATIC INDIGO & GOLD THUNDER MANE extending back to z=7
      //    (overlaps torso chest zMax=22 by ~15v -> restSeamGapMeters=0, idleSeamGapMeters=0!)
      part('head', 'torso', [...HEAD_PIVOT], [-18, 16, 5], [18, 50, 42], 'fur', ({
        clearBox,
        ellipsoid,
        placeForwardEyePair,
        point,
        sculptChain,
        sculptChunkyMane,
        superEllipsoid,
      }) => {
        // Muscular neck core extending generously into torso chest
        sculptChain(
          [
            { x: 0, y: 30.8, z: 10.0, rx: 7.2, ry: 7.2, rz: 4.8, p: 2.15 },
            { x: 0, y: 32.4, z: 16.8, rx: 7.0, ry: 7.0, rz: 4.8, p: 2.15 },
            { x: 0, y: 33.4, z: 23.6, rx: 6.6, ry: 6.4, rz: 4.6, p: 2.15 },
          ],
          () => TONES.maneDeep,
          'fur',
        );

        // Rear dramatic spiky indigo-blue & golden-amber thunder mane sweeping back over shoulders (z=7..19)
        sculptChunkyMane({
          cx: 0,
          cy: 32.4,
          cz: 13.0,
          rx: 12.8,
          ry: 11.6,
          rz: 6.2,
          tuftCount: 12,
          tuftR: 3.1,
          shadeFn: thunderManeShader,
          mat: 'fur',
        });

        // Bold swept shoulder-cape thunder locks framing torso side profile seamlessly
        for (const s of [-1, 1]) {
          sculptChain(
            [
              { x: s * 9.8, y: 35.6, z: 15.8, rx: 2.8, ry: 3.0, rz: 3.2, p: 2.2 },
              { x: s * 12.6, y: 33.0, z: 9.8, rx: 2.3, ry: 2.5, rz: 2.8, p: 2.15 },
              { x: s * 12.0, y: 30.8, z: 6.4, rx: 1.4, ry: 1.6, rz: 1.8, p: 2.1 },
            ],
            (_x, _y, _z, _nx, _ny, _nz, t = 0) => (
              t >= 0.78
                ? { color: TONES.arcCyan, mat: 'emissive_rune' }
                : t >= 0.42
                  ? { color: TONES.maneGoldBright, mat: 'fur' }
                  : { color: TONES.maneIndigo, mat: 'fur' }
            ),
            'fur',
          );
        }

        // Bold swept dorsal, lateral & chest thunder spikes tipped in crisp cyan `emissive_rune` (body ONLY!)
        const spikeAngles = [
          { ang: Math.PI * 0.5, len: 5.0, col: 'gold' },
          { ang: Math.PI * 0.3, len: 4.8, col: 'cyan' },
          { ang: Math.PI * 0.7, len: 4.8, col: 'cyan' },
          { ang: Math.PI * 0.12, len: 4.2, col: 'gold' },
          { ang: Math.PI * 0.88, len: 4.2, col: 'gold' },
          { ang: -Math.PI * 0.12, len: 4.0, col: 'cyan' },
          { ang: -Math.PI * 0.88, len: 4.0, col: 'cyan' },
        ];
        for (const sp of spikeAngles) {
          const dx = Math.cos(sp.ang);
          const dy = Math.sin(sp.ang);
          sculptChain(
            [
              { x: dx * 9.8, y: 32.4 + dy * 9.2, z: 14.8, rx: 2.2, ry: 2.2, rz: 2.4, p: 2.2 },
              { x: dx * (10.5 + sp.len * 0.6), y: 32.4 + dy * (9.8 + sp.len * 0.6), z: 11.2, rx: 1.5, ry: 1.5, rz: 1.8, p: 2.15 },
              { x: dx * (10.8 + sp.len), y: 32.4 + dy * (10.2 + sp.len), z: 8.6, rx: 1.0, ry: 1.0, rz: 1.2, p: 2.1 },
            ],
            (_x, _y, _z, _nx, _ny, _nz, t = 0) => {
              if (t >= 0.72) {
                return sp.col === 'cyan'
                  ? { color: TONES.arcCyan, mat: 'emissive_rune' }
                  : { color: TONES.maneGoldBright, mat: 'fur' };
              }
              if (t >= 0.35) return { color: TONES.maneGold, mat: 'fur' };
              return { color: TONES.maneIndigo, mat: 'fur' };
            },
            'fur',
          );
        }

        // Front layered golden-amber & indigo lion collar wrapping cheeks & chest
        sculptChunkyMane({
          cx: 0,
          cy: 33.4,
          cz: 19.6,
          rx: 10.6,
          ry: 9.8,
          rz: 4.8,
          tuftCount: 10,
          tuftR: 2.7,
          shadeFn: thunderManeShader,
          mat: 'fur',
        });
        // Deep indigo chest bib with small cyan lightning tip at bottom center
        sculptChain(
          [
            { x: 0, y: 22.8, z: 14.4, rx: 6.2, ry: 4.4, rz: 4.8, p: 2.15 },
            { x: 0, y: 19.6, z: 18.0, rx: 4.0, ry: 2.8, rz: 3.4, p: 2.1 },
          ],
          (_x, y) => (y <= 18 ? { color: TONES.arcCyan, mat: 'emissive_rune' } : { color: TONES.maneDeep, mat: 'fur' }),
          'fur',
        );

        // Sleek regal silver-slate lion cranium protruding clearly ahead of the mane
        superEllipsoid(0, 34.4, 25.8, 7.4, 6.0, 5.6, 2.3, stormCoatShader, 'fur');
        for (const s of [-1, 1]) {
          // Swept golden cheek whiskers/ruffs
          sculptChain(
            [
              { x: s * 6.2, y: 31.2, z: 24.4, rx: 2.5, ry: 2.8, rz: 2.6, p: 2.15 },
              { x: s * 9.8, y: 28.8, z: 20.4, rx: 2.2, ry: 2.4, rz: 2.8, p: 2.1 },
            ],
            () => TONES.maneGold,
            'fur',
          );
          // Sleek angled dark-indigo feline brow ridge lifted cleanly above eye row (y >= 38.6 -> vivid LOD1 eyes!)
          sculptChain(
            [
              { x: s * 2.8, y: 38.6, z: 27.6, rx: 1.9, ry: 1.3, rz: 1.7, p: 2.2 },
              { x: s * 5.8, y: 39.4, z: 26.2, rx: 2.1, ry: 1.4, rz: 1.7, p: 2.2 },
            ],
            () => TONES.maneDeep,
            'fur',
          );
          // Alert silver-slate ears with dark indigo tips poking out of thunder mane
          superEllipsoid(s * 6.2, 41.4, 23.4, 2.2, 2.7, 1.8, 2.2, stormCoatShader, 'fur');
          point(s * 6, 41, 25, TONES.earInner, 'fur');
          point(s * 6, 43, 23, TONES.maneDeep, 'fur');
        }

        // Roaring feline muzzle with storm-ivory lower cheek highlights (sloping below eye row)
        sculptChain(
          [
            { x: 0, y: 31.6, z: 29.2, rx: 5.5, ry: 3.6, rz: 3.8, p: 2.25 },
            { x: 0, y: 31.2, z: 34.2, rx: 4.5, ry: 3.0, rz: 3.6, p: 2.2 },
            { x: 0, y: 30.8, z: 38.2, rx: 3.9, ry: 2.5, rz: 2.5, p: 2.2 },
          ],
          (x, y, z, nx, ny, nz) => (z >= 34 && ny < 0.05
            ? { color: TONES.ivoryBelly, mat: 'fur' }
            : stormCoatShader(x, y, z, nx, ny, nz)),
          'fur',
        );

        // Articulated lower roaring mandible & small golden chin tuft
        sculptChain(
          [
            { x: 0, y: 26.8, z: 27.8, rx: 4.4, ry: 2.5, rz: 3.2, p: 2.2 },
            { x: 0, y: 26.2, z: 33.2, rx: 3.5, ry: 1.9, rz: 3.0, p: 2.2 },
            { x: 0, y: 26.4, z: 36.8, rx: 3.0, ry: 1.6, rz: 2.2, p: 2.15 },
          ],
          () => TONES.ivoryBelly,
          'fur',
        );
        ellipsoid(0, 24.4, 30.0, 2.0, 1.8, 2.2, () => TONES.maneGold, 'fur');

        // Recessed oral cavity, red tongue & sharp ivory canine fangs
        clearBox(-2, 28, 34, 2, 28, 39);
        ellipsoid(0, 28.4, 32.0, 2.6, 1.7, 2.3, () => TONES.oralDark, 'skin_living');
        for (let z = 33; z <= 37; z += 1) {
          point(0, 27, z, TONES.tongueRed, 'skin_living');
          point(-1, 27, z, TONES.tongueRed, 'skin_living');
          point(1, 27, z, TONES.tongueRed, 'skin_living');
        }

        // Dark slate feline nose leather (`eyelid_skin`) & twin nostrils
        superEllipsoid(0, 31.6, 39.8, 2.7, 1.7, 1.6, 2.3, () => TONES.noseDark, 'eyelid_skin');
        point(-2, 31, 41, 0x0d0f14, 'eyelid_skin');
        point(2, 31, 41, 0x0d0f14, 'eyelid_skin');

        // Sharp upper & lower ivory feline fangs (`ashlar`)
        for (const s of [-1, 1]) {
          for (let y = 26; y <= 29; y += 1) {
            point(s * 3, y, 37, y === 26 ? TONES.clawTip : TONES.clawIvory, 'ashlar');
          }
          point(s * 2, 27, 36, TONES.clawIvory, 'ashlar');
          point(s * 2, 28, 36, TONES.clawTip, 'ashlar');
        }

        // STRICTLY bright golden vertical-slit Style A eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        // Zero emissive_rune on eyes! Clear front sightline corridor for bold LOD0 & LOD1 survival.
        clearBox(-6, 34, 31, -3, 35, 34);
        clearBox(3, 34, 31, 6, 35, 34);
        placeForwardEyePair(EYE_CFG);
      });

      // 3. Sweeping storm-banded feline tail ending in a crackling cyan & gold electric plume
      part('tail', 'torso', [0, 28, -21], [-8, 18, -50], [8, 42, -18], 'fur', ({
        ellipsoid,
        sculptChain,
        superEllipsoid,
      }) => {
        sculptChain(
          [
            { x: 0, y: 28.0, z: -20.0, rx: 2.4, ry: 2.3, rz: 2.5, p: 2.1 },
            { x: 0, y: 24.6, z: -26.8, rx: 1.8, ry: 1.8, rz: 1.9, p: 2.05 },
            { x: 0, y: 23.0, z: -34.0, rx: 1.6, ry: 1.6, rz: 1.7, p: 2.05 },
            { x: 0, y: 26.2, z: -40.8, rx: 1.5, ry: 1.6, rz: 1.6, p: 2.05 },
            { x: 0, y: 31.2, z: -44.8, rx: 1.6, ry: 1.7, rz: 1.7, p: 2.05 },
          ],
          (x, y, z, nx, ny, nz) => (Math.round(z) % 5 === 0
            ? { color: TONES.maneIndigo, mat: 'fur' }
            : stormCoatShader(x, y, z, nx, ny, nz)),
          'fur',
        );
        // Chunky indigo-gold tail tuft tipped with crackling cyan `emissive_rune` spark
        superEllipsoid(0, 33.4, -46.0, 2.8, 3.2, 2.8, 2.15, () => TONES.maneIndigo, 'fur');
        ellipsoid(0, 35.4, -47.0, 2.2, 2.6, 2.2, () => TONES.maneGoldBright, 'fur');
        ellipsoid(0, 37.6, -47.6, 1.5, 1.9, 1.6, () => TONES.arcCyan, 'emissive_rune');
        for (const s of [-1, 1]) {
          ellipsoid(s * 2.6, 35.2, -46.4, 1.1, 1.3, 1.1, () => TONES.arcCore, 'emissive_rune');
        }
      });

      // 4. Sleek athletic clawed feline legs grounded cleanly at y = 0..3
      const legs = [
        {
          id: 'FL',
          front: true,
          xHip: -8.2,
          zHip: 12.6,
          hipY: 24.4,
          kneeY: 13.0,
          ankleY: 5.6,
          kneeZOff: -1.4,
          ankleZOff: 1.2,
          pawZOff: 2.3,
          rHip: [3.9, 4.2],
          rKnee: [2.9, 3.1],
          rLower: [2.5, 2.7],
          rAnkle: [2.4, 2.6],
        },
        {
          id: 'FR',
          front: true,
          xHip: 8.2,
          zHip: 12.6,
          hipY: 24.4,
          kneeY: 13.0,
          ankleY: 5.6,
          kneeZOff: -1.4,
          ankleZOff: 1.2,
          pawZOff: 2.3,
          rHip: [3.9, 4.2],
          rKnee: [2.9, 3.1],
          rLower: [2.5, 2.7],
          rAnkle: [2.4, 2.6],
        },
        {
          id: 'BL',
          front: false,
          xHip: -7.8,
          zHip: -16.0,
          hipY: 24.6,
          kneeY: 13.8,
          ankleY: 6.0,
          kneeZOff: 2.1,
          ankleZOff: -2.2,
          pawZOff: 0.6,
          rHip: [4.0, 4.4],
          rKnee: [2.9, 3.1],
          rLower: [2.4, 2.6],
          rAnkle: [2.3, 2.5],
        },
        {
          id: 'BR',
          front: false,
          xHip: 7.8,
          zHip: -16.0,
          hipY: 24.6,
          kneeY: 13.8,
          ankleY: 6.0,
          kneeZOff: 2.1,
          ankleZOff: -2.2,
          pawZOff: 0.6,
          rHip: [4.0, 4.4],
          rKnee: [2.9, 3.1],
          rLower: [2.4, 2.6],
          rAnkle: [2.3, 2.5],
        },
      ];

      for (const leg of legs) {
        part(
          `leg_${leg.id}`,
          'torso',
          [leg.xHip, leg.hipY, leg.zHip],
          [leg.xHip - 6, 0, leg.zHip - 8],
          [leg.xHip + 6, leg.hipY + 8, leg.zHip + 10],
          'fur',
          ({ ellipsoid, sculptBeastLeg }) => {
            sculptBeastLeg({
              xHip: leg.xHip,
              zHip: leg.zHip,
              hipY: leg.hipY,
              kneeY: leg.kneeY,
              ankleY: leg.ankleY,
              kneeZOff: leg.kneeZOff,
              ankleZOff: leg.ankleZOff,
              pawZOff: leg.pawZOff,
              rHip: leg.rHip,
              rKnee: leg.rKnee,
              rLower: leg.rLower,
              rAnkle: leg.rAnkle,
              padH: 3,
              padRx: 3.1,
              padRz: 3.9,
              footStyle: 'paw',
              coatShade: thunderBodyShader,
              padShade: () => TONES.padDark,
              clawShade: clawShader,
              coatMat: 'fur',
              padMat: 'eyelid_skin',
              clawMat: 'ashlar',
            });

            // Indigo & golden thunder feather tufts at elbow / hock
            ellipsoid(
              leg.xHip,
              leg.front ? 12.8 : 9.4,
              leg.zHip - (leg.front ? 2.4 : 3.4),
              1.6,
              2.2,
              1.8,
              (_x, y) => (y <= (leg.front ? 11 : 8) ? TONES.maneGold : TONES.maneIndigo),
              'fur',
            );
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
  name: '雷鬃山狮',
  nameEn: 'Thunder-Mane Crag Lion',
  lore: '雷雨天活跃于高山孤峰，颈部靛金雷鬃蓄电炸立时扑咬带麻痹，泼水或冰伤可令雷鬃短路熄灭。',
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
  tags: ['monster', 'c6_mh_monster_ecology', 'thunder_mane_lion', 'lion', 'lightning', 'quadruped'],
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
