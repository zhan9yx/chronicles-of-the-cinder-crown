/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_treant_elite.js
 * Wave CR-03 Tier-S rebuild using `mythicHumanoidRigKit.js` (`0.026m/v`).
 *
 * Asset: `cfam_treant_elite` (古林树精长老 / Ancient Grove Treant Elder)
 * Towering ancient ironburl treant elder (~2.50m tall):
 * - Sculptural asymmetrical gnarled oak-bark torso (`timber`) with twisted helical
 *   root ribs framing a recessed glowing emerald-amber heartwood core (`emissive_rune`
 *   strictly on torso/runes ONLY), broad asymmetric spreading branch shoulders &
 *   multi-tiered leafy canopy crown (`foliage`) with hanging mossy vines.
 * - Deeply carved bark elder visage crowned with sweeping branching stag-antlers
 *   and blazing emerald-gold **Style B `eye_luminous` (ID 33)** eyes framed in
 *   `eyelid_skin` (ID 31), strictly decoupled from body `emissive_rune` (ID 18).
 * - Massive gnarled wooden club-arms (`arm_L_upper`/`arm_L_lower` and `arm_R_upper`/`arm_R_lower`)
 *   and thick twisted trunk legs ending in splayed root-buttress feet grounded flush at `y = 0..2`.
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
  makeSegmentedShader,
  makeTone,
} from '../../shared/mythicHumanoidRigKit.js';

export const ASSET_ID = 'cfam_treant_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.026;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'foliage',
  'ashlar',
  'emissive_rune',
  'eye_luminous',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'antler_canopy']);
const SPECIALTIES = Object.freeze(['ironburl_warden', 'moss_caller', 'amber_heart']);
const REGIONAL_COATS = Object.freeze([null, 'autumn_amber']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'treant',
  rank: 'chief',
  specialty: null,
  form: 'base',
  regional: null,
});

const ALL_COVERED_LOOKS = [];
const EXPLICIT_LOOKS = [];
for (const rank of RANKS) {
  const roles = rank === 'specialist' ? SPECIALTIES : [null];
  for (const specialty of roles) {
    for (const form of FORMS) {
      for (const regional of REGIONAL_COATS) {
        const tuple = Object.freeze({
          familyId: 'treant',
          rank,
          specialty,
          form,
          regional,
        });
        ALL_COVERED_LOOKS.push(tuple);
        if (!(specialty === null && regional === null)) {
          EXPLICIT_LOOKS.push(tuple);
        }
      }
    }
  }
}

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'treant',
  speciesId: 'treant',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  specialistRoles: SPECIALTIES,
  regionalCoats: REGIONAL_COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'treant',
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
  'backstep',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const INTELLIGENCE_TIER = 'Medium';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'botanical_treant_mandrake',
  archetype: 'heavy_biped',
  intelligenceTier: 'High',
  dignityTier: 'ApexRegal',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.35,
  nightGlow: 0.78,
  moodTint: 'moss_amber',
});
export const eyeProfile = EYE_PROFILE;

const EYE_IRIS_HEX = 0x86f55c;
const EYE_GLINT_HEX = 0xf0ffcc;
const EYE_LID_HEX = 0x2c2017;
const EYE_BROW_HEX = 0x1e150e;

const HEAD_PIVOT = [0, 66, 2];
const EYE_X_START = 2;
const EYE_Y_EVEN = 68;
const EYE_Z_CORNEA = 9; // odd relative to even lo.z (-12) so [8,9] share LOD1 bin!

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  xStartAbs: EYE_X_START,
  yEven: EYE_Y_EVEN,
  zCornea: EYE_Z_CORNEA,
  widthX: 3,
  heightY: 2,
  eyeStyle: 'luminous',
  irisHex: EYE_IRIS_HEX,
  eyelidHex: EYE_LID_HEX,
  pupilShape: 'GlowingCore',
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMythicExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#2c2017',
  lashHex: '#1a120c',
  lipHex: '#3c2a1c',
  backingHex: '#18100a',
  eyeGlow01: 0.78,
  eyeGlowHex: '#86f55c',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_PRIMITIVES,
  idle: 'guard',
  strideHz: 1.38,
  sway: 0.052,
  lateral: 0.026,
  counter: 0.068,
  tailLag: 0.36,
  crestLag: 0.24,
  breathHz: 0.36,
  breath: 0.002,
  curiosity: 0.14,
  windup: 0.48,
  strike: 0.24,
  recovery: 0.56,
  availableActions: AVAILABLE_ACTIONS,
});

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.2, 0.22], ry: [-0.24, 0.24], rz: [-0.16, 0.16], bend: 0.3 }),
  torso: jointLimits('torso', false, { rx: [-0.22, 0.28], ry: [-0.28, 0.28], rz: [-0.18, 0.18], bend: 0.34 }),
  neck: jointLimits('neck', false, { rx: [-0.28, 0.36], ry: [-0.38, 0.38], rz: [-0.2, 0.2], bend: 0.46 }),
  head: jointLimits('head', false, { rx: [-0.32, 0.4], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.56 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.35, 0.85], ry: [-0.36, 0.36], rz: [-0.52, 0.28], bend: 1.42 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.25, 0.28], ry: [-0.26, 0.26], rz: [-0.22, 0.22], bend: 1.3 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.35, 0.85], ry: [-0.36, 0.36], rz: [-0.28, 0.52], bend: 1.42 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.25, 0.28], ry: [-0.26, 0.26], rz: [-0.22, 0.22], bend: 1.3 }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.72, 0.64], ry: [-0.2, 0.2], rz: [-0.18, 0.18] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.86], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.72, 0.64], ry: [-0.2, 0.2], rz: [-0.18, 0.18] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.86], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower']),
      at: Object.freeze([0, -17 * VS, 2 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower']),
      at: Object.freeze([0, -17 * VS, 2 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.022, -0.26, 0.122]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([-0.022, -0.26, 0.122]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, 0.56, -0.34]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, 0.62, 0.0]) }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.68, y: 0, z: -0.32 }),
  max: Object.freeze({ x: 0.68, y: 2.50, z: 0.32 }),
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

const TONES = Object.freeze({
  barkLit: makeTone('timber', 0x6f533c, 0.018),
  barkBurl: makeTone('timber', 0x5c4330, 0.020),
  barkMain: makeTone('timber', 0x453224, 0.018),
  barkDeep: makeTone('timber', 0x2c1f16, 0.015),
  rootSole: makeTone('timber', 0x221710, 0.012),
  heartWarm: makeTone('timber', 0x825f3f, 0.016),
  mossBright: makeTone('fur', 0x70ad4b, 0.020),
  mossMid: makeTone('fur', 0x4d8236, 0.018),
  mossDeep: makeTone('fur', 0x2c5725, 0.016),
  leafSun: makeTone('fur', 0x7dc24c, 0.020),
  leafMain: makeTone('fur', 0x3a7c32, 0.018),
  leafDark: makeTone('fur', 0x234f24, 0.016),
  autumnGold: makeTone('fur', 0xe8a436, 0.020),
  autumnMid: makeTone('fur', 0xc96324, 0.020),
  autumnDeep: makeTone('fur', 0x8a3418, 0.016),
  stoneLit: makeTone('ashlar', 0x8a9396, 0.015),
  stoneMain: makeTone('ashlar', 0x636c70, 0.016),
  stoneMoss: makeTone('ashlar', 0x495b52, 0.016),
  runeCore: makeTone('ashlar', 0xeaffb0, 0.010),
  runeEmerald: makeTone('ashlar', 0x5ce87e, 0.012),
  runeAmber: makeTone('ashlar', 0xf6b93b, 0.012),
  runeTeal: makeTone('ashlar', 0x3ad6ba, 0.012),
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'chief';
  const specialty = rank === 'specialist' && SPECIALTIES.includes(raw.specialty) ? raw.specialty : null;
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'autumn_amber' ? 'autumn_amber' : null;
  return { familyId: 'treant', rank, specialty, form, regional };
}

function makeBarkShader(mossBoost = 0) {
  return (x, y, z, nx = 0, ny = 0, nz = 0) => {
    const twist = Math.atan2(z, x) * 3.0 + y * 0.24;
    const furrow = Math.sin(twist) * 0.65 + Math.cos(x * 0.55 - z * 0.45 + y * 0.12) * 0.35;
    if (ny > 0.68 - mossBoost && Math.sin(x * 0.45 + z * 0.5) > -0.15) {
      return { color: ny > 0.84 ? TONES.mossBright(x, y, z) : TONES.mossMid(x, y, z), mat: 'foliage' };
    }
    if (furrow < -0.52 || ny < -0.45) return { color: TONES.barkDeep(x, y, z), mat: 'timber' };
    if (furrow > 0.55 || (ny > 0.38 && nz > 0.15)) return { color: TONES.barkLit(x, y, z), mat: 'timber' };
    if (furrow > 0.15) return { color: TONES.barkBurl(x, y, z), mat: 'timber' };
    return { color: TONES.barkMain(x, y, z), mat: 'timber' };
  };
}

function makeCanopyShader(isAutumn) {
  return (x, y, z, nx = 0, ny = 0, nz = 0) => {
    const wave = Math.sin(x * 0.5 + y * 0.45 - z * 0.42);
    const sun = ny * 0.72 + nz * 0.16 + Math.abs(nx) * 0.12 + wave * 0.18;
    if (isAutumn) {
      if (sun > 0.45) return { color: TONES.autumnGold(x, y, z), mat: 'foliage' };
      if (sun < -0.18) return { color: TONES.autumnDeep(x, y, z), mat: 'foliage' };
      return { color: TONES.autumnMid(x, y, z), mat: 'foliage' };
    }
    if (sun > 0.46) return { color: TONES.leafSun(x, y, z), mat: 'foliage' };
    if (sun < -0.22) return { color: TONES.leafDark(x, y, z), mat: 'foliage' };
    return { color: TONES.leafMain(x, y, z), mat: 'foliage' };
  };
}

const stoneWardShader = makeSegmentedShader({
  lit: () => TONES.stoneLit,
  main: () => TONES.stoneMain,
  shade: () => TONES.stoneMoss,
  litThreshold: 0.35,
  shadeThreshold: -0.2,
  mat: 'ashlar',
});

function buildTreantEliteRig(id = ASSET_ID, ctx = {}) {
  const look = normalizeLook(ctx.look);
  const isAutumn = look.regional === 'autumn_amber';
  const isLord = look.rank === 'lord';
  const isAntlerCanopy = look.form === 'antler_canopy';
  const specRole = look.specialty;
  const isIronburlWarden = look.rank === 'specialist' && specRole === 'ironburl_warden';
  const isMossCaller = look.rank === 'specialist' && specRole === 'moss_caller';
  const isAmberHeart = look.rank === 'specialist' && specRole === 'amber_heart';

  const barkShade = makeBarkShader(isMossCaller ? 0.2 : 0);
  const mossShade = makeSegmentedShader({
    lit: () => (isAutumn ? TONES.autumnGold : TONES.mossBright),
    main: () => (isAutumn ? TONES.autumnMid : TONES.mossMid),
    shade: () => (isAutumn ? TONES.autumnDeep : TONES.mossDeep),
    litThreshold: 0.32,
    shadeThreshold: -0.24,
    mat: 'foliage',
  });
  const canopyShade = makeCanopyShader(isAutumn);
  const heartCoreTone = isMossCaller ? TONES.runeTeal : isAmberHeart ? TONES.runeAmber : TONES.runeEmerald;
  const coreBrightTone = isAmberHeart ? TONES.runeAmber : TONES.runeCore;

  const rootSoleShade = (x, y, z) => ({ color: TONES.rootSole(x, y, z), mat: 'timber' });

  const handle = buildMythicHumanoidRig({
    id,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    socketSpecs: SOCKET_SPECS,
    sculpt(part) {
      // 1. PELVIS: Twisted gnarled root-bole hip mass with organic hanging bark & moss loin fronds
      part('pelvis', 'root', [0, 34, 0], [-14, 22, -10], [14, 42, 10], 'timber', (h) => {
        h.superEllipsoid(0, 35, 0, 11.2, 6.2, 7.6, 2.25, barkShade, 'timber');
        h.ellipsoid(0, 31, 0, 8.2, 4.4, 6.2, barkShade, 'timber');
        // Braided twisted root girdle wrapping hips
        for (let a = 0; a < 18; a += 1) {
          const theta = (a / 18) * Math.PI * 2;
          const gx = Math.cos(theta) * 10.6;
          const gz = Math.sin(theta) * 7.2;
          const gy = 37.5 + Math.sin(theta * 3) * 1.1;
          h.ellipsoid(gx, gy, gz, 2.0, 2.0, 2.0, isMossCaller ? mossShade : barkShade, isMossCaller ? 'foliage' : 'timber');
        }
        // Sculpted curved hanging moss-bark loin fronds (firmly overlapped into pelvis at y=34)
        for (const [fx, drop, fz] of [[-7, 25, 4.5], [-3, 23, 6.0], [1, 24, 6.2], [5, 23, 5.6], [8, 26, 4.0], [-5, 25, -5.0], [0, 24, -6.0], [5, 25, -5.0]]) {
          h.sculptChain(
            [
              { x: fx, y: 34.5, z: fz * 0.85, rx: 1.9, ry: 2.0, rz: 1.8, p: 2.1 },
              { x: fx * 1.04, y: (34.5 + drop) * 0.5, z: fz, rx: 1.7, ry: 2.2, rz: 1.5, p: 2.1 },
              { x: fx * 1.06, y: drop, z: fz * 1.02, rx: 1.35, ry: 1.4, rz: 1.3, p: 2.0 },
            ],
            Math.abs(fx) <= 3 && fz > 0 ? mossShade : barkShade,
            Math.abs(fx) <= 3 && fz > 0 ? 'foliage' : 'timber',
          );
        }
      });

      // 1b. Articulated gnarled rear root-bough (`tail_0`) embedded solidly into rear pelvis
      part('tail_0', 'pelvis', [0, 34, -6], [-6, 26, -16], [6, 40, -2], 'timber', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 34.4, z: -4.0, rx: 2.8, ry: 2.6, rz: 2.6, p: 2.2 },
            { x: 0.4, y: 33.4, z: -8.6, rx: 2.3, ry: 2.2, rz: 2.4, p: 2.2 },
            { x: -0.4, y: 30.2, z: -12.8, rx: 1.7, ry: 1.8, rz: 1.8, p: 2.1 },
          ],
          barkShade,
          'timber',
        );
      });

      // 2. TORSO: Asymmetrical gnarled oak-bark V-taper, recessed spirit heartwood core & huge spreading branch shoulders
      part('torso', 'pelvis', [0, 40, 0], [-24, 38, -14], [24, 78, 13], 'timber', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 42,
          waistY: 48,
          chestY: 57,
          shoulderY: 63,
          zPelvis: -0.5,
          zWaist: 0,
          zChest: 1.2,
          zShoulder: 0.4,
          rPelvis: [9.8, 5.2, 6.8],
          rWaist: [8.4, 5.0, 5.8],
          rChest: [13.2, 7.6, 8.6],
          rShoulder: [15.4, 5.2, 7.4],
          shadeFn: barkShade,
          mat: 'timber',
        });

        // Subtle forward elder stoop hump & twisted oak dorsal buttress ridges
        h.ellipsoid(-1.0, 62, -5.2, 10.5, 7.2, 6.4, barkShade, 'timber');
        for (const [rx, ry0, ry1, tilt] of [[-7, 46, 66, -1.8], [0, 44, 68, 0.2], [7, 46, 66, 1.8]]) {
          h.sculptChain(
            [
              { x: rx * 0.72, y: ry0, z: -5.2, rx: 2.5, ry: 2.6, rz: 2.4, p: 2.1 },
              { x: rx + tilt * 0.5, y: (ry0 + ry1) * 0.5, z: -7.8, rx: 3.1, ry: 3.4, rz: 2.8, p: 2.1 },
              { x: rx + tilt, y: ry1, z: -6.8, rx: 2.6, ry: 2.8, rz: 2.4, p: 2.1 },
            ],
            barkShade,
            'timber',
          );
        }

        // Twisted sculptural root-ribs arcing diagonally around the chest alcove
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 3.8, y: 46, z: 6.2, rx: 2.2, ry: 2.0, rz: 2.2, p: 2.15 },
              { x: s * 7.6, y: 52, z: 7.4, rx: 2.3, ry: 2.4, rz: 2.2, p: 2.15 },
              { x: s * 7.2, y: 59, z: 7.6, rx: 2.2, ry: 2.2, rz: 2.2, p: 2.15 },
              { x: s * 3.2, y: 63.5, z: 6.4, rx: 2.0, ry: 2.0, rz: 2.0, p: 2.15 },
            ],
            (x, y, z) => ({ color: TONES.barkLit(x, y, z), mat: 'timber' }),
            'timber',
          );
        }

        // Recessed emerald-amber glowing heartwood core (`emissive_rune` strictly on chest, decoupled from eye_luminous!)
        h.clearBox(-4, 51, 7, 4, 59, 12);
        const coreScale = isAmberHeart ? 1.2 : 1.0;
        h.ellipsoid(0, 55, 7.6, 3.8 * coreScale, 4.6 * coreScale, 2.2, (x, y, z) => {
          const d = Math.hypot(x / (3.4 * coreScale), (y - 55) / (4.2 * coreScale));
          return { color: d < 0.52 ? coreBrightTone(x, y, z) : heartCoreTone(x, y, z), mat: 'emissive_rune' };
        }, 'emissive_rune');
        // Carved timber diagonal lattice rib framing chest core without burying it
        h.sculptChain(
          [
            { x: -5.2, y: 52, z: 8.6, rx: 1.4, ry: 1.3, rz: 1.4, p: 2.1 },
            { x: -4.2, y: 55.5, z: 9.2, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.1 },
            { x: -4.8, y: 59, z: 8.6, rx: 1.4, ry: 1.3, rz: 1.4, p: 2.1 },
          ],
          barkShade,
          'timber',
        );
        h.sculptChain(
          [
            { x: 5.2, y: 52, z: 8.6, rx: 1.4, ry: 1.3, rz: 1.4, p: 2.1 },
            { x: 4.2, y: 55.5, z: 9.2, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.1 },
            { x: 4.8, y: 59, z: 8.6, rx: 1.4, ry: 1.3, rz: 1.4, p: 2.1 },
          ],
          barkShade,
          'timber',
        );

        // HUGE ASYMMETRIC SPREADING BRANCH SHOULDERS (left sweeps higher & lusher, right rugged oak horn-burl)
        h.sculptChain(
          [
            { x: -12.5, y: 63, z: 0, rx: 5.6, ry: 4.8, rz: 5.8, p: 2.2 },
            { x: -17.0, y: 66.5, z: -1.0, rx: 4.8, ry: 4.0, rz: 4.6, p: 2.2 },
            { x: -20.5, y: 70.5, z: -2.2, rx: 3.0, ry: 2.8, rz: 2.8, p: 2.1 },
          ],
          barkShade,
          'timber',
        );
        h.ellipsoid(-17.8, 69.5, -1.2, 5.2, 3.6, 5.0, canopyShade, 'foliage');
        h.ellipsoid(-20.4, 72.2, -2.5, 3.6, 2.8, 3.4, canopyShade, 'foliage');
        // Draped left shoulder mossy vines (connected directly into shoulder foliage)
        for (const vz of [-3.5, 1.5]) {
          h.sculptChain(
            [
              { x: -19.2, y: 68.5, z: vz, rx: 1.4, ry: 1.8, rz: 1.4, p: 2.0 },
              { x: -19.8, y: isMossCaller ? 54 : 59, z: vz + 0.5, rx: 1.25, ry: 1.6, rz: 1.25, p: 2.0 },
            ],
            mossShade,
            'foliage',
          );
        }

        h.sculptChain(
          [
            { x: 12.5, y: 62.5, z: 0.4, rx: 5.8, ry: 4.8, rz: 5.8, p: 2.2 },
            { x: 17.4, y: 65.0, z: -0.6, rx: 4.6, ry: 3.8, rz: 4.5, p: 2.2 },
            { x: 20.6, y: 68.6, z: -2.0, rx: 2.8, ry: 2.5, rz: 2.6, p: 2.1 },
          ],
          barkShade,
          'timber',
        );
        h.ellipsoid(17.5, 67.8, -0.5, 4.6, 3.2, 4.4, mossShade, 'foliage');
        // Sweeping back shoulder bough ridge & lush moss cape across upper back
        h.ellipsoid(0, 67.0, -5.8, 12.0, 4.4, 5.2, canopyShade, 'foliage');

        // Variant-specific torso regalia
        if (isIronburlWarden) {
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 14.5, y: 65, z: -3.0, rx: 3.4, ry: 4.6, rz: 2.4, p: 2.3 },
                { x: s * 16.5, y: 72, z: -4.2, rx: 2.8, ry: 3.6, rz: 2.0, p: 2.3 },
              ],
              stoneWardShader,
              'ashlar',
            );
            h.box(s * 15, 66, -1, s * 16, 70, 0, () => TONES.runeEmerald, 'emissive_rune');
          }
        } else if (isMossCaller) {
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 19.5, y: 69, z: 0.5, rx: 1.4, ry: 1.6, rz: 1.4, p: 2.0 },
                { x: s * 19.8, y: 63, z: 2.0, rx: 1.9, ry: 2.2, rz: 1.9, p: 2.0 },
              ],
              () => TONES.runeTeal,
              'emissive_rune',
            );
          }
        } else if (isAmberHeart) {
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 16.2, y: 67.5, z: 0.5, rx: 2.0, ry: 2.4, rz: 2.0, p: 2.15 },
                { x: s * 19.4, y: 74.5, z: 1.5, rx: 1.4, ry: 2.0, rz: 1.4, p: 2.15 },
              ],
              () => TONES.runeAmber,
              'emissive_rune',
            );
          }
        } else if (isLord) {
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 9.5, y: 64, z: -6.5, rx: 2.6, ry: 3.0, rz: 2.4, p: 2.15 },
                { x: s * 12.8, y: 74.5, z: -9.5, rx: 1.8, ry: 2.2, rz: 1.8, p: 2.15 },
              ],
              barkShade,
              'timber',
            );
            h.ellipsoid(s * 12.8, 75.5, -9.5, 2.2, 2.2, 2.2, () => TONES.runeAmber, 'emissive_rune');
          }
        }
      });

      // 3. NECK: Thick moss-draped ancient oak neck column overlapping torso & head cleanly
      part('neck', 'torso', [0, 62, 1], [-8, 59, -6], [8, 69, 6], 'timber', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 61.5, z: -0.5, rx: 6.8, ry: 3.6, rz: 5.4, p: 2.2 },
            { x: 0, y: 65.5, z: 0.8, rx: 5.8, ry: 3.4, rz: 4.8, p: 2.2 },
            { x: 0, y: 68.0, z: 1.8, rx: 5.4, ry: 2.8, rz: 4.4, p: 2.2 },
          ],
          barkShade,
          'timber',
        );
      });

      // 4. HEAD: Deeply carved elder bark visage, mossy elder beard, sweeping branch-antlers, multi-tiered canopy crown & Style B `eye_luminous`
      part('head', 'neck', HEAD_PIVOT, [-26, 57, -12], [26, 98, 13], 'timber', (h) => {
        // Tapered gnarled cranium + long wise elder bark face
        h.sculptChain(
          [
            { x: 0, y: 66.5, z: 0.5, rx: 6.8, ry: 4.4, rz: 6.8, p: 2.25 },
            { x: 0, y: 70.5, z: 1.5, rx: 7.4, ry: 5.2, rz: 7.4, p: 2.25 },
            { x: 0, y: 74.5, z: 0.8, rx: 6.6, ry: 4.2, rz: 6.8, p: 2.2 },
          ],
          barkShade,
          'timber',
        );
        // Sculpted deep brow shelf & proud gnarled wooden nose ridge between eyes
        h.superEllipsoid(0, 72.0, 6.2, 6.2, 2.2, 3.6, 2.3, barkShade, 'timber');
        h.sculptChain(
          [
            { x: 0, y: 69.2, z: 8.6, rx: 1.4, ry: 1.8, rz: 1.9, p: 2.2 },
            { x: 0, y: 65.8, z: 9.4, rx: 1.5, ry: 1.8, rz: 2.0, p: 2.2 },
          ],
          (x, y, z) => ({ color: TONES.barkLit(x, y, z), mat: 'timber' }),
          'timber',
        );
        // High gnarled cheekbones framing the recessed eyes
        for (const s of [-1, 1]) {
          h.ellipsoid(s * 5.2, 66.5, 6.5, 2.4, 2.5, 3.0, barkShade, 'timber');
        }
        // Flowing mossy-bark elder beard sculpted smoothly from chin down to y=59 (1 solid component!)
        for (const [bx, drop, bz] of [[-3.2, 61.2, 6.8], [0, 59.0, 7.6], [3.2, 61.2, 6.8]]) {
          h.sculptChain(
            [
              { x: bx, y: 65.2, z: bz - 0.6, rx: 2.1, ry: 2.2, rz: 2.0, p: 2.1 },
              { x: bx * 0.9, y: drop + 2.0, z: bz, rx: 1.9, ry: 2.2, rz: 1.8, p: 2.1 },
              { x: bx * 0.72, y: drop, z: bz - 0.2, rx: 1.5, ry: 1.5, rz: 1.4, p: 2.0 },
            ],
            bx === 0 ? mossShade : barkShade,
            bx === 0 ? 'foliage' : 'timber',
          );
        }

        // STYLE B: Glowing ancient forest emerald-amber `eye_luminous` (ID 33) + `eyelid_skin` (ID 31)
        h.placeForwardEyePair({
          xStartAbs: EYE_X_START,
          yEven: EYE_Y_EVEN,
          zCornea: EYE_Z_CORNEA,
          widthX: 3,
          heightY: 2,
          depthZ: 2,
          eyeStyle: 'luminous',
          irisHex: EYE_IRIS_HEX,
          glintHex: EYE_GLINT_HEX,
          lidHex: EYE_LID_HEX,
          browHex: EYE_BROW_HEX,
        });

        // Seal lateral/top/bottom walls of rear eye slice (zCornea - 1) so orbits stay crisp and deep
        for (const s of [-1, 1]) {
          for (let gy = EYE_Y_EVEN; gy <= EYE_Y_EVEN + 1; gy += 1) {
            h.point(s * (EYE_X_START + 3), gy, EYE_Z_CORNEA - 1, EYE_LID_HEX, 'eyelid_skin');
            h.point(s * (EYE_X_START - 1), gy, EYE_Z_CORNEA - 1, EYE_LID_HEX, 'eyelid_skin');
          }
          for (let gx = EYE_X_START - 1; gx <= EYE_X_START + 3; gx += 1) {
            h.point(s * gx, EYE_Y_EVEN - 1, EYE_Z_CORNEA - 1, EYE_LID_HEX, 'eyelid_skin');
            h.point(s * gx, EYE_Y_EVEN + 2, EYE_Z_CORNEA - 1, EYE_BROW_HEX, 'eyelid_skin');
          }
        }
        // Clear overhanging brow voxel directly above front orbit so glowing eyes shine at LOD1 too
        h.clearBox(-4, EYE_Y_EVEN + 2, EYE_Z_CORNEA + 1, -2, EYE_Y_EVEN + 2, EYE_Z_CORNEA + 2);
        h.clearBox(2, EYE_Y_EVEN + 2, EYE_Z_CORNEA + 1, 4, EYE_Y_EVEN + 2, EYE_Z_CORNEA + 2);

        // Subtle recessed forehead spirit bark crease (`timber`, keeping eye_luminous unique on face!)
        h.box(0, 72, 9, 0, 74, 9, () => TONES.barkDeep, 'timber');

        // Sweeping branching stag-antlers arching wide and upward into multi-tiered canopy crown!
        const spread = isAntlerCanopy || isLord ? 1.15 : 1.0;
        for (const s of [-1, 1]) {
          // Primary sweeping antler bough
          h.sculptChain(
            [
              { x: s * 4.5, y: 74.5, z: 0.5, rx: 2.6, ry: 2.6, rz: 2.4, p: 2.15 },
              { x: s * 9.5 * spread, y: 80.0, z: -1.5, rx: 2.2, ry: 2.3, rz: 2.1, p: 2.15 },
              { x: s * 15.0 * spread, y: 85.5, z: -3.2, rx: 1.85, ry: 1.9, rz: 1.8, p: 2.1 },
              { x: s * 18.8 * spread, y: 89.2, z: -4.2, rx: 1.5, ry: 1.6, rz: 1.5, p: 2.05 },
            ],
            barkShade,
            'timber',
          );
          // Secondary upward-curving tine branching off mid-antler
          h.sculptChain(
            [
              { x: s * 9.2 * spread, y: 79.8, z: -1.2, rx: 1.8, ry: 1.8, rz: 1.7, p: 2.1 },
              { x: s * 10.6 * spread, y: 86.2, z: 0.5, rx: 1.5, ry: 1.6, rz: 1.5, p: 2.1 },
            ],
            barkShade,
            'timber',
          );
          // Outer forward crown fork
          h.sculptChain(
            [
              { x: s * 14.5 * spread, y: 85.0, z: -2.8, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.1 },
              { x: s * 16.5 * spread, y: 89.0, z: 0.2, rx: 1.4, ry: 1.5, rz: 1.4, p: 2.05 },
            ],
            barkShade,
            'timber',
          );

          // Multi-tiered lush asymmetrical leafy canopy clusters perched cleanly on antlers (well above eyes y>=76!)
          h.ellipsoid(s * 16.5 * spread, 90.0, -3.5, 5.2, 3.8, 4.8, canopyShade, 'foliage');
          h.ellipsoid(s * 11.2 * spread, 88.0, 0.2, 4.8, 3.6, 4.4, canopyShade, 'foliage');
          if (isAntlerCanopy || isLord) {
            h.ellipsoid(s * 19.8 * spread, 91.2, -4.5, 3.8, 3.2, 3.8, canopyShade, 'foliage');
          }
          // Hanging mossy willow vines trailing cleanly from outer antler canopy (|x| >= 14 -> clear of eyes!)
          h.sculptChain(
            [
              { x: s * 15.8 * spread, y: 87.5, z: -3.2, rx: 1.4, ry: 1.6, rz: 1.4, p: 2.0 },
              { x: s * 16.2 * spread, y: isMossCaller ? 74.5 : 80.5, z: -3.0, rx: 1.25, ry: 1.5, rz: 1.25, p: 2.0 },
            ],
            mossShade,
            'foliage',
          );

          if (isIronburlWarden) {
            h.sculptChain(
              [
                { x: s * 4.5, y: 76.0, z: 2.2, rx: 2.0, ry: 2.6, rz: 1.8, p: 2.3 },
                { x: s * 5.8, y: 81.5, z: 1.2, rx: 1.7, ry: 2.2, rz: 1.6, p: 2.3 },
              ],
              stoneWardShader,
              'ashlar',
            );
          }
        }
        // Rich asymmetrical central crown tier bridging both antlers smoothly
        h.ellipsoid(-1.8, 81.5, -1.4, 9.4, 4.8, 7.8, canopyShade, 'foliage');
        h.ellipsoid(2.6, 86.0, -2.0, 7.8, 4.4, 6.8, canopyShade, 'foliage');
        h.ellipsoid(-0.6, 91.0 + (isLord ? 2.2 : 0), -1.8, 6.0, 4.2, 5.6, canopyShade, 'foliage');
        // Solid crown stem connecting central canopy into skull top so LOD1 stays 100% 1-component!
        h.sculptChain(
          [
            { x: 0, y: 74.5, z: -0.8, rx: 3.6, ry: 2.8, rz: 3.6, p: 2.15 },
            { x: 0, y: 83.0, z: -1.4, rx: 3.2, ry: 3.2, rz: 3.2, p: 2.15 },
          ],
          barkShade,
          'timber',
        );
      });

      // 5. MASSIVE GNARLED WOODEN CLUB-ARMS (2-segment `arm_*_upper -> arm_*_lower`, set outward!)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const shX = s * 17;
        const elX = shX + s * 3;
        const elY = 40;
        const elZ = 3;
        const isRight = s > 0;
        const upLoX = isRight ? 9 : -26;
        const upHiX = isRight ? 26 : -9;
        const lowLoX = isRight ? 13 : -27;
        const lowHiX = isRight ? 27 : -13;

        part(`arm_${side}_upper`, 'torso', [shX, 60, 0], [upLoX, 35, -6], [upHiX, 67, 9], 'timber', (h) => {
          // Muscular gnarled upper bough ending in solid elbow burl overlapping `arm_*_lower`
          h.sculptChain(
            [
              { x: shX - s * 2.5, y: 61.5, z: 0, rx: 4.8, ry: 4.6, rz: 4.8, p: 2.2 },
              { x: shX + s * 2.0, y: 50.0, z: 0.6, rx: 4.2, ry: 4.6, rz: 4.2, p: 2.2 },
              { x: shX + s * 3.0, y: 40.0, z: 2.8, rx: 4.6, ry: 4.6, rz: 4.6, p: 2.25 },
            ],
            barkShade,
            'timber',
          );
          // Moss cap over upper elbow burl
          h.ellipsoid(shX + s * 2.8, 43.0, 0.5, 3.6, 2.5, 3.5, mossShade, 'foliage');
        });

        part(`arm_${side}_lower`, `arm_${side}_upper`, [elX, elY, elZ], [lowLoX, 17, -3], [lowHiX, 46, 14], 'timber', (h) => {
          // Heavy ironwood club forearm overlapping elbow pivot solidly down into gnarled fist
          h.sculptChain(
            [
              { x: shX + s * 3.0, y: 40.2, z: 3.0, rx: 4.6, ry: 4.6, rz: 4.6, p: 2.25 },
              { x: shX + s * 3.6, y: 30.0, z: 6.0, rx: isRight ? 5.4 : 4.8, ry: 5.2, rz: isRight ? 5.2 : 4.8, p: 2.25 },
              { x: shX + s * 3.4, y: 23.0, z: 7.6, rx: isRight ? 4.8 : 4.4, ry: 4.6, rz: isRight ? 4.6 : 4.2, p: 2.2 },
            ],
            barkShade,
            'timber',
          );
          // Subtle glowing sap-rune groove along outer forearm
          h.box(
            shX + s * 6,
            29,
            5,
            shX + s * 7,
            37,
            7,
            () => (isMossCaller ? TONES.runeTeal : isAmberHeart ? TONES.runeAmber : TONES.runeEmerald),
            'emissive_rune',
          );
          // Gnarled curled club knuckles on fist front
          for (const ky of [21, 24]) {
            h.ellipsoid(shX + s * 3.4, ky, 10.0, 2.6, 1.8, 2.4, (x, y, z) => ({ color: TONES.barkBurl(x, y, z), mat: 'timber' }), 'timber');
          }
          if (isIronburlWarden && !isRight) {
            // Carved stone ward buckler bound cleanly onto left club forearm
            h.superEllipsoid(shX - 6.0, 33, 5.5, 2.2, 8.2, 5.6, 2.35, stoneWardShader, 'ashlar');
            h.ellipsoid(shX - 7.4, 33, 5.5, 1.5, 2.2, 2.2, () => TONES.runeEmerald, 'emissive_rune');
          }
          if (isAmberHeart) {
            h.ellipsoid(shX + s * 3.6, 22, 10.8, 2.2, 2.2, 2.2, () => TONES.runeAmber, 'emissive_rune');
          }
        });
      }

      // 6. STOUT TWISTED-TRUNK LEGS & WIDE SPLAYED ROOT-BUTTRESS FEET (flush at y = 0..2)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const hipX = s * 8;
        part(`leg_${side}_upper`, 'pelvis', [hipX, 32, 0], [hipX - 6, 15, -7], [hipX + 6, 36, 7], 'timber', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 33.0, z: 0, rx: 5.0, ry: 4.2, rz: 5.0, p: 2.2 },
              { x: hipX + s * 0.8, y: 24.5, z: 1.4, rx: 4.5, ry: 4.0, rz: 4.5, p: 2.2 },
              { x: hipX + s * 1.0, y: 17.0, z: 1.6, rx: 4.2, ry: 3.6, rz: 4.2, p: 2.2 },
            ],
            barkShade,
            'timber',
          );
        });

        part(`leg_${side}_lower`, `leg_${side}_upper`, [hipX, 17, 1], [hipX - 9, 0, -10], [hipX + 9, 20, 13], 'timber', (h) => {
          h.sculptBipedLeg({
            xHip: hipX + s * 1.0,
            hipY: 17.2,
            kneeY: 14.2,
            ankleY: 5.5,
            zHip: 1.6,
            kneeZOff: 0.4,
            ankleZOff: -0.8,
            footZOff: 1.2,
            rThigh: [4.2, 4.0],
            rKnee: [4.2, 4.2],
            rShin: [4.4, 4.6],
            rAnkle: [4.8, 5.0],
            footH: 2,
            footRx: 4.8,
            footRz: 5.2,
            footStyle: 'root',
            legShade: barkShade,
            footShade: barkShade,
            soleShade: rootSoleShade,
            legMat: 'timber',
            footMat: 'timber',
          });
          // Dramatic splayed gripping gnarled root toes & heel buttresses grounded solidly at y = 0..2
          const fx = hipX + s * 1.0;
          for (const [dx, dz] of [[-4.2, 6.2], [0, 8.2], [4.2, 6.2], [-3.8, -5.8], [3.8, -5.8]]) {
            h.sculptChain(
              [
                { x: fx, y: 4.6, z: 1.8, rx: 2.0, ry: 2.0, rz: 2.0, p: 2.15 },
                { x: fx + dx, y: 1.1, z: 1.8 + dz, rx: 1.65, ry: 1.2, rz: 1.65, p: 2.15 },
              ],
              (x, y, z) => (y === 0 ? rootSoleShade(x, y, z) : barkShade(x, y, z)),
              'timber',
            );
          }
          // Mossy burl kneecap
          h.ellipsoid(fx, 16.5, 4.8, 3.0, 2.5, 2.6, mossShade, 'foliage');
          // Wide solid root sole reinforcement ensuring ground-flush y = 0..2 at LOD0 & LOD1
          h.cylinderY(fx, 0, 2, 2.0, 5.0, 5.6, (x, y, z) => (y === 0 ? rootSoleShade(x, y, z) : barkShade(x, y, z)), 'timber');
        });
      }
    },
  });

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

export function buildVisual(ctx = {}) {
  return buildTreantEliteRig(ASSET_ID, ctx);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildTreantEliteRig(ASSET_ID, id);
  }
  return buildTreantEliteRig(id || ASSET_ID, ctx);
}

export function createInstance() {
  return ASSET_ENTRY.createInstance();
}

const BASE_ENTRY = buildMythicEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '古林树精长老',
  nameEn: 'Ancient Grove Treant Elder',
  lore: '深林古木圣苑中的巍峨树精长老，扭曲铁木树瘤肩胸披覆层叠青苔华盖，鹿角古枝垂挂藤须，胸膛深嵌古林荧光符文心核，盘根重足踏地生威。',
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
  tags: ['creature', 'fauna', 'treant', 'elite', 'biped', 'deep_forest', 'grove'],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  domain: 'fauna',
  rigCategory: 'biped',
  sizeTier: 'large_beast',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  colliders: COLLIDERS,
  motionFit: MOTION_FIT,
  creatureMeta: Object.freeze({
    ...BASE_ENTRY.creatureMeta,
    sizeTier: 'large',
    plainNamingVerified: true,
    speciesId: 'treant',
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_stomp', 'roar']),
  }),
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
