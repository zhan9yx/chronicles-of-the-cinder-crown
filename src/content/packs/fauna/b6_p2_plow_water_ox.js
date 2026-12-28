/**
 * @file src/content/packs/fauna/b6_p2_plow_water_ox.js
 * Wave-CR-01 clean rebuild using `pastoralPackRigKit.js` (`0.028m/v`).
 *
 * Asset: `c2_fauna_plow_water_ox` (耕田水牛 / Plow Water Ox)
 * Powerful slate-charcoal river water buffalo / plow ox (~1.48m tall x 2.25m long)
 * with broad muscular shoulders, prominent shoulder hump and pendulous dewlap,
 * wide-sweeping ridged crescent water-buffalo horns (`ashlar`), broad wet dark
 * muzzle (`eyelid_skin`) with brass nose ring (`brass`), carved timber plow yoke
 * (`plow_yoke`) with iron trace rings and dangling brass bell, tufted dark tail,
 * thick kneed/hocked legs, wide cloven hooves grounded at `y = 0..2`, and Style A
 * blinkable amber eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31).
 */

import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import {
  buildPastoralEntry,
  buildPastoralRig,
  computeEyeSockets,
  createPastoralExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../shared/pastoralPackRigKit.js';

export const ASSET_ID = 'c2_fauna_plow_water_ox';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE = 0.028;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;

const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
  'timber',
  'iron',
  'brass',
  'eye_cornea',
  'eyelid_skin',
]);

const PAL = Object.freeze({
  slateLit: 0x525866,
  slateMain: 0x393e49,
  slateShade: 0x262a33,
  slateDorsal: 0x20242c,
  slateBelly: 0x2d3038,
  mudWarm: 0x5f4b39,
  mudShade: 0x453628,
  muzzleDark: 0x242023,
  nostrilDeep: 0x131012,
  earInner: 0x5e4a4e,
  hornBase: 0x463f38,
  hornRidge: 0x7c7262,
  hornTip: 0x24201c,
  hoofWall: 0x222024,
  hoofSole: 0x161518,
  hoofRim: 0x464246,
  woodMain: 0x8e5f34,
  woodDark: 0x5d3c1e,
  leatherMain: 0x6b4226,
  leatherDark: 0x452915,
  ironMain: 0x646b78,
  brassMain: 0xdfb040,
  brassShade: 0xb08024,
  irisHex: 0xd89e3c,
  pupilHex: 0x14100b,
  glintHex: 0xfff8e2,
  lidHex: 0x242830,
  browHex: 0x1b1e25,
});

const TONES = Object.freeze({
  slateLit: makeTone('fur', PAL.slateLit, 0.018),
  slateMain: makeTone('fur', PAL.slateMain, 0.02),
  slateShade: makeTone('fur', PAL.slateShade, 0.018),
  slateDorsal: makeTone('fur', PAL.slateDorsal, 0.016),
  slateBelly: makeTone('fur', PAL.slateBelly, 0.016),
  mudWarm: makeTone('fur', PAL.mudWarm, 0.02),
  mudShade: makeTone('fur', PAL.mudShade, 0.018),
  earInner: makeTone('fur', PAL.earInner, 0.016),
  muzzleDark: makeTone('fur', PAL.muzzleDark, 0.014),
  nostrilDeep: makeTone('fur', PAL.nostrilDeep, 0.01),
  hornBase: makeTone('ashlar', PAL.hornBase, 0.02),
  hornRidge: makeTone('ashlar', PAL.hornRidge, 0.02),
  hornTip: makeTone('ashlar', PAL.hornTip, 0.016),
  hoofWall: makeTone('ashlar', PAL.hoofWall, 0.016),
  hoofSole: makeTone('ashlar', PAL.hoofSole, 0.012),
  hoofRim: makeTone('ashlar', PAL.hoofRim, 0.016),
  woodMain: makeTone('timber', PAL.woodMain, 0.02),
  woodDark: makeTone('timber', PAL.woodDark, 0.02),
  leatherMain: makeTone('fur', PAL.leatherMain, 0.018),
  leatherDark: makeTone('fur', PAL.leatherDark, 0.016),
  ironMain: makeTone('metal', PAL.ironMain, 0.02),
  brassMain: makeTone('metal', PAL.brassMain, 0.02),
  brassShade: makeTone('metal', PAL.brassShade, 0.02),
});

const oxCoatShader = makeSegmentedShader({
  lit: () => TONES.slateLit,
  main: () => TONES.slateMain,
  shade: () => TONES.slateShade,
  belly: () => TONES.slateBelly,
  dorsal: () => TONES.slateDorsal,
  dorsalHalfW: 2.2,
  bellyThreshold: -0.58,
  litThreshold: 0.34,
  shadeThreshold: -0.26,
  mat: 'fur',
});

const oxLegShader = (x, y, z, nx, ny, nz) => {
  const mudLine = 9.2 + Math.sin(z * 0.45 + x * 0.25) * 0.9;
  if (y <= mudLine) {
    return { color: ny < -0.15 || y <= 4.5 ? TONES.mudShade : TONES.mudWarm, mat: 'fur' };
  }
  return oxCoatShader(x, y, z, nx, ny, nz);
};

const oxHornShader = (x, y, z, _nx, _ny, _nz, t = 0) => {
  if (t >= 0.78) return { color: TONES.hornTip, mat: 'ashlar' };
  const ridge = Math.sin((Math.abs(x) + z * 0.4 + y * 0.2) * 1.45);
  return { color: ridge > 0.25 ? TONES.hornRidge : TONES.hornBase, mat: 'ashlar' };
};

const oxBrassShader = (_x, y) => ({
  color: y % 2 === 0 ? TONES.brassMain : TONES.brassShade,
  mat: 'brass',
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.24,
  nightGlow: 0.06,
  moodTint: 'calm_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 34, 18]);
const EYE_CFG = Object.freeze({
  xCorneaAbs: 6,
  yEven: 36,
  zEven: 28,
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
  eyelidHex: '#242830',
  lashHex: '#181a1f',
  lipHex: '#242023',
  backingHex: '#131012',
  eyeGlowHex: '#d89e3c',
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'attack',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);
export const availableActions = AVAILABLE_ACTIONS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.24,
  sway: 0.036,
  lateral: 0.022,
  counter: 0.026,
  tailLag: 0.62,
  breathHz: 0.30,
  breath: 0.002,
  windup: 0.42,
  strike: 0.24,
  recovery: 0.50,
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
  head: jointLimits('head', false, { rx: [-0.38, 0.56], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.66 }),
  tail: jointLimits('tail', false, { rx: [-0.34, 0.38], ry: [-0.46, 0.46], rz: [-0.24, 0.24], bend: 0.58 }),
  leg_FL: jointLimits('leg_FL', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.10, 0.10] }),
  leg_FR: jointLimits('leg_FR', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.10, 0.10] }),
  leg_BL: jointLimits('leg_BL', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.10, 0.10] }),
  leg_BR: jointLimits('leg_BR', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.10, 0.10] }),
});

const SADDLE_SEAT = Object.freeze({ y: 1.15, z: -0.05, parentBoneId: 'torso' });

const BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.784, y: 0, z: -1.12 }),
  max: Object.freeze({ x: 0.784, y: 1.54, z: 1.232 }),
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
    saddleSeat: SADDLE_SEAT,
    sculpt(part) {
      // 1. Heavy muscular river-buffalo torso, shoulder hump, dewlap, and carved plow yoke
      part('torso', 'root', [0, 26, 0], [-18, 12, -34], [18, 50, 28], 'fur', ({
        box,
        cylinderY,
        ellipsoid,
        point,
        sculptChain,
        sculptPackGear,
        superEllipsoid,
      }) => {
        // Primary sculpted barrel: muscular croup -> deep ribcage -> wide shoulders -> broad chest
        sculptChain(
          [
            { x: 0, y: 29, z: -26, rx: 9.2, ry: 8.2, rz: 6.6, p: 2.15 },
            { x: 0, y: 29.5, z: -18, rx: 11.6, ry: 10.4, rz: 8.2, p: 2.3 },
            { x: 0, y: 29, z: -4, rx: 12.2, ry: 10.8, rz: 9.0, p: 2.35 },
            { x: 0, y: 31, z: 10, rx: 12.6, ry: 11.6, rz: 8.6, p: 2.35 },
            { x: 0, y: 29.5, z: 19, rx: 10.4, ry: 9.8, rz: 6.4, p: 2.2 },
          ],
          oxCoatShader,
          'fur',
        );

        // Smooth organic river-buffalo shoulder hump flowing down the spine (zero stepped oval ring)
        ellipsoid(0, 38.6, 9.0, 6.8, 5.0, 10.5, (x, y, z, nx, ny, nz) => (
          Math.abs(x) <= 2 && ny > 0.45
            ? { color: TONES.slateDorsal, mat: 'fur' }
            : oxCoatShader(x, y, z, nx, ny, nz)
        ), 'fur');
        ellipsoid(0, 37.6, -5.0, 5.4, 3.0, 12.5, oxCoatShader, 'fur');

        // Sculpted pendulous brisket dewlap fold beneath front chest
        sculptChain(
          [
            { x: 0, y: 22.5, z: 9, rx: 3.6, ry: 4.2, rz: 4.0, p: 2.1 },
            { x: 0, y: 18.8, z: 16, rx: 2.8, ry: 4.4, rz: 4.2, p: 2.1 },
            { x: 0, y: 20.5, z: 22.5, rx: 2.4, ry: 3.8, rz: 3.6, p: 2.1 },
          ],
          (_x, y) => ({ color: y < 18 ? TONES.slateDorsal : TONES.slateShade, mat: 'fur' }),
          'fur',
        );

        // Carved timber plow yoke seated snugly over withers with iron trace rings, breast collar & brass bell
        sculptPackGear({
          mode: 'plow_yoke',
          torsoTopY: 41,
          torsoBotY: 20,
          zCenter: 13,
          halfW: 11,
          blanketMain: () => TONES.leatherMain,
          blanketTrim: () => TONES.brassMain,
          leatherMain: () => TONES.leatherMain,
          leatherDark: () => TONES.leatherDark,
          woodMain: () => TONES.woodMain,
          woodDark: () => TONES.woodDark,
          metalMain: () => TONES.ironMain,
          brassBell: oxBrassShader,
        });
        // Warm leather yoke cushion pad hugging shoulders beneath crossbar
        box(-8, 40, 11, 8, 41, 15, TONES.leatherDark, 'fur');

        // Side leather yoke harness straps & iron buckle securing yoke bows cleanly to chest
        for (const s of [-1, 1]) {
          box(s * 11, 22, 12, s * 13, 38, 14, TONES.leatherDark, 'fur');
          box(s * 12, 23, 14, s * 13, 25, 19, TONES.leatherMain, 'fur');
          point(s * 13, 30, 13, TONES.brassMain, 'brass');
        }
        // Prominent forward-hung flared brass cowbell suspended clearly beneath breast collar
        box(-2, 19, 14, 2, 23, 19, TONES.leatherDark, 'fur');
        cylinderY(0, 15, 19, 18, 2.0, 2.0, oxBrassShader, 'brass');
        point(0, 14, 18, TONES.ironMain, 'iron');
      });

      // 2. Full overlapping neck + broad buffalo head + wet dark muzzle + brass ring + sweeping horns + Style A eyes
      part('head', 'torso', [...HEAD_PIVOT], [-28, 22, 6], [28, 56, 44], 'fur', ({
        clearBox,
        ellipsoid,
        placeRecessedEyePair,
        point,
        sculptChain,
        superEllipsoid,
      }) => {
        // Thick muscular neck overlapping 10v deep into torso chest (zero seam gap)
        sculptChain(
          [
            { x: 0, y: 31.5, z: 10, rx: 8.6, ry: 8.8, rz: 5.8, p: 2.2 },
            { x: 0, y: 33.5, z: 17, rx: 7.8, ry: 8.0, rz: 5.6, p: 2.2 },
            { x: 0, y: 35.0, z: 23.5, rx: 7.0, ry: 7.2, rz: 5.2, p: 2.2 },
          ],
          oxCoatShader,
          'fur',
        );
        // Upper neck dewlap bridge blending seamlessly down into brisket
        sculptChain(
          [
            { x: 0, y: 26.5, z: 12, rx: 2.8, ry: 4.0, rz: 4.2, p: 2.0 },
            { x: 0, y: 28.0, z: 20, rx: 2.4, ry: 3.4, rz: 3.8, p: 2.0 },
          ],
          () => TONES.slateShade,
          'fur',
        );

        // Broad square water-buffalo cranium (extends out to |x| >= 7 at eye orbit z=28..31)
        superEllipsoid(0, 35.8, 28.5, 7.6, 5.8, 6.2, 2.35, oxCoatShader, 'fur');
        // Raised brow boss ridge between horn bases
        ellipsoid(0, 40.2, 26.5, 6.2, 2.6, 3.6, () => TONES.slateDorsal, 'fur');

        // Heavy sloping facial bridge tapering to muzzle
        sculptChain(
          [
            { x: 0, y: 35.2, z: 30, rx: 6.8, ry: 5.0, rz: 4.5, p: 2.25 },
            { x: 0, y: 33.6, z: 35.5, rx: 5.2, ry: 4.1, rz: 4.0, p: 2.2 },
            { x: 0, y: 32.0, z: 39.2, rx: 4.5, ry: 3.4, rz: 3.2, p: 2.2 },
          ],
          oxCoatShader,
          'fur',
        );

        // Broad wet dark ruminant muzzle (`eyelid_skin`) with carved flared nostrils
        superEllipsoid(0, 31.6, 40.2, 4.4, 3.1, 2.8, 2.25, TONES.muzzleDark, 'eyelid_skin');
        for (const s of [-1, 1]) {
          clearBox(s * 2, 32, 42, s * 3, 33, 43);
          point(s * 2, 32, 41, TONES.nostrilDeep, 'eyelid_skin');
          point(s * 3, 32, 41, TONES.nostrilDeep, 'eyelid_skin');
        }
        // Lower chin lip pad sealing oral silhouette
        ellipsoid(0, 29.2, 38.8, 3.4, 1.8, 2.6, TONES.muzzleDark, 'eyelid_skin');

        // Prominent forged brass nose ring suspended from septum
        for (const x of [-2, -1, 0, 1, 2]) {
          point(x, 28, 42, oxBrassShader, 'brass');
        }
        point(-2, 29, 42, TONES.brassMain, 'brass');
        point(2, 29, 42, TONES.brassMain, 'brass');
        point(-2, 30, 42, TONES.brassMain, 'brass');
        point(2, 30, 42, TONES.brassMain, 'brass');
        point(-1, 30, 41, TONES.brassShade, 'brass');
        point(1, 30, 41, TONES.brassShade, 'brass');

        // Dramatic wide-sweeping ridged crescent water-buffalo horns (`ashlar`, LOD1-proof thickness)
        for (const s of [-1, 1]) {
          sculptChain(
            [
              { x: s * 5.2, y: 40.0, z: 26.2, rx: 2.7, ry: 2.5, rz: 2.6, p: 2.3 },
              { x: s * 11.5, y: 39.8, z: 23.0, rx: 2.5, ry: 2.3, rz: 2.4, p: 2.25 },
              { x: s * 18.2, y: 41.2, z: 19.6, rx: 2.15, ry: 2.0, rz: 2.1, p: 2.2 },
              { x: s * 23.2, y: 44.6, z: 17.8, rx: 1.85, ry: 1.75, rz: 1.85, p: 2.2 },
              { x: s * 24.4, y: 49.0, z: 17.6, rx: 1.45, ry: 1.45, rz: 1.5, p: 2.15 },
              { x: s * 22.8, y: 52.2, z: 18.2, rx: 1.15, ry: 1.2, rz: 1.2, p: 2.1 },
            ],
            oxHornShader,
            'ashlar',
          );
        }

        // Broad horizontal cupped buffalo ears seated cleanly behind/below horns
        for (const s of [-1, 1]) {
          sculptChain(
            [
              { x: s * 6.4, y: 36.6, z: 25.4, rx: 2.0, ry: 1.9, rz: 1.8, p: 2.1 },
              { x: s * 9.8, y: 36.2, z: 25.0, rx: 2.2, ry: 1.6, rz: 1.9, p: 2.1 },
              { x: s * 12.6, y: 35.4, z: 25.2, rx: 1.5, ry: 1.1, rz: 1.4, p: 2.0 },
            ],
            (_x, _y, z) => (z > 25.5 ? TONES.earInner : TONES.slateShade),
            'fur',
          );
        }

        // Style A recessed blinkable golden-amber eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        placeRecessedEyePair(EYE_CFG);
      });

      // 3. Tufted dark water-buffalo switch tail
      part('tail', 'torso', [0, 31, -28], [-4, 10, -40], [4, 36, -24], 'fur', ({ ellipsoid, sculptChain }) => {
        sculptChain(
          [
            { x: 0, y: 31.2, z: -26, rx: 2.1, ry: 2.0, rz: 2.2, p: 2.1 },
            { x: 0, y: 27.2, z: -32.2, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.0 },
            { x: 0, y: 21.0, z: -34.2, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.0 },
            { x: 0, y: 15.8, z: -34.2, rx: 1.1, ry: 1.2, rz: 1.1, p: 2.0 },
          ],
          () => TONES.slateDorsal,
          'fur',
        );
        // Thick bulbous dark tail switch tuft
        ellipsoid(0, 13.6, -34.0, 2.0, 2.9, 2.0, () => TONES.hornTip, 'fur');
      });

      // 4. Four thick sturdy kneed/hocked legs & wide cloven slate hooves grounded at y = 0..2
      const legs = [
        { id: 'FL', xHip: -7.8, zHip: 13, kneeZOff: 1.1, fetlockZOff: 0.0, hoofZOff: 0.7 },
        { id: 'FR', xHip: 7.8, zHip: 13, kneeZOff: 1.1, fetlockZOff: 0.0, hoofZOff: 0.7 },
        { id: 'BL', xHip: -7.8, zHip: -20, kneeZOff: -2.2, fetlockZOff: -0.4, hoofZOff: 0.6 },
        { id: 'BR', xHip: 7.8, zHip: -20, kneeZOff: -2.2, fetlockZOff: -0.4, hoofZOff: 0.6 },
      ];

      for (const leg of legs) {
        part(
          `leg_${leg.id}`,
          'torso',
          [leg.xHip, 23, leg.zHip],
          [leg.xHip - 6, 0, leg.zHip - 6],
          [leg.xHip + 6, 28, leg.zHip + 6],
          'fur',
          ({ sculptUngulateLeg }) => {
            sculptUngulateLeg({
              xHip: leg.xHip,
              zHip: leg.zHip,
              hipY: 23.5,
              kneeY: 12.0,
              fetlockY: 5.0,
              kneeZOff: leg.kneeZOff,
              fetlockZOff: leg.fetlockZOff,
              hoofZOff: leg.hoofZOff,
              rHip: [3.6, 3.9],
              rMidUpper: [2.8, 3.0],
              rKnee: [2.45, 2.65],
              rCannon: [1.85, 1.95],
              rFetlock: [2.1, 2.2],
              hoofH: 2,
              hoofRx: 2.55,
              hoofRz: 2.65,
              cloven: true,
              coatShade: oxLegShader,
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
  name: '耕田水牛',
  nameEn: 'Plow Water Ox',
  lore: 'Broad-shouldered slate water buffalo rigged with a carved oak plow yoke, iron trace rings, brass cowbell, and nose ring for paddy work.',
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
  saddleSeat: SADDLE_SEAT,
  tags: ['fauna', 'livestock', 'bovid', 'draft_ox', 'water_buffalo', 'mount'],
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
