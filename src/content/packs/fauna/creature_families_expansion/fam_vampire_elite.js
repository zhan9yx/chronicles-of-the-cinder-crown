/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_vampire_elite.js
 * Wave CR-03 clean micro-voxel rebuild (`0.024m/v`) using `mythicHumanoidRigKit.js`.
 *
 * Asset: `cfam_vampire_elite` (吸血鬼绯红领主 / Vampire Crimson Lord Elite)
 * Grand crimson blood-archon vampire lord (~2.26m tall):
 * - Commanding V-taper gothic plate cuirass & layered antique-gold-trimmed pauldrons
 *   (`forged_metal`/`iron`/`brass`), central crimson royal tabard, and glowing blood-ruby
 *   chest medallion (`emissive_rune` ID 18 strictly on body & weapon ONLY).
 * - Billowing crimson-lined obsidian cloak (`cloak`) with smooth vertical drapery folds
 *   and sweeping bat-wing mantle fins (zero ribbed Venetian-blind planks!).
 * - Pale sovereign visage (`skin_living`) crowned by a horned gothic bone-and-gold diadem
 *   (`ashlar`/`brass`), housing **Style B blazing crimson-gold `eye_luminous` (ID 33) +
 *   `eyelid_skin` (ID 31)** eyes strictly decoupled from body `emissive_rune`.
 * - Dark runeblade with crimson rune core wielded in `arm_R_lower`, armored gothic greaves
 *   and pointed sabatons grounded flush at `y = 0..2`.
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
  buildMythicEntry,
  buildMythicHumanoidRig,
  computeForwardEyeSockets,
  createMythicExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../../shared/mythicHumanoidRigKit.js';

export const ASSET_ID = 'cfam_vampire_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.024;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'forged_metal',
  'iron',
  'brass',
  'silk',
  'fabric',
  'fur',
  'ashlar',
  'skin_living',
  'emissive_rune',
  'eye_luminous',
  'eyelid_skin',
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'humanoid',
  archetype: 'agile_biped',
  intelligenceTier: 'High',
  dignityTier: 'ApexRegal',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

const RANKS = Object.freeze(['elite', 'crimson_lord', 'blood_archon']);
const FORMS = Object.freeze(['base', 'bone_diadem']);
const COATS = Object.freeze([null, 'crypt_violet', 'ashen_noble']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'vampire',
  rank: 'elite',
  specialty: null,
  form: 'base',
  regional: null,
});

const ALL_COVERED_LOOKS = [];
const EXPLICIT_LOOKS = [];
for (const rank of RANKS) {
  for (const form of FORMS) {
    for (const regional of COATS) {
      const tuple = Object.freeze({
        familyId: 'vampire',
        rank,
        specialty: null,
        form,
        regional,
      });
      ALL_COVERED_LOOKS.push(tuple);
      if (!(rank === 'elite' && form === 'base' && regional === null)) {
        EXPLICIT_LOOKS.push(tuple);
      }
    }
  }
}

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'vampire',
  speciesId: 'vampire',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'vampire',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_charge',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.85,
  nightGlow: 0.68,
  moodTint: 'blood_crimson',
});

const HEAD_PIVOT = [0, 75, 1];
const EYE_SPEC = Object.freeze({
  xStartAbs: 2,
  yEven: 78,
  zCornea: 7,
  widthX: 2,
  heightY: 2,
  depthZ: 2,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  ...EYE_SPEC,
  eyeStyle: 'luminous',
  irisHex: 0xff5544,
  eyelidHex: 0x5c4e5e,
  pupilShape: 'VerticalSlit',
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMythicExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#5c4e5e',
  lashHex: '#181320',
  lipHex: '#742838',
  backingHex: '#1f1016',
  eyeGlow01: 0.92,
  eyeGlowHex: '#ff5544',
});
export const expressionSpec = EXPRESSION_SPEC;

export const INTELLIGENCE_TIER = 'High';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_PRIMITIVES,
  idle: 'guard',
  strideHz: 1.54,
  sway: 0.044,
  lateral: 0.018,
  counter: 0.082,
  tailLag: 0.56,
  crestLag: 0.18,
  breathHz: 0.36,
  breath: 0.002,
  curiosity: 0.18,
  windup: 0.36,
  strike: 0.17,
  recovery: 0.44,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -6 * VS, 2.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -6 * VS, 2.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 4 * VS, 8 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 4 * VS, 8 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, 14 * VS, -6 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, -2 * VS, -2 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -16 * VS, 3 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -16 * VS, 3 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.18, 0.22], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.28 }),
  torso: jointLimits('torso', false, { rx: [-0.18, 0.22], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.30 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.24, 0.36], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.42 }),
  head: jointLimits('head', false, { rx: [-0.28, 0.38], ry: [-0.44, 0.44], rz: [-0.2, 0.2], bend: 0.52 }),
  cloak: jointLimits('tail', false, { rx: [-0.16, 0.22], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.28 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.1, 0.72], ry: [-0.36, 0.36], rz: [-0.42, 0.28], bend: 1.1 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.1, 0.24], ry: [-0.2, 0.2], rz: [-0.16, 0.16], bend: 0.9 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.1, 0.72], ry: [-0.36, 0.36], rz: [-0.28, 0.42], bend: 1.1 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.1, 0.24], ry: [-0.2, 0.2], rz: [-0.16, 0.16], bend: 0.9 }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.58, 0.6], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.62 }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.72], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.72 }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.42 }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.58, 0.6], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.62 }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.72], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.72 }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.42 }),
});

const PAL = Object.freeze({
  plateLit: 0x463e58,
  plateMain: 0x262132,
  plateDark: 0x15111e,
  obsidianLit: 0x322a40,
  obsidianMain: 0x1c1726,
  obsidianDark: 0x110e18,
  violetLit: 0x62367c,
  violetMain: 0x3c1f50,
  violetDark: 0x221030,
  crimsonLit: 0xbc2238,
  crimsonMain: 0x861426,
  crimsonDark: 0x4a0a16,
  goldLit: 0xf4cc62,
  goldMain: 0xd4a238,
  goldShade: 0x8e641c,
  boneLit: 0xf4eee2,
  boneMain: 0xddd2be,
  boneShade: 0x9c907c,
  skinLit: 0xece3e0,
  skinMain: 0xdbd0ce,
  skinShade: 0xb2a5a6,
  ashenLit: 0xdcdbe4,
  ashenMain: 0xc8c5d2,
  ashenShade: 0x9e9aa8,
  hairDark: 0x1a1722,
  hairSilver: 0x363146,
  bladeDark: 0x2c2838,
  bladeEdge: 0x5c586e,
  rubyBright: 0xff7a66,
  rubyGlow: 0xff2844,
  rubyDeep: 0xbc0f2c,
  lipDark: 0x742838,
  fangIvory: 0xe2d8cc,
  irisHex: 0xff5544,
  glintHex: 0xfff2cc,
  lidHex: 0x5c4e5e,
  browHex: 0x181320,
});

const TONES = Object.freeze({
  plateLit: makeTone('metal', PAL.plateLit, 0.015),
  plateMain: makeTone('metal', PAL.plateMain, 0.015),
  plateDark: makeTone('metal', PAL.plateDark, 0.012),
  obsidianLit: makeTone('silk', PAL.obsidianLit, 0.015),
  obsidianMain: makeTone('silk', PAL.obsidianMain, 0.015),
  obsidianDark: makeTone('silk', PAL.obsidianDark, 0.012),
  violetLit: makeTone('silk', PAL.violetLit, 0.016),
  violetMain: makeTone('silk', PAL.violetMain, 0.016),
  violetDark: makeTone('silk', PAL.violetDark, 0.014),
  crimsonLit: makeTone('silk', PAL.crimsonLit, 0.016),
  crimsonMain: makeTone('silk', PAL.crimsonMain, 0.016),
  crimsonDark: makeTone('silk', PAL.crimsonDark, 0.014),
  goldLit: makeTone('metal', PAL.goldLit, 0.014),
  goldMain: makeTone('metal', PAL.goldMain, 0.016),
  goldShade: makeTone('metal', PAL.goldShade, 0.014),
  boneLit: makeTone('ashlar', PAL.boneLit, 0.012),
  boneMain: makeTone('ashlar', PAL.boneMain, 0.014),
  boneShade: makeTone('ashlar', PAL.boneShade, 0.014),
  skinLit: makeTone('plaster', PAL.skinLit, 0.010),
  skinMain: makeTone('plaster', PAL.skinMain, 0.012),
  skinShade: makeTone('plaster', PAL.skinShade, 0.012),
  ashenLit: makeTone('plaster', PAL.ashenLit, 0.010),
  ashenMain: makeTone('plaster', PAL.ashenMain, 0.012),
  ashenShade: makeTone('plaster', PAL.ashenShade, 0.012),
  hairDark: makeTone('fur', PAL.hairDark, 0.014),
  hairSilver: makeTone('fur', PAL.hairSilver, 0.014),
  bladeDark: makeTone('metal', PAL.bladeDark, 0.014),
  bladeEdge: makeTone('metal', PAL.bladeEdge, 0.014),
  rubyBright: makeTone('ashlar', PAL.rubyBright, 0.010),
  rubyGlow: makeTone('ashlar', PAL.rubyGlow, 0.010),
  rubyDeep: makeTone('ashlar', PAL.rubyDeep, 0.010),
  lipDark: makeTone('plaster', PAL.lipDark, 0.008),
  fangIvory: makeTone('ashlar', PAL.fangIvory, 0.008),
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.024, -0.36, 0.12]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([-0.024, -0.36, 0.12]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, 0.432, -0.216]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, 0.336, 0.0]) }),
]);

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'elite';
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = COATS.includes(raw.regional) ? raw.regional : null;
  return { familyId: 'vampire', rank, specialty: null, form, regional };
}

function buildVampireEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = (ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const look = normalizeLook(ctx.look);
  const isCrimsonLord = look.rank === 'crimson_lord';
  const isBloodArchon = look.rank === 'blood_archon';
  const isBoneDiadem = look.form === 'bone_diadem';
  const isCrypt = look.regional === 'crypt_violet';
  const isAshen = look.regional === 'ashen_noble';

  const plateShader = makeSegmentedShader({
    lit: () => TONES.plateLit,
    main: () => TONES.plateMain,
    shade: () => TONES.plateDark,
    litThreshold: 0.34,
    shadeThreshold: -0.26,
    mat: 'forged_metal',
  });

  const cloakShader = makeSegmentedShader({
    lit: () => (isCrypt ? TONES.violetLit : TONES.obsidianLit),
    main: () => (isCrypt ? TONES.violetMain : TONES.obsidianMain),
    shade: () => (isCrypt ? TONES.violetDark : TONES.obsidianDark),
    litThreshold: 0.32,
    shadeThreshold: -0.26,
    mat: 'silk',
  });

  const crimsonShader = makeSegmentedShader({
    lit: () => TONES.crimsonLit,
    main: () => TONES.crimsonMain,
    shade: () => TONES.crimsonDark,
    litThreshold: 0.30,
    shadeThreshold: -0.28,
    mat: 'silk',
  });

  const goldShader = makeSegmentedShader({
    lit: () => TONES.goldLit,
    main: () => TONES.goldMain,
    shade: () => TONES.goldShade,
    litThreshold: 0.30,
    shadeThreshold: -0.28,
    mat: 'forged_metal',
  });

  const boneShader = makeSegmentedShader({
    lit: () => TONES.boneLit,
    main: () => TONES.boneMain,
    shade: () => TONES.boneShade,
    litThreshold: 0.30,
    shadeThreshold: -0.26,
    mat: 'ashlar',
  });

  const skinShader = makeSegmentedShader({
    lit: () => (isAshen ? TONES.ashenLit : TONES.skinLit),
    main: () => (isAshen ? TONES.ashenMain : TONES.skinMain),
    shade: () => (isAshen ? TONES.ashenShade : TONES.skinShade),
    litThreshold: 0.34,
    shadeThreshold: -0.28,
    mat: 'skin_living',
  });

  const hairShader = makeSegmentedShader({
    lit: () => TONES.hairSilver,
    main: () => TONES.hairDark,
    shade: () => TONES.hairDark,
    litThreshold: 0.62,
    shadeThreshold: -0.22,
    mat: 'fur',
  });

  const handle = buildMythicHumanoidRig({
    id,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? motionFit,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    socketSpecs: SOCKET_SPECS,
    sculpt(part) {
      // 1. PELVIS: Armored hip tassets, gilded war-belt with blood-ruby clasp & royal crimson tabard banner
      part('pelvis', 'root', [0, 44, 0], [-14, 24, -10], [14, 52, 10], 'forged_metal', (h) => {
        h.superEllipsoid(0, 44, 0, 6.6, 5.0, 4.8, 2.35, plateShader, 'forged_metal');
        // Gilded waist belt & ruby buckle
        for (let y = 45; y <= 48; y += 1) {
          for (let deg = 0; deg < 360; deg += 7) {
            const rad = (deg * Math.PI) / 180;
            h.point(Math.round(Math.cos(rad) * 6.9), y, Math.round(Math.sin(rad) * 5.0), goldShader, 'brass');
          }
        }
        h.superEllipsoid(0, 46.5, 5.2, 2.0, 1.8, 1.0, 2.3, goldShader, 'brass');
        h.point(0, 46, 6, TONES.rubyGlow, 'emissive_rune');
        h.point(0, 47, 6, TONES.rubyBright, 'emissive_rune');
        // Sculpted flanking gothic war-coat armor tassets (y = 26..44)
        for (const sx of [-1, 1]) {
          for (let y = 26; y <= 44; y += 1) {
            const t = (44 - y) / 18;
            const xOut = Math.round(sx * (6.8 + t * 2.2));
            for (let z = -4; z <= 3; z += 1) {
              const isTrim = y <= 27 || z === -4 || z === 3;
              h.point(xOut, y, z, isTrim ? goldShader : cloakShader, isTrim ? 'brass' : 'silk');
              h.point(xOut - sx, y, z, crimsonShader, 'silk');
            }
          }
        }
        // Central royal crimson-and-gold front tabard banner (y = 26..44)
        for (let y = 26; y <= 44; y += 1) {
          const w = y <= 28 ? 2 : 3;
          for (let x = -w; x <= w; x += 1) {
            const isTrim = Math.abs(x) === w || y <= 27 || (Math.abs(x) === 0 && (y === 34 || y === 35));
            h.point(x, y, 4.8, isTrim ? goldShader : crimsonShader, isTrim ? 'brass' : 'silk');
            h.point(x, y, 3.8, crimsonShader, 'silk');
          }
        }
      });

      // 2. TORSO: Broad V-taper gothic cuirass, blood-ruby medallion, layered pauldrons & bat-wing high collar
      part('torso', 'pelvis', [0, 47, 0], [-18, 44, -13], [18, 81, 12], 'forged_metal', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 47.5,
          waistY: 54.0,
          chestY: 63.0,
          shoulderY: 67.5,
          zPelvis: 0,
          zWaist: 0.2,
          zChest: 1.0,
          zShoulder: 0.0,
          rPelvis: [6.2, 4.2, 4.4],
          rWaist: [5.0, 4.0, 3.8],
          rChest: [8.4, 5.8, 5.2],
          rShoulder: [9.8, 3.8, 4.4],
          shadeFn: (x, y, z, nx, ny, nz) => {
            const ax = Math.abs(x);
            if (z >= 2.2 && y >= 50 && y <= 67 && ax <= 3.6) {
              if (ax >= 2.8) return goldShader(x, y, z, nx, ny, nz);
              return crimsonShader(x, y, z, nx, ny, nz);
            }
            if (z >= 2.4 && y >= 51 && y <= 64 && ax >= 4.0 && ax <= 5.0 && y % 4 === 0) {
              return goldShader(x, y, z, nx, ny, nz);
            }
            return plateShader(x, y, z, nx, ny, nz);
          },
          beltShade: goldShader,
          beltMat: 'brass',
          mat: 'forged_metal',
        });

        // Ornate faceted blood-ruby chest medallion (`emissive_rune` ID 18 strictly on body!)
        const broochR = isBloodArchon ? 2.6 : 2.1;
        h.superEllipsoid(0, 62.5, 5.6, broochR + 0.9, broochR + 1.1, 1.3, 2.3, goldShader, 'brass');
        h.superEllipsoid(0, 62.5, 6.4, broochR - 0.3, broochR - 0.1, 1.0, 2.2, (x, y) => (Math.abs(x) <= 0.6 && Math.abs(y - 62.5) <= 0.8 ? TONES.rubyBright : TONES.rubyGlow), 'emissive_rune');
        if (isCrimsonLord || isBloodArchon) {
          h.point(-4, 62, 5.8, TONES.rubyGlow, 'emissive_rune');
          h.point(4, 62, 5.8, TONES.rubyGlow, 'emissive_rune');
        }

        // Broad layered gothic plate pauldrons with antique-gold bevels & swept shoulder fins
        for (const sx of [-1, 1]) {
          h.superEllipsoid(sx * 10.6, 66.2, 0.2, 4.4, 3.2, 4.8, 2.3, plateShader, 'forged_metal');
          h.superEllipsoid(sx * 11.4, 67.8, 0.2, 4.0, 1.4, 4.2, 2.35, goldShader, 'brass');
          h.sculptChain(
            [
              { x: sx * 12.2, y: 67.2, z: 0.0, rx: 1.8, ry: 1.5, rz: 1.8, p: 2.2 },
              { x: sx * 15.8, y: isBloodArchon ? 72.5 : 70.6, z: -1.4, rx: 1.1, ry: 1.1, rz: 1.2, p: 2.1 },
            ],
            isBloodArchon ? boneShader : goldShader,
            isBloodArchon ? 'ashlar' : 'brass',
          );
        }

        // Towering flared gothic bat-wing high collar framing head cleanly
        const collarTop = isBloodArchon ? 79 : isCrimsonLord ? 77 : 75;
        for (let y = 66; y <= collarTop; y += 1) {
          const t = (y - 66) / (collarTop - 66);
          const halfSpan = 6.2 + t * (isBloodArchon ? 6.8 : 5.4);
          for (let deg = 176; deg <= 364; deg += 5) {
            const rad = (deg * Math.PI) / 180;
            const cx = Math.round(Math.cos(rad) * halfSpan);
            const cz = Math.round(Math.sin(rad) * (5.6 + t * 3.0));
            if (cz > 1) continue;
            const notch = Math.cos(((deg - 270) * Math.PI) / 90) * 1.8;
            if (y > collarTop - 1.5 + notch) continue;
            const isRim = y >= collarTop - 1.2 + Math.floor(notch) || deg <= 190 || deg >= 350;
            h.point(cx, y, cz, isRim ? goldShader : crimsonShader, isRim ? 'brass' : 'silk');
            h.point(cx, y, cz - 1, isRim ? goldShader : cloakShader, isRim ? 'brass' : 'silk');
          }
        }
      });

      // 3. CLOAK: Billowing crimson-lined obsidian cloak & sweeping vampire-wing mantle (ZERO ribbed planks!)
      part('cloak', 'torso', [0, 65, -4], [-21, 7, -21], [21, 74, 0], 'silk', (h) => {
        // Thick dorsal armored clasp yoke overlapping torso solidly (`seamGap === 0`)
        h.superEllipsoid(0, 64.5, -4.4, 10.6, 3.6, 2.8, 2.25, cloakShader, 'silk');
        // Sweeping obsidian bat-wing mantle arches framing collar cleanly with thin gold leading rib
        for (const sx of [-1, 1]) {
          h.sculptChain(
            [
              { x: sx * 8.5, y: 65.5, z: -5.2, rx: 2.0, ry: 2.2, rz: 2.0, p: 2.15 },
              { x: sx * 13.5, y: 68.5, z: -8.6, rx: 1.6, ry: 2.0, rz: 1.9, p: 2.15 },
              { x: sx * 17.6, y: 65.5, z: -11.4, rx: 1.3, ry: 1.8, rz: 1.7, p: 2.15 },
            ],
            (x, y, z, nx, ny, nz) => (ny > 0.4 ? goldShader(x, y, z, nx, ny, nz) : cloakShader(x, y, z, nx, ny, nz)),
            'silk',
          );
          h.sculptChain(
            [
              { x: sx * 10.5, y: 61.5, z: -6.8, rx: 2.4, ry: 4.5, rz: 2.2, p: 2.2 },
              { x: sx * 14.6, y: 58.0, z: -9.8, rx: 2.0, ry: 5.5, rz: 2.0, p: 2.2 },
              { x: sx * 17.2, y: 54.0, z: -11.8, rx: 1.5, ry: 4.8, rz: 1.7, p: 2.2 },
            ],
            (x, y, z, nx, ny, nz) => (z > -9.2 ? crimsonShader(x, y, z, nx, ny, nz) : cloakShader(x, y, z, nx, ny, nz)),
            'silk',
          );
        }

        // Smooth continuous floor-length billowing cloak with vertical drapery flutes & scalloped gold hem
        for (let y = 9; y <= 65; y += 1) {
          const t = (65 - y) / 56;
          const halfW = 10.6 + t * 5.8;
          const zCurve = -5.6 - Math.sin(t * Math.PI * 0.55) * 9.8 - t * 2.2;
          for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
            const nx = x / Math.max(1, halfW);
            const scallop = Math.cos(nx * Math.PI * 3.0) * 2.2;
            if (y < 11.2 + scallop) continue;
            const flute = Math.sin(x * 0.48) * 1.15;
            const zOut = Math.round(zCurve - (1 - nx * nx) * 1.4 + flute);
            const isHem = y <= 12.6 + scallop || Math.abs(x) >= Math.floor(halfW);
            h.point(x, y, zOut - 1, isHem ? goldShader : cloakShader, isHem ? 'brass' : 'silk');
            h.point(x, y, zOut, isHem ? goldShader : crimsonShader, isHem ? 'brass' : 'silk');
          }
        }
      });

      // 4. NECK_0: Strong pale aristocratic neck with flared base/top tapers (zero LOD1 flat end caps!)
      part('neck_0', 'torso', [0, 69, 1], [-7, 65, -6], [7, 78, 7], 'skin_living', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 67.2, z: 0.2, rx: 4.3, ry: 2.4, rz: 4.2, p: 2.0 },
            { x: 0, y: 72.2, z: 0.8, rx: 2.2, ry: 2.5, rz: 2.4, p: 2.0 },
            { x: 0, y: 76.2, z: 1.0, rx: 3.5, ry: 2.2, rz: 3.6, p: 2.0 },
          ],
          skinShader,
          'skin_living',
        );
      });

      // 5. HEAD: Pale sovereign visage, Style B blazing `eye_luminous` (ID 33), fangs & horned gothic diadem crown
      part('head', 'neck_0', HEAD_PIVOT, [-12, 70, -10], [12, 95, 12], 'skin_living', (h) => {
        h.ellipsoid(0, 78.6, 2.0, 5.2, 6.0, 5.8, skinShader, 'skin_living');
        // Chiseled sovereign jaw & chin
        h.sculptChain(
          [
            { x: 0, y: 76.2, z: 2.6, rx: 3.8, ry: 2.4, rz: 3.8, p: 2.15 },
            { x: 0, y: 73.6, z: 3.6, rx: 2.4, ry: 1.8, rz: 2.6, p: 2.1 },
          ],
          skinShader,
          'skin_living',
        );
        // Sculpted nose ridge, subtle noble lips & tucked sharp ivory fangs (no buck teeth!)
        h.point(0, 77, 7.8, skinShader, 'skin_living');
        h.point(0, 76, 8.2, skinShader, 'skin_living');
        h.box(-2, 74, 6, 2, 74, 6, () => TONES.lipDark, 'skin_living');
        h.point(-1, 74, 7, TONES.lipDark, 'skin_living');
        h.point(0, 74, 7, TONES.lipDark, 'skin_living');
        h.point(1, 74, 7, TONES.lipDark, 'skin_living');
        h.point(-1, 73, 6, TONES.fangIvory, 'ashlar');
        h.point(1, 73, 6, TONES.fangIvory, 'ashlar');

        // Swept silver-streaked obsidian hair framing temples & nape
        h.ellipsoid(0, 81.8, 0.2, 5.6, 4.4, 5.8, hairShader, 'fur');
        h.sculptChain(
          [
            { x: 0, y: 79.0, z: -3.6, rx: 4.4, ry: 3.2, rz: 2.6, p: 2.15 },
            { x: 0, y: 73.0, z: -4.4, rx: 3.4, ry: 3.0, rz: 2.2, p: 2.15 },
          ],
          hairShader,
          'fur',
        );
        // Swept pointed aristocratic vampire ears
        for (const sx of [-1, 1]) {
          h.sculptChain(
            [
              { x: sx * 5.0, y: 79.0, z: 0.6, rx: 1.3, ry: 1.5, rz: 1.5, p: 2.1 },
              { x: sx * 8.6, y: 81.6, z: -1.8, rx: 0.9, ry: 0.95, rz: 1.0, p: 2.0 },
            ],
            skinShader,
            'skin_living',
          );
        }

        // Smooth contoured eye plane & Style B blazing crimson-gold `eye_luminous` (ID 33)
        h.ellipsoid(0, 78.8, 2.5, 4.9, 3.6, 4.9, skinShader, 'skin_living');
        h.placeForwardEyePair({
          ...EYE_SPEC,
          eyeStyle: 'luminous',
          irisHex: PAL.irisHex,
          glintHex: PAL.glintHex,
          lidHex: PAL.lidHex,
          browHex: PAL.browHex,
        });
        // Keep dark brow flush at zCornea so zOuter never occludes eyes asymmetrically at LOD1
        h.clearBox(-4, EYE_SPEC.yEven + 2, EYE_SPEC.zCornea + 1, 4, EYE_SPEC.yEven + 2, EYE_SPEC.zCornea + 1);

        // Horned gothic diadem crown: antique-gold circlet + bone-and-gold spires + ruby brow gem
        for (let deg = 0; deg < 360; deg += 9) {
          const rad = (deg * Math.PI) / 180;
          const x = Math.round(Math.cos(rad) * 5.8);
          const z = Math.round(1.4 + Math.sin(rad) * 5.8);
          h.box(x, 83, z, x, 84, z, goldShader, 'brass');
        }
        const centerTop = isBloodArchon ? 93 : isCrimsonLord ? 92 : 90;
        const spires = [
          { x: 0, z: 7.0, top: centerTop, gem: true },
          { x: -4, z: 5.5, top: centerTop - 3, gem: isBloodArchon },
          { x: 4, z: 5.5, top: centerTop - 3, gem: isBloodArchon },
          { x: -5.6, z: 1.2, top: centerTop - 4, gem: false },
          { x: 5.6, z: 1.2, top: centerTop - 4, gem: false },
        ];
        for (const sp of spires) {
          h.sculptChain(
            [
              { x: sp.x, y: 84, z: sp.z, rx: 1.25, ry: 1.4, rz: 1.2, p: 2.2 },
              { x: sp.x, y: sp.top, z: sp.z, rx: 0.75, ry: 1.0, rz: 0.8, p: 2.0 },
            ],
            (x, y, z, nx, ny, nz, t) => (t > 0.75 ? goldShader(x, y, z, nx, ny, nz) : boneShader(x, y, z, nx, ny, nz)),
            'ashlar',
          );
          if (sp.gem) {
            h.point(sp.x, 85, sp.z + 0.8, TONES.rubyGlow, 'emissive_rune');
            h.point(sp.x, 86, sp.z + 0.8, TONES.rubyBright, 'emissive_rune');
          }
        }
        // Sweeping horned bone diadem framing brow on `bone_diadem` & `blood_archon`
        if (isBoneDiadem || isBloodArchon) {
          for (const sx of [-1, 1]) {
            h.sculptChain(
              [
                { x: sx * 5.2, y: 84.0, z: 4.0, rx: 1.35, ry: 1.3, rz: 1.3, p: 2.15 },
                { x: sx * 8.6, y: 87.5, z: 4.8, rx: 1.15, ry: 1.1, rz: 1.1, p: 2.1 },
                { x: sx * 10.0, y: 91.8, z: 3.4, rx: 0.85, ry: 0.9, rz: 0.9, p: 2.0 },
              ],
              (x, y, z, nx, ny, nz, t) => (t > 0.78 ? goldShader(x, y, z, nx, ny, nz) : boneShader(x, y, z, nx, ny, nz)),
              'ashlar',
            );
          }
        }
      });

      // 6. ARMS: Armored gothic gauntlets, crimson velvet sleeves & dark runeblade in `arm_R_lower`
      for (const side of ['L', 'R']) {
        const sx = side === 'L' ? -1 : 1;
        const shX = sx * 11.2;
        const elX = sx * 12.8;
        part(
          `arm_${side}_upper`,
          'torso',
          [Math.round(shX), 64, 0],
          [sx < 0 ? -18 : 6, 48, -6],
          [sx < 0 ? -6 : 18, 69, 6],
          'forged_metal',
          (h) => {
            h.sculptChain(
              [
                { x: shX, y: 65.0, z: 0.0, rx: 3.2, ry: 3.2, rz: 3.2, p: 2.25 },
                { x: shX + sx * 1.0, y: 58.0, z: 0.6, rx: 2.6, ry: 2.8, rz: 2.6, p: 2.2 },
                { x: elX, y: 51.0, z: 1.2, rx: 2.4, ry: 2.4, rz: 2.4, p: 2.2 },
              ],
              (x, y, z, nx, ny, nz) => (y >= 58 ? plateShader(x, y, z, nx, ny, nz) : crimsonShader(x, y, z, nx, ny, nz)),
              'forged_metal',
            );
          },
        );

        const wieldsBlade = side === 'R';
        part(
          `arm_${side}_lower`,
          `arm_${side}_upper`,
          [Math.round(elX), 51, 1],
          [sx < 0 ? -19 : 7, 30, -6],
          [sx < 0 ? -7 : 21, wieldsBlade ? 60 : 54, wieldsBlade ? 26 : 10],
          'forged_metal',
          (h) => {
            h.sculptChain(
              [
                { x: elX, y: 51.5, z: 1.2, rx: 2.5, ry: 2.5, rz: 2.5, p: 2.25 },
                { x: elX, y: 44.0, z: 2.6, rx: 2.3, ry: 2.3, rz: 2.3, p: 2.25 },
                { x: elX, y: 38.0, z: 3.6, rx: 2.0, ry: 2.0, rz: 2.1, p: 2.2 },
              ],
              plateShader,
              'forged_metal',
            );
            // Gold-trimmed gothic vambrace cuff
            h.superEllipsoid(elX, 44.5, 2.6, 2.75, 1.4, 2.75, 2.35, goldShader, 'brass');
            // Armored gauntleted hand & clawed fingers
            h.superEllipsoid(elX, 35.6, 4.0, 1.8, 2.2, 1.9, 2.25, skinShader, 'skin_living');
            for (const dx of [-1.2, 0, 1.2]) {
              h.point(elX + dx, 33, 4.8, plateShader, 'forged_metal');
            }
            if (wieldsBlade) {
              // Dark gothic runeblade angled boldly forward & upward (1 solid 6-connected chain!)
              h.sculptChain(
                [
                  { x: elX, y: 35.6, z: 1.6, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.2 },
                  { x: elX, y: 35.6, z: 6.4, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.2 },
                ],
                goldShader,
                'brass',
              );
              h.point(elX, 35.6, 0.8, TONES.rubyGlow, 'emissive_rune');
              // Flared gothic bat-wing crossguard
              h.superEllipsoid(elX, 36.2, 7.2, 3.6, 1.5, 1.2, 2.3, goldShader, 'brass');
              // Solid beveled dark runeblade (min 1.35v+ thickness guarantees 1 component at LOD1!)
              h.sculptChain(
                [
                  { x: elX, y: 36.8, z: 8.2, rx: 1.5, ry: 1.9, rz: 1.9, p: 2.3 },
                  { x: elX + 0.8, y: 42.5, z: 14.5, rx: 1.4, ry: 1.8, rz: 1.8, p: 2.3 },
                  { x: elX + 1.4, y: 48.0, z: 20.0, rx: 1.35, ry: 1.65, rz: 1.65, p: 2.25 },
                  { x: elX + 2.0, y: 52.5, z: 24.0, rx: 1.15, ry: 1.35, rz: 1.35, p: 2.15 },
                ],
                (x, y, z, nx, ny, nz, t) => {
                  if (t > 0.14 && t < 0.78 && Math.abs(nx) < 0.5 && ny > -0.25) return TONES.rubyGlow;
                  if (Math.abs(ny) > 0.48) return TONES.bladeEdge;
                  return TONES.bladeDark;
                },
                'forged_metal',
              );
              // Re-stamp crisp glowing crimson rune line cleanly along blade core
              for (let s = 0; s <= 12; s += 1) {
                const u = s / 12;
                const bx = Math.round(elX + u * 1.5);
                const by = Math.round(37.5 + u * 11.5);
                const bz = Math.round(9.2 + u * 11.5);
                h.point(bx, by, bz, s % 3 === 0 ? TONES.rubyBright : TONES.rubyGlow, 'emissive_rune');
              }
            }
          },
        );
      }

      // 7. LEGS: Armored gothic thighs, gilded knee-plates, steel greaves & pointed sabatons flush at y = 0..2
      for (const side of ['L', 'R']) {
        const sx = side === 'L' ? -1 : 1;
        const hipX = sx * 4.5;
        const xLo = sx < 0 ? -10 : 0;
        const xHi = sx < 0 ? 0 : 10;

        part(`leg_${side}_upper`, 'pelvis', [Math.round(hipX), 42, 0], [xLo, 21, -6], [xHi, 46, 6], 'silk', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 43.0, z: 0.0, rx: 3.1, ry: 3.0, rz: 3.2, p: 2.25 },
              { x: hipX, y: 33.5, z: 0.8, rx: 2.8, ry: 2.8, rz: 2.9, p: 2.2 },
              { x: hipX, y: 24.0, z: 1.2, rx: 2.4, ry: 2.4, rz: 2.5, p: 2.2 },
            ],
            cloakShader,
            'silk',
          );
        });

        part(`leg_${side}_lower`, `leg_${side}_upper`, [Math.round(hipX), 24, 1], [xLo, 4, -6], [xHi, 27, 7], 'forged_metal', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 24.5, z: 1.2, rx: 2.5, ry: 2.5, rz: 2.6, p: 2.25 },
              { x: hipX, y: 15.0, z: 0.2, rx: 2.25, ry: 2.3, rz: 2.35, p: 2.25 },
              { x: hipX, y: 6.2, z: -0.4, rx: 2.1, ry: 2.1, rz: 2.2, p: 2.2 },
            ],
            plateShader,
            'forged_metal',
          );
          // Gold-trimmed gothic knee-poleyn & front shin ridge
          h.superEllipsoid(hipX, 23.0, 2.8, 2.35, 1.9, 1.5, 2.3, goldShader, 'brass');
          h.box(hipX, 9, 2, hipX, 20, 3, goldShader, 'brass');
        });

        part(`foot_${side}`, `leg_${side}_lower`, [Math.round(hipX), 6, 0], [xLo, 0, -5], [xHi, 9, 10], 'forged_metal', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 5.8, z: -0.2, rx: 2.1, ry: 2.0, rz: 2.1, p: 2.2 },
              { x: hipX, y: 2.4, z: 1.4, rx: 2.3, ry: 2.0, rz: 3.0, p: 2.2 },
            ],
            plateShader,
            'forged_metal',
          );
          h.cylinderY(hipX, 0, 2, 2.2, 2.4, 4.0, (x, y, z, nx, ny, nz) => (z >= 4.2 && y > 0 ? goldShader(x, y, z, nx, ny, nz) : plateShader(x, y, z, nx, ny, nz)), 'forged_metal');
          // Pointed armored sabaton toe cap flush at y = 0..2
          h.sculptChain(
            [
              { x: hipX, y: 1.0, z: 5.0, rx: 1.8, ry: 1.1, rz: 1.5, p: 2.15 },
              { x: hipX, y: 0.8, z: 7.4, rx: 1.1, ry: 0.9, rz: 1.1, p: 2.1 },
            ],
            goldShader,
            'brass',
          );
        });
      }
    },
  });

  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  if (handle.object3D?.userData) {
    handle.object3D.userData.voxelStats = handle.stats;
    handle.object3D.userData.familyLook = look;
  }
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.444, y: 0, z: -0.564 }),
  max: Object.freeze({ x: 0.444, y: 2.208, z: 0.564 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export function buildVisual(ctx = {}) {
  const handle = buildVampireEliteRig(ASSET_ID, ctx);
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildVisual(id);
  }
  return buildVampireEliteRig(id || ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const TAGS = Object.freeze(['creature', 'fauna', 'vampire', 'biped', 'elite', 'crimson_lord', 'crypt', 'ruin', 'cliff', 'town_village']);

const BASE_ENTRY = buildMythicEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '吸血鬼绯红领主',
  nameEn: 'Vampire Crimson Lord Elite',
  lore: '统御地穴古墓、废墟崖堡与暗夜村镇的高阶血族领主，身着华丽哥特式黑金红纹战袍与高耸蝠翼领口，胸佩暗红血晶胸针与鎏金护肩，身后垂曳宽大暗影大氅，冠戴骨冠并燃着发光绯红瞳孔。',
  category: 'creature',
  rigCategory: 'biped',
  vs: VS,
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
  tags: TAGS,
  buildVisual,
});

const VAMPIRE_ELITE_ARCHETYPE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: BASE_ENTRY.name,
  nameEn: BASE_ENTRY.nameEn,
  lore: BASE_ENTRY.lore,
  tags: [...TAGS],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VS,
  combatStats: {
    level: 10,
    maxHp: 132,
    ac: 17,
    speed: 10.2,
    abilities: { STR: 16, DEX: 18, CON: 16, INT: 16, WIS: 15, CHA: 20 },
    actions: ['attack_claw_r', 'attack_bite', 'special', 'roar'],
    xpReward: 700,
  },
  buildRigFn(materials, voxelSize = VS, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildVampireEliteRig(ASSET_ID, {
      lodLevel: 0,
      look: ALL_COVERED_LOOKS[idx],
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    rigHandle?.animate?.(elapsed, animState);
  },
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  tags: TAGS,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  colliders: COLLIDERS,
  motionFit,
  polymorphicInstance: VAMPIRE_ELITE_ARCHETYPE,
  creatureMeta: Object.freeze({
    ...BASE_ENTRY.creatureMeta,
    sizeTier: 'medium',
    plainNamingVerified: true,
    speciesId: 'vampire',
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'roar']),
  }),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
