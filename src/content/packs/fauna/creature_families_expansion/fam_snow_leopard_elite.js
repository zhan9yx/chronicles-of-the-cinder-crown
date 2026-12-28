/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_snow_leopard_elite.js
 * Wave CR-02 P2 rebuild of regal alpha snow leopard:
 * `cfam_snow_leopard_elite` (Frostpeak Silvermane Snow Leopard King).
 *
 * Micro-voxel craft (`vs = 0.024m`, ~1.12m tall x 2.25m long):
 * - Heavier muscular alpine winter coat (`fur`) with sculpted frosted neck ruff
 *   (`sculptChunkyMane` on `head` overlapping >= 12 voxels over `torso` shoulders)
 *   and crisp dark charcoal hollow rosettes (deterministic parametric clusters).
 * - Sweeping translucent-blue glacial shoulder ice-crests & spine shards (`ice`),
 *   antique-bronze alpha trim (`brass`) & frost sigil (`emissive_rune`) on `lord`.
 * - Grand sweeping ringed plume tail, broad snowshoe paws grounded at `y = 0..2`,
 *   and bright glacial-gold vertical-slit Style A `eye_cornea` (ID 30) eyes.
 * - Full 8-variant `ctx.look` support (`rank: chief|lord`,
 *   `form: base|rime_crest`, `regional: null|glacier_silver`).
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
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

export const ASSET_ID = 'cfam_snow_leopard_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.024;

export const NAME_ZH = '霜峰银鬃雪豹王';
export const NAME_EN = 'Frostpeak Silvermane Snow Leopard King';
export const LORE_ZH = '称霸雪隘冰原的银鬃雪豹王，披覆厚密霜银玫瑰斑冬毛与层叠雪鬃，肩背矗立晶透冰蓝霜棘，拖曳宽大环斑长尾，金眸凝视雪峰。';

export const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ice',
  'brass',
  'ashlar',
  'emissive_rune',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['chief', 'lord']);
const FORMS = Object.freeze(['base', 'rime_crest']);
const REGIONAL_COATS = Object.freeze([null, 'glacier_silver']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'snow_leopard',
  rank: 'chief',
  specialty: null,
  form: 'base',
  regional: null,
});

const ALL_COVERED_LOOKS = [];
const EXPLICIT_LOOKS = [];
for (const rank of RANKS) {
  for (const form of FORMS) {
    for (const regional of REGIONAL_COATS) {
      const tuple = Object.freeze({
        familyId: 'snow_leopard',
        rank,
        specialty: null,
        form,
        regional,
      });
      ALL_COVERED_LOOKS.push(tuple);
      if (!(rank === 'chief' && form === 'base' && regional === null)) {
        EXPLICIT_LOOKS.push(tuple);
      }
    }
  }
}

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'snow_leopard',
  speciesId: 'snow_leopard',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: REGIONAL_COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'snow_leopard',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS),
});

export const INTELLIGENCE_TIER = 'Medium';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'prowl', 'groom', 'flee_panic']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'cat_felid',
  archetype: 'digitigrade_predator',
  intelligenceTier: INTELLIGENCE_TIER,
  dignityTier: 'ApexRegal',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.54,
  moodTint: Object.freeze([0.94, 0.79, 0.28]),
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 30, 16]);
const EYE_CFG = Object.freeze({
  xStartAbs: 3,
  yEven: 36,
  zCornea: 32,
  widthX: 3,
  heightY: 2,
  depthZ: 3,
  eyeStyle: 'cornea',
  irisHex: 0xf0ca48,
  pupilHex: 0x161412,
  glintHex: 0xf6fcff,
  lidHex: 0x8ea0b2,
  browHex: 0x5c6d80,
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
  eyelidHex: '#262d38',
  lashHex: '#181d26',
  lipHex: '#3c363c',
  backingHex: '#171c24',
  eyeGlow01: 0.45,
  eyeGlowHex: '#f0ca48',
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
  archetype: 'quadruped',
  anatomicalPreset: 'canid',
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_PRIMITIVES,
  idle: 'prowl',
  hearing: 'cat',
  strideHz: 1.54,
  sway: 0.052,
  lateral: 0.026,
  counter: 0.068,
  tailLag: 0.60,
  crestLag: 0.20,
  breathHz: 0.42,
  breath: 0.002,
  curiosity: 0.20,
  windup: 0.28,
  strike: 0.14,
  recovery: 0.34,
  availableActions: AVAILABLE_ACTIONS,
});

export const MOTION_FIT = null;

export const JOINT_LIMITS = Object.freeze({
  ...DEFAULT_MEGAFAUNA_LIMITS,
  head: jointLimits('head', false, { rx: [-0.34, 0.40], ry: [-0.46, 0.46], rz: [-0.18, 0.18], bend: 0.56 }),
  tail: jointLimits('tail', false, { rx: [-0.44, 0.50], ry: [-0.58, 0.58], rz: [-0.28, 0.28], bend: 0.68 }),
});

// Deterministic parametric alpha rosette cluster centers
const ALPHA_ROSETTES = Object.freeze([
  [-16.5, 28.0, 2.7],
  [-12.0, 22.8, 2.3],
  [-8.0, 27.6, 2.6],
  [-2.0, 23.8, 2.5],
  [3.5, 28.6, 2.7],
  [8.5, 23.6, 2.4],
  [12.5, 29.0, 2.6],
  [15.8, 24.4, 2.2],
]);

const T = Object.freeze({
  frostLit: makeTone('fur', 0xf0f4f8, 0.016),
  smokeMain: makeTone('fur', 0xc7d1dc, 0.02),
  smokeShade: makeTone('fur', 0x8d9aa9, 0.02),
  glacierLit: makeTone('fur', 0xf2f7fc, 0.016),
  glacierMain: makeTone('fur', 0xc4d8eb, 0.018),
  glacierShade: makeTone('fur', 0x8eaac4, 0.02),
  ruffCream: makeTone('fur', 0xecf1f6, 0.018),
  ruffFrost: makeTone('fur', 0xc6d8ea, 0.018),
  rosetteDark: makeTone('fur', 0x262c36, 0.02),
  rosetteCore: makeTone('fur', 0x6c7482, 0.018),
  earDark: makeTone('fur', 0x20252e, 0.018),
  earInner: makeTone('fur', 0xbea0ab, 0.016),
  iceDeep: makeTone('glaze', 0x4b9bd4, 0.018),
  iceMid: makeTone('glaze', 0x7ec6f2, 0.018),
  iceTip: makeTone('glaze', 0xdaf4ff, 0.014),
  runeFrost: makeTone('glaze', 0x52c8ff, 0.014),
  brassLit: makeTone('metal', 0xdab062, 0.018),
  brassMain: makeTone('metal', 0xa67a3e, 0.02),
  pawPad: makeTone('plaster', 0x22262e, 0.014),
  nosePad: makeTone('plaster', 0x36323a, 0.014),
  clawIvory: makeTone('ashlar', 0xf0ebe0, 0.016),
  fangIvory: makeTone('ashlar', 0xf5f1e8, 0.014),
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'chief';
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'glacier_silver' ? 'glacier_silver' : null;
  return { familyId: 'snow_leopard', rank, specialty: null, form, regional };
}

function sculptIceCrest(h, x0, y0, z0, x1, y1, z1, rBase = 1.8) {
  const xm = (x0 + x1) * 0.5;
  const ym = (y0 + y1) * 0.5;
  const zm = (z0 + z1) * 0.5;
  h.sculptChain(
    [
      { x: x0, y: y0, z: z0, rx: rBase, ry: rBase * 1.15, rz: rBase * 1.25, p: 2.35 },
      { x: xm, y: ym, z: zm, rx: Math.max(1.4, rBase * 0.86), ry: Math.max(1.4, rBase * 0.9), rz: Math.max(1.4, rBase * 0.96), p: 2.35 },
      { x: x1, y: y1, z: z1, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.2 },
    ],
    (x, y, z, nx, ny, nz, t) => {
      if (t > 0.7) return { color: T.iceTip(x, y, z), mat: 'ice' };
      if (t > 0.34) return { color: T.iceMid(x, y, z), mat: 'ice' };
      return { color: T.iceDeep(x, y, z), mat: 'ice' };
    },
    'ice',
  );
}

export function buildSnowLeopardEliteRig(id = ASSET_ID, ctx = {}) {
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = normalizeLook(ctx.look);
  const isGlacier = look.regional === 'glacier_silver';
  const isRime = look.form === 'rime_crest';
  const isLord = look.rank === 'lord';

  const coatLit = isGlacier ? T.glacierLit : T.frostLit;
  const coatMain = isGlacier ? T.glacierMain : T.smokeMain;
  const coatShade = isGlacier ? T.glacierShade : T.smokeShade;

  const baseShader = makeSegmentedShader({
    lit: coatLit,
    main: coatMain,
    shade: coatShade,
    belly: T.ruffCream,
    bellyThreshold: -0.45,
    litThreshold: 0.40,
    shadeThreshold: -0.22,
    mat: 'fur',
  });

  const shadeEliteCoat = (x, y, z, nx = 0, ny = 0, nz = 0) => {
    // Broken dashed alpha spine spots between glacial dorsal crests
    if (ny > 0.62 && Math.abs(x) <= 1.8 && Math.sin(z * 0.62) > 0.14) {
      return { color: T.rosetteDark(x, y, z), mat: 'fur' };
    }
    if (ny > -0.35 && Math.abs(x) >= 4.0 && z >= -20 && z <= 18) {
      for (let i = 0; i < ALPHA_ROSETTES.length; i += 1) {
        const [rz, ry, rr] = ALPHA_ROSETTES[i];
        const d = Math.hypot((z - rz) * 0.94, (y - ry) * 1.05);
        if (d >= rr * 0.48 && d <= rr) return { color: T.rosetteDark(x, y, z), mat: 'fur' };
        if (d < rr * 0.48) return { color: T.rosetteCore(x, y, z), mat: 'fur' };
      }
    }
    return baseShader(x, y, z, nx, ny, nz);
  };

  const shadeRuff = (x, y, z, nx = 0, ny = 0) => {
    if (ny > 0.35) return { color: T.ruffCream(x, y, z), mat: 'fur' };
    if (ny < -0.35) return { color: T.ruffFrost(x, y, z), mat: 'fur' };
    return { color: coatLit(x, y, z), mat: 'fur' };
  };

  return buildMegafaunaRig({
    id,
    voxelSizeMeters: vs,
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
      // 1. TORSO: Muscular alpha winter body, glacial ice shoulder crests, optional bronze lord trim & snowshoe paws
      part('torso', 'root', [0, 27, 0], [-14, 0, -24], [14, 48, 24], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 26.2, z: -21.0, rx: 4.8, ry: 4.6, rz: 3.0, p: 2.0 },
            { x: 0, y: 26.8, z: -17.2, rx: 7.6, ry: 7.1, rz: 5.2, p: 2.2 },
            { x: 0, y: 26.2, z: -5.0, rx: 7.0, ry: 6.6, rz: 6.6, p: 2.25 },
            { x: 0, y: 27.6, z: 6.2, rx: 8.4, ry: 7.9, rz: 7.0, p: 2.25 },
            { x: 0, y: 28.8, z: 14.5, rx: 8.8, ry: 8.2, rz: 5.6, p: 2.2 },
            { x: 0, y: 28.4, z: 19.6, rx: 5.6, ry: 5.6, rz: 3.2, p: 2.0 },
          ],
          shadeEliteCoat,
          'fur',
        );

        // Muscular winter shoulders & alpha hindquarters
        for (const s of [-1, 1]) {
          h.ellipsoid(s * 6.2, 27.8, 13.0, 3.2, 4.4, 4.6, shadeEliteCoat, 'fur');
          h.ellipsoid(s * 5.8, 27.0, -15.4, 3.2, 4.6, 4.8, shadeEliteCoat, 'fur');
        }

        // Translucent-blue glacial dorsal spine ice-crests
        const spineIce = [
          [0, 33.4, -12, 0, isRime ? 40.2 : 37.8, -16.5, 1.8],
          [0, 33.4, -4, 0, isRime ? 41.2 : 38.6, -8.5, 1.9],
          [0, 34.8, 4, 0, isRime ? 43.4 : 40.2, -1.0, 2.0],
          [0, 35.8, 12, 0, isRime ? 44.6 : 41.4, 6.2, 2.1],
        ];
        for (const [x0, y0, z0, x1, y1, z1, rb] of spineIce) {
          sculptIceCrest(h, x0, y0, z0, x1, y1, z1, rb);
        }

        // Sweeping lateral glacial shoulder ice-crests (grand wings on rime_crest!)
        for (const s of [-1, 1]) {
          sculptIceCrest(
            h,
            s * 6.8,
            32.6,
            12.2,
            s * (isRime ? 11.8 : 10.2),
            isRime ? 41.6 : 38.8,
            7.0,
            isRime ? 2.0 : 1.7,
          );
          sculptIceCrest(
            h,
            s * 6.4,
            31.4,
            4.8,
            s * (isRime ? 10.8 : 9.4),
            isRime ? 38.6 : 36.2,
            0.0,
            1.7,
          );
          if (isLord) {
            h.superEllipsoid(s * 8.4, 29.8, 13.4, 1.8, 3.2, 3.8, 2.3, (x, y, z, nx, ny) => (
              ny > 0.35 ? { color: T.brassLit(x, y, z), mat: 'brass' } : { color: T.brassMain(x, y, z), mat: 'brass' }
            ), 'brass');
            h.box(s * 9, 29, 13, s * 9, 30, 14, T.runeFrost, 'emissive_rune');
          }
        }

        // Four muscular winter snowshoe legs grounded strictly at y = 0..3
        const legs = [
          { x: -5.8, z: 12.6, hipY: 23.8, kneeY: 12.2, ankleY: 5.2, kneeZOff: 0.8, ankleZOff: -0.2, pawZOff: 1.4, rHip: [3.6, 4.0], rKnee: [2.7, 2.9], front: true },
          { x: 5.8, z: 12.6, hipY: 23.8, kneeY: 12.2, ankleY: 5.2, kneeZOff: 0.8, ankleZOff: -0.2, pawZOff: 1.4, rHip: [3.6, 4.0], rKnee: [2.7, 2.9], front: true },
          { x: -5.8, z: -15.0, hipY: 24.4, kneeY: 12.6, ankleY: 5.4, kneeZOff: -3.0, ankleZOff: -1.8, pawZOff: 0.0, rHip: [3.9, 4.4], rKnee: [2.7, 2.9], front: false },
          { x: 5.8, z: -15.0, hipY: 24.4, kneeY: 12.6, ankleY: 5.4, kneeZOff: -3.0, ankleZOff: -1.8, pawZOff: 0.0, rHip: [3.9, 4.4], rKnee: [2.7, 2.9], front: false },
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
            rLower: [2.3, 2.5],
            rAnkle: [2.4, 2.5],
            padH: 3,
            padRx: 3.1,
            padRz: 3.8,
            footStyle: 'paw',
            coatShade: (x, y, z, nx, ny, nz) => {
              if (y <= 7) return { color: T.ruffCream(x, y, z), mat: 'fur' };
              const band = Math.sin(y * 0.85 + (z - lg.z) * 0.5);
              if (band > 0.72 && Math.abs(x - lg.x) >= 1.8) return { color: T.rosetteDark(x, y, z), mat: 'fur' };
              return baseShader(x, y, z, nx, ny, nz);
            },
            padShade: T.pawPad,
            clawShade: T.clawIvory,
            coatMat: 'fur',
            padMat: 'eyelid_skin',
            clawMat: 'ashlar',
          });
          if (isLord && lg.front) {
            const bz = Math.round(lg.z + lg.kneeZOff + 1.4);
            h.box(Math.round(lg.x) - 2, 7, bz - 1, Math.round(lg.x) + 2, 9, bz + 1, T.brassMain, 'brass');
          }
        }
      });

      // 2. HEAD: Sculpted frosted ruff (>= 12v torso overlap), alpha cranium, bronze lord torc & glacial-gold Style A eyes
      part('head', 'torso', [...HEAD_PIVOT], [-14, 18, 4], [14, 48, 42], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 29.8, z: 9.2, rx: 7.2, ry: 6.8, rz: 5.2, p: 2.2 },
            { x: 0, y: 32.8, z: 16.5, rx: 6.6, ry: 6.4, rz: 5.2, p: 2.2 },
            { x: 0, y: 35.4, z: 23.8, rx: 6.2, ry: 5.8, rz: 5.0, p: 2.2 },
          ],
          shadeRuff,
          'fur',
        );

        // Sculpted layered silver-frost alpha neck ruff (reaches back to z ~ 7..8 over torso ending ~ 22.8 -> ~14v overlap!)
        h.sculptChunkyMane({
          cx: 0,
          cy: 31.6,
          cz: 16.0,
          rx: 9.4,
          ry: 9.0,
          rz: 7.0,
          tuftCount: 10,
          tuftR: 2.6,
          shadeFn: shadeRuff,
          mat: 'fur',
        });

        // Broad regal snow-leopard chest ruff bib
        h.sculptChain(
          [
            { x: 0, y: 26.8, z: 21.8, rx: 6.6, ry: 4.8, rz: 3.6, p: 2.15 },
            { x: 0, y: 22.4, z: 21.0, rx: 4.4, ry: 3.6, rz: 2.8, p: 2.0 },
          ],
          shadeRuff,
          'fur',
        );

        // Antique-bronze alpha collar torc + frost-rune pendant on lord rank
        if (isLord) {
          h.box(-7, 29, 20, 7, 31, 22, T.brassMain, 'brass');
          h.box(-2, 26, 23, 2, 29, 24, T.brassLit, 'brass');
          h.point(0, 27, 25, T.runeFrost, 'emissive_rune');
        }

        // Broad commanding alpha feline skull & full cheeks
        h.superEllipsoid(0, 35.8, 28.0, 7.0, 5.7, 5.4, 2.2, (x, y, z, nx, ny, nz) => {
          if (y >= 38.8 && z >= 26 && Math.abs(x) <= 2.4 && ((Math.round(z) & 3) === 0)) {
            return { color: T.rosetteDark(x, y, z), mat: 'fur' };
          }
          if (y <= 33.4 && Math.abs(x) >= 3.8) return { color: T.ruffCream(x, y, z), mat: 'fur' };
          return baseShader(x, y, z, nx, ny, nz);
        }, 'fur');
        h.superEllipsoid(0, 35.2, 29.5, 6.9, 4.8, 4.2, 2.2, (x, y, z, nx, ny, nz) => (
          y <= 33.8 && Math.abs(x) >= 3.6 ? { color: T.ruffCream(x, y, z), mat: 'fur' } : baseShader(x, y, z, nx, ny, nz)
        ), 'fur');

        // Rounded alpha ears with charcoal backs & pale central spot
        for (const s of [-1, 1]) {
          const ex = s * 4.6;
          h.ellipsoid(ex, 41.4, 26.0, 2.0, 2.8, 1.7, (x, y, z) => {
            if (z <= 25.8) {
              return Math.abs(x - ex) <= 0.8 && y >= 40.8 && y <= 42.0
                ? { color: T.ruffCream(x, y, z), mat: 'fur' }
                : { color: T.earDark(x, y, z), mat: 'fur' };
            }
            if (z >= 26.8 && Math.abs(x - ex) <= 1.0 && y <= 42.4) {
              return { color: T.earInner(x, y, z), mat: 'fur' };
            }
            return { color: coatMain(x, y, z), mat: 'fur' };
          }, 'fur');
        }

        // Alpha bronze brow circlet & ice crown crest on lord rank (reaching ~1.12m)
        if (isLord) {
          h.box(-4, 40, 29, 4, 41, 31, T.brassLit, 'brass');
          sculptIceCrest(h, 0, 41.0, 28.0, 0, 46.2, 24.4, 1.7);
          for (const s of [-1, 1]) {
            sculptIceCrest(h, s * 3.0, 40.4, 27.6, s * 4.6, 44.8, 24.8, 1.25);
          }
        } else if (isRime) {
          sculptIceCrest(h, 0, 40.8, 27.2, 0, 45.6, 23.8, 1.6);
        }

        // Broad feline muzzle, snow-white whisker pads, compact nose leather & fangs
        h.superEllipsoid(0, 32.8, 34.4, 3.8, 2.7, 3.4, 2.25, (x, y, z, nx, ny, nz) => {
          if (y <= 33.4 && Math.abs(x) >= 1.2) return { color: T.ruffCream(x, y, z), mat: 'fur' };
          return baseShader(x, y, z, nx, ny, nz);
        }, 'fur');
        h.box(-1, 33, 36, 1, 34, 37, T.nosePad, 'eyelid_skin');
        h.superEllipsoid(0, 30.6, 33.2, 2.7, 1.8, 3.1, 2.15, T.ruffCream, 'fur');
        for (const s of [-1, 1]) {
          h.box(s * 2, 30, 35, s * 2, 32, 35, T.fangIvory, 'ashlar');
        }

        // Style A bright glacial-gold vertical-slit eyes (`eye_cornea` ID 30)
        h.placeForwardEyePair(EYE_CFG);
        // Round protruding outer eyelid corners naturally back into the frosted cheeks
        for (const s of [-1, 1]) {
          h.clearBox(s * 6, 35, 33, s * 7, 38, 33);
          h.point(s * 6, 37, 32, coatMain, 'fur');
          h.point(s * 6, 36, 32, coatMain, 'fur');
        }
      });

      // 3. TAIL: Grand thick sweeping ringed snow-leopard plume tail (~2.25m total length)
      part('tail', 'torso', [0, 26, -17], [-8, 10, -58], [8, 36, -14], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 26.8, z: -15.8, rx: 3.7, ry: 3.6, rz: 3.4, p: 2.1 },
            { x: 0, y: 20.6, z: -26.8, rx: 3.55, ry: 3.5, rz: 3.4, p: 2.1 },
            { x: 0, y: 15.6, z: -37.8, rx: 3.5, ry: 3.4, rz: 3.4, p: 2.1 },
            { x: 0, y: 15.8, z: -47.0, rx: 3.55, ry: 3.5, rz: 3.4, p: 2.1 },
            { x: 0, y: 22.8, z: -53.2, rx: 3.3, ry: 3.4, rz: 3.2, p: 2.05 },
            { x: 0, y: 29.4, z: -54.8, rx: 2.5, ry: 2.6, rz: 2.4, p: 2.0 },
          ],
          (x, y, z, nx, ny, nz, t) => {
            if (t > 0.85) return { color: T.earDark(x, y, z), mat: 'fur' };
            if (ny < -0.35) return { color: T.ruffCream(x, y, z), mat: 'fur' };
            const band = Math.sin(z * 0.62);
            if (band > 0.30) return { color: T.rosetteDark(x, y, z), mat: 'fur' };
            return { color: coatMain(x, y, z), mat: 'fur' };
          },
          'fur',
        );
        // Subtle frosted ice tuft crest crowning the grand plume tip
        h.ellipsoid(0, 31.6, -54.8, 1.5, 1.6, 1.4, T.iceTip, 'ice');
      });
    },
  });
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.32, y: 0.0, z: -1.40 }),
  max: Object.freeze({ x: 0.32, y: 1.14, z: 0.92 }),
});

export function buildVisual(ctx = {}) {
  return buildSnowLeopardEliteRig(ASSET_ID, ctx);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildSnowLeopardEliteRig(ASSET_ID, id);
  }
  return buildSnowLeopardEliteRig(id || ASSET_ID, ctx);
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
  tags: ['creature', 'fauna', 'snow_leopard', 'elite', 'quadruped', 'snow_pass', 'icefield', 'highland'],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  sizeTier: 'large_beast',
  groundOffsetY: 0,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  combatStats: Object.freeze({
    level: 9,
    maxHp: 124,
    ac: 16,
    speed: 11.4,
    abilities: Object.freeze({ STR: 18, DEX: 21, CON: 17, INT: 8, WIS: 16, CHA: 14 }),
    actions: Object.freeze(['attack_pounce', 'attack_bite', 'roar']),
    xpReward: 590,
  }),
  createInstance: BASE_ENTRY.createInstance,
  build,
});

export function createInstance(ctx = {}) {
  return BASE_ENTRY.createInstance(ctx);
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
