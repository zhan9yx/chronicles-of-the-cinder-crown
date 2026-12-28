/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_wind_sprite.js
 * Wave CR-03 clean rebuild using `mythicHumanoidRigKit.js` (`0.022m/v`).
 *
 * Asset: `cfam_wind_sprite_base` (风灵 / Wind Sprite)
 * Ethereal gale-born wind sprite (~0.76m tall x 0.80m wingspan):
 * - Upgraded from legacy 0.006m grid to crisp 0.022m micro-voxels while staying compact
 *   and fae-sized. Sculpted aerodynamic ivory-aqua spirit torso (`silk`/`glass`) with
 *   a glowing floating zephyr chest sigil (`emissive_rune` ID 18).
 * - Flowing sculpted wind-ribbon cyclone skirt swirling cleanly down to `y = 0..2` so
 *   `min.y === 0` and `rawPruned === 0` across both LOD0 and LOD1.
 * - Expressive wind-swept hair crest, blazing gale-cyan **Style B `eye_luminous` (ID 33)**
 *   eyes strictly decoupled from body `emissive_rune`, framed in crisp `eyelid_skin` (ID 31).
 * - Twin thick 2-3v translucent azure-silver gossamer gale wings (`wing_L`/`wing_R`,
 *   guaranteed 1 6-connected component at LOD0 & LOD1) with glowing wing-tip wind wisps.
 * - Live sockets: `hand.R`, `hand.L`, `back.high`, `head`. Honors all 4 `VARIANT_MATRIX` looks.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildMythicEntry,
  buildMythicHumanoidRig,
  computeForwardEyeSockets,
  createMythicExpressionSpec,
  evenLo,
  makeSegmentedShader,
  makeTone,
} from '../../shared/mythicHumanoidRigKit.js';

export const ASSET_ID = 'cfam_wind_sprite_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.022;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'silk',
  'glass',
  'skin_living',
  'brass',
  'emissive_rune',
  'eye_luminous',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['common', 'zephyr_guide']);
const FORMS = Object.freeze(['base', 'gilded_plume']);
const COATS = Object.freeze([null, 'oasis_mist']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'wind_sprite',
  rank: 'common',
  specialty: null,
  form: 'base',
  regional: null,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.5,
  nightGlow: 0.85,
  moodTint: true,
});
export const eyeProfile = EYE_PROFILE;

export const INTELLIGENCE_TIER = 'Medium';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  anatomicalPreset: 'gel',
  bendSign: 1,
  wingBind: 'spread',
  idle: 'perch',
  strideHz: 1.4,
  sway: 0.048,
  lateral: 0.030,
  counter: 0.052,
  wingLag: 0.34,
  tailLag: 0.44,
  crestLag: 0.24,
  breathHz: 0.52,
  breath: 0.002,
  curiosity: 0.58,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.28,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: 'nimble_stab',
  emergentActions: EMERGENT_PRIMITIVES,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'botanical_treant_mandrake',
  archetype: 'agile_biped',
  intelligenceTier: INTELLIGENCE_TIER,
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

const HEAD_PIVOT = Object.freeze([0, 24, 0]);
const HEAD_LO_RAW = Object.freeze([-10, 22, -8]);
const _HEAD_LO_CHECK = evenLo(HEAD_LO_RAW[2]); // -8 even -> zCornea 5 odd pairs [4, 5]

const EYE_CFG = Object.freeze({
  xStartAbs: 2,
  yEven: 26,
  zCornea: 5,
  widthX: 2,
  heightY: 2,
  depthZ: 2,
  eyeStyle: 'luminous',
  irisHex: 0x72f5ff,
  glintHex: 0xffffff,
  lidHex: 0x9fdce8,
  browHex: 0x4b9db8,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VOXEL_SIZE,
  xStartAbs: EYE_CFG.xStartAbs,
  yEven: EYE_CFG.yEven,
  zCornea: EYE_CFG.zCornea,
  widthX: EYE_CFG.widthX,
  heightY: EYE_CFG.heightY,
  eyeStyle: 'luminous',
  irisHex: EYE_CFG.irisHex,
  eyelidHex: EYE_CFG.lidHex,
  pupilShape: 'GlowingCore',
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMythicExpressionSpec({
  vs: VOXEL_SIZE,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#9fdce8',
  lashHex: '#4b9db8',
  lipHex: '#7ad8e8',
  backingHex: '#184458',
  eyeGlow01: 0.90,
  eyeGlowHex: '#72f5ff',
});
export const expressionSpec = EXPRESSION_SPEC;

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['pelvis']),
      at: Object.freeze([0, -12 * VS, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 2 * VS, 5 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, 4 * VS, -3 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, 0, -1 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([2 * VS, -3 * VS, 1 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([-2 * VS, -3 * VS, 1 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'head_top',
      bone: 'head',
      at: Object.freeze([0, 10 * VS, -1 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'wind_sprite',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'wind_sprite', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'wind_sprite', rank: 'common', specialty: null, form: 'gilded_plume', regional: null }),
    Object.freeze({ familyId: 'wind_sprite', rank: 'zephyr_guide', specialty: null, form: 'base', regional: 'oasis_mist' }),
    Object.freeze({ familyId: 'wind_sprite', rank: 'zephyr_guide', specialty: null, form: 'gilded_plume', regional: 'oasis_mist' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'wind_sprite',
  speciesId: 'wind_sprite',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  coveredCount: 4,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'wind_sprite', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Ivory-aqua gale-born wind sprite with thick translucent azure-silver wings, Style B luminous gale-cyan eyes, wind-swept hair crest, floating zephyr sigil, and swirling cyclone skirt.',
    }),
    Object.freeze({
      key: 'common_gilded_plume_plain',
      look: Object.freeze({ familyId: 'wind_sprite', rank: 'common', specialty: null, form: 'gilded_plume', regional: null }),
      structuralSummary: 'Gilded wind-plume crown crest and golden leading costal wing veins framing the translucent gale wings.',
    }),
    Object.freeze({
      key: 'zephyr_guide_base_oasis_mist',
      look: Object.freeze({ familyId: 'wind_sprite', rank: 'zephyr_guide', specialty: null, form: 'base', regional: 'oasis_mist' }),
      structuralSummary: 'Emerald-cerulean oasis-mist zephyr guide with spiraling twin mist ribbons and glowing aqua chest sigil.',
    }),
    Object.freeze({
      key: 'zephyr_guide_gilded_plume_oasis_mist',
      look: Object.freeze({ familyId: 'wind_sprite', rank: 'zephyr_guide', specialty: null, form: 'gilded_plume', regional: 'oasis_mist' }),
      structuralSummary: 'Full oasis-mist zephyr guide with gilded crown plumes, arched wind halo, and radiant gossamer wings.',
    }),
  ]),
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.044, -0.066, 0.022]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([-0.044, -0.066, 0.022]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0.0, 0.088, -0.066]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0.0, 0.22, -0.022]) }),
]);

const SPRITE_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.30, 0.30], ry: [-0.42, 0.42], rz: [-0.26, 0.26], bend: 0.44 }),
  torso: jointLimits('torso', false, { rx: [-0.26, 0.28], ry: [-0.38, 0.38], rz: [-0.22, 0.22], bend: 0.40 }),
  head: jointLimits('head', false, { rx: [-0.40, 0.44], ry: [-0.56, 0.56], rz: [-0.28, 0.28], bend: 0.62 }),
  arm_L_upper: jointLimits('shoulder', false, { rx: [-0.95, 0.72], ry: [-0.44, 0.44], rz: [-0.66, 0.36], bend: 0.90 }),
  arm_R_upper: jointLimits('shoulder', false, { rx: [-0.95, 0.72], ry: [-0.44, 0.44], rz: [-0.36, 0.66], bend: 0.90 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.10, 0.04], ry: [-0.24, 0.24], rz: [-0.18, 0.18], bend: 1.14 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.10, 0.04], ry: [-0.24, 0.24], rz: [-0.18, 0.18], bend: 1.14 }),
  wing_L: jointLimits('wing_L', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.85, 0.45], bend: 0.85 }),
  wing_R: jointLimits('wing_R', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.45, 0.85], bend: 0.85 }),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'wind_sprite',
    rank: rawLook.rank === 'zephyr_guide' ? 'zephyr_guide' : 'common',
    specialty: null,
    form: rawLook.form === 'gilded_plume' ? 'gilded_plume' : 'base',
    regional: rawLook.regional === 'oasis_mist' ? 'oasis_mist' : null,
  };
}

function makeShaders(isOasis, isGilded) {
  const skinLit = makeTone('plaster', isOasis ? 0xecfbfb : 0xf0fafc, 0.014);
  const skinMain = makeTone('plaster', isOasis ? 0xc6eef0 : 0xcfeef5, 0.016);
  const skinShade = makeTone('plaster', isOasis ? 0x8ccad4 : 0x96cedd, 0.016);

  const silkLit = makeTone('silk', isOasis ? 0xebfcfb : 0xf2faff, 0.014);
  const silkMain = makeTone('silk', isOasis ? 0x76e0d6 : 0x8adcf0, 0.016);
  const silkShade = makeTone('silk', isOasis ? 0x35969c : 0x3c94b8, 0.016);

  const glassLit = makeTone('metal', isOasis ? 0xbffbf6 : 0xcdf6ff, 0.014);
  const glassMain = makeTone('metal', isOasis ? 0x52c8d8 : 0x64bceb, 0.016);
  const glassDeep = makeTone('metal', isOasis ? 0x227894 : 0x2a76ad, 0.016);

  const goldLit = makeTone('metal', 0xfae494, 0.014);
  const goldMain = makeTone('metal', 0xd8b04c, 0.016);

  const runeCore = makeTone('ashlar', 0xe6ffff, 0.010);
  const runeGlow = makeTone('ashlar', isGilded ? 0xffe484 : 0x58eaff, 0.014);

  const mouthTint = makeTone('plaster', 0x7ec8da, 0.010);

  return {
    skin: makeSegmentedShader({
      lit: skinLit,
      main: skinMain,
      shade: skinShade,
      litThreshold: 0.30,
      shadeThreshold: -0.28,
      mat: 'skin_living',
    }),
    silk: makeSegmentedShader({
      lit: silkLit,
      main: silkMain,
      shade: silkShade,
      litThreshold: 0.32,
      shadeThreshold: -0.25,
      mat: 'silk',
    }),
    glass: makeSegmentedShader({
      lit: glassLit,
      main: glassMain,
      shade: glassDeep,
      litThreshold: 0.32,
      shadeThreshold: -0.25,
      mat: 'glass',
    }),
    gold: makeSegmentedShader({
      lit: goldLit,
      main: goldMain,
      shade: silkShade,
      litThreshold: 0.30,
      shadeThreshold: -0.35,
      mat: 'brass',
    }),
    rune: makeSegmentedShader({
      lit: runeCore,
      main: runeGlow,
      shade: runeGlow,
      litThreshold: 0.15,
      shadeThreshold: -0.60,
      mat: 'emissive_rune',
    }),
    hairWave: (x, y, z, nx, ny) => {
      const wave = Math.sin(y * 0.6 + z * 0.5 + Math.abs(x) * 0.35);
      if (wave > 0.35 || ny > 0.45) return { color: silkLit(x, y, z), mat: 'silk' };
      return { color: glassMain(x, y, z), mat: 'glass' };
    },
    mouthTint,
    silkLit,
    silkMain,
    glassLit,
    glassMain,
    glassDeep,
    goldLit,
    runeCore,
    runeGlow,
  };
}

export function buildVisual(ctx = {}) {
  const look = resolveLook(ctx.look ?? DEFAULT_LOOK);
  const isOasis = look.regional === 'oasis_mist';
  const isGilded = look.form === 'gilded_plume';
  const isGuide = look.rank === 'zephyr_guide';
  const sh = makeShaders(isOasis, isGilded);

  const handle = buildMythicHumanoidRig({
    id: ctx.id ?? ASSET_ID,
    voxelSizeMeters: Number.isFinite(ctx.voxelSizeMeters)
      ? ctx.voxelSizeMeters
      : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE),
    archetype: 'floating_ethereal',
    ctx,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: SPRITE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    socketSpecs: SOCKET_SPECS,
    sculpt(part) {
      // 1. FLOWING SCULPTED WIND-RIBBON CYCLONE SKIRT GROUNDED AT `y = 0..2` (`pelvis`)
      part('pelvis', 'root', [0, 12, 0], [-10, 0, -10], [10, 18, 10], 'silk', (h) => {
        // Tapered graceful helical vortex swirling smoothly down to grounded cloud-ring base at y = 0..2
        h.sculptChain(
          [
            { x: 0.0, y: 1.5, z: 0.0, rx: 4.4, ry: 1.6, rz: 4.2, p: 2.05 },
            { x: 0.9, y: 4.8, z: -0.5, rx: 3.2, ry: 2.2, rz: 3.2, p: 2.05 },
            { x: -0.7, y: 8.6, z: -0.4, rx: 3.6, ry: 2.4, rz: 3.3, p: 2.1 },
            { x: 0.0, y: 12.8, z: 0.0, rx: 4.6, ry: 2.8, rz: 3.9, p: 2.15 },
            { x: 0.0, y: 15.8, z: 0.0, rx: 3.0, ry: 2.0, rz: 2.7, p: 2.1 },
          ],
          (x, y, z) => {
            const ang = Math.atan2(z, x);
            const swirl = Math.sin(y * 0.55 + ang * 2.0);
            if (y <= 1) return { color: sh.glassMain(x, y, z), mat: 'glass' };
            if (swirl > 0.62) return { color: sh.runeGlow(x, y, z), mat: 'emissive_rune' };
            if (swirl > 0.25) return { color: sh.silkLit(x, y, z), mat: 'silk' };
            if (swirl < -0.35) return { color: sh.glassMain(x, y, z), mat: 'glass' };
            return { color: sh.silkMain(x, y, z), mat: 'silk' };
          },
          'silk',
        );
        // Solid flat 2-vox cyclone swirl footpad guaranteeing min.y === 0 at LOD0 & LOD1!
        h.cylinderY(0, 0, 1, 0, 4.4, 4.2, (x, y, z) => (Math.hypot(x, z) > 3.2 ? sh.glassLit(x, y, z) : sh.glassMain(x, y, z)), 'glass');

        // Layered sweeping outer ribbon petals around the waist (y = 8..15)
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 3.0, y: 13.6, z: 0.4, rx: 1.5, ry: 1.8, rz: 2.0, p: 2.15 },
              { x: s * 5.2, y: 10.0, z: -1.4, rx: 1.35, ry: 1.8, rz: 1.7, p: 2.1 },
              { x: s * 4.2, y: 6.4, z: -2.2, rx: 1.05, ry: 1.4, rz: 1.3, p: 2.05 },
            ],
            isGilded ? sh.gold : sh.silk,
            isGilded ? 'brass' : 'silk',
          );
          if (isGuide) {
            h.sculptChain(
              [
                { x: s * 4.2, y: 6.8, z: -2.0, rx: 1.1, ry: 1.2, rz: 1.2, p: 2.1 },
                { x: s * 5.4, y: 3.6, z: 0.6, rx: 1.05, ry: 1.2, rz: 1.05, p: 2.1 },
                { x: s * 4.0, y: 1.2, z: 1.0, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.05 },
              ],
              sh.rune,
              'emissive_rune',
            );
          }
        }
      });

      // 2. AERODYNAMIC IVORY-AQUA SPIRIT TORSO + FLOATING ZEPHYR CHEST SIGIL (`torso`)
      part('torso', 'pelvis', [0, 16, 0], [-8, 13, -6], [8, 25, 6], 'silk', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 15.2, z: 0.0, rx: 2.9, ry: 2.0, rz: 2.5, p: 2.0 },
            { x: 0, y: 18.0, z: 0.1, rx: 3.4, ry: 2.4, rz: 2.8, p: 2.0 },
            { x: 0, y: 21.0, z: 0.2, rx: 4.3, ry: 2.6, rz: 3.0, p: 2.05 },
            { x: 0, y: 23.0, z: 0.2, rx: 2.9, ry: 1.8, rz: 2.4, p: 2.0 },
          ],
          (x, y, z, nx, ny, nz) => (y >= 21.8 ? sh.skin(x, y, z, nx, ny, nz) : sh.silk(x, y, z, nx, ny, nz)),
          'silk',
        );
        // Rounded tapered rear spine hump eliminating LOD1 flat neg-Z torso end cap!
        h.sculptChain(
          [
            { x: 0, y: 16.5, z: -2.0, rx: 1.6, ry: 1.6, rz: 1.5, p: 2.0 },
            { x: 0, y: 19.8, z: -2.8, rx: 2.0, ry: 2.2, rz: 1.7, p: 2.0 },
            { x: 0, y: 22.0, z: -1.8, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.0 },
          ],
          sh.glass,
          'glass',
        );
        // Sculpted ivory collar ruff framing neck
        h.superEllipsoid(0, 22.0, 0.2, 4.5, 1.05, 2.9, 2.1, isGilded ? sh.gold : sh.glass, isGilded ? 'brass' : 'glass');

        // Glowing floating zephyr chest sigil (STRICTLY emissive_rune ID 18, decoupled from eye_luminous!)
        h.point(0, 21, 3, sh.runeCore, 'emissive_rune');
        h.box(-1, 18, 3, 1, 20, 3, sh.rune, 'emissive_rune');
        h.point(0, 19, 4, sh.runeCore, 'emissive_rune');
        h.point(0, 17, 3, sh.runeGlow, 'emissive_rune');
      });

      // 3. FAE HEAD, STYLE B `eye_luminous` (ID 33) EYES & WIND-SWEPT HAIR CREST (`head`)
      part('head', 'torso', HEAD_PIVOT, HEAD_LO_RAW, [10, 36, 8], 'skin_living', (h) => {
        // Soft rounded expressive fae spirit head seated firmly over torso top
        h.superEllipsoid(0, 26.8, 0.2, 5.2, 4.6, 4.6, 2.2, sh.skin, 'skin_living');
        // Smooth flat eye-plane recessed gently into rounded cheeks
        h.box(-4, 25, 2, 4, 29, 5, sh.skin, 'skin_living');
        // Delicate petite smile voxel strictly below eye frame
        h.point(0, 24, 5, sh.mouthTint, 'skin_living');

        // Pointed fae ears flanking temples
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 4.4, y: 26.5, z: -0.2, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.05 },
              { x: s * 7.2, y: 28.0, z: -1.8, rx: 0.9, ry: 0.95, rz: 1.0, p: 2.0 },
            ],
            sh.skin,
            'skin_living',
          );
        }

        // Expressive swept-back wind hair crest soaring upward & aft (y up to 34 = 0.748m!)
        h.superEllipsoid(0, 30.0, -0.8, 5.2, 2.6, 4.6, 2.15, sh.hairWave, 'silk');
        h.sculptChain(
          [
            { x: 0, y: 29.6, z: -2.2, rx: 4.0, ry: 2.6, rz: 2.6, p: 2.1 },
            { x: 0, y: 31.8, z: -4.4, rx: 2.8, ry: 2.2, rz: 2.4, p: 2.05 },
            { x: 0, y: 33.8, z: -6.4, rx: 1.5, ry: 1.4, rz: 1.6, p: 2.0 },
          ],
          sh.hairWave,
          'silk',
        );
        // Side wind-swept hair locks framing cheeks (keeps brow & eyes 100% open!)
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 4.2, y: 29.8, z: 0.2, rx: 1.5, ry: 1.6, rz: 2.0, p: 2.1 },
              { x: s * 5.2, y: 27.0, z: -3.4, rx: 1.4, ry: 1.6, rz: 1.8, p: 2.1 },
              { x: s * 4.6, y: 24.4, z: -4.8, rx: 1.1, ry: 1.2, rz: 1.3, p: 2.0 },
            ],
            sh.glass,
            'glass',
          );
        }

        // Optional gilded wind-plume crest & zephyr guide connected halo arc
        if (isGilded) {
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 2.2, y: 30.8, z: 1.2, rx: 1.1, ry: 1.2, rz: 1.1, p: 2.1 },
                { x: s * 5.2, y: 33.8, z: -1.4, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.05 },
              ],
              sh.gold,
              'brass',
            );
          }
        }
        if (isGuide) {
          h.sculptChain(
            [
              { x: -5.4, y: 31.2, z: -2.4, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.1 },
              { x: -3.2, y: 33.8, z: -2.6, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.1 },
              { x: 0.0, y: 34.6, z: -2.6, rx: 1.1, ry: 1.1, rz: 1.0, p: 2.1 },
              { x: 3.2, y: 33.8, z: -2.6, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.1 },
              { x: 5.4, y: 31.2, z: -2.4, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.1 },
            ],
            sh.rune,
            'emissive_rune',
          );
        }
        // Small wind-diadem rune crest on forehead above brows (decoupled from eyes)
        h.point(0, 30, 4, sh.runeCore, 'emissive_rune');

        // STYLE B blazing gale-cyan `eye_luminous` (ID 33) + soft sky-aqua `eyelid_skin` (ID 31)
        h.placeForwardEyePair(EYE_CFG);
        // Clear z=6 brow overhang & soften outer cheek corners so face reads luminous & delicate (no goggles!)
        h.clearBox(-4, 28, 6, 4, 28, 6);
        for (const s of [-1, 1]) {
          h.point(s * 4, 26, 5, sh.skin, 'skin_living');
          h.point(s * 4, 27, 5, sh.skin, 'skin_living');
          h.point(s * 4, 25, 5, sh.skin, 'skin_living');
        }
      });

      // 4. EXPRESSIVE SWEPT-OUT 2-SEGMENT SPIRIT ARMS WITH DELICATE WRIST WISPS (`arm_L_upper`/`lower`, `arm_R_upper`/`lower`)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const uLoX = s < 0 ? -9 : 1;
        const uHiX = s < 0 ? -1 : 9;
        part(`arm_${side}_upper`, 'torso', [s * 4, 21, 0], [uLoX, 16, -3], [uHiX, 24, 5], 'skin_living', (h) => {
          h.sculptChain(
            [
              { x: s * 3.4, y: 21.0, z: 0.4, rx: 1.65, ry: 1.6, rz: 1.6, p: 2.15 },
              { x: s * 6.0, y: 18.8, z: 1.2, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.15 },
            ],
            sh.skin,
            'skin_living',
          );
        });

        const fLoX = s < 0 ? -12 : 3;
        const fHiX = s < 0 ? -3 : 12;
        part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 6, 19, 1], [fLoX, 12, -2], [fHiX, 22, 7], 'skin_living', (h) => {
          h.sculptChain(
            [
              { x: s * 5.8, y: 19.2, z: 1.1, rx: 1.55, ry: 1.55, rz: 1.55, p: 2.15 },
              { x: s * 7.6, y: 16.0, z: 2.2, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.15 },
            ],
            sh.skin,
            'skin_living',
          );
          // Delicate translucent sleeve cuff + solidly joined luminous wind wisp at fingertips
          h.superEllipsoid(s * 6.8, 17.4, 1.8, 1.65, 1.5, 1.65, 2.2, sh.glass, 'glass');
          h.sculptChain(
            [
              { x: s * 7.6, y: 15.8, z: 2.6, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.1 },
              { x: s * 8.4, y: 14.8, z: 3.4, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.1 },
            ],
            sh.rune,
            'emissive_rune',
          );
        });
      }

      // 5. THICK 2-3v TRANSLUCENT AZURE-SILVER GOSSAMER GALE WINGS (`wing_L`, `wing_R`)
      // Span x = ±2..±19 (~0.84m wingspan!), 2-3 voxels thick in Z for guaranteed LOD0 & LOD1 survival!
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const wxLo = s < 0 ? -20 : 2;
        const wxHi = s < 0 ? -2 : 20;
        part(`wing_${side}`, 'torso', [s * 3, 21, -2], [wxLo, 10, -12], [wxHi, 34, 0], 'glass', (h) => {
          // Leading-edge costal spar (3v thick ivory-silver / gold vein for sweeping graceful silhouette!)
          h.sculptChain(
            [
              { x: s * 2.5, y: 21.0, z: -2.2, rx: 1.5, ry: 1.7, rz: 1.5, p: 2.15 },
              { x: s * 7.5, y: 25.0, z: -4.2, rx: 1.35, ry: 1.5, rz: 1.4, p: 2.15 },
              { x: s * 13.0, y: 29.2, z: -6.4, rx: 1.25, ry: 1.4, rz: 1.35, p: 2.1 },
              { x: s * 17.8, y: 31.6, z: -8.2, rx: 1.1, ry: 1.15, rz: 1.2, p: 2.05 },
            ],
            isGilded ? sh.gold : sh.silk,
            isGilded ? 'brass' : 'silk',
          );

          // Sculpted double-lobed gossamer wing membrane (2-3v thick along Z!)
          for (let xi = 3; xi <= 18; xi += 1) {
            const t = (xi - 3) / 15;
            const yTop = Math.round(22 + 11.0 * Math.pow(t, 0.70) - 2.6 * Math.max(0, t - 0.78) * 5);
            const lobe = Math.exp(-(((t - 0.36) / 0.26) ** 2)) * 9.0;
            const yBot = Math.round(18 + 8.5 * Math.pow(t, 1.32) - lobe);
            const zMid = Math.round(-2.6 - t * 5.8);
            const halfZ = t < 0.72 ? 1 : 0;
            for (let y = yBot; y <= yTop; y += 1) {
              const fy = (y - yBot) / Math.max(1, yTop - yBot);
              const isVein = Math.abs(fy - 0.58) < 0.05 && xi >= 5 && xi <= 15;
              const isTipWisp = (xi >= 17 && y >= yTop - 2) || (xi >= 9 && xi <= 10 && y === yBot);
              const isTrim = y >= yTop - 1 || y <= yBot + 1 || xi === 18;
              for (let dz = -halfZ; dz <= 1; dz += 1) {
                const gz = zMid + dz;
                if (isTipWisp && dz === 0) {
                  h.point(s * xi, y, gz, sh.runeCore, 'emissive_rune');
                } else if (isVein && dz === 1) {
                  h.point(s * xi, y, gz, sh.silkLit, 'silk');
                } else if (isTrim) {
                  h.point(s * xi, y, gz, isGilded && y >= yTop - 1 ? sh.goldLit : sh.silkLit, isGilded && y >= yTop - 1 ? 'brass' : 'silk');
                } else {
                  const col = fy > 0.7 ? sh.glassLit : (fy < 0.25 ? sh.glassDeep : sh.glassMain);
                  h.point(s * xi, y, gz, col, 'glass');
                }
              }
            }
          }
          // Slender luminous wing apex wind-wisp feather tip
          h.point(Math.round(s * 19), 29, -8, sh.runeCore, 'emissive_rune');
          h.point(Math.round(s * 19), 30, -8, sh.silkLit, 'silk');
          h.point(Math.round(s * 19), 29, -9, sh.runeGlow, 'emissive_rune');
        });
      }
    },
    extraAnimate(h, t, clip, actionT) {
      const pelvis = h.joints.pelvis;
      const wingL = h.joints.wing_L;
      const wingR = h.joints.wing_R;
      if (clip === 'idle' || clip === 'guard' || clip === 'alert') {
        // Keep grounded idle pelvis Y drift strictly <= 2mm while fluttering gossamer wings
        if (pelvis && pelvis.pivotLocal) {
          pelvis.position.y = pelvis.pivotLocal.y + 0.001 * Math.sin(t * 2.4);
          pelvis.object3D?.position?.set?.(pelvis.position.x, pelvis.position.y, pelvis.position.z);
        }
        const flutter = 0.14 * Math.sin(t * 3.8);
        if (wingL) wingL.rotation.z = -0.10 + flutter;
        if (wingR) wingR.rotation.z = 0.10 - flutter;
      } else if (clip === 'walk' || clip === 'run' || clip === 'prowl' || clip === 'backstep') {
        const rate = clip === 'run' ? 8.8 : 5.4;
        const flap = (clip === 'run' ? 0.36 : 0.24) * Math.sin(t * rate);
        if (wingL) wingL.rotation.z = -0.12 + flap;
        if (wingR) wingR.rotation.z = 0.12 - flap;
      } else if (clip === 'attack') {
        const u = Math.min(1, Math.max(0, actionT / 0.8));
        const env = Math.sin(u * Math.PI);
        if (wingL) wingL.rotation.z = -0.35 * env;
        if (wingR) wingR.rotation.z = 0.35 * env;
      }
    },
  });

  if (ctx.scope?.onDispose) {
    const rawDispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(rawDispose);
    handle.dispose = () => {
      cancel?.();
      rawDispose();
    };
  }
  handle.groundOffsetY = 0;
  handle.lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  handle.lodStep = handle.lodLevel >= 1 ? 2 : 1;
  return handle;
}

export const DEFAULT_BOUNDS = Object.freeze({
  width: 0.858,
  height: 0.792,
  depth: 0.33,
  min: Object.freeze({ x: -0.429, y: 0, z: -0.165 }),
  max: Object.freeze({ x: 0.429, y: 0.792, z: 0.165 }),
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'monster_hitbox',
    bounds: Object.freeze({ min: DEFAULT_BOUNDS.min, max: DEFAULT_BOUNDS.max }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ id: 'core_socket', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.066, z: 0.066 }) }),
  Object.freeze({ id: 'crown_socket', bone: 'head', offset: Object.freeze({ x: 0, y: 0.22, z: -0.022 }) }),
]);

const SPECIAL_MATERIAL_CHANNELS = Object.freeze([
  {
    channel: 'glass',
    parts: ['wing_L', 'wing_R', 'pelvis'],
    note: 'Translucent azure-silver gossamer gale wings and swirling cyclone wind-ribbon skirt',
  },
  {
    channel: 'emissive_rune',
    parts: ['torso', 'head', 'arm_L_lower', 'arm_R_lower', 'wing_L', 'wing_R', 'pelvis'],
    note: 'Floating zephyr chest sigil, wing-tip wind wisps, and breeze threads (decoupled from eye_luminous ID 33)',
  },
  {
    channel: 'eye_luminous',
    parts: ['head'],
    note: 'Style B blazing gale-cyan luminous eyes (ID 33) framed in eyelid_skin (ID 31)',
  },
]);

export function build(idOrCtx = ASSET_ID, ctx = {}) {
  if (idOrCtx && typeof idOrCtx === 'object') return buildVisual(idOrCtx);
  return buildVisual(ctx);
}

const _BASE_ENTRY = buildMythicEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '风灵',
  nameEn: 'Wind Sprite',
  lore: '形如微光羽灵的自然精灵，常随风穿梭林冠与峭壁，双翼如厚织流光纱翼，苍青星眸闪烁寒光，身下旋风化作绸缎裙摆。',
  category: 'creature',
  rigCategory: 'floating_ethereal',
  vs: VOXEL_SIZE,
  bounds: DEFAULT_BOUNDS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  socketSpecs: SOCKET_SPECS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  tags: [
    'creature',
    'fauna',
    'sprite',
    'wind_sprite',
    'floating_ethereal',
    'nature_spirit',
    'grove',
    'deep_forest',
    'cliff',
    'oasis',
  ],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ..._BASE_ENTRY,
  itemId: ITEM_ID,
  subCategory: 'nature_spirit',
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  colliders: COLLIDERS,
  motionFit: MOTION_FIT,
  specialMaterialChannels: SPECIAL_MATERIAL_CHANNELS,
  combatStats: Object.freeze({
    level: 1,
    maxHp: 14,
    ac: 14,
    speed: 13.5,
    abilities: Object.freeze({ STR: 3, DEX: 17, CON: 8, INT: 11, WIS: 13, CHA: 15 }),
    actions: Object.freeze(['breeze_tease', 'guiding_gust', 'wind_chime']),
    xpReward: 30,
  }),
  build,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function createInstance(ctx = {}) {
  return _BASE_ENTRY.createInstance(ctx);
}
