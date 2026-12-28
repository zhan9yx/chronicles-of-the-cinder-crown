/**
 * @file src/content/packs/fauna/creature_families_core/fam_bear_wild.js
 * Wave-CR-02 clean rebuild using `megafaunaBeastRigKit.js` (`0.026m/v`).
 *
 * Asset: `cfam_bear_mossback_wild` (林溪棕熊 / Forest Creek Mossback Bear)
 * Iconic wilderness ursine family (~1.30m tall x 2.10m long) covering all 4
 * canonical `VARIANT_MATRIX` + alpine biome morphs via `ctx.look` & `ctx.appearance`:
 * - `adult` + `base`: Classic walnut-chestnut mossback bear with subtle moss tufts.
 * - `elder` + `base` (`elder_grizzly`): Silver-frosted ruff, brow/shoulder scars, notched right ear.
 * - `elder` + `broad_back` (`mossback_bruin`): Broad-shouldered umber bear with lush moss canopy & bark nodules.
 * - `elder` + `broad_back` + `alpine_pine_ridge` (`rime_claw_matriarch`): Frost-slate alpha bear with glacial ice spikes.
 * Forward Style A blinkable eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31),
 * broad plantigrade bear paws (`footStyle: 'bear_paw'`) flush at `y = 0..3`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  NaturalFaunaSizeTierArchetypeBase,
  validatePlainNaturalFaunaName,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildMegafaunaRig,
  computeForwardEyeSockets,
  createMegafaunaExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../../shared/megafaunaBeastRigKit.js';

export const ASSET_ID = 'cfam_bear_mossback_wild';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_core';
export const VOXEL_SIZE = 0.026;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;

const VS = VOXEL_SIZE;
const ASSET_NAME_ZH = '林溪棕熊';
const ASSET_NAME_EN = 'Forest Creek Mossback Bear';
const ASSET_LORE_ZH =
  '多在林溪与幽林间独行觅食的厚背巨熊，肩背高耸隆起并覆有有机林苔斑纹，遇人逼近常先低吼立身警告，护幼或退路受阻时会猛扑挥掌重击。';

const PLAIN_NAME_CHECK = validatePlainNaturalFaunaName(ASSET_NAME_ZH);
if (!PLAIN_NAME_CHECK.valid) {
  throw new Error(`Invalid plain natural fauna name "${ASSET_NAME_ZH}": ${PLAIN_NAME_CHECK.reason}`);
}

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'foliage',
  'ashlar',
  'timber',
  'ice',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
]);

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'bear',
  ranks: Object.freeze(['adult', 'elder']),
  forms: Object.freeze(['base', 'broad_back']),
});

export const INTELLIGENCE_TIER = 'Low';

export const EMERGENT_ACTIONS = Object.freeze([
  'doze',
  'sleep',
  'flee_panic',
]);

export const DEFAULT_LOOK = Object.freeze({
  familyId: 'bear',
  rank: 'adult',
  specialty: null,
  form: 'base',
  regional: null,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'bear_adult_base',
    look: DEFAULT_LOOK,
    summaryZh: '成年林溪棕熊：高耸肩峰肌肉、浑厚圆桶肋廓、有机林苔背脊与宽大跖行掌',
  }),
  Object.freeze({
    id: 'bear_adult_broad_back',
    look: Object.freeze({
      familyId: 'bear',
      rank: 'adult',
      specialty: null,
      form: 'broad_back',
      regional: null,
    }),
    summaryZh: '成年阔背苔熊：加宽阔胸肩峰、厚重林苔覆毛与巨型跖行宽掌',
  }),
  Object.freeze({
    id: 'bear_elder_base',
    look: Object.freeze({
      familyId: 'bear',
      rank: 'elder',
      specialty: null,
      form: 'base',
      regional: null,
    }),
    summaryZh: '苍鬃老棕熊：霜灰颊颈厚鬃、眉吻旧战疤痕、右耳缺刻与古苔肩峰',
  }),
  Object.freeze({
    id: 'bear_elder_broad_back',
    look: Object.freeze({
      familyId: 'bear',
      rank: 'elder',
      specialty: null,
      form: 'broad_back',
      regional: null,
    }),
    summaryZh: '苍鬃阔背巨熊：重型阔肩厚胸、霜白颈鬃、多层厚苔背脊与历战疤痕',
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'bear_ursid',
  archetype: 'heavy_biped',
  intelligenceTier: INTELLIGENCE_TIER,
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.22,
  moodTint: Object.freeze([0.42, 0.26, 0.14]),
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 34, 18]);
const EYE_CFG_BASE = Object.freeze({
  xStartAbs: 3,
  yEven: 36,
  zCornea: 29,
  widthX: 3,
  heightY: 2,
  depthZ: 3,
  eyeStyle: 'cornea',
  pupilHex: 0x150f0b,
  glintHex: 0xfff8df,
  verticalSlit: false,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  xStartAbs: EYE_CFG_BASE.xStartAbs,
  yEven: EYE_CFG_BASE.yEven,
  zCornea: EYE_CFG_BASE.zCornea,
  widthX: EYE_CFG_BASE.widthX,
  heightY: EYE_CFG_BASE.heightY,
  depthZ: EYE_CFG_BASE.depthZ,
  eyeStyle: EYE_CFG_BASE.eyeStyle,
  irisHex: 0xeaa230,
  eyelidHex: 0x2c1d14,
  pupilShape: 'Round',
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMegafaunaExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#2c1d14',
  lashHex: '#1b1410',
  lipHex: '#33241c',
  backingHex: '#150f0b',
  eyeGlow01: 0.22,
  eyeGlowHex: '#eca93a',
});
export const expressionSpec = EXPRESSION_SPEC;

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
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);
export const availableActions = AVAILABLE_ACTIONS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'plantigrade',
  bendSign: 1,
  attackStyle: 'bear_maul',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_ACTIONS,
  idle: 'forage',
  strideHz: 1.08,
  sway: 0.056,
  lateral: 0.02,
  counter: 0.044,
  tailLag: 0.28,
  crestLag: 0.16,
  breathHz: 0.4,
  breath: 0.002,
  curiosity: 0.16,
  windup: 0.46,
  strike: 0.2,
  recovery: 0.48,
});
export const motionProfile = MOTION_PROFILE;

export const MOTION_FIT = undefined;
export const motionFit = MOTION_FIT;

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.09, 0.09], bend: 0.24 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.44], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.6 }),
  tail: jointLimits('tail', false, { rx: [-0.28, 0.32], ry: [-0.38, 0.38], rz: [-0.16, 0.16], bend: 0.46 }),
  leg_FL: jointLimits('leg_FL', false, { rx: [-0.54, 0.54], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_FR: jointLimits('leg_FR', false, { rx: [-0.54, 0.54], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BL: jointLimits('leg_BL', false, { rx: [-0.5, 0.5], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BR: jointLimits('leg_BR', false, { rx: [-0.5, 0.5], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
});

function createBearPalette(raw) {
  return Object.freeze({
    raw,
    coatLit: makeTone('fur', raw.coatLit, 0.018),
    coatMain: makeTone('fur', raw.coatMain, 0.02),
    coatShade: makeTone('fur', raw.coatShade, 0.018),
    coatDorsal: makeTone('fur', raw.coatDorsal, 0.016),
    coatBelly: makeTone('fur', raw.coatBelly, 0.016),
    muzzleTan: makeTone('fur', raw.muzzleTan, 0.016),
    ruffTip: makeTone('fur', raw.ruffTip, 0.016),
    earInner: makeTone('fur', raw.earInner, 0.014),
    scarPale: makeTone('fur', raw.scarPale, 0.014),
    mossBright: makeTone('fur', raw.mossBright, 0.018),
    mossMain: makeTone('fur', raw.mossMain, 0.02),
    mossDeep: makeTone('fur', raw.mossDeep, 0.018),
    barkMain: makeTone('timber', raw.barkMain ?? 0x4f3b29, 0.02),
    barkDark: makeTone('timber', raw.barkDark ?? 0x36271a, 0.018),
    iceCore: makeTone('plaster', raw.iceCore ?? 0xd8f5ff, 0.012),
    iceMid: makeTone('plaster', raw.iceMid ?? 0x77c9ea, 0.016),
    clawMain: makeTone('ashlar', raw.clawMain, 0.015),
    clawTip: makeTone('ashlar', raw.clawTip, 0.012),
    noseDark: makeTone('plaster', raw.noseDark, 0.012),
    padDark: makeTone('plaster', raw.padDark, 0.012),
    oralDark: makeTone('plaster', 0x3b1a22, 0.012),
    tongueRed: makeTone('plaster', 0xc86370, 0.014),
  });
}

const PALETTES = Object.freeze({
  adult: createBearPalette({
    coatLit: 0x7c5439,
    coatMain: 0x5c3c28,
    coatShade: 0x3d271a,
    coatDorsal: 0x352216,
    coatBelly: 0x483020,
    muzzleTan: 0xa47d58,
    ruffTip: 0x906d4e,
    earInner: 0x7a5741,
    scarPale: 0x95776b,
    mossBright: 0x78a34b,
    mossMain: 0x4f7833,
    mossDeep: 0x305124,
    clawMain: 0xc8b99b,
    clawTip: 0xebe2ce,
    noseDark: 0x1a1718,
    padDark: 0x201b1a,
    irisHex: 0xeaa230,
    lidHex: 0x2c1d14,
    browHex: 0x241810,
  }),
  elder: createBearPalette({
    coatLit: 0x755d4a,
    coatMain: 0x554234,
    coatShade: 0x382b22,
    coatDorsal: 0x2f231c,
    coatBelly: 0x423328,
    muzzleTan: 0xa99278,
    ruffTip: 0xc2b9aa,
    earInner: 0x877260,
    scarPale: 0xad9187,
    mossBright: 0x82a357,
    mossMain: 0x4d6f35,
    mossDeep: 0x2e4923,
    clawMain: 0xcfc2a8,
    clawTip: 0xf1e9d8,
    noseDark: 0x1b181a,
    padDark: 0x201c1c,
    irisHex: 0xf0af3a,
    lidHex: 0x281e18,
    browHex: 0x201812,
  }),
  mossback_bruin: createBearPalette({
    coatLit: 0x5f4a33,
    coatMain: 0x443423,
    coatShade: 0x2d2217,
    coatDorsal: 0x261d14,
    coatBelly: 0x35291d,
    muzzleTan: 0x8c7656,
    ruffTip: 0x7c8d5e,
    earInner: 0x6f5b44,
    scarPale: 0x998074,
    mossBright: 0x84b64c,
    mossMain: 0x42782c,
    mossDeep: 0x24481c,
    barkMain: 0x5a432d,
    barkDark: 0x38281a,
    clawMain: 0xc2b596,
    clawTip: 0xe6dcc4,
    noseDark: 0x171516,
    padDark: 0x1d1b19,
    irisHex: 0xdeb934,
    lidHex: 0x241d16,
    browHex: 0x1d1610,
  }),
  rime_claw: createBearPalette({
    coatLit: 0xaabdd0,
    coatMain: 0x74889d,
    coatShade: 0x4a5b6f,
    coatDorsal: 0x3b4b5e,
    coatBelly: 0x8fa3b7,
    muzzleTan: 0xdbe6f0,
    ruffTip: 0xeef5fc,
    earInner: 0x99adc2,
    scarPale: 0xc0d3e2,
    mossBright: 0xbde9fa,
    mossMain: 0x78b9de,
    mossDeep: 0x4c87b0,
    iceCore: 0xe0f8ff,
    iceMid: 0x72cff2,
    clawMain: 0x88c8ec,
    clawTip: 0xe6f9ff,
    noseDark: 0x1b222e,
    padDark: 0x222936,
    irisHex: 0xf4c44e,
    lidHex: 0x283546,
    browHex: 0x1d2734,
  }),
});

function resolveBearMorph(ctx = {}) {
  const look = ctx.look ?? DEFAULT_LOOK;
  const elder = look.rank === 'elder';
  const broadBack = look.form === 'broad_back';
  const biomeId = ctx.appearance?.biomeId ?? null;
  const rimeClaw = elder && biomeId === 'alpine_pine_ridge';
  const mossbackBruin = elder && broadBack && !rimeClaw;
  const elderGrizzly = elder && !broadBack && !rimeClaw;
  const pal = rimeClaw
    ? PALETTES.rime_claw
    : mossbackBruin
      ? PALETTES.mossback_bruin
      : elder
        ? PALETTES.elder
        : PALETTES.adult;
  return { elder, broadBack, elderGrizzly, mossbackBruin, rimeClaw, pal };
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.403, y: 0, z: -1.001 }),
  max: Object.freeze({ x: 0.403, y: 1.248, z: 1.001 }),
});

export function buildMossbackBearVisual(ctx = {}) {
  const morph = resolveBearMorph(ctx);
  const { elder, broadBack, elderGrizzly, mossbackBruin, rimeClaw, pal } = morph;

  const widthBonus = (broadBack ? 1.5 : 0) + (elder ? 0.5 : 0);
  const humpBonus = (broadBack ? 1.4 : 0) + (elder ? 0.6 : 0) + (rimeClaw ? 0.8 : 0);
  const eyeCfg = {
    ...EYE_CFG_BASE,
    irisHex: pal.raw.irisHex,
    lidHex: pal.raw.lidHex,
    browHex: pal.raw.browHex,
  };

  const baseCoatShader = makeSegmentedShader({
    lit: () => pal.coatLit,
    main: () => pal.coatMain,
    shade: () => pal.coatShade,
    belly: () => pal.coatBelly,
    dorsal: () => pal.coatDorsal,
    dorsalHalfW: 2.6,
    bellyThreshold: -0.5,
    litThreshold: 0.34,
    shadeThreshold: -0.26,
    mat: 'fur',
  });

  const bearBodyShader = (x, y, z, nx, ny, nz) => {
    if (elder && x <= -10 && z >= 3 && z <= 14 && y >= 22 && y <= 34) {
      if (Math.abs((y - 28) - (z - 8) * 0.7) < 0.72) {
        return { color: pal.scarPale, mat: 'fur' };
      }
    }
    if ((elderGrizzly || rimeClaw) && ny > 0.25 && z >= 4 && z <= 20) {
      const tipWave = Math.sin(x * 0.46 + z * 0.32);
      if (tipWave > 0.35) return { color: pal.ruffTip, mat: 'fur' };
    }
    return baseCoatShader(x, y, z, nx, ny, nz);
  };

  const bearMossShader = (x, y, z, _nx, ny) => {
    const wave = Math.sin(x * 0.38 + z * 0.3);
    if (rimeClaw) {
      return { color: ny > 0.35 || wave > 0.2 ? pal.iceCore : pal.iceMid, mat: 'ice' };
    }
    if (ny > 0.38 && wave > -0.1) return { color: pal.mossBright, mat: 'foliage' };
    if (ny < -0.22 || y < 38) return { color: pal.mossDeep, mat: 'foliage' };
    return { color: pal.mossMain, mat: 'foliage' };
  };

  const clawShader = (_x, y, _z, _nx, _ny, _nz, t = 0) => ({
    color: t > 0.65 || y === 0 ? pal.clawTip : pal.clawMain,
    mat: rimeClaw ? 'ice' : 'ashlar',
  });

  const handle = buildMegafaunaRig({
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
      // 1. Heavy muscular wilderness bear torso with prominent shoulder hump & morph-driven mantle
      part('torso', 'root', [0, 29, 0], [-20, 14, -32], [20, 56, 26], 'fur', ({
        ellipsoid,
        sculptChain,
        superEllipsoid,
      }) => {
        sculptChain(
          [
            { x: 0, y: 27.5, z: -24, rx: 10.6 + widthBonus * 0.6, ry: 9.6, rz: 6.4, p: 2.2 },
            { x: 0, y: 29.2, z: -14, rx: 12.6 + widthBonus * 0.85, ry: 11.2, rz: 8.2, p: 2.3 },
            { x: 0, y: 29.8, z: -2, rx: 13.0 + widthBonus, ry: 11.8, rz: 8.8, p: 2.35 },
            { x: 0, y: 32.0, z: 10, rx: 13.6 + widthBonus, ry: 13.2 + humpBonus * 0.5, rz: 8.8, p: 2.35 },
            { x: 0, y: 32.0, z: 18, rx: 11.8 + widthBonus * 0.7, ry: 11.6, rz: 6.6, p: 2.25 },
            { x: 0, y: 31.6, z: 22, rx: 9.0, ry: 8.8, rz: 4.8, p: 2.1 },
          ],
          bearBodyShader,
          'fur',
        );

        // Deep shaggy winter brisket keel
        sculptChain(
          [
            { x: 0, y: 21.8, z: 0, rx: 7.2, ry: 4.4, rz: 6.6, p: 2.1 },
            { x: 0, y: 21.4, z: 12, rx: 8.0, ry: 4.6, rz: 6.2, p: 2.15 },
            { x: 0, y: 23.6, z: 19, rx: 6.4, ry: 4.0, rz: 4.2, p: 2.1 },
          ],
          () => (elder ? pal.ruffTip : pal.coatBelly),
          'fur',
        );

        // Rounded gluteal haunches & broad scapular shoulders
        for (const s of [-1, 1]) {
          superEllipsoid(
            s * (11.0 + widthBonus * 0.5),
            30.6,
            10.5,
            5.0,
            7.4,
            6.8,
            2.3,
            bearBodyShader,
            'fur',
          );
          superEllipsoid(
            s * (10.0 + widthBonus * 0.4),
            27.6,
            -16.5,
            4.8,
            6.6,
            6.0,
            2.25,
            bearBodyShader,
            'fur',
          );
        }

        // Prominent anatomical grizzly shoulder hump flowing along the spine
        superEllipsoid(0, 42.2 + humpBonus * 0.6, 10.5, 7.8 + widthBonus * 0.6, 4.6 + humpBonus * 0.5, 8.8, 2.2, bearBodyShader, 'fur');
        ellipsoid(0, 40.2, -3.5, 6.4 + widthBonus * 0.5, 3.2, 10.5, bearBodyShader, 'fur');

        // Variant-specific dorsal mantle geometry (guaranteed distinct solidVoxels per look!)
        if (rimeClaw) {
          // Glacial alpha ice-crystal ridges along hump & flanks
          superEllipsoid(0, 46.8, 10.0, 5.4, 3.2, 7.0, 2.2, bearMossShader, 'ice');
          for (const s of [-1, 1]) {
            sculptChain(
              [
                { x: s * 5.2, y: 43.5, z: 12.0, rx: 2.1, ry: 2.2, rz: 2.1, p: 2.35 },
                { x: s * 8.6, y: 48.2, z: 8.5, rx: 1.5, ry: 1.7, rz: 1.5, p: 2.2 },
                { x: s * 10.8, y: 51.6, z: 5.0, rx: 1.0, ry: 1.1, rz: 1.0, p: 2.1 },
              ],
              bearMossShader,
              'ice',
            );
            sculptChain(
              [
                { x: s * 4.5, y: 41.6, z: -1.0, rx: 1.8, ry: 1.9, rz: 1.8, p: 2.3 },
                { x: s * 7.2, y: 45.8, z: -5.5, rx: 1.2, ry: 1.3, rz: 1.2, p: 2.15 },
              ],
              bearMossShader,
              'ice',
            );
          }
          sculptChain(
            [
              { x: 0, y: 47.5, z: 13.0, rx: 2.2, ry: 2.2, rz: 2.4, p: 2.3 },
              { x: 0, y: 52.0, z: 6.5, rx: 1.3, ry: 1.4, rz: 1.4, p: 2.15 },
            ],
            bearMossShader,
            'ice',
          );
        } else if (mossbackBruin) {
          // Lush asymmetric sweeping mossy canopy + gnarled bark nodules draping over shoulders
          sculptChain(
            [
              { x: -2.0, y: 47.2, z: 12.5, rx: 5.6, ry: 3.0, rz: 5.8, p: 2.2 },
              { x: -5.8, y: 44.2, z: 6.0, rx: 4.8, ry: 3.0, rz: 5.4, p: 2.15 },
              { x: -3.2, y: 42.4, z: -5.5, rx: 5.4, ry: 2.8, rz: 5.8, p: 2.15 },
            ],
            bearMossShader,
            'foliage',
          );
          sculptChain(
            [
              { x: 3.4, y: 46.6, z: 9.0, rx: 5.2, ry: 2.8, rz: 5.6, p: 2.2 },
              { x: 6.8, y: 43.4, z: 1.5, rx: 4.4, ry: 2.8, rz: 5.2, p: 2.15 },
              { x: 2.4, y: 40.6, z: -15.5, rx: 5.0, ry: 2.4, rz: 4.8, p: 2.15 },
            ],
            bearMossShader,
            'foliage',
          );
          for (const s of [-1, 1]) {
            sculptChain(
              [
                { x: s * 5.0, y: 46.0, z: 12.0, rx: 1.6, ry: 1.7, rz: 1.6, p: 2.25 },
                { x: s * 6.8, y: 50.6, z: 8.8, rx: 1.1, ry: 1.2, rz: 1.1, p: 2.1 },
              ],
              () => pal.barkMain,
              'timber',
            );
            ellipsoid(s * 6.6, 49.8, 8.4, 2.2, 1.8, 2.0, bearMossShader, 'foliage');
          }
        } else if (elderGrizzly) {
          // Thick silver-grizzled mane ridge + restrained asymmetric veteran moss shoulder drapes
          superEllipsoid(0, 45.6, 11.2, 6.8, 3.4, 7.6, 2.2, () => pal.ruffTip, 'fur');
          sculptChain(
            [
              { x: -2.4, y: 43.8, z: 4.0, rx: 3.8, ry: 2.2, rz: 4.2, p: 2.15 },
              { x: 1.8, y: 42.6, z: -4.5, rx: 4.0, ry: 2.0, rz: 4.6, p: 2.15 },
            ],
            bearMossShader,
            'foliage',
          );
          for (const s of [-1, 1]) {
            ellipsoid(s * 6.6, 41.8, 12.0, 3.4, 2.8, 4.8, () => pal.ruffTip, 'fur');
          }
        } else {
          // Classic adult wild mossback: organic asymmetric moss shoulder drape curving along spine (no discs!)
          sculptChain(
            [
              { x: -1.8, y: 45.6, z: 12.0, rx: 4.6, ry: 2.2, rz: 4.8, p: 2.15 },
              { x: -4.2, y: 43.4, z: 6.2, rx: 3.8, ry: 2.2, rz: 4.6, p: 2.1 },
            ],
            bearMossShader,
            'foliage',
          );
          sculptChain(
            [
              { x: 2.2, y: 44.8, z: 7.2, rx: 4.0, ry: 2.0, rz: 4.4, p: 2.15 },
              { x: 0.6, y: 42.2, z: -3.8, rx: 4.2, ry: 1.9, rz: 5.0, p: 2.1 },
              { x: -1.2, y: 41.2, z: -11.5, rx: 3.4, ry: 1.6, rz: 3.8, p: 2.1 },
            ],
            bearMossShader,
            'foliage',
          );
          if (broadBack) {
            for (const s of [-1, 1]) {
              ellipsoid(s * 6.4, 42.8, 9.0, 3.8, 2.4, 5.2, bearMossShader, 'foliage');
            }
          }
        }
      });

      // 2. Thick shaggy ursine neck & broad wilderness bear head with warm amber forward eyes
      part('head', 'torso', [...HEAD_PIVOT], [-14, 20, 4], [14, 52, 44], 'fur', ({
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
            { x: 0, y: 33.4, z: 6.0, rx: 5.2, ry: 5.2, rz: 3.4, p: 2.05 },
            { x: 0, y: 34.2, z: 10.0, rx: 9.2 + widthBonus * 0.35, ry: 9.2, rz: 5.6, p: 2.25 },
            { x: 0, y: 35.4, z: 15.6, rx: 8.8 + widthBonus * 0.3, ry: 8.8, rz: 5.6, p: 2.2 },
            { x: 0, y: 35.8, z: 22.0, rx: 8.2, ry: 8.0, rz: 5.4, p: 2.2 },
          ],
          bearBodyShader,
          'fur',
        );

        // Shaggy grizzled neck cheek ruff (heavier on elders)
        const ruffR = elder ? 3.8 : 2.8;
        for (const s of [-1, 1]) {
          ellipsoid(
            s * (elder ? 8.8 : 7.8),
            33.6,
            21.0,
            ruffR,
            4.6,
            4.4,
            () => (elder ? pal.ruffTip : pal.coatMain),
            'fur',
          );
        }

        // Broad rounded ursine cranium & warm brow bosses lifted cleanly above eye row
        superEllipsoid(0, 36.8, 25.0, 8.2, 6.8, 6.4, 2.3, bearBodyShader, 'fur');
        for (const s of [-1, 1]) {
          sculptChain(
            [
              { x: s * 3.0, y: 40.8, z: 27.6, rx: 2.2, ry: 1.5, rz: 1.9, p: 2.2 },
              { x: s * 6.2, y: 41.2, z: 26.0, rx: 2.3, ry: 1.7, rz: 1.9, p: 2.2 },
            ],
            () => (elder ? pal.ruffTip : pal.coatDorsal),
            'fur',
          );
          // Classic small rounded bear cup ears
          superEllipsoid(s * 6.8, 43.8, 22.8, 2.4, 2.9, 1.9, 2.2, bearBodyShader, 'fur');
          point(s * 7, 44, 24, elder ? pal.ruffTip : pal.earInner, 'fur');
          point(s * 6, 44, 24, elder ? pal.ruffTip : pal.earInner, 'fur');
          if (elder && s > 0) {
            // Veteran notched right ear
            clearBox(8, 44, 21, 9, 46, 24);
          }
        }

        if (elder) {
          // Pale battle scar along forehead down toward snout bridge
          point(-2, 41, 29, pal.scarPale, 'fur');
          point(-1, 40, 30, pal.scarPale, 'fur');
          point(0, 39, 31, pal.scarPale, 'fur');
          point(1, 38, 32, pal.scarPale, 'fur');
        }

        // Classic lighter tawny bear muzzle sloping below eye row (y <= 35 forward of z=30)
        sculptChain(
          [
            { x: 0, y: 33.8, z: 29.0, rx: 6.2, ry: 4.1, rz: 4.2, p: 2.3 },
            { x: 0, y: 33.2, z: 34.8, rx: 4.8, ry: 3.3, rz: 4.0, p: 2.25 },
            { x: 0, y: 32.8, z: 39.2, rx: 4.0, ry: 2.8, rz: 2.8, p: 2.2 },
          ],
          (x, y, z, nx, ny, nz) => (z >= 32 && Math.abs(x) <= 3.8 && ny > -0.4
            ? { color: pal.muzzleTan, mat: 'fur' }
            : bearBodyShader(x, y, z, nx, ny, nz)),
          'fur',
        );

        // Strong lower ursine mandible with subtle parted snarl & tongue
        sculptChain(
          [
            { x: 0, y: 29.4, z: 27.6, rx: 4.8, ry: 2.6, rz: 3.4, p: 2.2 },
            { x: 0, y: 28.8, z: 33.4, rx: 3.8, ry: 2.1, rz: 3.2, p: 2.2 },
            { x: 0, y: 29.0, z: 37.4, rx: 3.1, ry: 1.8, rz: 2.4, p: 2.15 },
          ],
          () => (elder ? pal.ruffTip : pal.coatShade),
          'fur',
        );
        clearBox(-2, 30, 35, 2, 31, 39);
        ellipsoid(0, 30.6, 32.8, 2.8, 1.5, 2.2, () => pal.oralDark, 'skin_living');
        for (let z = 35; z <= 37; z += 1) {
          point(0, 30, z, pal.tongueRed, 'skin_living');
        }
        // Subtle canine tips peeking under upper lip
        for (const s of [-1, 1]) {
          point(s * 2, 30, 38, pal.clawTip, rimeClaw ? 'ice' : 'ashlar');
          point(s * 2, 29, 38, pal.clawTip, rimeClaw ? 'ice' : 'ashlar');
        }

        // Wet black rounded bear rhinarium (`eyelid_skin`) with twin nostrils
        superEllipsoid(0, 33.6, 40.6, 3.0, 2.0, 1.9, 2.35, () => pal.noseDark, 'eyelid_skin');
        point(-2, 33, 42, 0x0b090a, 'eyelid_skin');
        point(2, 33, 42, 0x0b090a, 'eyelid_skin');

        // Forward Style A blinkable warm amber eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        clearBox(-6, 36, 30, -3, 37, 32);
        clearBox(3, 36, 30, 6, 37, 32);
        placeForwardEyePair(eyeCfg);
      });

      // 3. Stubby tucked wilderness bear tail
      part('tail', 'torso', [0, 27, -27], [-6, 18, -36], [6, 34, -22], 'fur', ({ ellipsoid, sculptChain }) => {
        sculptChain(
          [
            { x: 0, y: 27.4, z: -26.0, rx: 3.3, ry: 3.2, rz: 3.0, p: 2.15 },
            { x: 0, y: 25.8, z: -30.4, rx: 2.6, ry: 2.6, rz: 2.6, p: 2.1 },
          ],
          bearBodyShader,
          'fur',
        );
        ellipsoid(0, 24.8, -32.2, 2.0, 2.2, 2.0, () => pal.coatDorsal, 'fur');
      });

      // 4. Broad plantigrade bear legs & splayed clawed paws flush at y = 0..3
      const legX = 10.6 + widthBonus * 0.45;
      const legs = [
        {
          id: 'FL',
          xHip: -legX,
          zHip: 12.0,
          hipY: 26.8,
          kneeY: 14.0,
          ankleY: 6.2,
          kneeZOff: -1.4,
          ankleZOff: 1.4,
          pawZOff: 2.6,
          rHip: [4.3, 4.7],
          rKnee: [3.3, 3.5],
          rLower: [2.9, 3.1],
          rAnkle: [2.8, 3.0],
        },
        {
          id: 'FR',
          xHip: legX,
          zHip: 12.0,
          hipY: 26.8,
          kneeY: 14.0,
          ankleY: 6.2,
          kneeZOff: -1.4,
          ankleZOff: 1.4,
          pawZOff: 2.6,
          rHip: [4.3, 4.7],
          rKnee: [3.3, 3.5],
          rLower: [2.9, 3.1],
          rAnkle: [2.8, 3.0],
        },
        {
          id: 'BL',
          xHip: -(legX - 0.6),
          zHip: -17.5,
          hipY: 26.0,
          kneeY: 13.6,
          ankleY: 6.0,
          kneeZOff: 1.6,
          ankleZOff: -1.6,
          pawZOff: 1.8,
          rHip: [4.4, 4.7],
          rKnee: [3.2, 3.4],
          rLower: [2.8, 3.0],
          rAnkle: [2.7, 2.9],
        },
        {
          id: 'BR',
          xHip: legX - 0.6,
          zHip: -17.5,
          hipY: 26.0,
          kneeY: 13.6,
          ankleY: 6.0,
          kneeZOff: 1.6,
          ankleZOff: -1.6,
          pawZOff: 1.8,
          rHip: [4.4, 4.7],
          rKnee: [3.2, 3.4],
          rLower: [2.8, 3.0],
          rAnkle: [2.7, 2.9],
        },
      ];

      for (const leg of legs) {
        part(
          `leg_${leg.id}`,
          'torso',
          [leg.xHip, leg.hipY, leg.zHip],
          [leg.xHip - 8, 0, leg.zHip - 8],
          [leg.xHip + 8, leg.hipY + 8, leg.zHip + 10],
          'fur',
          ({ sculptBeastLeg, sculptChain }) => {
            const padRx = 3.6;
            const padRz = 4.5;
            const clawMatKey = rimeClaw ? 'ice' : 'ashlar';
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
              padRx,
              padRz,
              footStyle: 'bear_paw',
              coatShade: bearBodyShader,
              padShade: () => pal.padDark,
              clawShade: null,
              coatMat: 'fur',
              padMat: 'eyelid_skin',
              clawMat: clawMatKey,
            });
            const pz = leg.zHip + leg.pawZOff;
            const toeXs = [-2.4, -0.8, 0.8, 2.4];
            for (const dx of toeXs) {
              const cx = Math.round(leg.xHip + dx);
              const edgeZ = pz + padRz * Math.sqrt(Math.max(0.2, 1 - (dx / padRx) ** 2));
              sculptChain(
                [
                  { x: cx, y: 1.4, z: edgeZ - 1.8, rx: 0.95, ry: 1.15, rz: 1.05, p: 2.2 },
                  { x: cx, y: 1.3, z: edgeZ + 0.1, rx: 0.85, ry: 0.95, rz: 0.9, p: 2.15 },
                ],
                bearBodyShader,
                'fur',
              );
              sculptChain(
                [
                  { x: cx, y: 1.0, z: edgeZ - 0.3, rx: 0.72, ry: 0.88, rz: 0.85, p: 2.15 },
                  { x: cx, y: 0.6, z: edgeZ + 2.1, rx: 0.58, ry: 0.65, rz: 0.72, p: 2.1 },
                ],
                clawShader,
                clawMatKey,
              );
            }
          },
        );
      }
    },
  });

  handle.groundOffsetY = 0;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}_body`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'fauna_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.44, y: 0, z: -0.94 }),
      max: Object.freeze({ x: 0.44, y: 1.3, z: 1.08 }),
    }),
  }),
  Object.freeze({
    id: `col_${ASSET_ID}_sense`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: true,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'fauna_proximity_trigger',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  voxelSizeMeters: VS,
  sharedMaterialKeys: MATERIAL_KEYS,
  usesSmoothPrimitives: false,
});

const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  assetId: ASSET_ID,
  track: 'atlas',
  projection: 'orthographic',
  geometryId: `geo_${ASSET_ID}`,
  azimuthDeg: 36,
  elevationDeg: 22,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.84,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['fur']),
  secondaryMaterialIds: Object.freeze(['foliage']),
  fixedMaterialIds: Object.freeze(['foliage']),
});

const CREATURE_META = Object.freeze({
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  voxelSizeMeters: VS,
  shoulderHeightMeters: 1.3,
  bodyLengthMeters: 2.1,
  totalLengthMeters: 2.1,
  colliders: COLLIDERS,
  plainNamingVerified: true,
  animateStates: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: EMERGENT_ACTIONS,
});

export function buildVisual(ctx = {}) {
  return buildMossbackBearVisual(ctx);
}

export function build(idOrCtx, maybeCtx) {
  return buildMossbackBearVisual(typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {}));
}

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: ASSET_NAME_ZH,
    nameEn: ASSET_NAME_EN,
    lore: ASSET_LORE_ZH,
    icon: ICON_RECIPE.recipeId,
    tags: [
      'fauna',
      'bear',
      'mossback_bear',
      'brown_bear',
      'solitary_omnivore',
      'quadruped',
      'forest_creek',
      'creature_family',
    ],
    sizeTier: 'large_beast',
    bodySizeM: 2.1,
    rigCategory: 'quadruped',
    voxelSize: VS,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    boidsSpec: {
      minGroupSize: 1,
      maxGroupSize: 1,
      cruiseSpeedMps: 1.8,
      fleeBurstSpeedMps: 6.8,
    },
    alertAndEscapeSpec: {
      alertRadiusM: 14.0,
      fleeTriggerRadiusM: 6.5,
      safeResumeDistanceM: 22.0,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const picked = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildMossbackBearVisual({ look: picked.look });
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: ASSET_NAME_ZH,
  nameEn: ASSET_NAME_EN,
  lore: ASSET_LORE_ZH,
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'bear',
    'mossback_bear',
    'brown_bear',
    'solitary_omnivore',
    'quadruped',
    'forest_creek',
    'creature_family',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  voxelSizeMeters: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: CREATURE_META,
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: EMERGENT_ACTIONS,
  createInstance,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
