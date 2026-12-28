/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_vampire_base.js
 * Wave CR-03 clean micro-voxel rebuild (`0.022m/v`) using `mythicHumanoidRigKit.js`.
 *
 * Asset: `cfam_vampire_base` (吸血鬼夜行眷族 / Vampire Nightthrall)
 * Aristocratic night-stalker vampire (~1.85m tall):
 * - Sleek non-boxy athletic silhouette in tailored obsidian & crimson-lined gothic tailcoat
 *   (`silk`/`fabric`) with sculpted flared high Victorian collar, ivory lace cravat,
 *   silver-framed ruby chest brooch (`emissive_rune` ID 18 on body ONLY), and split coattails.
 * - Pale sculpted aristocratic visage (`skin_living`) with swept-back raven widow's-peak hair
 *   (silver-streaked on veteran), pointed vampire ears, subtle ivory fangs (elongated on
 *   `feral_fangs`), and **Style B piercing crimson `eye_luminous` (ID 33) + `eyelid_skin`
 *   (ID 31)** eyes strictly decoupled from body `emissive_rune`.
 * - Flowing contoured crimson-lined cloak (`cloak`) hugging closely with vertical drapery folds
 *   (no stiff plank board), cuffed gothic boots (`foot_L`/`foot_R`) flush at `y = 0..2`, and
 *   sleek gothic rapier wielded by `veteran` looks.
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

export const ASSET_ID = 'cfam_vampire_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.022;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'silk',
  'fabric',
  'skin_living',
  'fur',
  'ashlar',
  'iron',
  'forged_metal',
  'brass',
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

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'feral_fangs']);
const COATS = Object.freeze([null, 'ashen_court']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'vampire',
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
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.85,
  nightGlow: 0.62,
  moodTint: 'blood_crimson',
});

const HEAD_PIVOT = [0, 67, 0];
const EYE_SPEC = Object.freeze({
  xStartAbs: 2,
  yEven: 72,
  zCornea: 5,
  widthX: 2,
  heightY: 2,
  depthZ: 2,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  ...EYE_SPEC,
  eyeStyle: 'luminous',
  irisHex: 0xff3b4a,
  eyelidHex: 0x625464,
  pupilShape: 'VerticalSlit',
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMythicExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#625464',
  lashHex: '#181322',
  lipHex: '#7a3444',
  backingHex: '#240c14',
  eyeGlow01: 0.88,
  eyeGlowHex: '#ff3b4a',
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
  idle: 'prowl',
  strideHz: 1.48,
  sway: 0.036,
  lateral: 0.018,
  counter: 0.08,
  tailLag: 0.42,
  crestLag: 0.24,
  breathHz: 0.44,
  breath: 0.002,
  curiosity: 0.28,
  windup: 0.26,
  strike: 0.14,
  recovery: 0.32,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -6 * VS, 1.8 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -6 * VS, 1.8 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 4 * VS, 6 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 4 * VS, 6 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, 12 * VS, -4.5 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, -2 * VS, -1.5 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -14 * VS, 3 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -14 * VS, 3 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'vampire',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'feral_fangs', regional: null }),
    Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'base', regional: 'ashen_court' }),
    Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'feral_fangs', regional: 'ashen_court' }),
  ]),
});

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
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Pale slender nocturnal vampire in tailored dark-obsidian and crimson high-collared tailcoat, silver-buckled waist sash, and flowing crimson-lined cloak.',
    }),
    Object.freeze({
      key: 'common_feral_fangs_plain',
      look: Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'feral_fangs', regional: null }),
      structuralSummary: 'Pronounced elongated ivory fangs, swept bat-like pointed ears, and lengthened dark claws over the nightthrall noble attire.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Silver-embroidered shoulder mantle, taller flared gothic collar, silver-streaked swept raven hair, and gothic rapier.',
    }),
    Object.freeze({
      key: 'veteran_feral_fangs_plain',
      look: Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'feral_fangs', regional: null }),
      structuralSummary: 'Veteran silver-embroidered high collar and rapier paired with pronounced feral fangs and elongated claws.',
    }),
    Object.freeze({
      key: 'common_base_ashen_court',
      look: Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'base', regional: 'ashen_court' }),
      structuralSummary: 'Crypt-court deep plum-slate doublet and ashen pale complexion on the base vampire frame.',
    }),
    Object.freeze({
      key: 'common_feral_fangs_ashen_court',
      look: Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'feral_fangs', regional: 'ashen_court' }),
      structuralSummary: 'Ashen crypt-court attire paired with elongated fangs and feral bat-tipped ears.',
    }),
    Object.freeze({
      key: 'veteran_base_ashen_court',
      look: Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'base', regional: 'ashen_court' }),
      structuralSummary: 'Veteran silver-trimmed plum-slate court mantle with high gothic collar and rapier.',
    }),
    Object.freeze({
      key: 'veteran_feral_fangs_ashen_court',
      look: Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'feral_fangs', regional: 'ashen_court' }),
      structuralSummary: 'Full veteran ashen-court silhouette with silver shoulder trim, high collar, rapier, and feral fangs.',
    }),
  ]),
});

const VAMPIRE_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.28, 0.3], ry: [-0.3, 0.3], rz: [-0.18, 0.18], bend: 0.36 }),
  torso: jointLimits('torso', false, { rx: [-0.26, 0.32], ry: [-0.34, 0.34], rz: [-0.2, 0.2], bend: 0.42 }),
  neck_0: jointLimits('neck', false, { rx: [-0.38, 0.42], ry: [-0.5, 0.5], rz: [-0.24, 0.24], bend: 0.56 }),
  head: jointLimits('head', false, { rx: [-0.4, 0.44], ry: [-0.56, 0.56], rz: [-0.24, 0.24], bend: 0.65 }),
  cloak: jointLimits('tail', false, { rx: [-0.16, 0.46], ry: [-0.28, 0.28], rz: [-0.2, 0.2], bend: 0.5 }),
  arm_L_upper: jointLimits('shoulder', false, { rx: [-1.42, 1.05], ry: [-0.52, 0.52], rz: [-0.75, 0.36], bend: 1.46 }),
  arm_R_upper: jointLimits('shoulder', false, { rx: [-1.42, 1.05], ry: [-0.52, 0.52], rz: [-0.36, 0.75], bend: 1.46 }),
  arm_L_lower: jointLimits('elbow', false, { rx: [-1.52, 0], ry: [-0.24, 0.24], rz: [-0.18, 0.18], bend: 1.54 }),
  arm_R_lower: jointLimits('elbow', false, { rx: [-1.52, 0], ry: [-0.24, 0.24], rz: [-0.18, 0.18], bend: 1.54 }),
  leg_L_upper: jointLimits('hip', false, { rx: [-1.2, 1.12], ry: [-0.28, 0.28], rz: [-0.26, 0.2], bend: 1.24 }),
  leg_R_upper: jointLimits('hip', false, { rx: [-1.2, 1.12], ry: [-0.28, 0.28], rz: [-0.2, 0.26], bend: 1.24 }),
  leg_L_lower: jointLimits('knee', false, { rx: [0, 1.54], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 1.56 }),
  leg_R_lower: jointLimits('knee', false, { rx: [0, 1.54], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 1.56 }),
  foot_L: jointLimits('ankle', false, { rx: [-0.88, 0.88], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.92 }),
  foot_R: jointLimits('ankle', false, { rx: [-0.88, 0.88], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.92 }),
});

const PAL = Object.freeze({
  coatLit: 0x363046,
  coatMain: 0x201c2b,
  coatDark: 0x13111c,
  crimsonLit: 0xbc2840,
  crimsonMain: 0x86182c,
  crimsonDark: 0x4e0e1b,
  plumLit: 0x6e3a74,
  plumMain: 0x48224e,
  plumDark: 0x29132e,
  skinLit: 0xebe3e5,
  skinMain: 0xd9ced2,
  skinShade: 0xb0a0aa,
  ashLit: 0xd8d7e0,
  ashMain: 0xc2c0cc,
  ashShade: 0x9896a4,
  laceLit: 0xf0eae2,
  laceShade: 0xc7beb2,
  hairDark: 0x151220,
  hairLit: 0x2c263c,
  hairSilver: 0x9fa9ba,
  silverLit: 0xe0e8f2,
  silverMain: 0xabb6c6,
  silverDark: 0x6e788a,
  steelBlade: 0xb8c4d4,
  bootLit: 0x382d3a,
  bootMain: 0x201a24,
  bootDark: 0x141018,
  rubyGlow: 0xff2b52,
  rubyDeep: 0xc01234,
  lipDark: 0x7a3444,
  fangIvory: 0xe2dad0,
  clawDark: 0x261d26,
  irisHex: 0xff3b4a,
  glintHex: 0xffd8dc,
  lidHex: 0x625464,
  browHex: 0x181322,
});

const TONES = Object.freeze({
  coatLit: makeTone('silk', PAL.coatLit, 0.015),
  coatMain: makeTone('silk', PAL.coatMain, 0.015),
  coatDark: makeTone('silk', PAL.coatDark, 0.012),
  crimsonLit: makeTone('silk', PAL.crimsonLit, 0.016),
  crimsonMain: makeTone('silk', PAL.crimsonMain, 0.016),
  crimsonDark: makeTone('silk', PAL.crimsonDark, 0.014),
  plumLit: makeTone('silk', PAL.plumLit, 0.016),
  plumMain: makeTone('silk', PAL.plumMain, 0.016),
  plumDark: makeTone('silk', PAL.plumDark, 0.014),
  skinLit: makeTone('plaster', PAL.skinLit, 0.010),
  skinMain: makeTone('plaster', PAL.skinMain, 0.012),
  skinShade: makeTone('plaster', PAL.skinShade, 0.012),
  ashLit: makeTone('plaster', PAL.ashLit, 0.010),
  ashMain: makeTone('plaster', PAL.ashMain, 0.012),
  ashShade: makeTone('plaster', PAL.ashShade, 0.012),
  laceLit: makeTone('silk', PAL.laceLit, 0.012),
  laceShade: makeTone('silk', PAL.laceShade, 0.012),
  hairDark: makeTone('fur', PAL.hairDark, 0.014),
  hairLit: makeTone('fur', PAL.hairLit, 0.014),
  hairSilver: makeTone('fur', PAL.hairSilver, 0.014),
  silverLit: makeTone('metal', PAL.silverLit, 0.012),
  silverMain: makeTone('metal', PAL.silverMain, 0.014),
  silverDark: makeTone('metal', PAL.silverDark, 0.014),
  steelBlade: makeTone('metal', PAL.steelBlade, 0.012),
  bootLit: makeTone('timber', PAL.bootLit, 0.014),
  bootMain: makeTone('timber', PAL.bootMain, 0.014),
  bootDark: makeTone('timber', PAL.bootDark, 0.012),
  rubyGlow: makeTone('ashlar', PAL.rubyGlow, 0.010),
  rubyDeep: makeTone('ashlar', PAL.rubyDeep, 0.010),
  lipDark: makeTone('plaster', PAL.lipDark, 0.008),
  fangIvory: makeTone('ashlar', PAL.fangIvory, 0.008),
  clawDark: makeTone('ashlar', PAL.clawDark, 0.010),
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.0, -0.286, 0.066]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([0.0, -0.286, 0.066]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0.0, 0.374, -0.132]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0.0, 0.264, 0.0]) }),
]);

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'vampire',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'feral_fangs' ? 'feral_fangs' : 'base',
    regional: rawLook.regional === 'ashen_court' ? 'ashen_court' : null,
  };
}

export function buildVampireBaseRig(id = ASSET_ID, ctx = {}) {
  const isCtx = id && typeof id === 'object';
  const resolvedId = isCtx ? ASSET_ID : (id || ASSET_ID);
  const resolvedCtx = isCtx ? id : ctx;
  const look = resolveLook(resolvedCtx.look);
  const isVeteran = look.rank === 'veteran';
  const isFeral = look.form === 'feral_fangs';
  const isAshen = look.regional === 'ashen_court';

  const coatShader = makeSegmentedShader({
    lit: () => TONES.coatLit,
    main: () => TONES.coatMain,
    shade: () => TONES.coatDark,
    litThreshold: 0.34,
    shadeThreshold: -0.26,
    mat: 'silk',
  });

  const accentShader = makeSegmentedShader({
    lit: () => (isAshen ? TONES.plumLit : TONES.crimsonLit),
    main: () => (isAshen ? TONES.plumMain : TONES.crimsonMain),
    shade: () => (isAshen ? TONES.plumDark : TONES.crimsonDark),
    litThreshold: 0.30,
    shadeThreshold: -0.26,
    mat: 'silk',
  });

  const skinShader = makeSegmentedShader({
    lit: () => (isAshen ? TONES.ashLit : TONES.skinLit),
    main: () => (isAshen ? TONES.ashMain : TONES.skinMain),
    shade: () => (isAshen ? TONES.ashShade : TONES.skinShade),
    litThreshold: 0.34,
    shadeThreshold: -0.28,
    mat: 'skin_living',
  });

  const laceShader = makeSegmentedShader({
    lit: () => TONES.laceLit,
    main: () => TONES.laceLit,
    shade: () => TONES.laceShade,
    litThreshold: 0.25,
    shadeThreshold: -0.22,
    mat: 'fabric',
  });

  const silverShader = makeSegmentedShader({
    lit: () => TONES.silverLit,
    main: () => TONES.silverMain,
    shade: () => TONES.silverDark,
    litThreshold: 0.32,
    shadeThreshold: -0.28,
    mat: 'iron',
  });

  const bootShader = makeSegmentedShader({
    lit: () => TONES.bootLit,
    main: () => TONES.bootMain,
    shade: () => TONES.bootDark,
    litThreshold: 0.34,
    shadeThreshold: -0.26,
    mat: 'fur',
  });

  const hairShader = makeSegmentedShader({
    lit: () => TONES.hairLit,
    main: () => TONES.hairDark,
    shade: () => TONES.hairDark,
    litThreshold: 0.34,
    shadeThreshold: -0.22,
    mat: 'fur',
  });

  const handle = buildMythicHumanoidRig({
    id: resolvedId,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx: resolvedCtx,
    motionProfile: MOTION_PROFILE,
    motionFit: resolvedCtx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: VAMPIRE_JOINT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    socketSpecs: SOCKET_SPECS,
    sculpt(part) {
      // 1. PELVIS: Athletic tailored hips, silver-buckled crimson sash & flared split gothic coattails
      part('pelvis', 'root', [0, 39, 0], [-11, 24, -8], [11, 46, 8], 'silk', (h) => {
        h.superEllipsoid(0, 39, 0, 5.4, 4.4, 4.0, 2.35, coatShader, 'silk');
        // Crimson waist sash with silver filigree buckle & ruby center gem (`emissive_rune` on body ONLY)
        for (let y = 41; y <= 43; y += 1) {
          for (let deg = 0; deg < 360; deg += 7) {
            const rad = (deg * Math.PI) / 180;
            h.point(Math.round(Math.cos(rad) * 5.6), y, Math.round(Math.sin(rad) * 4.2), accentShader, 'silk');
          }
        }
        h.superEllipsoid(0, 42, 4.4, 1.8, 1.4, 0.9, 2.3, silverShader, 'iron');
        h.point(0, 42, 5, TONES.rubyGlow, 'emissive_rune');
        // Dramatic tailored split coattails flaring smoothly over thighs (front split V + rear riding vent)
        for (let y = 26; y <= 40; y += 1) {
          const t = (40 - y) / 14;
          const rx = 5.6 + t * 2.0;
          const rzF = 4.0 + t * 0.8;
          const rzB = 4.2 + t * 1.4;
          for (let deg = 0; deg < 360; deg += 7) {
            const rad = (deg * Math.PI) / 180;
            const c = Math.cos(rad);
            const s = Math.sin(rad);
            const x = Math.round(c * rx);
            const z = Math.round(s * (s >= 0 ? rzF : rzB));
            const frontGap = 1.6 + t * 2.8;
            if (s > 0.2 && Math.abs(x) < frontGap) continue;
            if (s < -0.7 && y < 33 && Math.abs(x) < 1.1) continue;
            const isTrim = y <= 27 || (s > 0.2 && Math.abs(Math.abs(x) - frontGap) <= 0.9);
            const shade = isTrim ? silverShader : coatShader;
            h.point(x, y, z, shade, isTrim ? 'iron' : 'silk', c, 0, s);
            // Rich crimson velvet inner tailcoat lining
            const ix = Math.round(c * (rx - 1.0));
            const iz = Math.round(s * ((s >= 0 ? rzF : rzB) - 1.0));
            h.point(ix, y, iz, accentShader, 'silk', c, 0, s);
          }
        }
      });

      // 2. TORSO: Tailored V-taper gothic waistcoat/tailcoat, ivory lace cravat, ruby brooch & flared Victorian collar
      part('torso', 'pelvis', [0, 42, 0], [-13, 39, -9], [13, 71, 9], 'silk', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 42.5,
          waistY: 48.0,
          chestY: 56.0,
          shoulderY: 60.5,
          zPelvis: 0,
          zWaist: 0.2,
          zChest: 0.8,
          zShoulder: 0.0,
          rPelvis: [5.2, 3.6, 3.8],
          rWaist: [4.4, 3.6, 3.4],
          rChest: [6.8, 5.0, 4.4],
          rShoulder: [7.8, 3.4, 3.8],
          shadeFn: (x, y, z, nx, ny, nz) => {
            const ax = Math.abs(x);
            const vW = y >= 51 ? Math.min(2.6, (y - 50) * 0.24) : -1;
            if (z >= 2.2 && y >= 52 && y <= 61 && ax <= vW) {
              return laceShader(x, y, z, nx, ny, nz);
            }
            if (z >= 2.0 && y >= 51 && y <= 61 && ax > vW && ax <= vW + 1.5) {
              return accentShader(x, y, z, nx, ny, nz);
            }
            if (z >= 2.4 && y >= 44 && y <= 52 && ax <= 2.4) {
              return accentShader(x, y, z, nx, ny, nz);
            }
            return coatShader(x, y, z, nx, ny, nz);
          },
          beltShade: accentShader,
          beltMat: 'silk',
          mat: 'silk',
        });

        // Sculpted lace cravat ruff & silver-framed ruby brooch (`emissive_rune` on body ONLY)
        h.superEllipsoid(0, 56.5, 4.8, 2.0, 3.2, 1.1, 2.2, laceShader, 'fabric');
        h.superEllipsoid(0, 57.5, 5.4, 1.2, 1.4, 0.8, 2.3, silverShader, 'iron');
        h.point(0, 57, 6, TONES.rubyGlow, 'emissive_rune');
        h.point(0, 58, 6, TONES.rubyDeep, 'emissive_rune');

        // Crisp double-breasted silver coat buttons flush into contoured chest/waist surface
        h.point(-2, 46, 3.0, silverShader, 'iron');
        h.point(2, 46, 3.0, silverShader, 'iron');
        h.point(-2, 49, 3.2, silverShader, 'iron');
        h.point(2, 49, 3.2, silverShader, 'iron');
        h.point(-2, 52, 3.8, silverShader, 'iron');
        h.point(2, 52, 3.8, silverShader, 'iron');

        // Broad tailored shoulder mantle caps (silver-edged on veteran)
        for (const sx of [-1, 1]) {
          h.superEllipsoid(sx * 7.6, 59.8, 0.0, 3.0, 2.4, 3.6, 2.25, isVeteran ? silverShader : coatShader, isVeteran ? 'iron' : 'silk');
          if (isVeteran) {
            h.superEllipsoid(sx * 8.4, 60.8, 0.0, 2.2, 1.1, 2.6, 2.2, accentShader, 'silk');
          }
        }

        // Dramatic flared high Victorian gothic collar sweeping up behind neck (obsidian outside, crimson inside)
        const collarTop = isVeteran ? 69 : 67;
        for (let y = 59; y <= collarTop; y += 1) {
          const t = (y - 59) / (collarTop - 59);
          const rx = 5.4 + t * 2.8;
          const rzB = 4.2 + t * 2.2;
          for (let deg = 180; deg <= 360; deg += 3) {
            const rad = (deg * Math.PI) / 180;
            const cx = Math.round(Math.cos(rad) * rx);
            const cz = Math.round(Math.sin(rad) * rzB);
            if (cz > 1) continue;
            const peak = Math.cos(((deg - 270) * Math.PI) / 90) * 1.2;
            if (y > collarTop - 1.2 + peak) continue;
            const isRim = y >= collarTop - 1 + Math.floor(peak) || deg <= 192 || deg >= 348;
            h.point(cx, y, cz, isRim ? silverShader : accentShader, isRim ? 'iron' : 'silk');
            h.point(cx, y, cz - 1, isRim ? silverShader : coatShader, isRim ? 'iron' : 'silk');
          }
        }
        // Solid nape collar anchor uniting collar base cleanly with upper back
        h.superEllipsoid(0, 60.2, -3.2, 5.2, 2.0, 2.2, 2.2, coatShader, 'silk');
      });

      // 3. CLOAK: Contoured flowing gothic cape draping naturally from shoulder yoke (NO diving-board plank!)
      part('cloak', 'torso', [0, 59, -3], [-12, 18, -14], [12, 62, 1], 'silk', (h) => {
        // Thick dorsal clasp yoke overlapping torso cleanly (`seamGap === 0`)
        h.superEllipsoid(0, 58.8, -3.2, 7.6, 2.8, 2.4, 2.25, coatShader, 'silk');
        for (let y = 20; y <= 59; y += 1) {
          const t = (59 - y) / 39;
          const halfW = 7.4 + t * 3.2;
          const zCurve = -4.2 - Math.sin(t * Math.PI * 0.52) * 5.2 - t * 1.4;
          for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
            const nx = x / Math.max(1, halfW);
            const scallop = Math.cos(nx * Math.PI * 2.5) * 1.8;
            if (y < 21.8 + scallop) continue;
            const flute = Math.sin(x * 0.65 + t * 0.6) * 0.75;
            const zOut = Math.round(zCurve - (1 - nx * nx) * 0.8 + flute);
            const isHem = y <= 23.0 + scallop;
            const isEdge = Math.abs(x) >= Math.floor(halfW);
            const outerShade = isHem ? (isVeteran ? silverShader : accentShader) : coatShader;
            h.point(x, y, zOut - 1, outerShade, isHem && isVeteran ? 'iron' : 'silk');
            h.point(x, y, zOut, isEdge ? coatShader : accentShader, 'silk');
          }
        }
      });

      // 4. NECK_0: Slender pale aristocratic neck with flared collar/chin tapers (zero LOD1 flat end caps!)
      part('neck_0', 'torso', [0, 62, 0], [-6, 58, -6], [6, 70, 7], 'skin_living', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 60.0, z: 0.4, rx: 4.1, ry: 2.3, rz: 4.2, p: 2.0 },
            { x: 0, y: 64.5, z: 0.2, rx: 2.0, ry: 2.4, rz: 2.1, p: 2.0 },
            { x: 0, y: 68.4, z: 0.8, rx: 3.4, ry: 2.2, rz: 3.6, p: 2.0 },
          ],
          skinShader,
          'skin_living',
        );
      });

      // 5. HEAD: Pale aristocratic oval face, swept widow's-peak hair, pointed ears, fangs & Style B eye_luminous
      part('head', 'neck_0', HEAD_PIVOT, [-10, 62, -10], [10, 84, 10], 'skin_living', (h) => {
        h.ellipsoid(0, 71.2, 1.2, 4.6, 5.4, 5.2, skinShader, 'skin_living');
        // Tapered aristocratic jaw & chin
        h.sculptChain(
          [
            { x: 0, y: 69.2, z: 2.0, rx: 3.4, ry: 2.2, rz: 3.4, p: 2.1 },
            { x: 0, y: 66.8, z: 3.0, rx: 2.1, ry: 1.5, rz: 2.2, p: 2.1 },
          ],
          skinShader,
          'skin_living',
        );
        // Defined aquiline nose ridge
        h.point(0, 71, 6.4, skinShader, 'skin_living');
        h.point(0, 70, 6.8, skinShader, 'skin_living');
        // Subtle refined plum-crimson lips + natural tucked ivory fangs (elongated on `feral_fangs`!)
        h.box(-1, 68, 5, 1, 68, 5, () => TONES.lipDark, 'skin_living');
        h.point(-1, 67, 5, TONES.fangIvory, 'ashlar');
        h.point(1, 67, 5, TONES.fangIvory, 'ashlar');
        if (isFeral) {
          h.point(-1, 66, 5, TONES.fangIvory, 'ashlar');
          h.point(1, 66, 5, TONES.fangIvory, 'ashlar');
        }

        // Sleek swept-back raven widow's-peak hair hugging crown & nape cleanly (NO beehive dome!)
        h.ellipsoid(0, 74.6, -0.4, 5.0, 4.0, 5.2, (x, y, z, nx, ny, nz) => {
          if (isVeteran && Math.abs(x) >= 3 && y >= 73 && y <= 76 && z >= 0) return TONES.hairSilver;
          return hairShader(x, y, z, nx, ny, nz);
        }, 'fur');
        // Sharp widow's peak at forehead center
        h.point(0, 75, 5.4, hairShader, 'fur');
        h.point(0, 74, 5.6, hairShader, 'fur');
        // Swept nape locks hugging neck closely
        h.sculptChain(
          [
            { x: 0, y: 73.0, z: -3.2, rx: 4.0, ry: 2.8, rz: 2.4, p: 2.15 },
            { x: 0, y: 67.5, z: -4.2, rx: 3.2, ry: 2.8, rz: 2.0, p: 2.15 },
          ],
          hairShader,
          'fur',
        );

        // Pointed swept aristocratic vampire ears (longer swept bat-like ears on `feral_fangs`)
        const earReach = isFeral ? 8.8 : 7.4;
        for (const sx of [-1, 1]) {
          h.sculptChain(
            [
              { x: sx * 4.4, y: 71.5, z: 0.4, rx: 1.2, ry: 1.4, rz: 1.4, p: 2.1 },
              { x: sx * earReach, y: isFeral ? 74.6 : 73.5, z: -1.8, rx: 0.85, ry: 0.9, rz: 1.0, p: 2.0 },
            ],
            skinShader,
            'skin_living',
          );
        }

        // Smooth rounded brow/cheek transition & Style B `eye_luminous` (ID 33) eyes
        h.ellipsoid(0, 72.2, 1.8, 4.4, 3.2, 4.3, skinShader, 'skin_living');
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
      });

      // 6. ARMS: Sleek fitted tailcoat sleeves, lace cuffs, clawed hands & gothic rapier on `veteran`
      for (const side of ['L', 'R']) {
        const sx = side === 'L' ? -1 : 1;
        const shX = sx * 9.0;
        const elX = sx * 10.2;
        part(
          `arm_${side}_upper`,
          'torso',
          [Math.round(shX), 58, 0],
          [sx < 0 ? -15 : 5, 44, -5],
          [sx < 0 ? -5 : 15, 62, 5],
          'silk',
          (h) => {
            h.sculptChain(
              [
                { x: shX, y: 59.0, z: 0.0, rx: 2.6, ry: 2.5, rz: 2.6, p: 2.2 },
                { x: shX + sx * 0.8, y: 52.5, z: 0.6, rx: 2.1, ry: 2.2, rz: 2.1, p: 2.15 },
                { x: elX, y: 46.5, z: 1.0, rx: 1.9, ry: 2.0, rz: 2.0, p: 2.15 },
              ],
              coatShader,
              'silk',
            );
          },
        );

        const wieldsRapier = side === 'R' && isVeteran;
        part(
          `arm_${side}_lower`,
          `arm_${side}_upper`,
          [Math.round(elX), 47, 1],
          [sx < 0 ? -15 : 6, wieldsRapier ? 20 : 28, -5],
          [sx < 0 ? -6 : 16, 50, wieldsRapier ? 22 : 9],
          'silk',
          (h) => {
            h.sculptChain(
              [
                { x: elX, y: 47.0, z: 1.0, rx: 2.0, ry: 2.0, rz: 2.0, p: 2.2 },
                { x: elX, y: 40.0, z: 2.2, rx: 1.8, ry: 1.9, rz: 1.9, p: 2.2 },
                { x: elX, y: 35.5, z: 3.0, rx: 1.65, ry: 1.7, rz: 1.75, p: 2.2 },
              ],
              coatShader,
              'silk',
            );
            // Crisp ruffled ivory lace sleeve cuff + silver button trim
            h.superEllipsoid(elX, 36.2, 3.0, 2.15, 1.35, 2.15, 2.3, laceShader, 'fabric');
            // Slender pale hand + sharp dark vampire claws
            h.superEllipsoid(elX, 33.2, 3.6, 1.5, 2.0, 1.6, 2.2, skinShader, 'skin_living');
            const clawEnd = isFeral ? 29.0 : 30.2;
            for (const dx of [-1.0, 0, 1.0]) {
              h.sculptChain(
                [
                  { x: elX + dx, y: 32.0, z: 4.4, rx: 0.65, ry: 0.7, rz: 0.7, p: 2.0 },
                  { x: elX + dx, y: clawEnd, z: isFeral ? 6.2 : 5.4, rx: 0.55, ry: 0.6, rz: 0.6, p: 2.0 },
                ],
                () => TONES.clawDark,
                'iron',
              );
            }
            if (wieldsRapier) {
              // Sleek silver-hilted gothic rapier (basket guard + tapered steel needle blade)
              h.sculptChain(
                [
                  { x: elX, y: 33.5, z: 1.8, rx: 0.9, ry: 0.9, rz: 0.9, p: 2.1 },
                  { x: elX, y: 33.5, z: 5.5, rx: 0.9, ry: 0.9, rz: 0.9, p: 2.1 },
                ],
                silverShader,
                'iron',
              );
              h.superEllipsoid(elX, 33.5, 6.2, 2.1, 2.1, 1.0, 2.2, silverShader, 'iron');
              h.sculptChain(
                [
                  { x: elX, y: 33.5, z: 7.0, rx: 1.15, ry: 1.2, rz: 1.2, p: 2.15 },
                  { x: elX, y: 33.2, z: 14.0, rx: 1.05, ry: 1.15, rz: 1.15, p: 2.15 },
                  { x: elX, y: 33.0, z: 20.5, rx: 0.9, ry: 1.0, rz: 1.0, p: 2.05 },
                ],
                () => TONES.steelBlade,
                'forged_metal',
              );
            }
          },
        );
      }

      // 7. LEGS: Athletic tailored trousers & high cuffed leather gothic boots grounded flush at y = 0..2
      for (const side of ['L', 'R']) {
        const sx = side === 'L' ? -1 : 1;
        const hipX = sx * 3.2;
        const xLo = sx < 0 ? -9 : 0;
        const xHi = sx < 0 ? 0 : 9;

        part(`leg_${side}_upper`, 'pelvis', [Math.round(hipX), 37, 0], [xLo, 18, -5], [xHi, 41, 5], 'silk', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 38.5, z: 0.0, rx: 2.6, ry: 2.6, rz: 2.8, p: 2.25 },
              { x: hipX, y: 29.5, z: 0.6, rx: 2.3, ry: 2.4, rz: 2.5, p: 2.2 },
              { x: hipX, y: 20.5, z: 1.0, rx: 2.1, ry: 2.1, rz: 2.2, p: 2.2 },
            ],
            coatShader,
            'silk',
          );
        });

        part(`leg_${side}_lower`, `leg_${side}_upper`, [Math.round(hipX), 21, 1], [xLo, 4, -5], [xHi, 24, 6], 'fur', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 21.5, z: 1.0, rx: 2.2, ry: 2.2, rz: 2.3, p: 2.25 },
              { x: hipX, y: 13.5, z: 0.2, rx: 2.0, ry: 2.0, rz: 2.1, p: 2.2 },
              { x: hipX, y: 6.0, z: -0.4, rx: 1.85, ry: 1.9, rz: 1.95, p: 2.2 },
            ],
            bootShader,
            'fur',
          );
          // Folded gothic boot cuff with silver buckle trim
          h.superEllipsoid(hipX, 18.8, 0.8, 2.55, 1.4, 2.6, 2.3, bootShader, 'fur');
          h.point(hipX, 19, 3.2, silverShader, 'iron');
        });

        part(`foot_${side}`, `leg_${side}_lower`, [Math.round(hipX), 6, 0], [xLo, 0, -5], [xHi, 8, 8], 'fur', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 5.5, z: -0.2, rx: 1.8, ry: 1.8, rz: 1.9, p: 2.2 },
              { x: hipX, y: 2.2, z: 1.2, rx: 2.0, ry: 1.8, rz: 2.6, p: 2.2 },
            ],
            bootShader,
            'fur',
          );
          h.cylinderY(hipX, 0, 2, 1.8, 2.1, 3.4, bootShader, 'fur');
          // Subtle silver boot-toe trim
          h.point(hipX, 1, 5, silverShader, 'iron');
        });
      }
    },
  });

  if (resolvedCtx.scope?.onDispose) {
    const rawDispose = handle.dispose.bind(handle);
    const cancel = resolvedCtx.scope.onDispose(rawDispose);
    handle.dispose = () => {
      cancel?.();
      rawDispose();
    };
  }
  handle.lodStep = (resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0) >= 1 ? 2 : 1;
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.275, y: 0, z: -0.231 }),
  max: Object.freeze({ x: 0.275, y: 1.738, z: 0.231 }),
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

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildVampireBaseRig(ASSET_ID, id);
  }
  return buildVampireBaseRig(id || ASSET_ID, ctx);
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const TAGS = Object.freeze(['fauna', 'creature', 'creature_family', 'vampire', 'biped', 'crypt', 'ruin', 'cliff', 'town_village']);

const BASE_ENTRY = buildMythicEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '吸血鬼夜行眷族',
  nameEn: 'Vampire Nightthrall',
  lore: '隐匿于古墓、废墟崖堡与雾夜街巷的苍白夜行眷族，尖耳绯目、身披暗红高领礼服与黑夜披风，银扣束腰、利爪凌厉，举止优雅而致命。',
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

const VAMPIRE_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: BASE_ENTRY.name,
  nameEn: BASE_ENTRY.nameEn,
  lore: BASE_ENTRY.lore,
  tags: [...TAGS],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VS,
  combatStats: {
    level: 6,
    maxHp: 58,
    ac: 15,
    speed: 10.0,
    abilities: { STR: 14, DEX: 17, CON: 14, INT: 13, WIS: 12, CHA: 16 },
    actions: ['crimson_claw_slash', 'blood_drain_bite', 'night_cloak_lunge'],
    xpReward: 340,
  },
  buildRigFn(_materials, voxelSize = VS, variantSeed = 0) {
    const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
    return buildVampireBaseRig(ASSET_ID, { voxelSizeMeters: voxelSize, look: seededLook });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    return rigHandle?.animate?.(elapsed, animState) ?? null;
  },
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  tags: TAGS,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  colliders: COLLIDERS,
  motionFit: MOTION_FIT,
  polymorphicInstance: VAMPIRE_ARCHETYPE_INSTANCE,
  combatStats: Object.freeze({
    level: 6,
    maxHp: 58,
    ac: 15,
    speed: 10.0,
    abilities: Object.freeze({ STR: 14, DEX: 17, CON: 14, INT: 13, WIS: 12, CHA: 16 }),
    actions: Object.freeze(['crimson_claw_slash', 'blood_drain_bite', 'night_cloak_lunge']),
    xpReward: 340,
  }),
  creatureMeta: Object.freeze({
    ...BASE_ENTRY.creatureMeta,
    sizeTier: 'medium',
    plainNamingVerified: true,
    speciesId: 'vampire',
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
