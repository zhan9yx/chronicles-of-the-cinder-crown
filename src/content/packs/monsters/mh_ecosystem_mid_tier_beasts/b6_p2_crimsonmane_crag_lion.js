/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_crimsonmane_crag_lion.js
 * Wave-CR-02 clean rebuild using `megafaunaBeastRigKit.js` (`0.026m/v`).
 *
 * Asset: `c11_mhb_mon_crimsonmane_crag_lion` (赤鬃裂岩狮 / Crimson-Mane Canyon Crag Lion)
 * Regal canyon crag apex lion (~1.28m tall x 2.45m long) with lean muscular
 * ochre-tan feline torso and tucked athletic waist, magnificent chunky layered
 * dark-crimson & rust mane (`sculptChunkyMane`) wrapping deeply backward over
 * the chest/withers on the `head` bone (`seamGapMeters === 0`), weathered
 * slate-brown crag keratin ridge plates (`stone`/`ashlar`) along spine and
 * forelimbs, roaring fanged jaws (`skin_living` + ivory `ashlar` canines),
 * golden vertical-slit Style A eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31),
 * sweeping tufted crimson tail, and muscular feline paws grounded at `y = 0..3`.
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

export const ASSET_ID = 'c11_mhb_mon_crimsonmane_crag_lion';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.026;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;

const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'stone',
  'ashlar',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
]);

const PAL = Object.freeze({
  ochreLit: 0xc99c6d,
  ochreMain: 0xb18253,
  ochreShade: 0x845d3a,
  ochreDorsal: 0x704e32,
  sandBelly: 0xdcc39f,
  maneBright: 0xb8432b,
  maneMain: 0x8d2b1f,
  maneDeep: 0x5c1914,
  maneTip: 0xcf5434,
  cragLit: 0x786c63,
  cragMain: 0x564b44,
  cragDark: 0x38302b,
  noseDark: 0x261a16,
  padDark: 0x241d1a,
  earInner: 0x9b6b50,
  oralDark: 0x3f1720,
  tongueRed: 0xc85d68,
  clawIvory: 0xede5d4,
  clawTip: 0xf7f2e8,
  irisHex: 0xffbc2c,
  pupilHex: 0x160e0a,
  glintHex: 0xfff8dc,
  lidHex: 0x36241d,
  browHex: 0x2c1d17,
});

const TONES = Object.freeze({
  ochreLit: makeTone('fur', PAL.ochreLit, 0.018),
  ochreMain: makeTone('fur', PAL.ochreMain, 0.02),
  ochreShade: makeTone('fur', PAL.ochreShade, 0.018),
  ochreDorsal: makeTone('fur', PAL.ochreDorsal, 0.016),
  sandBelly: makeTone('fur', PAL.sandBelly, 0.016),
  maneBright: makeTone('fur', PAL.maneBright, 0.02),
  maneMain: makeTone('fur', PAL.maneMain, 0.02),
  maneDeep: makeTone('fur', PAL.maneDeep, 0.018),
  maneTip: makeTone('fur', PAL.maneTip, 0.016),
  cragLit: makeTone('ashlar', PAL.cragLit, 0.02),
  cragMain: makeTone('ashlar', PAL.cragMain, 0.02),
  cragDark: makeTone('ashlar', PAL.cragDark, 0.018),
  noseDark: makeTone('plaster', PAL.noseDark, 0.012),
  padDark: makeTone('plaster', PAL.padDark, 0.012),
  earInner: makeTone('fur', PAL.earInner, 0.014),
  oralDark: makeTone('plaster', PAL.oralDark, 0.012),
  tongueRed: makeTone('plaster', PAL.tongueRed, 0.014),
  clawIvory: makeTone('ashlar', PAL.clawIvory, 0.012),
  clawTip: makeTone('ashlar', PAL.clawTip, 0.01),
});

const lionCoatShader = makeSegmentedShader({
  lit: () => TONES.ochreLit,
  main: () => TONES.ochreMain,
  shade: () => TONES.ochreShade,
  belly: () => TONES.sandBelly,
  dorsal: () => TONES.ochreDorsal,
  dorsalHalfW: 2.0,
  bellyThreshold: -0.5,
  litThreshold: 0.36,
  shadeThreshold: -0.24,
  mat: 'fur',
});

const lionBodyShader = (x, y, z, nx, ny, nz) => {
  // Smooth warm umber flank muscle contour (zero speckle noise at LOD1)
  if (Math.abs(nx) > 0.62 && z > -18 && z < 8 && ny > -0.2 && ny < 0.35) {
    if (Math.abs(z + 4) < 2.2) return { color: TONES.ochreShade, mat: 'fur' };
  }
  return lionCoatShader(x, y, z, nx, ny, nz);
};

const maneShader = (x, y, z, _nx, ny, nz, t = 0) => {
  // Rich outer flame-rust tips, crimson mid-locks, deep burgundy inner shadows
  const wave = Math.sin(Math.atan2(y - 32, x) * 5.0 + z * 0.25);
  if (z <= 11.5 || (ny > 0.45 && wave > 0.35) || t > 0.82) {
    return { color: TONES.maneBright, mat: 'fur' };
  }
  if (ny < -0.3 || (nz < -0.35 && wave < -0.25)) {
    return { color: TONES.maneDeep, mat: 'fur' };
  }
  return { color: wave > 0.15 ? TONES.maneTip : TONES.maneMain, mat: 'fur' };
};

const cragPlateShader = (_x, _y, _z, nx, ny) => {
  if (ny > 0.45) return { color: TONES.cragLit, mat: 'stone' };
  if (ny < -0.2 || Math.abs(nx) > 0.72) return { color: TONES.cragDark, mat: 'stone' };
  return { color: TONES.cragMain, mat: 'stone' };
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
  nocturnalDilate: 0.72,
  nightGlow: 0.52,
  moodTint: 'predator_gold',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 31, 20]);
const EYE_CFG = Object.freeze({
  xStartAbs: 3,
  yEven: 34,
  zCornea: 31,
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
  eyelidHex: '#36241d',
  lashHex: '#1f1510',
  lipHex: '#38221a',
  backingHex: '#160e0a',
  eyeGlow01: 0.45,
  eyeGlowHex: '#ffbc2c',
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
  intelligenceTier: 'Medium',
  attackStyle: 'feline_pounce_rake',
  emergentActions: Object.freeze(['hiss_arch_back', 'paw_lick_groom', 'sun_bask', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'canid',
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'prowl',
  hearing: 'cat',
  strideHz: 1.82,
  sway: 0.052,
  lateral: 0.022,
  counter: 0.046,
  tailLag: 0.54,
  crestLag: 0.18,
  breathHz: 0.46,
  breath: 0.002,
  curiosity: 0.32,
  windup: 0.26,
  strike: 0.12,
  recovery: 0.32,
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
  min: Object.freeze({ x: -0.377, y: 0, z: -1.222 }),
  max: Object.freeze({ x: 0.377, y: 1.274, z: 1.222 }),
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'steppe_canyon_predator',
  polityId: 'kingdom_morningstar',
  sizeTier: 'large',
  bodySizeM: 2.45,
  rigCategory: 'quadruped',
  habitatMedium: 'terrestrial',
  dietType: 'carnivore',
  sculptMode: 'crested_prowler',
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
      // 1. Lean muscular canyon crag lion torso with tucked waist & spine crag plates
      part('torso', 'root', [0, 26, 0], [-18, 12, -28], [18, 48, 25], 'fur', ({
        ellipsoid,
        sculptChain,
        superEllipsoid,
      }) => {
        // Athletic feline axial profile: muscular hindquarters -> tucked waist -> broad deep chest
        sculptChain(
          [
            { x: 0, y: 27.6, z: -21, rx: 7.4, ry: 7.2, rz: 5.2, p: 2.1 },
            { x: 0, y: 28.4, z: -14, rx: 9.0, ry: 8.6, rz: 6.4, p: 2.2 },
            { x: 0, y: 27.8, z: -5, rx: 7.8, ry: 7.2, rz: 6.2, p: 2.15 },
            { x: 0, y: 28.6, z: 5, rx: 9.6, ry: 9.4, rz: 6.8, p: 2.25 },
            { x: 0, y: 29.8, z: 14, rx: 10.6, ry: 10.4, rz: 6.8, p: 2.25 },
            { x: 0, y: 30.0, z: 19, rx: 8.4, ry: 8.4, rz: 4.8, p: 2.1 },
          ],
          lionBodyShader,
          'fur',
        );

        // Rounded front chest boss tapering smoothly inside the mane (zero flat end cap)
        ellipsoid(0, 29.4, 19.6, 7.2, 7.2, 4.2, () => TONES.ochreShade, 'fur');

        // Muscular scapular shoulders & powerful curved feline haunches
        for (const s of [-1, 1]) {
          superEllipsoid(s * 8.4, 28.2, 13.0, 3.8, 6.2, 5.4, 2.25, lionBodyShader, 'fur');
          superEllipsoid(s * 7.8, 27.0, -15.0, 3.8, 5.8, 5.2, 2.2, lionBodyShader, 'fur');
          // Armored crag keratin shoulder plate flanking rear mane edge
          superEllipsoid(s * 9.8, 33.4, 11.8, 2.4, 3.6, 4.0, 2.35, cragPlateShader, 'stone');
        }

        // Weathered slate-brown crag keratin ridge plates stepping down the dorsal spine
        const plates = [
          { z: -18, y: 35.4, rx: 2.4, ry: 2.2, rz: 2.6 },
          { z: -11, y: 36.6, rx: 2.8, ry: 2.6, rz: 2.8 },
          { z: -3, y: 35.8, rx: 2.6, ry: 2.4, rz: 2.8 },
          { z: 5, y: 38.2, rx: 3.4, ry: 3.0, rz: 3.4 },
          { z: 12, y: 40.4, rx: 3.8, ry: 3.4, rz: 3.6 },
        ];
        for (const pl of plates) {
          superEllipsoid(0, pl.y, pl.z, pl.rx, pl.ry, pl.rz, 2.4, cragPlateShader, 'stone');
        }
      });

      // 2. Regal lion head + CHUNKY LAYERED DARK-CRIMSON MANE extending deeply back to z=7
      //    (overlaps torso chest zMax=23 by ~16v -> restSeamGapMeters=0, idleSeamGapMeters=0!)
      part('head', 'torso', [...HEAD_PIVOT], [-18, 16, 6], [18, 50, 44], 'fur', ({
        clearBox,
        ellipsoid,
        placeForwardEyePair,
        point,
        sculptChain,
        sculptChunkyMane,
        superEllipsoid,
      }) => {
        // Inner muscular neck core extending generously into torso chest
        sculptChain(
          [
            { x: 0, y: 31.2, z: 10.5, rx: 7.4, ry: 7.4, rz: 4.8, p: 2.15 },
            { x: 0, y: 32.8, z: 17.5, rx: 7.2, ry: 7.2, rz: 5.0, p: 2.15 },
            { x: 0, y: 33.8, z: 24.5, rx: 6.8, ry: 6.6, rz: 4.8, p: 2.15 },
          ],
          () => TONES.maneDeep,
          'fur',
        );

        // Rear layered dark-crimson & rust mane mantle sweeping deeply backward over withers & chest (z=8..19)
        sculptChunkyMane({
          cx: 0,
          cy: 32.8,
          cz: 14.0,
          rx: 13.0,
          ry: 11.8,
          rz: 6.4,
          tuftCount: 12,
          tuftR: 3.2,
          shadeFn: maneShader,
          mat: 'fur',
        });

        // Swept crimson shoulder-cape mane locks adding regal silhouette volume from Side (+X) & Front (+Z)
        for (const s of [-1, 1]) {
          sculptChain(
            [
              { x: s * 9.8, y: 36.2, z: 16.5, rx: 3.0, ry: 3.2, rz: 3.4, p: 2.2 },
              { x: s * 12.2, y: 33.4, z: 10.5, rx: 2.6, ry: 3.0, rz: 3.2, p: 2.15 },
              { x: s * 11.4, y: 30.8, z: 6.8, rx: 1.8, ry: 2.0, rz: 2.0, p: 2.1 },
            ],
            maneShader,
            'fur',
          );
          sculptChain(
            [
              { x: s * 9.2, y: 27.2, z: 16.0, rx: 2.8, ry: 2.8, rz: 3.2, p: 2.15 },
              { x: s * 11.8, y: 24.4, z: 10.5, rx: 2.2, ry: 2.2, rz: 2.4, p: 2.1 },
            ],
            () => TONES.maneDeep,
            'fur',
          );
        }

        // Swept crimson shoulder & chest bib drapes (breaks ring symmetry cleanly into majestic lion mane!)
        sculptChain(
          [
            { x: 0, y: 22.8, z: 15.0, rx: 6.6, ry: 4.6, rz: 5.2, p: 2.15 },
            { x: 0, y: 19.6, z: 18.8, rx: 4.4, ry: 3.0, rz: 3.8, p: 2.1 },
          ],
          () => TONES.maneDeep,
          'fur',
        );
        sculptChain(
          [
            { x: 0, y: 42.8, z: 16.0, rx: 6.4, ry: 3.6, rz: 5.0, p: 2.2 },
            { x: 0, y: 44.6, z: 11.0, rx: 4.2, ry: 2.8, rz: 3.8, p: 2.15 },
          ],
          () => TONES.maneBright,
          'fur',
        );

        // Mid crown ruff wrapping behind the lion's ears and cheekbones (z=18..25)
        sculptChunkyMane({
          cx: 0,
          cy: 33.8,
          cz: 20.6,
          rx: 10.8,
          ry: 10.2,
          rz: 5.0,
          tuftCount: 10,
          tuftR: 2.8,
          shadeFn: maneShader,
          mat: 'fur',
        });

        // Central crag keratin crest erupting through the crimson mane crown
        sculptChain(
          [
            { x: 0, y: 43.2, z: 18.5, rx: 2.8, ry: 2.8, rz: 3.4, p: 2.4 },
            { x: 0, y: 46.8, z: 13.5, rx: 2.0, ry: 2.2, rz: 2.6, p: 2.3 },
          ],
          cragPlateShader,
          'stone',
        );
        superEllipsoid(0, 41.8, 25.0, 2.4, 2.0, 3.0, 2.35, cragPlateShader, 'stone');

        // Broad regal lion cranium & cheeks protruding cleanly forward of the mane
        superEllipsoid(0, 34.4, 26.8, 7.6, 6.2, 5.6, 2.3, lionCoatShader, 'fur');
        for (const s of [-1, 1]) {
          // Swept lower crimson cheek ruff tufts framing jaw
          sculptChain(
            [
              { x: s * 6.4, y: 31.0, z: 25.5, rx: 2.8, ry: 3.2, rz: 2.8, p: 2.15 },
              { x: s * 9.8, y: 28.4, z: 21.5, rx: 2.6, ry: 2.8, rz: 3.0, p: 2.1 },
            ],
            () => TONES.maneBright,
            'fur',
          );
          // Fierce angled crag brow ridge lifted cleanly above eye row (y >= 37.8 -> unobstructed eyes at LOD1!)
          sculptChain(
            [
              { x: s * 2.8, y: 38.4, z: 29.0, rx: 2.0, ry: 1.4, rz: 1.8, p: 2.2 },
              { x: s * 5.8, y: 39.2, z: 27.2, rx: 2.2, ry: 1.5, rz: 1.8, p: 2.2 },
            ],
            cragPlateShader,
            'stone',
          );
          // Alert rounded lion ears peeking crisply above the mane ruff
          superEllipsoid(s * 6.4, 41.6, 24.4, 2.3, 2.8, 1.9, 2.2, lionCoatShader, 'fur');
          point(s * 6, 41, 26, TONES.earInner, 'fur');
          point(s * 7, 42, 23, TONES.cragDark, 'stone');
        }

        // Broad powerful roaring feline muzzle (sloping below eye row y<=33 forward of z=31)
        sculptChain(
          [
            { x: 0, y: 31.6, z: 30.2, rx: 5.8, ry: 3.8, rz: 3.8, p: 2.3 },
            { x: 0, y: 31.2, z: 35.4, rx: 4.6, ry: 3.1, rz: 3.8, p: 2.25 },
            { x: 0, y: 30.8, z: 39.4, rx: 4.0, ry: 2.6, rz: 2.6, p: 2.25 },
          ],
          (x, y, z, nx, ny, nz) => (z >= 36 && ny < 0.05
            ? { color: TONES.sandBelly, mat: 'fur' }
            : lionCoatShader(x, y, z, nx, ny, nz)),
          'fur',
        );

        // Lower roaring mandible + crimson chin beard tuft
        sculptChain(
          [
            { x: 0, y: 26.8, z: 28.8, rx: 4.6, ry: 2.6, rz: 3.4, p: 2.2 },
            { x: 0, y: 26.2, z: 34.4, rx: 3.6, ry: 2.0, rz: 3.2, p: 2.2 },
            { x: 0, y: 26.4, z: 38.0, rx: 3.1, ry: 1.7, rz: 2.2, p: 2.15 },
          ],
          () => TONES.sandBelly,
          'fur',
        );
        sculptChain(
          [
            { x: 0, y: 24.4, z: 32.0, rx: 2.2, ry: 2.0, rz: 2.4, p: 2.1 },
            { x: 0, y: 22.8, z: 28.0, rx: 1.8, ry: 1.8, rz: 2.6, p: 2.0 },
          ],
          () => TONES.maneDeep,
          'fur',
        );

        // Recessed snarling oral cavity, wet tongue & dark throat backing
        clearBox(-2, 28, 35, 2, 28, 40);
        ellipsoid(0, 28.4, 33.0, 2.8, 1.8, 2.4, () => TONES.oralDark, 'skin_living');
        for (let z = 34; z <= 38; z += 1) {
          point(0, 27, z, TONES.tongueRed, 'skin_living');
          point(-1, 27, z, TONES.tongueRed, 'skin_living');
          point(1, 27, z, TONES.tongueRed, 'skin_living');
        }

        // Broad dark feline nose leather (`eyelid_skin`) & nostrils
        superEllipsoid(0, 31.6, 41.0, 2.8, 1.8, 1.6, 2.3, () => TONES.noseDark, 'eyelid_skin');
        point(-2, 31, 42, 0x0e0a0a, 'eyelid_skin');
        point(2, 31, 42, 0x0e0a0a, 'eyelid_skin');

        // Long curved upper & lower ivory lion canine fangs (`ashlar`)
        for (const s of [-1, 1]) {
          for (let y = 26; y <= 29; y += 1) {
            point(s * 3, y, 38, y === 26 ? TONES.clawTip : TONES.clawIvory, 'ashlar');
          }
          point(s * 2, 27, 37, TONES.clawIvory, 'ashlar');
          point(s * 2, 28, 37, TONES.clawTip, 'ashlar');
        }

        // Golden vertical-slit Style A eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        clearBox(-6, 34, 32, -3, 35, 34);
        clearBox(3, 34, 32, 6, 35, 34);
        placeForwardEyePair(EYE_CFG);
      });

      // 3. Sweeping S-curved lion tail with lush dark-crimson & scarlet mane plume
      part('tail', 'torso', [0, 29, -22], [-8, 18, -52], [8, 42, -19], 'fur', ({
        ellipsoid,
        sculptChain,
        superEllipsoid,
      }) => {
        sculptChain(
          [
            { x: 0, y: 29.0, z: -21.0, rx: 2.5, ry: 2.4, rz: 2.6, p: 2.1 },
            { x: 0, y: 25.4, z: -28.0, rx: 1.9, ry: 1.9, rz: 2.0, p: 2.05 },
            { x: 0, y: 23.6, z: -35.5, rx: 1.7, ry: 1.7, rz: 1.8, p: 2.05 },
            { x: 0, y: 26.8, z: -42.5, rx: 1.6, ry: 1.7, rz: 1.7, p: 2.05 },
            { x: 0, y: 31.8, z: -46.8, rx: 1.7, ry: 1.8, rz: 1.8, p: 2.05 },
          ],
          (x, y, z, nx, ny, nz) => (Math.round(z) % 6 === 0
            ? cragPlateShader(x, y, z, nx, ny)
            : lionCoatShader(x, y, z, nx, ny, nz)),
          'fur',
        );
        // Sculpted full crimson & flame-rust tufted plume curving backward/upward
        superEllipsoid(0, 34.0, -48.0, 3.0, 3.4, 3.0, 2.15, () => TONES.maneDeep, 'fur');
        ellipsoid(0, 36.2, -49.2, 2.4, 2.8, 2.4, () => TONES.maneBright, 'fur');
        ellipsoid(0, 38.0, -49.8, 1.6, 2.0, 1.7, () => TONES.maneTip, 'fur');
      });

      // 4. Muscular athletic feline legs with crag forelimb plates & clawed paws at y = 0..3
      const legs = [
        {
          id: 'FL',
          front: true,
          side: -1,
          xHip: -8.6,
          zHip: 13.0,
          hipY: 25.0,
          kneeY: 13.4,
          ankleY: 5.8,
          kneeZOff: -1.4,
          ankleZOff: 1.2,
          pawZOff: 2.4,
          rHip: [4.1, 4.4],
          rKnee: [3.1, 3.3],
          rLower: [2.7, 2.9],
          rAnkle: [2.5, 2.7],
        },
        {
          id: 'FR',
          front: true,
          side: 1,
          xHip: 8.6,
          zHip: 13.0,
          hipY: 25.0,
          kneeY: 13.4,
          ankleY: 5.8,
          kneeZOff: -1.4,
          ankleZOff: 1.2,
          pawZOff: 2.4,
          rHip: [4.1, 4.4],
          rKnee: [3.1, 3.3],
          rLower: [2.7, 2.9],
          rAnkle: [2.5, 2.7],
        },
        {
          id: 'BL',
          front: false,
          side: -1,
          xHip: -8.2,
          zHip: -16.5,
          hipY: 25.2,
          kneeY: 14.2,
          ankleY: 6.2,
          kneeZOff: 2.2,
          ankleZOff: -2.4,
          pawZOff: 0.6,
          rHip: [4.2, 4.6],
          rKnee: [3.0, 3.2],
          rLower: [2.5, 2.7],
          rAnkle: [2.4, 2.6],
        },
        {
          id: 'BR',
          front: false,
          side: 1,
          xHip: 8.2,
          zHip: -16.5,
          hipY: 25.2,
          kneeY: 14.2,
          ankleY: 6.2,
          kneeZOff: 2.2,
          ankleZOff: -2.4,
          pawZOff: 0.6,
          rHip: [4.2, 4.6],
          rKnee: [3.0, 3.2],
          rLower: [2.5, 2.7],
          rAnkle: [2.4, 2.6],
        },
      ];

      for (const leg of legs) {
        part(
          `leg_${leg.id}`,
          'torso',
          [leg.xHip, leg.hipY, leg.zHip],
          [leg.xHip - 7, 0, leg.zHip - 8],
          [leg.xHip + 7, leg.hipY + 8, leg.zHip + 10],
          'fur',
          ({ ellipsoid, sculptBeastLeg, superEllipsoid }) => {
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
              padRx: 3.3,
              padRz: 4.1,
              footStyle: 'paw',
              coatShade: lionBodyShader,
              padShade: () => TONES.padDark,
              clawShade: clawShader,
              coatMat: 'fur',
              padMat: 'eyelid_skin',
              clawMat: 'ashlar',
            });

            if (leg.front) {
              // Weathered slate crag plate guarding outer muscular forearm
              superEllipsoid(
                leg.xHip + leg.side * 2.1,
                11.8,
                leg.zHip + 1.0,
                2.0,
                4.4,
                3.0,
                2.35,
                cragPlateShader,
                'stone',
              );
              ellipsoid(
                leg.xHip + leg.side * 1.4,
                14.2,
                leg.zHip - 2.6,
                1.6,
                2.4,
                2.0,
                () => TONES.maneDeep,
                'fur',
              );
            } else {
              // Compact crimson hock fringe tuft
              ellipsoid(
                leg.xHip,
                9.2,
                leg.zHip - 3.6,
                1.6,
                2.2,
                1.8,
                () => TONES.maneDeep,
                'fur',
              );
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
  name: '赤鬃裂岩狮',
  nameEn: 'Crimson-Mane Canyon Crag Lion',
  lore: '统领峡谷台地狮群的赤鬃雄兽，前爪猛拍岩地可震起碎石冲击波，激怒时赤鬃蓬张如火，冰霜投掷物可压制其狂暴。',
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
  tags: ['monsters', 'c11_mid_tier_beast', 'steppe_canyon', 'crimsonmane_lion', 'quadruped'],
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
