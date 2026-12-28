/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_snow_leopard_base.js
 * Wave CR-02 P2 rebuild of highland snow leopard base family:
 * `cfam_snow_leopard_base` (Snow Leopard).
 *
 * Micro-voxel craft (`vs = 0.024m`, ~0.92m tall x 1.92m long):
 * - Pale frost-cream & smoky-silver winter coat (`fur`) marked with crisp
 *   charcoal hollow rosette rings from a deterministic parametric cluster table
 *   (zero `hash()` noise).
 * - Iconic extra-long plush ringed balance tail, broad furry snowshoe paws
 *   grounded strictly at `y = 0..2`, dark-backed rounded alpine ears, and
 *   pale amber-gold vertical-slit Style A `eye_cornea` (ID 30) eyes.
 * - Full 8-variant `ctx.look` support (`rank: common|stalker`,
 *   `form: base|winter_ruff`, `regional: null|pale_glacier`).
 */

import {
  DEFAULT_MEGAFAUNA_LIMITS,
  buildMegafaunaEntry,
  buildMegafaunaRig,
  computeForwardEyeSockets,
  createMegafaunaExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../../shared/megafaunaBeastRigKit.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

export const ASSET_ID = 'cfam_snow_leopard_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.024;

export const NAME_ZH = '雪豹';
export const NAME_EN = 'Snow Leopard';
export const LORE_ZH = '栖息于高寒雪山隘口与高原冰崖的优雅猫科掠食者，霜白银灰厚毛遍布墨炭玫瑰环斑，拖曳蓬松超长平衡尾，宽厚雪地肉垫踏雪无痕。';

export const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['common', 'stalker']);
const FORMS = Object.freeze(['base', 'winter_ruff']);
const COATS = Object.freeze([null, 'pale_glacier']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'snow_leopard',
  rank: 'common',
  specialty: null,
  form: 'base',
  regional: null,
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'snow_leopard',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'winter_ruff', regional: null }),
    Object.freeze({ familyId: 'snow_leopard', rank: 'stalker', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'snow_leopard', rank: 'stalker', specialty: null, form: 'winter_ruff', regional: null }),
    Object.freeze({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'base', regional: 'pale_glacier' }),
    Object.freeze({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'winter_ruff', regional: 'pale_glacier' }),
    Object.freeze({ familyId: 'snow_leopard', rank: 'stalker', specialty: null, form: 'base', regional: 'pale_glacier' }),
    Object.freeze({ familyId: 'snow_leopard', rank: 'stalker', specialty: null, form: 'winter_ruff', regional: 'pale_glacier' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'snow_leopard',
  speciesId: 'snow_leopard',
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
      look: Object.freeze({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Frost-cream and smoky-silver snow leopard with hollow charcoal rosettes, broad snowshoe paws, and extra-long ringed balance tail.',
    }),
    Object.freeze({
      key: 'common_winter_ruff_plain',
      look: Object.freeze({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'winter_ruff', regional: null }),
      structuralSummary: 'Deep-winter snow leopard with fuller pale cheek ruffs, thick frost-dusted chest ruff, and an extra-plush tail plume.',
    }),
    Object.freeze({
      key: 'stalker_base_plain',
      look: Object.freeze({ familyId: 'snow_leopard', rank: 'stalker', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Highland ridge stalker with bolder dark charcoal dorsal stripe, high-contrast rosettes, and dark ear tips.',
    }),
    Object.freeze({
      key: 'stalker_winter_ruff_plain',
      look: Object.freeze({ familyId: 'snow_leopard', rank: 'stalker', specialty: null, form: 'winter_ruff', regional: null }),
      structuralSummary: 'Veteran winter-coat ridge stalker with broad cheek ruff, dense dark rosettes, and heavy ringed tail.',
    }),
    Object.freeze({
      key: 'common_base_pale_glacier',
      look: Object.freeze({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'base', regional: 'pale_glacier' }),
      structuralSummary: 'High-icefield pale silver-white snow leopard with soft slate rosettes and bright frost-white belly.',
    }),
    Object.freeze({
      key: 'common_winter_ruff_pale_glacier',
      look: Object.freeze({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'winter_ruff', regional: 'pale_glacier' }),
      structuralSummary: 'Plush glacier-white winter coat with broad snowy ruff, silver-slate tail rings, and cushioned snowshoe paws.',
    }),
    Object.freeze({
      key: 'stalker_base_pale_glacier',
      look: Object.freeze({ familyId: 'snow_leopard', rank: 'stalker', specialty: null, form: 'base', regional: 'pale_glacier' }),
      structuralSummary: 'Glacier-ridge hunter featuring stark charcoal ear backs, crisp slate rosettes on pale fur, and pale amber-gold eyes.',
    }),
    Object.freeze({
      key: 'stalker_winter_ruff_pale_glacier',
      look: Object.freeze({ familyId: 'snow_leopard', rank: 'stalker', specialty: null, form: 'winter_ruff', regional: 'pale_glacier' }),
      structuralSummary: 'Full pale-glacier winter stalker with thick snow-white ruff, dense charcoal rosette rings, and sweeping plush tail.',
    }),
  ]),
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'cat_felid',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.45,
  moodTint: Object.freeze([0.85, 0.76, 0.39]),
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 24, 14]);
const EYE_CFG = Object.freeze({
  xStartAbs: 3,
  yEven: 30,
  zCornea: 28,
  widthX: 3,
  heightY: 2,
  depthZ: 3,
  eyeStyle: 'cornea',
  irisHex: 0xd9c264,
  pupilHex: 0x181713,
  glintHex: 0xfffce8,
  lidHex: 0x9aa4b0,
  browHex: 0x76808e,
  verticalSlit: true,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VOXEL_SIZE,
  xStartAbs: EYE_CFG.xStartAbs,
  yEven: EYE_CFG.yEven,
  zCornea: EYE_CFG.zCornea,
  widthX: EYE_CFG.widthX,
  heightY: EYE_CFG.heightY,
  depthZ: EYE_CFG.depthZ,
  eyeStyle: 'cornea',
  irisHex: EYE_CFG.irisHex,
  eyelidHex: EYE_CFG.lidHex,
  pupilShape: 'VerticalSlit',
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMegafaunaExpressionSpec({
  vs: VOXEL_SIZE,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#2c3038',
  lashHex: '#1d2026',
  lipHex: '#463f44',
  backingHex: '#1c1e24',
  eyeGlow01: 0.35,
  eyeGlowHex: '#d9c264',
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
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'canid',
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: Object.freeze(['doze', 'sleep', 'groom_paw', 'flee_panic']),
  archetype: 'quadruped',
  idle: 'prowl',
  hearing: 'cat',
  strideHz: 1.56,
  sway: 0.044,
  lateral: 0.022,
  counter: 0.072,
  tailLag: 0.68,
  crestLag: 0.18,
  breathHz: 0.46,
  breath: 0.002,
  curiosity: 0.28,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.30,
});

export const MOTION_FIT = null;

const LEOPARD_LIMITS = Object.freeze({
  ...DEFAULT_MEGAFAUNA_LIMITS,
  head: jointLimits('head', false, { rx: [-0.36, 0.42], ry: [-0.46, 0.46], rz: [-0.20, 0.20], bend: 0.58 }),
  tail: jointLimits('tail', false, { rx: [-0.42, 0.50], ry: [-0.58, 0.58], rz: [-0.28, 0.28], bend: 0.68 }),
});

// Deterministic parametric flank/haunch rosette rings (zero hash() speckle noise)
const FLANK_ROSETTES = Object.freeze([
  [-14.5, 24.0, 2.3],
  [-11.0, 19.6, 2.0],
  [-7.5, 23.8, 2.2],
  [-2.5, 21.0, 2.2],
  [2.5, 24.8, 2.3],
  [7.0, 20.6, 2.1],
  [10.5, 25.0, 2.2],
  [13.5, 21.2, 1.9],
]);

const T = Object.freeze({
  frostCream: makeTone('fur', 0xedeae2, 0.018),
  silverSmoke: makeTone('fur', 0xc8cdd4, 0.02),
  ashMid: makeTone('fur', 0xa6acb5, 0.02),
  glacierWhite: makeTone('fur', 0xf2f5f8, 0.016),
  glacierSilver: makeTone('fur', 0xd6dfe8, 0.018),
  glacierShade: makeTone('fur', 0xb2bfcc, 0.02),
  rosetteCharcoal: makeTone('fur', 0x2f333c, 0.02),
  rosetteSlate: makeTone('fur', 0x4c5464, 0.02),
  rosetteCore: makeTone('fur', 0x7c8089, 0.018),
  earDark: makeTone('fur', 0x262932, 0.018),
  earInner: makeTone('fur', 0xc8a4aa, 0.016),
  pawPad: makeTone('plaster', 0x2d2a30, 0.014),
  noseLeather: makeTone('plaster', 0x4c4249, 0.014),
  clawIvory: makeTone('ashlar', 0xeee8da, 0.016),
  fangIvory: makeTone('ashlar', 0xf4efe4, 0.014),
});

function resolveLook(ctx = {}) {
  let rawLook = ctx?.look;
  if (!rawLook && typeof ctx?.variantIndex === 'number') {
    const idx = Math.abs(Math.floor(ctx.variantIndex)) % VARIANT_MATRIX.looks.length;
    rawLook = VARIANT_MATRIX.looks[idx].look;
  }
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'snow_leopard',
    rank: rawLook.rank === 'stalker' ? 'stalker' : 'common',
    specialty: null,
    form: rawLook.form === 'winter_ruff' ? 'winter_ruff' : 'base',
    regional: rawLook.regional === 'pale_glacier' ? 'pale_glacier' : null,
  };
}

export function buildSnowLeopardBaseRig(id = ASSET_ID, ctx = {}) {
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = resolveLook(ctx);
  const isPale = look.regional === 'pale_glacier';
  const isStalker = look.rank === 'stalker';
  const hasRuff = look.form === 'winter_ruff';

  const coatLit = isPale ? T.glacierWhite : T.frostCream;
  const coatMain = isPale ? T.glacierSilver : T.silverSmoke;
  const coatShade = isPale ? T.glacierShade : T.ashMid;
  const coatBelly = isPale ? T.glacierWhite : T.frostCream;
  const ringDark = isPale && !isStalker ? T.rosetteSlate : T.rosetteCharcoal;

  const baseShader = makeSegmentedShader({
    lit: coatLit,
    main: coatMain,
    shade: coatShade,
    belly: coatBelly,
    bellyThreshold: -0.44,
    litThreshold: 0.42,
    shadeThreshold: -0.22,
    mat: 'fur',
  });

  const shadeLeopardCoat = (x, y, z, nx = 0, ny = 0, nz = 0) => {
    // Broken dashed dorsal spine spots (never a solid continuous stripe)
    if (ny > 0.62 && Math.abs(x) <= (isStalker ? 1.8 : 1.3) && Math.sin(z * 0.62) > 0.12) {
      return { color: ringDark(x, y, z), mat: 'fur' };
    }
    if (ny > -0.35 && Math.abs(x) >= 3.2 && z >= -18 && z <= 16) {
      for (let i = 0; i < FLANK_ROSETTES.length; i += 1) {
        const [rz, ry, rr] = FLANK_ROSETTES[i];
        const d = Math.hypot((z - rz) * 0.94, (y - ry) * 1.06);
        const outer = isStalker ? rr + 0.25 : rr;
        const inner = rr * 0.50;
        if (d >= inner && d <= outer) return { color: ringDark(x, y, z), mat: 'fur' };
        if (d < inner) return { color: T.rosetteCore(x, y, z), mat: 'fur' };
      }
    }
    return baseShader(x, y, z, nx, ny, nz);
  };

  return buildMegafaunaRig({
    id,
    voxelSizeMeters: vs,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: LEOPARD_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. TORSO: Graceful high-alpine feline body, optional winter chest ruff & broad snowshoe paws
      part('torso', 'root', [0, 22, 0], [-12, 0, -22], [12, 34, 20], 'fur', (h) => {
        const chestBoost = hasRuff ? 0.9 : 0;
        h.sculptChain(
          [
            { x: 0, y: 22.0, z: -18.5, rx: 4.1, ry: 4.0, rz: 2.6, p: 2.0 },
            { x: 0, y: 22.6, z: -15.2, rx: 6.4, ry: 6.2, rz: 4.8, p: 2.2 },
            { x: 0, y: 21.8, z: -4.5, rx: 6.0, ry: 5.8, rz: 6.0, p: 2.25 },
            { x: 0, y: 22.8, z: 5.5, rx: 6.8 + chestBoost * 0.4, ry: 6.5 + chestBoost * 0.4, rz: 6.0, p: 2.2 },
            { x: 0, y: 23.6, z: 12.6, rx: 7.0 + chestBoost, ry: 6.7 + chestBoost * 0.7, rz: 4.8, p: 2.2 },
            { x: 0, y: 23.4, z: 16.4, rx: 4.6, ry: 4.6, rz: 2.6, p: 2.0 },
          ],
          shadeLeopardCoat,
          'fur',
        );

        // Plush cream snow-ruff chest bib on winter_ruff form
        if (hasRuff) {
          h.ellipsoid(0, 21.8, 15.6, 5.2, 4.4, 3.8, coatBelly, 'fur');
        }

        // Muscular haunches & shoulder curves
        for (const s of [-1, 1]) {
          h.ellipsoid(s * 4.8, 22.4, 11.4, 2.5, 3.6, 3.6, shadeLeopardCoat, 'fur');
          h.ellipsoid(s * 4.6, 22.4, -13.8, 2.6, 3.8, 3.9, shadeLeopardCoat, 'fur');
        }

        // Four broad furry snowshoe legs strictly grounded at y = 0..3
        const legs = [
          { x: -5.0, z: 11.0, hipY: 20.4, kneeY: 10.2, ankleY: 4.8, kneeZOff: 0.7, ankleZOff: -0.2, pawZOff: 1.2, rHip: [3.0, 3.3], rKnee: [2.3, 2.5] },
          { x: 5.0, z: 11.0, hipY: 20.4, kneeY: 10.2, ankleY: 4.8, kneeZOff: 0.7, ankleZOff: -0.2, pawZOff: 1.2, rHip: [3.0, 3.3], rKnee: [2.3, 2.5] },
          { x: -5.0, z: -13.0, hipY: 20.8, kneeY: 10.8, ankleY: 5.0, kneeZOff: -2.6, ankleZOff: -1.6, pawZOff: 0.0, rHip: [3.3, 3.6], rKnee: [2.3, 2.5] },
          { x: 5.0, z: -13.0, hipY: 20.8, kneeY: 10.8, ankleY: 5.0, kneeZOff: -2.6, ankleZOff: -1.6, pawZOff: 0.0, rHip: [3.3, 3.6], rKnee: [2.3, 2.5] },
        ];
        for (const lg of legs) {
          h.sculptBeastLeg({
            xHip: lg.x,
            zHip: lg.z,
            hipY: lg.hipY,
            kneeY: lg.kneeY,
            ankleY: lg.ankleY,
            kneeZOff: lg.kneeZOff,
            ankleZOff: lg.ankleZOff,
            pawZOff: lg.pawZOff,
            rHip: lg.rHip,
            rKnee: lg.rKnee,
            rLower: [2.0, 2.2],
            rAnkle: [2.1, 2.2],
            padH: 3,
            padRx: 2.8,
            padRz: 3.3,
            footStyle: 'paw',
            coatShade: (x, y, z, nx, ny, nz) => {
              if (y <= 6) return { color: coatBelly(x, y, z), mat: 'fur' };
              const spotBand = Math.sin(y * 0.95 + (z - lg.z) * 0.55);
              if (spotBand > 0.72 && Math.abs(x - lg.x) >= 1.5) return { color: ringDark(x, y, z), mat: 'fur' };
              return baseShader(x, y, z, nx, ny, nz);
            },
            padShade: T.pawPad,
            clawShade: T.clawIvory,
            coatMat: 'fur',
            padMat: 'eyelid_skin',
            clawMat: 'ashlar',
          });
        }
      });

      // 2. HEAD: Rounded alpine skull, plush neck (>= 9v torso overlap), dark-backed ears & amber-gold Style A eyes
      part('head', 'torso', [...HEAD_PIVOT], [-10, 16, 4], [10, 42, 36], 'fur', (h) => {
        const ruffBoost = hasRuff ? 1.0 : 0;
        h.sculptChain(
          [
            { x: 0, y: 24.4, z: 8.6, rx: 5.4 + ruffBoost * 0.6, ry: 5.2 + ruffBoost * 0.4, rz: 4.5, p: 2.15 },
            { x: 0, y: 27.2, z: 14.8, rx: 4.8 + ruffBoost * 0.6, ry: 4.8 + ruffBoost * 0.4, rz: 4.4, p: 2.15 },
            { x: 0, y: 29.8, z: 21.0, rx: 4.7 + ruffBoost * 0.6, ry: 4.4, rz: 4.2, p: 2.15 },
          ],
          (x, y, z, nx, ny, nz) => (ny < -0.32 ? { color: coatBelly(x, y, z), mat: 'fur' } : shadeLeopardCoat(x, y, z, nx, ny, nz)),
          'fur',
        );

        // Broad domed snow-leopard cranium & full plush winter cheeks
        h.superEllipsoid(0, 30.8, 24.5, 6.2 + ruffBoost * 0.8, 4.8, 4.8, 2.2, (x, y, z, nx, ny, nz) => {
          if (y >= 33 && z >= 23 && Math.abs(x) <= 2 && ((Math.round(z) & 3) === 0)) {
            return { color: ringDark(x, y, z), mat: 'fur' };
          }
          if (y <= 28.8 && Math.abs(x) >= 3.4) return { color: coatBelly(x, y, z), mat: 'fur' };
          return baseShader(x, y, z, nx, ny, nz);
        }, 'fur');
        h.superEllipsoid(0, 30.2, 25.8, 6.2 + ruffBoost * 0.7, 4.2, 3.8, 2.2, (x, y, z, nx, ny, nz) => (
          y <= 29 && Math.abs(x) >= 3.2 ? { color: coatBelly(x, y, z), mat: 'fur' } : baseShader(x, y, z, nx, ny, nz)
        ), 'fur');

        // Small rounded dark-backed alpine ears with pale central ear spot (tufts on stalker)
        for (const s of [-1, 1]) {
          const ex = s * 4.2;
          h.ellipsoid(ex, 35.4, 23.0, 1.8, 2.4, 1.5, (x, y, z) => {
            if (z <= 22.8) {
              return Math.abs(x - ex) <= 0.7 && y >= 34.8 && y <= 35.8
                ? { color: coatBelly(x, y, z), mat: 'fur' }
                : { color: T.earDark(x, y, z), mat: 'fur' };
            }
            if (z >= 23.8 && Math.abs(x - ex) <= 0.9 && y <= 36.2) {
              return { color: T.earInner(x, y, z), mat: 'fur' };
            }
            return { color: coatMain(x, y, z), mat: 'fur' };
          }, 'fur');
          if (isStalker) {
            h.point(Math.round(ex), 38, 23, T.earDark, 'fur');
          }
        }

        // Short broad snow-leopard muzzle, frost-white whisker pads & compact nose leather
        h.superEllipsoid(0, 27.6, 29.6, 3.4, 2.4, 2.8, 2.2, (x, y, z, nx, ny, nz) => {
          if (y <= 28.4 && Math.abs(x) >= 1.1) return { color: coatBelly(x, y, z), mat: 'fur' };
          return baseShader(x, y, z, nx, ny, nz);
        }, 'fur');
        h.box(-1, 28, 31, 1, 28, 32, T.noseLeather, 'eyelid_skin');
        h.superEllipsoid(0, 25.8, 28.8, 2.3, 1.5, 2.6, 2.1, coatBelly, 'fur');
        for (const s of [-1, 1]) {
          h.box(s * 2, 26, 30, s * 2, 27, 30, T.fangIvory, 'ashlar');
        }

        // Style A pale amber-gold vertical-slit feline eyes (`eye_cornea` ID 30)
        h.placeForwardEyePair(EYE_CFG);
        // Round protruding outer eyelid corners naturally back into the fluffy snow-leopard cheeks
        for (const s of [-1, 1]) {
          h.clearBox(s * 6, 29, 29, s * 7, 32, 29);
          h.point(s * 6, 31, 28, coatMain, 'fur');
          h.point(s * 6, 30, 28, coatMain, 'fur');
        }
      });

      // 3. TAIL: Iconic extra-long thick plush ringed snow-leopard balance tail
      part('tail', 'torso', [0, 22, -15], [-6, 8, -50], [6, 28, -12], 'fur', (h) => {
        const plush = hasRuff ? 0.35 : 0;
        h.sculptChain(
          [
            { x: 0, y: 22.6, z: -14.2, rx: 3.1 + plush, ry: 3.0 + plush, rz: 3.0, p: 2.1 },
            { x: 0, y: 17.8, z: -23.6, rx: 2.95 + plush, ry: 2.9 + plush, rz: 2.9, p: 2.1 },
            { x: 0, y: 13.0, z: -33.8, rx: 2.85 + plush, ry: 2.8 + plush, rz: 2.8, p: 2.1 },
            { x: 0, y: 12.0, z: -42.4, rx: 2.85 + plush, ry: 2.8 + plush, rz: 2.8, p: 2.1 },
            { x: 0, y: 15.8, z: -46.8, rx: 2.5 + plush, ry: 2.5 + plush, rz: 2.5, p: 2.0 },
            { x: 0, y: 19.8, z: -47.2, rx: 2.0, ry: 2.1, rz: 2.0, p: 2.0 },
          ],
          (x, y, z, nx, ny, nz, t) => {
            if (t > 0.86) return { color: T.earDark(x, y, z), mat: 'fur' };
            if (ny < -0.35) return { color: coatBelly(x, y, z), mat: 'fur' };
            const ring = Math.sin(z * 0.68);
            if (ring > 0.34) return { color: ringDark(x, y, z), mat: 'fur' };
            return { color: coatMain(x, y, z), mat: 'fur' };
          },
          'fur',
        );
      });
    },
  });
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.24, y: 0.0, z: -1.18 }),
  max: Object.freeze({ x: 0.24, y: 0.94, z: 0.78 }),
});

export function buildVisual(ctx = {}) {
  return buildSnowLeopardBaseRig(ASSET_ID, ctx);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildSnowLeopardBaseRig(ASSET_ID, id);
  }
  return buildSnowLeopardBaseRig(id || ASSET_ID, ctx);
}

const BASE_ENTRY = buildMegafaunaEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: NAME_ZH,
  nameEn: NAME_EN,
  lore: LORE_ZH,
  category: 'creature',
  rigCategory: 'quadruped',
  vs: VOXEL_SIZE,
  bounds: DEFAULT_BOUNDS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  tags: ['fauna', 'creature', 'creature_family', 'snow_leopard', 'quadruped', 'snow_pass', 'icefield', 'highland'],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  intelligenceTier: 'Medium',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'groom_paw', 'flee_panic']),
  combatStats: Object.freeze({
    level: 5,
    maxHp: 56,
    ac: 15,
    speed: 12.2,
    abilities: Object.freeze({ STR: 15, DEX: 18, CON: 14, INT: 5, WIS: 14, CHA: 8 }),
    actions: Object.freeze(['alpine_pounce', 'rending_bite', 'snow_claw_swipe']),
    xpReward: 290,
  }),
  createInstance: BASE_ENTRY.createInstance,
  build,
});

export function createInstance(ctx = {}) {
  return BASE_ENTRY.createInstance(ctx);
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
