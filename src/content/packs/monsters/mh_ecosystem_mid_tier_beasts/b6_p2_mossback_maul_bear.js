/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_mossback_maul_bear.js
 * Wave-CR-02 clean rebuild using `megafaunaBeastRigKit.js` (`0.028m/v`).
 *
 * Asset: `c11_mhb_mon_mossback_maul_bear` (苔背裂爪熊 / Mossback Maul Bear)
 * Ferocious mid-tier ancient-forest maul bear (~1.38m tall x 2.05m long) with
 * scarred slate-umber musculature, arched scapular shoulder hump armored in
 * stepped mossy crag plates (`stone` + `foliage`), gnarled stone shoulder ridges,
 * snarling fanged jaws (`skin_living` + ivory `ashlar` canines), oversized
 * forelimbs with bark-stone forearm bracers and curved bone maul claws
 * (`footStyle: 'bear_paw'`), sturdy hindlegs grounded at `y = 0..3`, and forward
 * Style A blinkable amber eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31).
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

export const ASSET_ID = 'c11_mhb_mon_mossback_maul_bear';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.028;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;

const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'stone',
  'ashlar',
  'foliage',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
]);

const PAL = Object.freeze({
  coatLit: 0x5d493c,
  coatMain: 0x45342a,
  coatShade: 0x2e221c,
  coatDorsal: 0x281e19,
  coatBelly: 0x362a23,
  muzzleTan: 0x6f5946,
  scarPale: 0x8d7266,
  earInner: 0x5a4134,
  stoneLit: 0x7a766c,
  stoneMain: 0x59554d,
  stoneShade: 0x3c3934,
  mossBright: 0x6ca248,
  mossMain: 0x457432,
  mossDeep: 0x294c22,
  boneClaw: 0xe6decb,
  boneShade: 0xafa38d,
  boneTip: 0xf4efe2,
  noseDark: 0x1a1616,
  padDark: 0x211c1a,
  oralDark: 0x3d1920,
  tongueRed: 0xbd5662,
  irisHex: 0xf7b22c,
  pupilHex: 0x160f0a,
  glintHex: 0xfff6d8,
  lidHex: 0x2b2019,
  browHex: 0x231a14,
});

const TONES = Object.freeze({
  coatLit: makeTone('fur', PAL.coatLit, 0.018),
  coatMain: makeTone('fur', PAL.coatMain, 0.02),
  coatShade: makeTone('fur', PAL.coatShade, 0.018),
  coatDorsal: makeTone('fur', PAL.coatDorsal, 0.016),
  coatBelly: makeTone('fur', PAL.coatBelly, 0.016),
  muzzleTan: makeTone('fur', PAL.muzzleTan, 0.018),
  scarPale: makeTone('fur', PAL.scarPale, 0.014),
  earInner: makeTone('fur', PAL.earInner, 0.015),
  stoneLit: makeTone('ashlar', PAL.stoneLit, 0.02),
  stoneMain: makeTone('ashlar', PAL.stoneMain, 0.02),
  stoneShade: makeTone('ashlar', PAL.stoneShade, 0.018),
  mossBright: makeTone('fur', PAL.mossBright, 0.018),
  mossMain: makeTone('fur', PAL.mossMain, 0.02),
  mossDeep: makeTone('fur', PAL.mossDeep, 0.018),
  boneClaw: makeTone('ashlar', PAL.boneClaw, 0.014),
  boneShade: makeTone('ashlar', PAL.boneShade, 0.016),
  boneTip: makeTone('ashlar', PAL.boneTip, 0.01),
  noseDark: makeTone('plaster', PAL.noseDark, 0.012),
  padDark: makeTone('plaster', PAL.padDark, 0.012),
  oralDark: makeTone('plaster', PAL.oralDark, 0.012),
  tongueRed: makeTone('plaster', PAL.tongueRed, 0.014),
});

const bearCoatShader = makeSegmentedShader({
  lit: () => TONES.coatLit,
  main: () => TONES.coatMain,
  shade: () => TONES.coatShade,
  belly: () => TONES.coatBelly,
  dorsal: () => TONES.coatDorsal,
  dorsalHalfW: 3.0,
  bellyThreshold: -0.52,
  litThreshold: 0.36,
  shadeThreshold: -0.24,
  mat: 'fur',
});

const scarredBearBodyShader = (x, y, z, nx, ny, nz) => {
  // Twin diagonal battle scars across left shoulder / flank
  if (x <= -9 && z >= 2 && z <= 13 && y >= 22 && y <= 34) {
    const d1 = Math.abs((y - 28) - (z - 8) * 0.75);
    const d2 = Math.abs((y - 25) - (z - 9) * 0.75);
    if (d1 < 0.75 || d2 < 0.75) {
      return { color: TONES.scarPale, mat: 'fur' };
    }
  }
  // Single deep claw scar across right haunch
  if (x >= 9 && z >= -20 && z <= -12 && y >= 20 && y <= 30) {
    const d = Math.abs((y - 25) + (z + 16) * 0.8);
    if (d < 0.7) {
      return { color: TONES.scarPale, mat: 'fur' };
    }
  }
  return bearCoatShader(x, y, z, nx, ny, nz);
};

const cragStoneShader = (_x, y, _z, nx, ny) => {
  if (ny > 0.45 || y >= 43) return { color: TONES.stoneLit, mat: 'stone' };
  if (ny < -0.2 || Math.abs(nx) > 0.75) return { color: TONES.stoneShade, mat: 'stone' };
  return { color: TONES.stoneMain, mat: 'stone' };
};

const mossCanopyShader = (x, y, z, _nx, ny) => {
  const wave = Math.sin(x * 0.42 + z * 0.28);
  if (ny > 0.42 && wave > -0.1) return { color: TONES.mossBright, mat: 'foliage' };
  if (ny < -0.25 || y < 38) return { color: TONES.mossDeep, mat: 'foliage' };
  return { color: TONES.mossMain, mat: 'foliage' };
};

const maulClawShader = (_x, y, z, _nx, _ny, _nz, t = 0) => {
  if (t > 0.72 || y === 0 || z >= 23) return { color: TONES.boneTip, mat: 'ashlar' };
  if (t < 0.25) return { color: TONES.boneShade, mat: 'ashlar' };
  return { color: TONES.boneClaw, mat: 'ashlar' };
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
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 31, 16]);
const EYE_CFG = Object.freeze({
  xStartAbs: 3,
  yEven: 32,
  zCornea: 27,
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
  eyelidHex: '#2b2019',
  lashHex: '#1a1410',
  lipHex: '#2c1f19',
  backingHex: '#160f0a',
  eyeGlow01: 0.2,
  eyeGlowHex: '#eba12a',
});
export const expressionSpec = EXPRESSION_SPEC;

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
export const availableActions = AVAILABLE_ACTIONS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'bear_maul',
  emergentActions: Object.freeze(['bipedal_stand_roar', 'paw_lick_groom', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'plantigrade',
  bendSign: -1,
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.48,
  sway: 0.044,
  lateral: 0.02,
  counter: 0.036,
  tailLag: 0.26,
  crestLag: 0.14,
  curiosity: 0.2,
  breathHz: 0.42,
  breath: 0.002,
  jawOpen: 0.42,
  windup: 0.36,
  strike: 0.16,
  recovery: 0.44,
  availableActions: AVAILABLE_ACTIONS,
});
export const motionProfile = MOTION_PROFILE;

export const MOTION_FIT = null;
export const motionFit = MOTION_FIT;

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.09, 0.09], bend: 0.24 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.44], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.6 }),
  tail: jointLimits('tail', false, { rx: [-0.28, 0.32], ry: [-0.38, 0.38], rz: [-0.16, 0.16], bend: 0.46 }),
  leg_FL: jointLimits('leg_FL', false, { rx: [-0.56, 0.56], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_FR: jointLimits('leg_FR', false, { rx: [-0.56, 0.56], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BL: jointLimits('leg_BL', false, { rx: [-0.52, 0.52], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BR: jointLimits('leg_BR', false, { rx: [-0.52, 0.52], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
});

const BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.49, y: 0, z: -0.966 }),
  max: Object.freeze({ x: 0.49, y: 1.428, z: 0.966 }),
});

export const DEFAULT_BOUNDS = BOUNDS;

export const CREATURE_META = Object.freeze({
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  threatRank: 'C',
  habitatBiome: 'temperate_woodland',
  breakableParts: Object.freeze(['moss_bark_carapace', 'sickle_bone_foreclaws']),
  weaknessDamageType: 'fire_slashing',
  voxelSizeMeters: VS,
  plainNamingVerified: true,
  speciesId: 'mossback_maul_bear',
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
      // 1. Heavy humped maul-bear torso armored in stepped mossy crag plates & stone shoulder ridges
      part('torso', 'root', [0, 26, 0], [-20, 12, -30], [20, 52, 24], 'fur', ({
        ellipsoid,
        sculptChain,
        superEllipsoid,
      }) => {
        // Muscular barrel body sloping from massive shoulders down to compact haunches
        sculptChain(
          [
            { x: 0, y: 24.5, z: -21, rx: 10.6, ry: 9.2, rz: 6.4, p: 2.2 },
            { x: 0, y: 26.2, z: -13, rx: 12.6, ry: 10.8, rz: 8.0, p: 2.3 },
            { x: 0, y: 27.5, z: -2, rx: 13.4, ry: 11.8, rz: 8.8, p: 2.35 },
            { x: 0, y: 29.8, z: 9, rx: 14.4, ry: 13.2, rz: 8.8, p: 2.35 },
            { x: 0, y: 29.2, z: 16, rx: 12.4, ry: 11.6, rz: 6.8, p: 2.25 },
            { x: 0, y: 28.4, z: 20, rx: 9.2, ry: 8.8, rz: 4.8, p: 2.1 },
          ],
          scarredBearBodyShader,
          'fur',
        );

        // Deep heavy ursine brisket fur keel
        sculptChain(
          [
            { x: 0, y: 19.6, z: 0, rx: 7.4, ry: 4.6, rz: 6.8, p: 2.1 },
            { x: 0, y: 18.8, z: 11, rx: 8.2, ry: 4.8, rz: 6.4, p: 2.15 },
            { x: 0, y: 20.6, z: 17.5, rx: 6.6, ry: 4.2, rz: 4.4, p: 2.1 },
          ],
          () => TONES.coatBelly,
          'fur',
        );

        // Heavy muscular shoulder bosses anchoring oversized forelegs
        for (const s of [-1, 1]) {
          superEllipsoid(s * 11.6, 28.2, 9.5, 5.2, 7.6, 7.0, 2.3, scarredBearBodyShader, 'fur');
          superEllipsoid(s * 9.8, 24.4, -14.5, 4.6, 6.4, 6.2, 2.25, scarredBearBodyShader, 'fur');
        }

        // Asymmetric stepped crag stone armor slabs across humped shoulders & spine (zero bullseye rings)
        superEllipsoid(-1.4, 41.8, 7.2, 8.6, 4.0, 6.8, 2.45, cragStoneShader, 'stone');
        superEllipsoid(3.4, 40.4, 4.0, 6.8, 3.6, 6.4, 2.45, cragStoneShader, 'stone');
        superEllipsoid(-1.8, 38.6, -5.6, 7.2, 3.4, 6.0, 2.4, cragStoneShader, 'stone');
        superEllipsoid(2.2, 37.0, -13.5, 6.2, 3.0, 5.4, 2.4, cragStoneShader, 'stone');
        superEllipsoid(0.6, 40.2, 13.8, 7.6, 3.2, 4.6, 2.4, cragStoneShader, 'stone');

        // Organic sweeping mossy foliage drapes cascading unevenly over crag edges
        sculptChain(
          [
            { x: -3.2, y: 45.2, z: 9.2, rx: 4.8, ry: 2.4, rz: 4.6, p: 2.2 },
            { x: -5.4, y: 42.6, z: 4.2, rx: 4.6, ry: 2.8, rz: 4.8, p: 2.15 },
            { x: -6.8, y: 38.8, z: -2.0, rx: 3.6, ry: 2.8, rz: 4.4, p: 2.1 },
          ],
          mossCanopyShader,
          'foliage',
        );
        sculptChain(
          [
            { x: 2.6, y: 44.6, z: 6.2, rx: 4.6, ry: 2.5, rz: 4.8, p: 2.2 },
            { x: 6.0, y: 41.2, z: 9.0, rx: 4.0, ry: 2.8, rz: 4.6, p: 2.15 },
            { x: 4.8, y: 38.4, z: -8.0, rx: 3.6, ry: 2.4, rz: 4.2, p: 2.1 },
          ],
          mossCanopyShader,
          'foliage',
        );
        ellipsoid(-1.0, 42.6, -4.5, 5.2, 2.4, 4.6, mossCanopyShader, 'foliage');
        ellipsoid(1.8, 39.4, -14.2, 4.4, 2.1, 3.8, mossCanopyShader, 'foliage');

        for (const s of [-1, 1]) {
          // Gnarled asymmetric tilted slate crag shoulder ridge horns breaking through moss canopy
          sculptChain(
            [
              { x: s * 6.6, y: 41.2, z: 10.2, rx: 2.6, ry: 2.6, rz: 2.6, p: 2.4 },
              { x: s * 9.8, y: 45.2, z: 6.0 + (s < 0 ? 1.0 : -0.8), rx: 2.1, ry: 2.2, rz: 2.0, p: 2.35 },
              { x: s * 12.4, y: 48.4 + (s < 0 ? 1.0 : 0), z: 2.2, rx: 1.4, ry: 1.5, rz: 1.3, p: 2.25 },
            ],
            cragStoneShader,
            'stone',
          );
          // Smaller rear dorsal stone fin ridge
          sculptChain(
            [
              { x: s * 4.4, y: 39.2, z: -2.0 + (s < 0 ? -1.5 : 1.0), rx: 2.0, ry: 2.0, rz: 2.2, p: 2.35 },
              { x: s * 6.6, y: 42.6, z: -6.5, rx: 1.4, ry: 1.5, rz: 1.4, p: 2.25 },
            ],
            cragStoneShader,
            'stone',
          );
        }
        // Jagged mossy dorsal rock crest crowning front hump
        sculptChain(
          [
            { x: -0.6, y: 45.6, z: 9.8, rx: 2.6, ry: 2.5, rz: 2.8, p: 2.35 },
            { x: 0.4, y: 48.4, z: 5.0, rx: 1.8, ry: 2.0, rz: 2.0, p: 2.2 },
          ],
          mossCanopyShader,
          'foliage',
        );
      });

      // 2. Massive shaggy neck & roaring ursine head with Style A amber eyes & ivory canines
      part('head', 'torso', [...HEAD_PIVOT], [-14, 18, 4], [14, 46, 40], 'fur', ({
        clearBox,
        ellipsoid,
        placeForwardEyePair,
        point,
        sculptChain,
        superEllipsoid,
      }) => {
        // Thick muscular neck tapering smoothly backward into torso shoulders (zero seam gap, low flatEndCapScore)
        sculptChain(
          [
            { x: 0, y: 30.2, z: 6.2, rx: 5.4, ry: 5.4, rz: 3.4, p: 2.05 },
            { x: 0, y: 30.8, z: 10.0, rx: 9.4, ry: 9.2, rz: 5.6, p: 2.2 },
            { x: 0, y: 31.8, z: 15.0, rx: 9.2, ry: 9.0, rz: 5.8, p: 2.25 },
            { x: 0, y: 32.0, z: 20.5, rx: 8.6, ry: 8.4, rz: 5.4, p: 2.2 },
          ],
          bearCoatShader,
          'fur',
        );
        // Moss-draped nape collar bridging hump seamlessly to skull
        ellipsoid(0, 39.2, 13.5, 6.8, 2.8, 5.2, mossCanopyShader, 'foliage');
        ellipsoid(0, 38.2, 19.2, 5.6, 2.2, 3.8, cragStoneShader, 'stone');

        // Broad heavy ursine cranium & cheek ruffs
        superEllipsoid(0, 32.6, 23.0, 8.6, 6.8, 6.4, 2.35, bearCoatShader, 'fur');
        for (const s of [-1, 1]) {
          ellipsoid(s * 8.2, 29.8, 21.8, 3.6, 4.4, 4.2, bearCoatShader, 'fur');
          // Aggressive brow boss lifted cleanly above eye supercell (y >= 36.8 -> zero LOD1 eye occlusion!)
          sculptChain(
            [
              { x: s * 3.0, y: 37.2, z: 25.8, rx: 2.2, ry: 1.4, rz: 1.9, p: 2.2 },
              { x: s * 6.4, y: 37.6, z: 24.2, rx: 2.3, ry: 1.6, rz: 1.9, p: 2.2 },
            ],
            () => TONES.coatDorsal,
            'fur',
          );
          // Cupped shaggy rounded bear ears
          superEllipsoid(s * 6.8, 39.4, 20.6, 2.5, 3.0, 2.0, 2.2, bearCoatShader, 'fur');
          point(s * 7, 39, 22, TONES.earInner, 'fur');
          point(s * 6, 39, 22, TONES.earInner, 'fur');
          point(s * 7, 40, 22, TONES.earInner, 'fur');
          if (s > 0) {
            // Battle notch on outer right ear rim
            clearBox(8, 41, 19, 9, 42, 22);
          }
        }
        // Small moss tuft crowning forehead ridge
        ellipsoid(0, 39.4, 22.8, 3.8, 1.4, 2.4, mossCanopyShader, 'foliage');

        // Upper snarling muzzle sloping cleanly BELOW eye row (yMax <= 31 forward of z=27)
        sculptChain(
          [
            { x: 0, y: 29.4, z: 26.5, rx: 6.2, ry: 4.0, rz: 4.2, p: 2.3 },
            { x: 0, y: 29.0, z: 31.8, rx: 4.8, ry: 3.1, rz: 3.8, p: 2.25 },
            { x: 0, y: 28.6, z: 35.4, rx: 4.0, ry: 2.6, rz: 2.8, p: 2.2 },
          ],
          (x, y, z, nx, ny, nz) => (z >= 30 && Math.abs(x) <= 3.6 && ny > -0.35
            ? { color: TONES.muzzleTan, mat: 'fur' }
            : bearCoatShader(x, y, z, nx, ny, nz)),
          'fur',
        );

        // Lower roaring mandible separated slightly with dark oral cavity & tongue
        sculptChain(
          [
            { x: 0, y: 24.4, z: 25.0, rx: 5.0, ry: 2.8, rz: 3.6, p: 2.25 },
            { x: 0, y: 23.6, z: 30.8, rx: 3.8, ry: 2.1, rz: 3.4, p: 2.2 },
            { x: 0, y: 23.8, z: 34.2, rx: 3.2, ry: 1.8, rz: 2.4, p: 2.15 },
          ],
          () => TONES.coatShade,
          'fur',
        );
        // Carve shallow snarling oral recess & fill wet tongue + dark throat backing
        clearBox(-2, 25, 31, 2, 26, 36);
        ellipsoid(0, 26.0, 29.0, 3.0, 2.0, 2.4, () => TONES.oralDark, 'skin_living');
        for (let z = 31; z <= 34; z += 1) {
          point(0, 25, z, TONES.tongueRed, 'skin_living');
          point(-1, 25, z, TONES.tongueRed, 'skin_living');
          point(1, 25, z, TONES.tongueRed, 'skin_living');
        }

        // Broad wet black ursine rhinarium (`eyelid_skin`) with twin nostrils
        superEllipsoid(0, 29.4, 36.8, 3.0, 2.0, 1.8, 2.35, () => TONES.noseDark, 'eyelid_skin');
        point(-2, 29, 38, 0x0c0a0a, 'eyelid_skin');
        point(2, 29, 38, 0x0c0a0a, 'eyelid_skin');

        // Fierce protruding upper & lower ivory bear canine fangs (`ashlar`)
        for (const s of [-1, 1]) {
          // Upper canines anchoring cleanly into upper lip
          for (let y = 24; y <= 27; y += 1) {
            point(s * 3, y, 34, y <= 24 ? TONES.boneTip : TONES.boneClaw, 'ashlar');
          }
          point(s * 3, 27, 33, TONES.boneShade, 'ashlar');
          // Lower canines rising inside jaw line
          point(s * 2, 25, 33, TONES.boneClaw, 'ashlar');
          point(s * 2, 26, 33, TONES.boneTip, 'ashlar');
          // Front incisor row hints
          point(s * 1, 26, 35, TONES.boneTip, 'ashlar');
        }
        point(0, 26, 35, TONES.boneClaw, 'ashlar');

        // Forward Style A blinkable warm amber bear eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        clearBox(-6, 32, 28, -3, 33, 30);
        clearBox(3, 32, 28, 6, 33, 30);
        placeForwardEyePair(EYE_CFG);
      });

      // 3. Compact rounded ursine stub tail
      part('tail', 'torso', [0, 24, -24], [-6, 16, -32], [6, 30, -20], 'fur', ({ ellipsoid, sculptChain }) => {
        sculptChain(
          [
            { x: 0, y: 24.4, z: -23.0, rx: 3.4, ry: 3.2, rz: 3.0, p: 2.15 },
            { x: 0, y: 22.8, z: -27.2, rx: 2.8, ry: 2.8, rz: 2.8, p: 2.1 },
          ],
          bearCoatShader,
          'fur',
        );
        ellipsoid(0, 21.8, -28.8, 2.2, 2.4, 2.2, () => TONES.coatDorsal, 'fur');
      });

      // 4. Oversized maul-bear forelimbs (with slate stone bracers & sickle claws) + sturdy hindlegs
      const legs = [
        {
          id: 'FL',
          front: true,
          side: -1,
          xHip: -11.4,
          zHip: 10.5,
          hipY: 24.0,
          kneeY: 13.0,
          ankleY: 6.2,
          kneeZOff: -1.4,
          ankleZOff: 1.6,
          pawZOff: 3.2,
          rHip: [4.8, 5.2],
          rKnee: [3.9, 4.1],
          rLower: [3.5, 3.8],
          rAnkle: [3.2, 3.4],
          padRx: 4.1,
          padRz: 4.8,
        },
        {
          id: 'FR',
          front: true,
          side: 1,
          xHip: 11.4,
          zHip: 10.5,
          hipY: 24.0,
          kneeY: 13.0,
          ankleY: 6.2,
          kneeZOff: -1.4,
          ankleZOff: 1.6,
          pawZOff: 3.2,
          rHip: [4.8, 5.2],
          rKnee: [3.9, 4.1],
          rLower: [3.5, 3.8],
          rAnkle: [3.2, 3.4],
          padRx: 4.1,
          padRz: 4.8,
        },
        {
          id: 'BL',
          front: false,
          side: -1,
          xHip: -10.2,
          zHip: -16.0,
          hipY: 22.5,
          kneeY: 12.2,
          ankleY: 5.5,
          kneeZOff: 1.6,
          ankleZOff: -1.6,
          pawZOff: 1.8,
          rHip: [4.3, 4.7],
          rKnee: [3.3, 3.5],
          rLower: [2.8, 3.1],
          rAnkle: [2.7, 2.9],
          padRx: 3.5,
          padRz: 4.4,
        },
        {
          id: 'BR',
          front: false,
          side: 1,
          xHip: 10.2,
          zHip: -16.0,
          hipY: 22.5,
          kneeY: 12.2,
          ankleY: 5.5,
          kneeZOff: 1.6,
          ankleZOff: -1.6,
          pawZOff: 1.8,
          rHip: [4.3, 4.7],
          rKnee: [3.3, 3.5],
          rLower: [2.8, 3.1],
          rAnkle: [2.7, 2.9],
          padRx: 3.5,
          padRz: 4.4,
        },
      ];

      for (const leg of legs) {
        part(
          `leg_${leg.id}`,
          'torso',
          [leg.xHip, leg.hipY, leg.zHip],
          [leg.xHip - 8, 0, leg.zHip - 8],
          [leg.xHip + 8, leg.hipY + 8, leg.zHip + 14],
          'fur',
          ({ ellipsoid, sculptBeastLeg, sculptChain, superEllipsoid }) => {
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
              padRx: leg.padRx,
              padRz: leg.padRz,
              footStyle: 'bear_paw',
              coatShade: bearCoatShader,
              padShade: () => TONES.padDark,
              clawShade: null,
              coatMat: 'fur',
              padMat: 'eyelid_skin',
              clawMat: 'ashlar',
            });

            const pz = leg.zHip + leg.pawZOff;
            if (leg.front) {
              // Heavy outer forearm mossy crag bracer plates
              superEllipsoid(
                leg.xHip + leg.side * 2.5,
                11.8,
                leg.zHip + 1.0,
                2.8,
                5.4,
                4.0,
                2.4,
                cragStoneShader,
                'stone',
              );
              ellipsoid(
                leg.xHip + leg.side * 2.8,
                15.6,
                leg.zHip + 0.8,
                2.4,
                2.2,
                3.2,
                mossCanopyShader,
                'foliage',
              );
              // Swept slate-stone elbow spur
              sculptChain(
                [
                  { x: leg.xHip + leg.side * 3.0, y: 14.5, z: leg.zHip - 0.5, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.3 },
                  { x: leg.xHip + leg.side * 4.8, y: 17.0, z: leg.zHip - 3.6, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.2 },
                ],
                cragStoneShader,
                'stone',
              );
              // Broad sculpted toe knuckles + extra-long curved bone sickle maul claws (solidly anchored inside paw)
              const clawXs = [-3.0, -1.0, 1.0, 3.0];
              for (let ci = 0; ci < clawXs.length; ci += 1) {
                const cx = Math.round(leg.xHip + clawXs[ci]);
                const edgeZ = pz + leg.padRz * Math.sqrt(Math.max(0.2, 1 - (clawXs[ci] / leg.padRx) ** 2));
                const reach = ci === 1 || ci === 2 ? 5.6 : 4.6;
                sculptChain(
                  [
                    { x: cx, y: 1.8, z: edgeZ - 2.0, rx: 1.1, ry: 1.3, rz: 1.2, p: 2.2 },
                    { x: cx, y: 1.8, z: edgeZ - 0.2, rx: 1.0, ry: 1.2, rz: 1.1, p: 2.2 },
                  ],
                  bearCoatShader,
                  'fur',
                );
                sculptChain(
                  [
                    { x: cx, y: 1.6, z: edgeZ - 0.6, rx: 0.9, ry: 1.1, rz: 1.0, p: 2.2 },
                    { x: cx, y: 1.4, z: edgeZ + reach * 0.48, rx: 0.78, ry: 0.95, rz: 0.95, p: 2.2 },
                    { x: cx, y: 0.6, z: edgeZ + reach, rx: 0.62, ry: 0.7, rz: 0.75, p: 2.1 },
                  ],
                  maulClawShader,
                  'ashlar',
                );
              }
            } else {
              // Sturdy 6-connected hind toe knuckles + curved bone claws anchored into plantigrade sole
              const toeXs = [-2.4, -0.8, 0.8, 2.4];
              for (let ci = 0; ci < toeXs.length; ci += 1) {
                const cx = Math.round(leg.xHip + toeXs[ci]);
                const edgeZ = pz + leg.padRz * Math.sqrt(Math.max(0.2, 1 - (toeXs[ci] / leg.padRx) ** 2));
                sculptChain(
                  [
                    { x: cx, y: 1.4, z: edgeZ - 1.8, rx: 0.95, ry: 1.2, rz: 1.1, p: 2.2 },
                    { x: cx, y: 1.3, z: edgeZ + 0.1, rx: 0.85, ry: 1.0, rz: 0.95, p: 2.15 },
                  ],
                  bearCoatShader,
                  'fur',
                );
                sculptChain(
                  [
                    { x: cx, y: 1.0, z: edgeZ - 0.2, rx: 0.72, ry: 0.9, rz: 0.85, p: 2.15 },
                    { x: cx, y: 0.6, z: edgeZ + 2.2, rx: 0.58, ry: 0.65, rz: 0.75, p: 2.1 },
                  ],
                  maulClawShader,
                  'ashlar',
                );
              }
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
  name: '苔背裂爪熊',
  nameEn: 'Mossback Maul Bear',
  lore: '盘踞古林溪谷的重装裂爪巨熊，隆起肩背覆满森绿厚苔与岩壳护板，宽厚粗长的前臂配镰刀状骨白裂木巨爪，咆哮獠牙巨口威势逼人。',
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
  tags: ['monsters', 'c11_mid_tier_beast', 'temperate_woodland', 'maul_bear', 'mossback', 'quadruped'],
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
