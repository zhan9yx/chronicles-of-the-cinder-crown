/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_blackhorn_plate_rhino.js
 * Wave-CR-02 clean rebuild using `megafaunaBeastRigKit.js` (`0.026m/v`).
 *
 * Asset: `c9_pet_blackhorn_plate_rhino` (黑角甲犀 / Blackhorn Plate Rhino)
 * Hero armored mount rhinoceros (~1.46m tall x 2.35m long) with:
 * - Sleek slate-charcoal armor folds (`scale`, `forged_metal`) trimmed with burnished brass
 *   rivets (`brass`) and bronze-studded shoulder/haunch caparisons.
 * - Dramatic curved jet-black double horns (`ashlar`) with brass-studded nasal collar.
 * - Rich crimson saddle blanket (`fabric`) with gold-brass trim + contoured leather riding
 *   saddle (`fur`, semantic-tagged) with pommel, cantle, cinch, stirrups & bedroll,
 *   calibrated to `saddleSeat: { y: 1.15, z: -0.05 }`.
 * - Lateral Style A blinkable amber eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31) and
 *   four sturdy armored pillar legs (`footStyle: 'rhino_pillar'`) grounded at `y = 0..2`.
 */

import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildMegafaunaEntry,
  buildMegafaunaRig,
  computeLateralEyeSockets,
  createMegafaunaExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../../shared/megafaunaBeastRigKit.js';

export const ASSET_ID = 'c9_pet_blackhorn_plate_rhino';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.026;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;

const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'scale',
  'forged_metal',
  'brass',
  'ashlar',
  'fabric',
  'fur',
  'eye_cornea',
  'eyelid_skin',
]);

const PAL = Object.freeze({
  slateLit: 0x626874,
  slateMain: 0x484d58,
  slateShade: 0x31353f,
  slateBelly: 0x3c404b,
  slateCrease: 0x22252d,
  plateLit: 0x525866,
  plateMain: 0x393e4a,
  plateShade: 0x262a33,
  brassLit: 0xebbf50,
  brassMain: 0xc99630,
  brassShade: 0x8f661c,
  hornBase: 0x1b1c22,
  hornMid: 0x292b34,
  hornRidge: 0x3e414d,
  hornTip: 0x14151a,
  nailBase: 0x2e3038,
  nailTip: 0x686c78,
  padSole: 0x1d1f25,
  earInner: 0x4c4246,
  crimsonLit: 0xb62e36,
  crimsonMain: 0x922028,
  crimsonShade: 0x69141a,
  leatherLit: 0x7c4a26,
  leatherMain: 0x5c341a,
  leatherShade: 0x3d2210,
  rollMain: 0x9e8462,
  rollShade: 0x725b3e,
  irisHex: 0xd9922c,
  pupilHex: 0x120e0a,
  glintHex: 0xfff8e2,
  lidHex: 0x30343e,
  browHex: 0x1e2128,
});

const TONES = Object.freeze({
  slateLit: makeTone('scale', PAL.slateLit, 0.018),
  slateMain: makeTone('scale', PAL.slateMain, 0.02),
  slateShade: makeTone('scale', PAL.slateShade, 0.016),
  slateBelly: makeTone('fur', PAL.slateBelly, 0.016),
  slateCrease: makeTone('scale', PAL.slateCrease, 0.012),
  plateLit: makeTone('metal', PAL.plateLit, 0.018),
  plateMain: makeTone('metal', PAL.plateMain, 0.018),
  plateShade: makeTone('metal', PAL.plateShade, 0.016),
  brassLit: makeTone('metal', PAL.brassLit, 0.018),
  brassMain: makeTone('metal', PAL.brassMain, 0.02),
  brassShade: makeTone('metal', PAL.brassShade, 0.016),
  hornBase: makeTone('ashlar', PAL.hornBase, 0.014),
  hornMid: makeTone('ashlar', PAL.hornMid, 0.016),
  hornRidge: makeTone('ashlar', PAL.hornRidge, 0.018),
  hornTip: makeTone('ashlar', PAL.hornTip, 0.012),
  nailBase: makeTone('ashlar', PAL.nailBase, 0.014),
  nailTip: makeTone('ashlar', PAL.nailTip, 0.016),
  padSole: makeTone('fur', PAL.padSole, 0.012),
  earInner: makeTone('fur', PAL.earInner, 0.014),
  crimsonLit: makeTone('silk', PAL.crimsonLit, 0.018),
  crimsonMain: makeTone('silk', PAL.crimsonMain, 0.018),
  crimsonShade: makeTone('silk', PAL.crimsonShade, 0.016),
  leatherLit: makeTone('fur', PAL.leatherLit, 0.018),
  leatherMain: makeTone('fur', PAL.leatherMain, 0.018),
  leatherShade: makeTone('fur', PAL.leatherShade, 0.016),
  rollMain: makeTone('silk', PAL.rollMain, 0.018),
  rollShade: makeTone('silk', PAL.rollShade, 0.016),
});

const hideShader = makeSegmentedShader({
  lit: () => TONES.slateLit,
  main: () => TONES.slateMain,
  shade: () => TONES.slateShade,
  belly: () => TONES.slateBelly,
  dorsal: () => TONES.plateMain,
  dorsalHalfW: 2.5,
  bellyThreshold: -0.48,
  litThreshold: 0.36,
  shadeThreshold: -0.24,
  mat: 'scale',
});

const plateShader = makeSegmentedShader({
  lit: () => TONES.plateLit,
  main: () => TONES.plateMain,
  shade: () => TONES.plateShade,
  litThreshold: 0.34,
  shadeThreshold: -0.26,
  mat: 'forged_metal',
});

const brassShader = (_x, y, z) => ({
  color: (y + z) % 2 === 0 ? TONES.brassLit : TONES.brassMain,
  mat: 'brass',
});

const blanketShader = makeSegmentedShader({
  lit: () => TONES.crimsonLit,
  main: () => TONES.crimsonMain,
  shade: () => TONES.crimsonShade,
  litThreshold: 0.38,
  shadeThreshold: -0.28,
  mat: 'fabric',
});

const saddleShader = makeSegmentedShader({
  lit: () => TONES.leatherLit,
  main: () => TONES.leatherMain,
  shade: () => TONES.leatherShade,
  litThreshold: 0.36,
  shadeThreshold: -0.28,
  mat: 'fur',
});

const blackHornShader = (_x, y, z, _nx, _ny, _nz, t = 0) => {
  if (t >= 0.84) return { color: TONES.hornTip, mat: 'ashlar' };
  const ring = Math.sin(y * 1.45 + z * 0.45);
  return { color: ring > 0.32 ? TONES.hornRidge : (t < 0.35 ? TONES.hornBase : TONES.hornMid), mat: 'ashlar' };
};

const makeRhinoLegShader = (zHip, isFront) => (x, y, z, nx, ny, nz) => {
  if (y <= 2) return hideShader(x, y, z, nx, ny, nz);
  // Burnished brass cuff trim band across shin & knee
  if (Math.round(y) === 6 || (Math.round(y) === 12 && z >= zHip)) {
    return brassShader(x, y, z);
  }
  if (y >= 7 && y <= 11 && z >= zHip - 1) {
    return plateShader(x, y, z, nx, ny, nz);
  }
  if (y >= 13 && (isFront ? z >= zHip - 1 : Math.abs(nx) > 0.25)) {
    return plateShader(x, y, z, nx, ny, nz);
  }
  return hideShader(x, y, z, nx, ny, nz);
};

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'TerritorialGiant',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.2,
  nightGlow: 0.08,
  moodTint: 'fierce_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 30, 17]);
const EYE_CFG = Object.freeze({
  xCorneaAbs: 8,
  yEven: 30,
  zEven: 32,
  widthZ: 3,
  heightY: 2,
  depthX: 3,
  eyeStyle: 'cornea',
  irisHex: PAL.irisHex,
  pupilHex: PAL.pupilHex,
  glintHex: PAL.glintHex,
  lidHex: PAL.lidHex,
  browHex: PAL.browHex,
});

export const EYE_SOCKETS = computeLateralEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  xCorneaAbs: EYE_CFG.xCorneaAbs,
  yEven: EYE_CFG.yEven,
  zEven: EYE_CFG.zEven,
  widthZ: EYE_CFG.widthZ,
  heightY: EYE_CFG.heightY,
  depthX: EYE_CFG.depthX,
  eyeStyle: EYE_CFG.eyeStyle,
  irisHex: EYE_CFG.irisHex,
  eyelidHex: EYE_CFG.lidHex,
  pupilShape: 'HorizontalRect',
  nocturnal: false,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMegafaunaExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#30343e',
  lashHex: '#1e2128',
  lipHex: '#3b3e46',
  backingHex: '#18161a',
  eyeGlow01: 0.08,
  eyeGlowHex: '#d9922c',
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
  strideHz: 1.08,
  sway: 0.036,
  lateral: 0.022,
  counter: 0.026,
  tailLag: 0.45,
  breathHz: 0.28,
  breath: 0.002,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.40,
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
  head: jointLimits('head', false, { rx: [-0.38, 0.54], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.66 }),
  tail: jointLimits('tail', false, { rx: [-0.32, 0.36], ry: [-0.44, 0.44], rz: [-0.20, 0.20], bend: 0.54 }),
  leg_FL: jointLimits('leg_FL', false, { rx: [-0.54, 0.54], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR: jointLimits('leg_FR', false, { rx: [-0.54, 0.54], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL: jointLimits('leg_BL', false, { rx: [-0.54, 0.54], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR: jointLimits('leg_BR', false, { rx: [-0.54, 0.54], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
});

const SADDLE_SEAT = Object.freeze({ y: 1.15, z: -0.05, parentBoneId: 'torso' });

const BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.429, y: 0, z: -1.144 }),
  max: Object.freeze({ x: 0.429, y: 1.482, z: 1.144 }),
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
    saddleSeat: SADDLE_SEAT,
    sculpt(part) {
      // 1. Sleek slate-charcoal body + brass-riveted plate folds + crimson saddle blanket + leather saddle
      part('torso', 'root', [0, 26, 0], [-20, 12, -40], [20, 50, 30], 'scale', ({
        box,
        ellipsoid,
        point,
        sculptChain,
        superEllipsoid,
      }) => {
        // Core armored rhino barrel with smooth rounded croup & chest taper
        sculptChain(
          [
            { x: 0, y: 27.5, z: -30, rx: 9.0, ry: 8.2, rz: 5.5, p: 2.15 },
            { x: 0, y: 28.5, z: -20, rx: 12.8, ry: 11.2, rz: 8.2, p: 2.3 },
            { x: 0, y: 28.2, z: -5, rx: 14.0, ry: 12.0, rz: 9.8, p: 2.35 },
            { x: 0, y: 30.8, z: 9, rx: 14.6, ry: 13.0, rz: 8.8, p: 2.35 },
            { x: 0, y: 29.2, z: 19, rx: 11.8, ry: 10.8, rz: 6.4, p: 2.25 },
          ],
          hideShader,
          'scale',
        );

        // Haunch plate armor caparison with brass rim trim (z = -28..-16)
        superEllipsoid(0, 31.6, -21.5, 13.6, 8.8, 6.8, 2.35, (x, y, z, nx, ny, nz) => {
          if (y < 24.5) return null;
          if (z <= -26.8 || y <= 25.8) return brassShader(x, y, z);
          return plateShader(x, y, z, nx, ny, nz);
        }, 'forged_metal');

        // Thoracic shoulder armor shield with burnished brass rivets (z = 4..16)
        superEllipsoid(0, 34.4, 9.8, 15.6, 10.6, 7.0, 2.38, (x, y, z, nx, ny, nz) => {
          if (y < 25.0) return null;
          if (z >= 15.4 || y <= 26.6) return brassShader(x, y, z);
          return plateShader(x, y, z, nx, ny, nz);
        }, 'forged_metal');

        // Raised brass rivet studs embedded solidly into haunch and shoulder plates
        for (const s of [-1, 1]) {
          for (const [ry, rz] of [[28, 7], [34, 7], [28, 13], [35, 13], [29, -20], [34, -23]]) {
            const xOuter = rz > 0 ? 15 : 13;
            box(s * (xOuter - 3), ry, rz, s * xOuter, ry, rz, TONES.brassLit, 'brass');
          }
          // Subtle brass shoulder emblem plate embedded flush into pauldron
          box(s * 12, 31, 9, s * 15, 33, 11, brassShader, 'brass');
        }

        // Front brisket breastplate & brass medallion crest
        superEllipsoid(0, 25.4, 21.0, 8.4, 6.0, 4.4, 2.3, plateShader, 'forged_metal');
        box(-2, 24, 24, 2, 28, 25, brassShader, 'brass');

        // Draped crimson saddle blanket (`fabric`) with woven gold-brass border trim
        superEllipsoid(0, 32.8, -3.5, 15.2, 10.4, 12.2, 2.4, (x, y, z, nx, ny, nz) => {
          if (y < 23.0) return null;
          const nearBottom = y <= 24.6;
          const nearEdgeZ = z <= -14.0 || z >= 6.8;
          if (nearBottom || nearEdgeZ) {
            return brassShader(x, y, z);
          }
          return blanketShader(x, y, z, nx, ny, nz);
        }, 'fabric');

        // Leather girth cinch strap wrapped solidly around belly + brass buckle
        for (let x = -14; x <= 14; x += 1) {
          for (let y = 16; y <= 27; y += 1) {
            const onBelly = y <= 18 && Math.abs(x) <= 13;
            const onSide = Math.abs(x) >= 12 && y >= 18;
            if (onBelly || onSide) {
              const isBuckle = onBelly && Math.abs(x) <= 1;
              point(x, y, -2, isBuckle ? TONES.brassLit : TONES.leatherShade, isBuckle ? 'brass' : 'fur');
              point(x, y, -1, TONES.leatherShade, 'fur');
            }
          }
        }

        // Contoured leather riding saddle (`fur`, fully semantic-tagged) centered at z = -2 (-0.05m)
        // Seat cushion top sits at y = 43 -> saddleSeat.y = 1.15m (~44.2v) seats rider cleanly!
        superEllipsoid(0, 41.2, -2.0, 9.2, 2.6, 8.2, 2.35, (x, y, z, nx, ny, nz) => {
          if (ny > 0.65 && Math.abs(x) <= 5.2 && Math.abs(z + 2.0) <= 4.4) {
            return { color: TONES.leatherShade, mat: 'fur' };
          }
          if (Math.abs(x) >= 7.8 && Math.abs(z + 2.0) <= 1.0 && y >= 41) {
            return brassShader(x, y, z);
          }
          return saddleShader(x, y, z, nx, ny, nz);
        }, 'fur');
        // Raised front pommel arch with brass finial
        superEllipsoid(0, 44.2, 4.4, 6.8, 3.0, 2.4, 2.3, saddleShader, 'fur');
        box(-2, 45, 5, 2, 47, 6, brassShader, 'brass');
        // Curved rear cantle backrest with subtle brass corner trim edge
        superEllipsoid(0, 44.6, -8.4, 7.6, 3.4, 2.2, 2.35, (x, y, z, nx, ny, nz) => {
          if (y >= 46.8 && Math.abs(x) <= 5.5) return brassShader(x, y, z);
          return saddleShader(x, y, z, nx, ny, nz);
        }, 'fur');
        // Compact rolled canvas bedroll strapped cleanly behind cantle
        ellipsoid(0, 42.4, -12.2, 7.0, 2.2, 2.2, (x, _y, z) => (
          Math.abs(x) === 4 ? { color: TONES.leatherShade, mat: 'fur' } : { color: z < -12 ? TONES.rollShade : TONES.rollMain, mat: 'fabric' }
        ), 'fabric');

        // Hanging leather stirrup straps + brass stirrup irons seated flush on blanket flanks
        for (const s of [-1, 1]) {
          box(s * 14, 23, -3, s * 15, 36, -2, TONES.leatherShade, 'fur');
          box(s * 14, 21, -4, s * 16, 23, -1, brassShader, 'brass');
        }
        // Dark hide belly closure
        ellipsoid(0, 18.8, -4.0, 9.8, 3.0, 15.0, () => ({ color: TONES.slateBelly, mat: 'fur' }), 'fur');
      });

      // 2. Thick overlapping neck + sleek plate gorget + crimson bridle + jet-black double horns + Style A amber eyes
      part('head', 'torso', [...HEAD_PIVOT], [-14, 16, 0], [14, 58, 52], 'scale', ({
        clearBox,
        ellipsoid,
        placeLateralEyePair,
        point,
        sculptChain,
        superEllipsoid,
      }) => {
        // Thick muscular neck overlapping 9+ voxels deep into torso front shoulders
        sculptChain(
          [
            { x: 0, y: 30.0, z: 8, rx: 10.6, ry: 10.4, rz: 5.5, p: 2.25 },
            { x: 0, y: 30.2, z: 15, rx: 9.8, ry: 9.6, rz: 5.2, p: 2.25 },
            { x: 0, y: 30.2, z: 22, rx: 8.8, ry: 8.4, rz: 4.8, p: 2.25 },
          ],
          hideShader,
          'scale',
        );

        // Sleek brass-trimmed neck gorget fold (brass along leading/lower rim, clean slate top)
        superEllipsoid(0, 31.2, 16.5, 10.6, 10.0, 2.8, 2.35, (x, y, z, nx, ny, nz) => {
          if (y < 24.5) return null;
          if (y <= 26.2 || (z >= 18.2 && y <= 34.0)) return brassShader(x, y, z);
          return plateShader(x, y, z, nx, ny, nz);
        }, 'forged_metal');

        // Broad sleek rhinoceros cranium (fills |x| <= 8 behind eyes at z = 32..34)
        superEllipsoid(0, 30.2, 29.0, 8.8, 8.0, 6.8, 2.35, hideShader, 'scale');

        // Brass-trimmed brow chamfron armor plate (sits at y >= 33.5 above eyes; slate center with subtle brass border)
        superEllipsoid(0, 35.4, 29.0, 7.0, 3.2, 5.4, 2.35, (x, y, z, nx, ny, nz) => {
          if (z >= 32.8 && y >= 35.2 && Math.abs(x) <= 4.5) return brassShader(x, y, z);
          if (Math.abs(x) >= 6.4 && y >= 34.5) return brassShader(x, y, z);
          return plateShader(x, y, z, nx, ny, nz);
        }, 'forged_metal');

        // Sleek tapering armored rhino snout & muzzle
        sculptChain(
          [
            { x: 0, y: 29.2, z: 31.5, rx: 7.4, ry: 6.0, rz: 4.4, p: 2.25 },
            { x: 0, y: 28.2, z: 37.0, rx: 6.2, ry: 4.8, rz: 4.0, p: 2.2 },
            { x: 0, y: 27.4, z: 41.8, rx: 4.8, ry: 3.9, rz: 3.4, p: 2.2 },
          ],
          hideShader,
          'scale',
        );

        // Sealed lower chin & jaw pad
        ellipsoid(0, 24.0, 36.2, 4.9, 2.5, 6.4, () => ({ color: TONES.slateShade, mat: 'scale' }), 'scale');

        // Flared carved nostrils on anterior muzzle
        for (const s of [-1, 1]) {
          clearBox(s * 2, 27, 43, s * 3, 28, 45);
          point(s * 2, 27, 42, TONES.slateCrease, 'scale');
          point(s * 3, 27, 42, TONES.slateCrease, 'scale');
        }

        // Leather mount bridle cheek-straps & brass nose-ring cheek bosses (behind eyes)
        for (const s of [-1, 1]) {
          for (let y = 26; y <= 34; y += 1) {
            point(s * 9, y, 29, TONES.leatherMain, 'fur');
          }
          point(s * 9, 28, 29, TONES.brassLit, 'brass');
          point(s * 9, 29, 28, TONES.brassMain, 'brass');
        }

        // Brass-studded collar base for primary black horn
        superEllipsoid(0, 31.4, 39.8, 4.4, 2.1, 3.6, 2.3, (x, y, z) => (
          Math.abs(x) >= 3.4 ? brassShader(x, y, z) : { color: TONES.plateShade, mat: 'forged_metal' }
        ), 'forged_metal');

        // Dramatic curved jet-black primary nasal horn (`ashlar`)
        sculptChain(
          [
            { x: 0, y: 32.0, z: 40.2, rx: 3.6, ry: 3.4, rz: 3.6, p: 2.2 },
            { x: 0, y: 38.8, z: 44.2, rx: 2.8, ry: 2.7, rz: 2.9, p: 2.15 },
            { x: 0, y: 46.4, z: 46.2, rx: 2.0, ry: 2.0, rz: 2.2, p: 2.1 },
            { x: 0, y: 52.8, z: 45.8, rx: 1.25, ry: 1.25, rz: 1.4, p: 2.05 },
            { x: 0, y: 56.0, z: 44.4, rx: 0.95, ry: 1.0, rz: 1.05, p: 2.0 },
          ],
          blackHornShader,
          'ashlar',
        );

        // Secondary curved jet-black brow horn (`ashlar`)
        sculptChain(
          [
            { x: 0, y: 35.6, z: 32.4, rx: 2.5, ry: 2.3, rz: 2.6, p: 2.2 },
            { x: 0, y: 40.8, z: 33.0, rx: 1.75, ry: 1.7, rz: 1.85, p: 2.1 },
            { x: 0, y: 45.0, z: 32.2, rx: 1.05, ry: 1.05, rz: 1.15, p: 2.05 },
          ],
          blackHornShader,
          'ashlar',
        );

        // Cupped armored rhinoceros ears
        for (const s of [-1, 1]) {
          sculptChain(
            [
              { x: s * 6.8, y: 35.0, z: 25.0, rx: 1.8, ry: 2.0, rz: 1.7, p: 2.1 },
              { x: s * 9.0, y: 38.6, z: 23.8, rx: 1.6, ry: 2.0, rz: 1.5, p: 2.1 },
              { x: s * 10.2, y: 41.0, z: 23.0, rx: 1.05, ry: 1.35, rz: 1.1, p: 2.0 },
            ],
            (_x, y, z) => (
              z >= 24.0 && y <= 39.8
                ? { color: TONES.earInner, mat: 'fur' }
                : { color: TONES.plateMain, mat: 'forged_metal' }
            ),
            'forged_metal',
          );
        }

        // Clear anterior sightline pocket so amber eyes shine cleanly
        for (const s of [-1, 1]) {
          clearBox(s * 9, 29, 32, s * 12, 32, 38);
        }

        // Style A recessed blinkable amber lateral eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        placeLateralEyePair(EYE_CFG);
      });

      // 3. Compact armored rhino tail with brass band collar & dark tassel
      part('tail', 'torso', [0, 28, -31], [-6, 13, -44], [6, 34, -22], 'scale', ({
        ellipsoid,
        sculptChain,
      }) => {
        sculptChain(
          [
            { x: 0, y: 28.5, z: -27, rx: 2.6, ry: 2.4, rz: 2.6, p: 2.15 },
            { x: 0, y: 25.0, z: -33.8, rx: 1.9, ry: 1.9, rz: 1.9, p: 2.1 },
            { x: 0, y: 20.0, z: -37.2, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.05 },
          ],
          hideShader,
          'scale',
        );
        ellipsoid(0, 18.6, -37.5, 1.8, 1.1, 1.8, brassShader, 'brass');
        ellipsoid(0, 16.0, -37.6, 1.9, 2.5, 1.9, () => TONES.hornBase, 'fur');
      });

      // 4. Four sturdy armored pillar legs (`footStyle: 'rhino_pillar'`) grounded at y = 0..2
      const legs = [
        { id: 'FL', xHip: -10.5, zHip: 10, kneeZOff: 0.7, ankleZOff: 0.0, pawZOff: 0.8, front: true },
        { id: 'FR', xHip: 10.5, zHip: 10, kneeZOff: 0.7, ankleZOff: 0.0, pawZOff: 0.8, front: true },
        { id: 'BL', xHip: -10.5, zHip: -20, kneeZOff: -1.6, ankleZOff: -0.5, pawZOff: 0.6, front: false },
        { id: 'BR', xHip: 10.5, zHip: -20, kneeZOff: -1.6, ankleZOff: -0.5, pawZOff: 0.6, front: false },
      ];

      for (const leg of legs) {
        part(
          `leg_${leg.id}`,
          'torso',
          [leg.xHip, 22, leg.zHip],
          [leg.xHip - 7, 0, leg.zHip - 8],
          [leg.xHip + 7, 29, leg.zHip + 8],
          'scale',
          ({ sculptBeastLeg }) => {
            sculptBeastLeg({
              xHip: leg.xHip,
              zHip: leg.zHip,
              hipY: 22,
              kneeY: leg.front ? 12 : 12.5,
              ankleY: 5,
              kneeZOff: leg.kneeZOff,
              ankleZOff: leg.ankleZOff,
              pawZOff: leg.pawZOff,
              rHip: leg.front ? [4.6, 5.0] : [4.8, 5.2],
              rKnee: leg.front ? [3.6, 3.8] : [3.7, 3.9],
              rLower: [3.2, 3.4],
              rAnkle: [3.3, 3.4],
              padH: 2,
              padRx: 3.8,
              padRz: 4.2,
              footStyle: 'rhino_pillar',
              coatShade: makeRhinoLegShader(leg.zHip, leg.front),
              padShade: () => TONES.padSole,
              clawShade: (_x, y) => (y >= 1 ? TONES.nailTip : TONES.nailBase),
              coatMat: 'scale',
              padMat: 'eyelid_skin',
              clawMat: 'ashlar',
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

export const ASSET_ENTRY = buildMegafaunaEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '黑角甲犀',
  nameEn: 'Blackhorn Plate Rhino',
  lore: '身披黄铜铆接层叠黑铁甲的重装战犀坐骑，双角漆黑如曜石，配备绯红织锦鞍毯与精工皮革马鞍。',
  category: 'pet',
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
  saddleSeat: SADDLE_SEAT,
  tags: ['pet', 'mount', 'rhino', 'armored', 'rare_morph'],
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
