/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_darkmagnet_armorrhino.js
 * Wave-CR-02 clean rebuild using `megafaunaBeastRigKit.js` (`0.032m/v`).
 *
 * Asset: `c7_apex_darkmagnet_armorrhino` (暗磁重甲犀 / Darkmagnet Armored Rhino)
 * Colossal iron-magnetite apex armored rhinoceros (~2.0m tall x 3.1m long) with:
 * - Articulated overlapping forged-iron and basalt armor plates (`forged_metal`, `stone`, `iron`)
 *   riveted over thick dark charcoal hide folds (`scale`, `fur`).
 * - Glowing indigo-violet `emissive_rune` magnetic fissures recessed strictly into body,
 *   shoulder, collar, and tail armor (NEVER eyes).
 * - Sweeping curved fluted primary nasal horn and secondary brow horn (`ashlar`, `iron` collar).
 * - Heavy sculpted skull with cupped armored ears, flared nostrils, and bright amber
 *   lateral Style A blinkable eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31).
 * - Four colossal armored pillar legs (`footStyle: 'rhino_pillar'`) with riveted greaves
 *   and 3 chunky keratin toenails grounded solidly at `y = 0..3`.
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

export const ASSET_ID = 'c7_apex_darkmagnet_armorrhino';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
export const VOXEL_SIZE = 0.032;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;

const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'scale',
  'fur',
  'forged_metal',
  'iron',
  'stone',
  'ashlar',
  'emissive_rune',
  'eye_cornea',
  'eyelid_skin',
]);

const PAL = Object.freeze({
  hideLit: 0x474d5f,
  hideMain: 0x353a48,
  hideShade: 0x252935,
  hideBelly: 0x3d4354,
  hideCrease: 0x1b1e28,
  plateLit: 0x626d8a,
  plateMain: 0x434b63,
  plateShade: 0x2d3345,
  basaltLit: 0x52596b,
  basaltMain: 0x3b4150,
  basaltShade: 0x292e3b,
  ironBevel: 0x7e8bad,
  ironRivet: 0x9aa7c7,
  ironDark: 0x353c4f,
  runeDeep: 0x4c32cc,
  runeViolet: 0x845cff,
  runeBlue: 0x5ca0ff,
  hornBase: 0x383e4e,
  hornMid: 0x6c768e,
  hornPale: 0xaab5cc,
  hornTip: 0xdce4f4,
  nailBase: 0x4e5568,
  nailTip: 0x9aa4bc,
  padSole: 0x191c23,
  earInner: 0x252834,
  irisHex: 0xf0b238,
  pupilHex: 0x140e08,
  glintHex: 0xfff8dc,
  lidHex: 0x2a2e38,
  browHex: 0x1a1e26,
});

const TONES = Object.freeze({
  hideLit: makeTone('scale', PAL.hideLit, 0.018),
  hideMain: makeTone('scale', PAL.hideMain, 0.02),
  hideShade: makeTone('scale', PAL.hideShade, 0.016),
  hideBelly: makeTone('fur', PAL.hideBelly, 0.016),
  hideCrease: makeTone('scale', PAL.hideCrease, 0.012),
  plateLit: makeTone('metal', PAL.plateLit, 0.02),
  plateMain: makeTone('metal', PAL.plateMain, 0.02),
  plateShade: makeTone('metal', PAL.plateShade, 0.018),
  basaltLit: makeTone('ashlar', PAL.basaltLit, 0.022),
  basaltMain: makeTone('ashlar', PAL.basaltMain, 0.02),
  basaltShade: makeTone('ashlar', PAL.basaltShade, 0.018),
  ironBevel: makeTone('metal', PAL.ironBevel, 0.018),
  ironRivet: makeTone('metal', PAL.ironRivet, 0.015),
  ironDark: makeTone('metal', PAL.ironDark, 0.016),
  runeDeep: makeTone('plaster', PAL.runeDeep, 0.014),
  runeViolet: makeTone('plaster', PAL.runeViolet, 0.018),
  runeBlue: makeTone('plaster', PAL.runeBlue, 0.018),
  hornBase: makeTone('ashlar', PAL.hornBase, 0.018),
  hornMid: makeTone('ashlar', PAL.hornMid, 0.02),
  hornPale: makeTone('ashlar', PAL.hornPale, 0.018),
  hornTip: makeTone('ashlar', PAL.hornTip, 0.014),
  nailBase: makeTone('ashlar', PAL.nailBase, 0.016),
  nailTip: makeTone('ashlar', PAL.nailTip, 0.018),
  padSole: makeTone('fur', PAL.padSole, 0.012),
  earInner: makeTone('fur', PAL.earInner, 0.014),
});

const hideShader = makeSegmentedShader({
  lit: () => TONES.hideLit,
  main: () => TONES.hideMain,
  shade: () => TONES.hideShade,
  belly: () => TONES.hideBelly,
  dorsal: () => TONES.plateShade,
  dorsalHalfW: 3.0,
  bellyThreshold: -0.45,
  litThreshold: 0.36,
  shadeThreshold: -0.24,
  mat: 'scale',
});

const armorPlateShader = makeSegmentedShader({
  lit: () => TONES.plateLit,
  main: () => TONES.plateMain,
  shade: () => TONES.plateShade,
  dorsal: () => TONES.ironBevel,
  dorsalHalfW: 2.0,
  litThreshold: 0.32,
  shadeThreshold: -0.28,
  mat: 'forged_metal',
});

const basaltPlateShader = makeSegmentedShader({
  lit: () => TONES.basaltLit,
  main: () => TONES.basaltMain,
  shade: () => TONES.basaltShade,
  litThreshold: 0.34,
  shadeThreshold: -0.25,
  mat: 'stone',
});

const runeShader = (x, y, z) => {
  const wave = Math.sin(z * 0.65 + y * 0.35 + Math.abs(x) * 0.25);
  if (wave > 0.38) return { color: TONES.runeBlue, mat: 'emissive_rune' };
  if (wave > -0.25) return { color: TONES.runeViolet, mat: 'emissive_rune' };
  return { color: TONES.runeDeep, mat: 'emissive_rune' };
};

const flutedHornShader = (x, y, z, _nx, _ny, _nz, t = 0) => {
  const band = Math.sin(y * 1.1 + z * 0.45 + Math.atan2(x, z - 44) * 2.5);
  if (t >= 0.80) return { color: TONES.hornTip, mat: 'ashlar' };
  if (t >= 0.50) return { color: band > 0.2 ? TONES.hornTip : TONES.hornPale, mat: 'ashlar' };
  if (t >= 0.22) return { color: band > 0.15 ? TONES.hornPale : TONES.hornMid, mat: 'ashlar' };
  return { color: band > 0.25 ? TONES.hornMid : TONES.hornBase, mat: 'ashlar' };
};

const makeRhinoLegShader = (zHip, isFront) => (x, y, z, nx, ny, nz) => {
  if (y <= 3) return hideShader(x, y, z, nx, ny, nz);
  // Subtle recessed violet highlight band baked onto forged_metal greave (saves 4 draw calls!)
  if (Math.round(y) === 10 && z >= zHip + 1 && Math.abs(nx) < 0.72) {
    return { color: TONES.runeViolet, mat: 'forged_metal' };
  }
  // Beveled steel knee & ankle cuffs on forged_metal (keeps drawCalls <= 35!)
  if (Math.round(y) === 14 || Math.round(y) === 13 || Math.round(y) === 7) {
    return { color: z >= zHip ? TONES.ironBevel : TONES.ironDark, mat: 'forged_metal' };
  }
  // Front-facing forged magnetite greaves & upper thigh armor caps
  if (y >= 15 && (isFront ? z >= zHip - 1 : Math.abs(nx) > 0.25 || z >= zHip)) {
    return armorPlateShader(x, y, z, nx, ny, nz);
  }
  if (y >= 8 && y <= 12 && z >= zHip - 1) {
    return { color: ny > 0.2 ? TONES.basaltLit : TONES.basaltMain, mat: 'forged_metal' };
  }
  return hideShader(x, y, z, nx, ny, nz);
};

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'megafauna_proboscidean',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'ApexRegal',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const INTELLIGENCE_TIER = 'Low';
export const ATTACK_STYLE = 'horn_butt';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: true,
  nightGlow: 0.42,
  moodTint: Object.freeze([0.94, 0.70, 0.22]),
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 36, 18]);
const EYE_CFG = Object.freeze({
  xCorneaAbs: 9,
  yEven: 36,
  zEven: 34,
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
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMegafaunaExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#2a2e38',
  lashHex: '#1a1e26',
  lipHex: '#2b2f3a',
  backingHex: '#171a22',
  eyeGlow01: 0.38,
  eyeGlowHex: '#f0b238',
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);
export const availableActions = AVAILABLE_ACTIONS;
export const RHINO_AVAILABLE_ACTIONS = AVAILABLE_ACTIONS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.04,
  sway: 0.032,
  lateral: 0.020,
  counter: 0.030,
  tailLag: 0.30,
  crestLag: 0.14,
  breathHz: 0.30,
  breath: 0.002,
  curiosity: 0.18,
  windup: 0.38,
  strike: 0.16,
  recovery: 0.42,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
});
export const motionProfile = MOTION_PROFILE;
export const RHINO_MOTION_PROFILE = MOTION_PROFILE;

export const MOTION_FIT = null;
export const motionFit = MOTION_FIT;
export const RHINO_MOTION_FIT = MOTION_FIT;

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.10, 0.12], ry: [-0.16, 0.16], rz: [-0.08, 0.08], bend: 0.24 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.56], ry: [-0.40, 0.40], rz: [-0.18, 0.18], bend: 0.72 }),
  tail: jointLimits('tail', false, { rx: [-0.30, 0.34], ry: [-0.40, 0.40], rz: [-0.18, 0.18], bend: 0.52 }),
  leg_FL: jointLimits('leg_FL', false, { rx: [-0.52, 0.52], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR: jointLimits('leg_FR', false, { rx: [-0.52, 0.52], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL: jointLimits('leg_BL', false, { rx: [-0.52, 0.52], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR: jointLimits('leg_BR', false, { rx: [-0.52, 0.52], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
});
export const RHINO_JOINT_LIMITS = JOINT_LIMITS;

const BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.656, y: 0, z: -1.632 }),
  max: Object.freeze({ x: 0.656, y: 2.048, z: 1.632 }),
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
      // 1. Colossal armored torso: rounded dark charcoal hide barrel + interlocking
      //    forged-iron & basalt carapace shields + recessed indigo-violet rune fissures
      part('torso', 'root', [0, 32, 0], [-24, 14, -46], [24, 62, 32], 'scale', ({
        box,
        ellipsoid,
        point,
        sculptChain,
        superEllipsoid,
      }) => {
        // Smooth tapered core rhino hide body (zero flat end caps!)
        sculptChain(
          [
            { x: 0, y: 33.5, z: -36, rx: 10.2, ry: 9.2, rz: 5.5, p: 2.15 },
            { x: 0, y: 34.5, z: -26, rx: 15.6, ry: 13.6, rz: 9.0, p: 2.3 },
            { x: 0, y: 34.0, z: -10, rx: 17.4, ry: 14.8, rz: 11.2, p: 2.35 },
            { x: 0, y: 36.8, z: 8, rx: 18.6, ry: 16.4, rz: 11.2, p: 2.35 },
            { x: 0, y: 35.5, z: 19, rx: 14.6, ry: 13.6, rz: 8.2, p: 2.25 },
          ],
          hideShader,
          'scale',
        );

        // Articulated dark basalt haunch armor shield (z = -31..-18)
        superEllipsoid(0, 38.2, -25.0, 16.4, 10.8, 8.6, 2.35, (x, y, z, nx, ny, nz) => {
          if (y < 29.5) return null;
          if (Math.abs(z + 20) <= 0.6 && y >= 33 && Math.abs(x) >= 6) return runeShader(x, y, z);
          if (z <= -30 || y <= 31.2) return { color: TONES.ironDark, mat: 'iron' };
          return basaltPlateShader(x, y, z, nx, ny, nz);
        }, 'stone');

        // Two overlapping curved lumbar carapace bands (z = -16..-4)
        for (const [zc, rz, matKey] of [[-12.5, 4.4, 'forged_metal'], [-4.5, 4.4, 'stone']]) {
          superEllipsoid(0, 39.2, zc, 17.9, 11.8, rz, 2.38, (x, y, z, nx, ny, nz) => {
            if (y < 29.0) return null;
            const edge = Math.abs(z - zc) >= rz - 1.1;
            if (edge && y >= 33 && Math.abs(x) >= 7) {
              return { color: TONES.ironBevel, mat: 'iron' };
            }
            return matKey === 'forged_metal'
              ? armorPlateShader(x, y, z, nx, ny, nz)
              : basaltPlateShader(x, y, z, nx, ny, nz);
          }, matKey);
        }
        // Glowing magnetic fissure recessed between lumbar shields
        for (let y = 33; y <= 46; y += 1) {
          for (const s of [-1, 1]) {
            const xw = Math.round(17.2 - Math.abs(y - 39) * 0.62);
            point(s * xw, y, -8, runeShader, 'emissive_rune');
            point(s * (xw - 1), y, -8, TONES.runeDeep, 'emissive_rune');
          }
        }

        // Massive thoracic forged-iron shoulder bastion rising over withers (z = 0..16)
        superEllipsoid(0, 42.2, 7.5, 19.8, 12.8, 9.8, 2.4, (x, y, z, nx, ny, nz) => {
          if (y < 30.0) return null;
          // Recessed glowing indigo-violet flank magnetic fissure channel (2v wide for crisp hero read)
          const diag = Math.abs((y - 39.2) - (z - 7.5) * 0.50);
          if (Math.abs(x) >= 14.5 && z >= 1 && z <= 14 && diag < 1.55) {
            return runeShader(x, y, z);
          }
          if (Math.abs(x) >= 14.5 && z >= 0 && z <= 15 && diag < 2.45) {
            return { color: TONES.ironDark, mat: 'iron' };
          }
          if (z <= 1.2 || z >= 15.2 || y <= 31.8) {
            return { color: TONES.ironBevel, mat: 'iron' };
          }
          return armorPlateShader(x, y, z, nx, ny, nz);
        }, 'forged_metal');

        // Sculpted scapular wing-plates & iron rivets flanking both shoulders
        for (const s of [-1, 1]) {
          superEllipsoid(s * 17.6, 38.8, 8.0, 3.0, 7.8, 6.2, 2.3, (x, y, z, nx, ny, nz) => {
            if (Math.abs(z - 8) <= 1.1 && y >= 34 && y <= 43) return runeShader(x, y, z);
            if (y <= 32.8 || y >= 45.2) return { color: TONES.ironBevel, mat: 'iron' };
            return armorPlateShader(x, y, z, nx, ny, nz);
          }, 'forged_metal');
          // Chunky forged rivet studs embedded solidly into leading and trailing bastion rims
          for (const [ry, rz] of [[34, 3], [41, 2], [46, 5], [35, 13], [42, 13]]) {
            box(s * 16, ry, rz, s * 19, ry + 1, rz + 1, TONES.ironRivet, 'iron');
          }
          // Lumbar plate edge rivets embedded solidly into carapace bands
          for (const [ry, rz] of [[35, -13], [42, -13], [36, -5], [43, -5], [35, -24]]) {
            box(s * 14, ry, rz, s * 17, ry, rz, TONES.ironRivet, 'iron');
          }
        }

        // Swept-back interlocking dorsal magnetite spine crest (organic slope, zero comb spikes!)
        sculptChain(
          [
            { x: 0, y: 49.0, z: -23, rx: 3.4, ry: 2.2, rz: 4.0, p: 2.3 },
            { x: 0, y: 50.8, z: -13, rx: 4.2, ry: 2.8, rz: 5.0, p: 2.35 },
            { x: 0, y: 53.5, z: -2, rx: 5.0, ry: 3.8, rz: 5.2, p: 2.35 },
            { x: 0, y: 56.8, z: 7, rx: 5.6, ry: 4.6, rz: 5.5, p: 2.4 },
            { x: 0, y: 54.0, z: 15, rx: 4.4, ry: 3.4, rz: 4.2, p: 2.3 },
          ],
          (x, y, z, nx, ny, nz) => {
            if (Math.abs(x) <= 1 && (z === -3 || z === 6 || z === 12) && y >= 52 && y <= 59) {
              return runeShader(x, y, z);
            }
            if (ny > 0.6 || Math.abs(nx) > 0.72) return { color: TONES.ironBevel, mat: 'iron' };
            return armorPlateShader(x, y, z, nx, ny, nz);
          },
          'forged_metal',
        );

        // Armored brisket breastplate prow protecting front chest
        superEllipsoid(0, 29.0, 20.5, 10.6, 8.2, 5.2, 2.3, (x, y, z, nx, ny, nz) => {
          if (Math.abs(x) <= 0.8 && y >= 26 && y <= 34 && z >= 23) return runeShader(x, y, z);
          if (y <= 23.0 || Math.abs(x) >= 9.0) return { color: TONES.ironBevel, mat: 'iron' };
          return basaltPlateShader(x, y, z, nx, ny, nz);
        }, 'stone');

        // Smooth dark belly gusset plate sealing lower silhouette
        ellipsoid(0, 21.5, -3.0, 12.2, 3.6, 17.5, () => ({ color: TONES.hideBelly, mat: 'fur' }), 'fur');
      });

      // 2. Thick overlapping bull neck + armored gorget + heavy rhino skull + double horns + lateral Style A eyes
      part('head', 'torso', [...HEAD_PIVOT], [-16, 18, 0], [16, 66, 56], 'scale', ({
        clearBox,
        ellipsoid,
        placeLateralEyePair,
        point,
        sculptChain,
        superEllipsoid,
      }) => {
        // Thick muscular bull neck extending 10+ voxels backward into torso front shoulders (zero seam gap!)
        sculptChain(
          [
            { x: 0, y: 36.0, z: 8, rx: 13.6, ry: 13.4, rz: 6.4, p: 2.25 },
            { x: 0, y: 35.8, z: 16, rx: 12.8, ry: 12.2, rz: 6.2, p: 2.25 },
            { x: 0, y: 35.6, z: 24, rx: 11.4, ry: 10.8, rz: 5.8, p: 2.25 },
          ],
          hideShader,
          'scale',
        );

        // Interlocking neck gorget armor collar with subtle recessed violet seam
        for (const [zc, rx, ry, matKey] of [[16.5, 13.6, 12.8, 'forged_metal'], [22.0, 12.2, 11.4, 'stone']]) {
          superEllipsoid(0, 36.5, zc, rx, ry, 3.2, 2.35, (x, y, z, nx, ny, nz) => {
            if (y < 29.0) return null;
            if (zc === 16.5 && Math.abs(z - 16.5) <= 0.6 && y >= 34 && Math.abs(x) >= 8) {
              return runeShader(x, y, z);
            }
            if (y <= 30.8 || ny > 0.72) return { color: TONES.ironBevel, mat: 'iron' };
            return matKey === 'forged_metal'
              ? armorPlateShader(x, y, z, nx, ny, nz)
              : basaltPlateShader(x, y, z, nx, ny, nz);
          }, matKey);
        }

        // Broad heavy armored rhinoceros cranium (reaches |x| = 10 solidly behind eye orbit z = 34..36)
        superEllipsoid(0, 35.8, 32.0, 10.6, 9.4, 8.2, 2.35, (x, y, z, nx, ny, nz) => {
          if (y >= 39.5) return armorPlateShader(x, y, z, nx, ny, nz);
          return hideShader(x, y, z, nx, ny, nz);
        }, 'scale');

        // Plated cranial crest & brow dome above eyes (keeps x = 10..11 clear at y = 36..37!)
        superEllipsoid(0, 42.4, 30.5, 8.4, 4.2, 6.8, 2.35, (x, y, z, nx, ny, nz) => {
          if (ny > 0.62 || Math.abs(x) >= 7.2) return { color: TONES.ironBevel, mat: 'iron' };
          return armorPlateShader(x, y, z, nx, ny, nz);
        }, 'forged_metal');

        // Heavy tapering armored rhino muzzle & snout
        sculptChain(
          [
            { x: 0, y: 34.4, z: 34.5, rx: 9.0, ry: 7.4, rz: 5.2, p: 2.3 },
            { x: 0, y: 33.2, z: 40.5, rx: 7.6, ry: 6.2, rz: 4.8, p: 2.25 },
            { x: 0, y: 32.0, z: 45.2, rx: 5.8, ry: 4.9, rz: 3.8, p: 2.2 },
          ],
          (x, y, z, nx, ny, nz) => {
            if (y >= 35.5 && z <= 43) return basaltPlateShader(x, y, z, nx, ny, nz);
            return hideShader(x, y, z, nx, ny, nz);
          },
          'scale',
        );

        // Sealed heavy lower jaw / chin lip
        ellipsoid(0, 28.0, 39.0, 6.2, 3.0, 7.6, () => ({ color: TONES.hideShade, mat: 'scale' }), 'scale');

        // Flared carved rhinoceros nostrils on snout tip
        for (const s of [-1, 1]) {
          clearBox(s * 2, 32, 47, s * 3, 33, 49);
          point(s * 2, 32, 46, TONES.hideCrease, 'scale');
          point(s * 3, 32, 46, TONES.hideCrease, 'scale');
          point(s * 4, 33, 47, TONES.hideLit, 'scale');
        }

        // Cheek plate bosses seated cleanly behind eyes (z = 27..32)
        for (const s of [-1, 1]) {
          superEllipsoid(s * 9.8, 33.0, 29.5, 2.2, 4.2, 3.6, 2.25, armorPlateShader, 'forged_metal');
          point(s * 11, 34, 29, TONES.ironRivet, 'iron');
        }

        // Forged iron horn-base boss collar anchoring primary nasal horn
        superEllipsoid(0, 36.8, 43.2, 5.2, 2.6, 4.4, 2.35, () => ({ color: TONES.ironDark, mat: 'iron' }), 'iron');
        for (const s of [-1, 1]) {
          point(s * 5, 37, 43, TONES.ironRivet, 'iron');
          point(s * 4, 37, 46, TONES.ironRivet, 'iron');
        }

        // Colossal sweeping curved fluted primary nasal horn (`ashlar`)
        sculptChain(
          [
            { x: 0, y: 37.5, z: 43.8, rx: 4.3, ry: 4.1, rz: 4.3, p: 2.25 },
            { x: 0, y: 43.8, z: 47.6, rx: 3.5, ry: 3.3, rz: 3.6, p: 2.2 },
            { x: 0, y: 50.8, z: 50.2, rx: 2.6, ry: 2.5, rz: 2.8, p: 2.15 },
            { x: 0, y: 57.5, z: 51.2, rx: 1.8, ry: 1.8, rz: 2.0, p: 2.1 },
            { x: 0, y: 62.2, z: 50.4, rx: 1.15, ry: 1.2, rz: 1.25, p: 2.05 },
          ],
          flutedHornShader,
          'ashlar',
        );

        // Secondary curved brow horn (`ashlar`)
        sculptChain(
          [
            { x: 0, y: 42.2, z: 34.5, rx: 3.0, ry: 2.8, rz: 3.1, p: 2.25 },
            { x: 0, y: 47.2, z: 34.6, rx: 2.15, ry: 2.1, rz: 2.25, p: 2.15 },
            { x: 0, y: 51.6, z: 33.4, rx: 1.25, ry: 1.25, rz: 1.35, p: 2.1 },
          ],
          flutedHornShader,
          'ashlar',
        );

        // Swept-back cupped armored rhinoceros ears
        for (const s of [-1, 1]) {
          sculptChain(
            [
              { x: s * 7.8, y: 41.2, z: 26.8, rx: 2.2, ry: 2.4, rz: 2.1, p: 2.1 },
              { x: s * 10.6, y: 44.8, z: 25.0, rx: 1.8, ry: 2.4, rz: 1.8, p: 2.1 },
              { x: s * 12.2, y: 47.6, z: 24.0, rx: 1.2, ry: 1.6, rz: 1.3, p: 2.0 },
            ],
            (_x, y, z) => {
              if (z >= 25.2 && y <= 46.5) return { color: TONES.earInner, mat: 'fur' };
              return y >= 45.5 ? { color: TONES.ironBevel, mat: 'iron' } : { color: TONES.plateMain, mat: 'forged_metal' };
            },
            'forged_metal',
          );
        }

        // Keep anterior orbital sightline unobstructed for both Side +X and Front 3/4 views
        for (const s of [-1, 1]) {
          clearBox(s * 10, 35, 34, s * 13, 38, 41);
        }

        // Style A recessed blinkable golden-amber lateral eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        placeLateralEyePair(EYE_CFG);
      });

      // 3. Armored rhino tail ending in a faceted magnetite mace-tuft
      part('tail', 'torso', [0, 34, -36], [-8, 16, -50], [8, 40, -24], 'scale', ({
        ellipsoid,
        point,
        sculptChain,
        superEllipsoid,
      }) => {
        sculptChain(
          [
            { x: 0, y: 34.5, z: -31, rx: 3.4, ry: 3.2, rz: 3.4, p: 2.2 },
            { x: 0, y: 31.0, z: -38.5, rx: 2.5, ry: 2.4, rz: 2.5, p: 2.15 },
            { x: 0, y: 25.5, z: -42.5, rx: 2.1, ry: 2.1, rz: 2.1, p: 2.15 },
            { x: 0, y: 21.8, z: -43.5, rx: 2.2, ry: 2.2, rz: 2.2, p: 2.2 },
          ],
          hideShader,
          'scale',
        );
        // Faceted magnetite mace weight at tail tip
        superEllipsoid(0, 21.0, -44.2, 3.6, 3.6, 3.4, 2.5, (x, y, z, nx, ny, nz) => {
          if (Math.abs(y - 21) <= 0.5 && Math.abs(x) >= 2.8) return runeShader(x, y, z);
          if (Math.abs(nx) > 0.72 || Math.abs(ny) > 0.72) return { color: TONES.ironBevel, mat: 'iron' };
          return armorPlateShader(x, y, z, nx, ny, nz);
        }, 'forged_metal');
        ellipsoid(0, 21.0, -46.8, 1.5, 1.5, 1.4, () => TONES.ironRivet, 'iron');
        point(0, 21, -47, TONES.ironRivet, 'iron');
      });

      // 4. Four colossal armored pillar legs (`footStyle: 'rhino_pillar'`) grounded at y = 0..3
      const legs = [
        { id: 'FL', xHip: -13, zHip: 11, kneeZOff: 0.8, ankleZOff: 0.0, pawZOff: 1.0, front: true },
        { id: 'FR', xHip: 13, zHip: 11, kneeZOff: 0.8, ankleZOff: 0.0, pawZOff: 1.0, front: true },
        { id: 'BL', xHip: -13, zHip: -23, kneeZOff: -1.8, ankleZOff: -0.6, pawZOff: 0.8, front: false },
        { id: 'BR', xHip: 13, zHip: -23, kneeZOff: -1.8, ankleZOff: -0.6, pawZOff: 0.8, front: false },
      ];

      for (const leg of legs) {
        part(
          `leg_${leg.id}`,
          'torso',
          [leg.xHip, 26, leg.zHip],
          [leg.xHip - 8, 0, leg.zHip - 9],
          [leg.xHip + 8, 34, leg.zHip + 9],
          'scale',
          ({ sculptBeastLeg }) => {
            sculptBeastLeg({
              xHip: leg.xHip,
              zHip: leg.zHip,
              hipY: 26,
              kneeY: leg.front ? 14 : 15,
              ankleY: 6,
              kneeZOff: leg.kneeZOff,
              ankleZOff: leg.ankleZOff,
              pawZOff: leg.pawZOff,
              rHip: leg.front ? [5.8, 6.2] : [6.0, 6.4],
              rKnee: leg.front ? [4.6, 4.8] : [4.7, 4.9],
              rLower: [4.2, 4.4],
              rAnkle: [4.1, 4.2],
              padH: 3,
              padRx: 4.6,
              padRz: 5.0,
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
  name: '暗磁重甲犀',
  nameEn: 'Darkmagnet Armored Rhino',
  lore: '横行地底磁铁矿洞，鼻端巨角嗡鸣吸附碎铁即磁暴猛冲前兆，雷击逆转磁场弹开铁屑后重锤猛砸可断重铁角。',
  category: 'creature',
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
    'apex',
    'subterranean_gloom_cavern',
    'darkmagnet_armorrhino',
    'magnet_rhino',
    'colossal_megafauna',
  ],
  buildVisual,
});

export function createInstance(overrides = {}) {
  return {
    id: ASSET_ID,
    itemId: ASSET_ID,
    packId: PACK_ID,
    voxelSizeMeters: VS,
    sizeTier: 'colossal_megafauna',
    habitatZone: 'subterranean_gloom_cavern',
    threatTier: 'S',
    weaknessDamageType: 'thunder_bludgeoning',
    dietCategory: 'lithovore',
    trophicTier: 5,
    circadianHabit: 'subterranean_aseasonal',
    ...ASSET_ENTRY.createInstance(),
    ...overrides,
  };
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
