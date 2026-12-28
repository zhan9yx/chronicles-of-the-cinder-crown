/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_antfolk_elite.js
 * Wave CR-03 clean rebuild using `mythicHumanoidRigKit.js` (`0.024m/v`).
 *
 * Asset: `cfam_antfolk_elite` (蚂人护巢重卫 / Antfolk Nestguard Elite)
 * Royal antfolk carapace paladin / hive guardian (~2.30m tall):
 * - Broad-shouldered gilded obsidian-crimson armored thorax (`scale`/`forged_metal`/`brass`),
 *   flared dorsal carapace crest, glowing amber pheromone vents (`emissive_rune`), and
 *   massive striped royal rear gaster abdomen (`tail_0`/`tail_1`/`tail_2`).
 * - Angular royal soldier-ant skull with flared cheek guards, gilded sagittal crest,
 *   interlocked golden-edged serrated mandibles (`ashlar`/`brass`), sweeping plumed
 *   antennae, and bright golden Style A `eye_cornea` (ID 30) compound eyes framed in
 *   crisp `eyelid_skin` (ID 31) brows (0.00v drift, symmetric LOD1 survival).
 * - Heavy paladin arms wielding a sculpted royal chitin tower shield (`arm_L_lower`) and
 *   an imposing curved chitin glaive (`arm_R_lower`), armored chitin legs grounded at
 *   `y = 0..2`. Live sockets: `hand.R`, `hand.L`, `back.high`, `head`. Honors all 18 looks.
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

export const ASSET_ID = 'cfam_antfolk_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.024;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'scale',
  'forged_metal',
  'brass',
  'emissive_rune',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['elite', 'nestguard', 'broodwarden']);
const FORMS = Object.freeze(['base', 'spiked_crest']);
const COATS = Object.freeze([null, 'canyon_ochre', 'mine_soot']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'antfolk',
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
        familyId: 'antfolk',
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
  familyId: 'antfolk',
  speciesId: 'antfolk',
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
  id: 'antfolk',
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
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const INTELLIGENCE_TIER = 'Medium';

export const EMERGENT_PRIMITIVES = Object.freeze([
  'doze',
  'sleep',
  'dance',
  'flee_panic',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: 0.25,
  nightGlow: 0.0,
  moodTint: 'amber',
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.44,
  sway: 0.048,
  lateral: 0.020,
  counter: 0.082,
  tailLag: 0.44,
  crestLag: 0.22,
  breathHz: 0.42,
  breath: 0.002,
  curiosity: 0.16,
  windup: 0.42,
  strike: 0.19,
  recovery: 0.46,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'shield_bash',
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: Object.freeze(['groom', 'doze']),
  eyeProfile: EYE_PROFILE,
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'arachnid_insect',
  archetype: 'agile_biped',
  intelligenceTier: INTELLIGENCE_TIER,
  dignityTier: 'StoicConstruct',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

const HEAD_PIVOT = Object.freeze([0, 79, 4]);
const HEAD_LO_RAW = Object.freeze([-18, 72, -10]);
const _HEAD_LO_CHECK = evenLo(HEAD_LO_RAW[2]); // -10 even -> zCornea 13 odd pairs [12, 13]

const EYE_CFG = Object.freeze({
  xStartAbs: 3,
  yEven: 78,
  zCornea: 13,
  widthX: 3,
  heightY: 2,
  depthZ: 2,
  eyeStyle: 'cornea',
  irisHex: 0xf8c642,
  pupilHex: 0x261408,
  glintHex: 0xfffce8,
  lidHex: 0x2e1410,
  browHex: 0x1c0a08,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VOXEL_SIZE,
  xStartAbs: EYE_CFG.xStartAbs,
  yEven: EYE_CFG.yEven,
  zCornea: EYE_CFG.zCornea,
  widthX: EYE_CFG.widthX,
  heightY: EYE_CFG.heightY,
  eyeStyle: EYE_CFG.eyeStyle,
  irisHex: EYE_CFG.irisHex,
  eyelidHex: EYE_CFG.lidHex,
  pupilShape: 'Compound',
  nocturnal: false,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMythicExpressionSpec({
  vs: VOXEL_SIZE,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#2e1410',
  lashHex: '#1c0a08',
  lipHex: '#421e18',
  backingHex: '#180c0a',
  eyeGlow01: 0.30,
  eyeGlowHex: '#f8c642',
});
export const expressionSpec = EXPRESSION_SPEC;

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -5.0 * VS, 2.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -5.0 * VS, 2.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -4.0 * VS, 17.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, 16.0 * VS, -7.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, 0, -2.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.024, -0.36, 0.144]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([-0.024, -0.36, 0.144]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0.0, 0.432, -0.24]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0.0, 0.312, 0.024]) }),
]);

const ELITE_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.18, 0.20], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.30 }),
  torso: jointLimits('torso', false, { rx: [-0.16, 0.20], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.28 }),
  neck: jointLimits('neck', false, { rx: [-0.26, 0.34], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.44 }),
  head: jointLimits('head', false, { rx: [-0.28, 0.38], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.48 }),
  tail_0: jointLimits('tail', false, { rx: [-0.18, 0.18], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.32 }),
  tail_1: jointLimits('tail', false, { rx: [-0.18, 0.18], ry: [-0.32, 0.32], rz: [-0.14, 0.14], bend: 0.36 }),
  tail_2: jointLimits('tail', false, { rx: [-0.20, 0.20], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.40 }),
  arm_L_upper: jointLimits('shoulder', false, { rx: [-0.72, 0.68], ry: [-0.32, 0.32], rz: [-0.34, 0.24], bend: 0.72 }),
  arm_L_lower: jointLimits('elbow', false, { rx: [-0.72, 0.20], ry: [-0.20, 0.20], rz: [-0.16, 0.16], bend: 0.68 }),
  arm_R_upper: jointLimits('shoulder', false, { rx: [-0.72, 0.68], ry: [-0.32, 0.32], rz: [-0.24, 0.34], bend: 0.72 }),
  arm_R_lower: jointLimits('elbow', false, { rx: [-0.72, 0.20], ry: [-0.20, 0.20], rz: [-0.16, 0.16], bend: 0.68 }),
  leg_L_upper: jointLimits('hip', false, { rx: [-0.58, 0.60], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.62 }),
  leg_L_lower: jointLimits('knee', false, { rx: [0, 0.72], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.72 }),
  foot_L: jointLimits('ankle', false, { rx: [-0.36, 0.36], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.38 }),
  leg_R_upper: jointLimits('hip', false, { rx: [-0.58, 0.60], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.62 }),
  leg_R_lower: jointLimits('knee', false, { rx: [0, 0.72], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.72 }),
  foot_R: jointLimits('ankle', false, { rx: [-0.36, 0.36], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.38 }),
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'elite';
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = COATS.includes(raw.regional) ? raw.regional : null;
  return { familyId: 'antfolk', rank, specialty: null, form, regional };
}

function makeShaders(regional) {
  const isCanyon = regional === 'canyon_ochre';
  const isMine = regional === 'mine_soot';

  const chitLit = makeTone('fur', isCanyon ? 0xa6532c : isMine ? 0x5c2426 : 0x7c262a, 0.016);
  const chitMain = makeTone('fur', isCanyon ? 0x6f331c : isMine ? 0x35181c : 0x4b151a, 0.018);
  const chitShade = makeTone('fur', isCanyon ? 0x3b1a10 : isMine ? 0x1a1216 : 0x260c12, 0.016);

  const metalLit = makeTone('metal', isCanyon ? 0x7f6c5c : isMine ? 0x565c66 : 0x4d4654, 0.016);
  const metalMain = makeTone('metal', isCanyon ? 0x4b3d34 : isMine ? 0x2f333b : 0x28222e, 0.018);
  const metalShade = makeTone('metal', isCanyon ? 0x2a201b : isMine ? 0x1a1d24 : 0x17131d, 0.014);

  const goldLit = makeTone('metal', isCanyon ? 0xf8d87a : 0xf4ca62, 0.016);
  const goldMain = makeTone('metal', isCanyon ? 0xd29c3a : 0xc89234, 0.018);
  const goldShade = makeTone('metal', 0x7c5218, 0.016);

  const boneLit = makeTone('ashlar', 0xf0e4cd, 0.014);
  const boneMain = makeTone('ashlar', 0xc9b596, 0.016);
  const boneShade = makeTone('ashlar', 0x7a6852, 0.014);

  const runeCore = makeTone('ashlar', 0xffe880, 0.012);
  const runeGlow = makeTone('ashlar', 0xf59e1e, 0.014);
  const mouthDark = makeTone('plaster', 0x1c0b0e, 0.010);

  return {
    carapace: makeSegmentedShader({
      lit: chitLit,
      main: chitMain,
      shade: chitShade,
      accent: goldLit,
      litThreshold: 0.34,
      shadeThreshold: -0.24,
      mat: 'scale',
    }),
    scaleArmor: makeSegmentedShader({
      lit: metalLit,
      main: metalMain,
      shade: metalShade,
      litThreshold: 0.32,
      shadeThreshold: -0.28,
      mat: 'scale',
    }),
    scaleGold: makeSegmentedShader({
      lit: goldLit,
      main: goldMain,
      shade: goldShade,
      litThreshold: 0.30,
      shadeThreshold: -0.26,
      mat: 'scale',
    }),
    scaleBone: makeSegmentedShader({
      lit: boneLit,
      main: boneMain,
      shade: boneShade,
      litThreshold: 0.30,
      shadeThreshold: -0.26,
      mat: 'scale',
    }),
    metalCarapace: makeSegmentedShader({
      lit: chitLit,
      main: chitMain,
      shade: chitShade,
      litThreshold: 0.34,
      shadeThreshold: -0.24,
      mat: 'forged_metal',
    }),
    metalBone: makeSegmentedShader({
      lit: boneLit,
      main: boneMain,
      shade: boneShade,
      litThreshold: 0.30,
      shadeThreshold: -0.26,
      mat: 'forged_metal',
    }),
    armor: makeSegmentedShader({
      lit: metalLit,
      main: metalMain,
      shade: metalShade,
      litThreshold: 0.32,
      shadeThreshold: -0.28,
      mat: 'forged_metal',
    }),
    gold: makeSegmentedShader({
      lit: goldLit,
      main: goldMain,
      shade: goldShade,
      litThreshold: 0.30,
      shadeThreshold: -0.26,
      mat: 'brass',
    }),
    bone: makeSegmentedShader({
      lit: boneLit,
      main: boneMain,
      shade: boneShade,
      litThreshold: 0.30,
      shadeThreshold: -0.26,
      mat: 'ashlar',
    }),
    rune: makeSegmentedShader({
      lit: runeCore,
      main: runeGlow,
      shade: runeGlow,
      litThreshold: 0.15,
      shadeThreshold: -0.60,
      mat: 'emissive_rune',
    }),
    scaleRune: makeSegmentedShader({
      lit: runeCore,
      main: runeGlow,
      shade: runeGlow,
      litThreshold: 0.15,
      shadeThreshold: -0.60,
      mat: 'scale',
    }),
    gasterBand: (x, y, z, nx, ny) => {
      const stripe = Math.abs(Math.round(z)) % 6;
      if (stripe === 0 && ny > -0.20 && Math.abs(x) <= 5) {
        return { color: Math.abs(x) <= 2 ? runeCore(x, y, z) : runeGlow(x, y, z), mat: 'brass' };
      }
      if (stripe === 1 || stripe === 5) {
        return { color: ny > 0.25 ? goldLit(x, y, z) : goldMain(x, y, z), mat: 'brass' };
      }
      if (ny < -0.35) {
        return { color: metalShade(x, y, z), mat: 'scale' };
      }
      return { color: ny > 0.32 ? chitLit(x, y, z) : chitMain(x, y, z), mat: 'scale' };
    },
    mouthDark,
    goldLit,
    goldMain,
    boneLit,
    metalLit,
  };
}

function buildAntfolkEliteRig(id = ASSET_ID, ctx = {}) {
  const isCtx = id && typeof id === 'object';
  const resolvedId = isCtx ? ASSET_ID : (id || ASSET_ID);
  const resolvedCtx = isCtx ? id : ctx;
  const look = normalizeLook(resolvedCtx.look);
  const isNestguard = look.rank === 'nestguard';
  const isBroodwarden = look.rank === 'broodwarden';
  const isSpikedCrest = look.form === 'spiked_crest';
  const sh = makeShaders(look.regional);

  const handle = buildMythicHumanoidRig({
    id: resolvedId,
    voxelSizeMeters: Number.isFinite(resolvedCtx.voxelSizeMeters) ? resolvedCtx.voxelSizeMeters : VOXEL_SIZE,
    archetype: 'biped',
    ctx: resolvedCtx,
    motionProfile: MOTION_PROFILE,
    motionFit: resolvedCtx.motionFit ?? motionFit,
    availableActions: AVAILABLE_ACTIONS,
    limits: ELITE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    socketSpecs: SOCKET_SPECS,
    sculpt(part) {
      // 1. PELVIS (heavy royal chitin hip ring, gilded belt & tassets)
      part('pelvis', 'root', [0, 42, 0], [-14, 32, -10], [14, 52, 10], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 36, z: 0, rx: 6.4, ry: 3.0, rz: 4.8, p: 2.25 },
            { x: 0, y: 42, z: 0, rx: 8.6, ry: 4.2, rz: 6.0, p: 2.35 },
            { x: 0, y: 49, z: 0, rx: 5.8, ry: 3.2, rz: 4.4, p: 2.2 },
          ],
          sh.carapace,
          'scale',
        );
        // Side hip tassets
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 7.6, 40.5, 0.2, 3.0, 4.4, 4.6, 2.35, sh.scaleArmor, 'scale');
          h.superEllipsoid(s * 8.4, 43.2, 0.2, 1.8, 1.4, 4.4, 2.3, sh.gold, 'brass');
        }
        // Gilded waist belt & glowing hive-core buckle
        h.superEllipsoid(0, 46.5, 0.4, 8.2, 1.6, 6.0, 2.45, sh.gold, 'brass');
        h.box(-2, 45, 5.2, 2, 48, 7.0, sh.scaleRune, 'scale');
        // Front armored pterygoid tasset
        h.sculptChain(
          [
            { x: 0, y: 44.5, z: 4.8, rx: 3.8, ry: 2.2, rz: 1.8, p: 2.35 },
            { x: 0, y: 36.5, z: 5.4, rx: 2.6, ry: 2.6, rz: 1.4, p: 2.3 },
          ],
          sh.scaleArmor,
          'scale',
        );
        h.box(-1, 37, 6.0, 1, 42, 6.8, sh.gold, 'brass');
      });

      // 2. MASSIVE STRIPED ROYAL GASTER ABDOMEN (`tail_0` -> `tail_1` -> `tail_2`)
      part('tail_0', 'pelvis', [0, 42, -7], [-12, 30, -22], [12, 54, -3], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 42.5, z: -4.5, rx: 5.0, ry: 4.2, rz: 3.6, p: 2.15 },
            { x: 0, y: 41.5, z: -11.0, rx: 7.4, ry: 6.2, rz: 5.0, p: 2.2 },
            { x: 0, y: 40.5, z: -18.5, rx: 9.2, ry: 7.4, rz: 5.6, p: 2.25 },
          ],
          sh.gasterBand,
          'scale',
        );
        h.sculptChain(
          [
            { x: 0, y: 46.5, z: -10.5, rx: 2.0, ry: 2.0, rz: 2.4, p: 2.2 },
            { x: 0, y: 49.0, z: -14.0, rx: 1.3, ry: 1.6, rz: 1.8, p: 2.1 },
          ],
          sh.gold,
          'brass',
        );
      });

      part('tail_1', 'tail_0', [0, 40, -19], [-14, 26, -33], [14, 54, -14], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 40.5, z: -17.5, rx: 9.0, ry: 7.2, rz: 5.2, p: 2.25 },
            { x: 0, y: 38.5, z: -24.5, rx: 8.8, ry: 7.2, rz: 5.4, p: 2.25 },
            { x: 0, y: 36.2, z: -30.5, rx: 6.8, ry: 5.8, rz: 4.8, p: 2.2 },
          ],
          sh.gasterBand,
          'scale',
        );
        h.sculptChain(
          [
            { x: 0, y: 45.8, z: -23.0, rx: 2.0, ry: 1.8, rz: 2.4, p: 2.2 },
            { x: 0, y: 48.2, z: -26.5, rx: 1.2, ry: 1.6, rz: 1.6, p: 2.1 },
          ],
          sh.gold,
          'brass',
        );
      });

      part('tail_2', 'tail_1', [0, 36, -30], [-12, 24, -44], [12, 50, -24], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 36.5, z: -28.0, rx: 6.8, ry: 5.8, rz: 4.6, p: 2.2 },
            { x: 0, y: 33.5, z: -34.0, rx: 4.8, ry: 4.2, rz: 4.0, p: 2.15 },
            { x: 0, y: 30.8, z: -38.8, rx: 2.6, ry: 2.4, rz: 2.6, p: 2.1 },
          ],
          sh.gasterBand,
          'scale',
        );
        // Curved gilded royal stinger
        h.sculptChain(
          [
            { x: 0, y: 30.8, z: -38.4, rx: 1.8, ry: 1.6, rz: 1.8, p: 2.1 },
            { x: 0, y: 29.0, z: -42.0, rx: 1.0, ry: 1.0, rz: 1.2, p: 2.0 },
          ],
          sh.gold,
          'brass',
        );
      });

      // 3. BROAD-SHOULDERED ROYAL PALADIN THORAX + FLARED DORSAL CREST (`torso`)
      part('torso', 'pelvis', [0, 48, 0], [-18, 44, -14], [18, 78, 14], 'scale', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 48.0,
          waistY: 51.5,
          chestY: 62.5,
          shoulderY: 69.0,
          zPelvis: 0,
          zWaist: 0,
          zChest: 1.2,
          zShoulder: 0.6,
          rPelvis: [6.8, 3.6, 5.0],
          rWaist: [5.4, 3.6, 4.2],
          rChest: [10.4, 6.8, 6.6],
          rShoulder: [12.0, 4.4, 5.6],
          shadeFn: sh.carapace,
          beltShade: sh.gold,
          beltMat: 'brass',
          mat: 'scale',
        });

        // Overlapping forged-metal sternum breastplates & gilded ribs
        for (const [ry, rw] of [[56.5, 6.4], [61.5, 8.6], [66.5, 8.0]]) {
          h.superEllipsoid(0, ry, 5.2, rw, 1.8, 2.6, 2.4, sh.armor, 'forged_metal');
          h.superEllipsoid(0, ry + 1.2, 5.8, rw * 0.9, 0.75, 1.8, 2.4, sh.gold, 'brass');
        }
        // Central glowing amber hive-core sternum emblem
        h.box(-1.5, 59, 6.8, 1.5, 65, 8.2, sh.rune, 'emissive_rune');

        // Commanding flared gilded dorsal carapace crest framing shoulders & neck
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 4.5, y: 63.0, z: -5.2, rx: 3.0, ry: 3.2, rz: 2.6, p: 2.3 },
              { x: s * 7.8, y: 69.5, z: -7.0, rx: 2.8, ry: 3.2, rz: 2.4, p: 2.3 },
              { x: s * 10.6, y: 74.8, z: -9.0, rx: 1.8, ry: 2.0, rz: 1.8, p: 2.15 },
            ],
            isBroodwarden ? sh.rune : sh.armor,
            isBroodwarden ? 'emissive_rune' : 'forged_metal',
          );
          h.box(Math.round(s * 7.5) - 1, 61, -7, Math.round(s * 7.5) + 1, 66, -5, sh.rune, 'emissive_rune');
          if (isNestguard) {
            h.sculptChain(
              [
                { x: s * 7.2, y: 69.0, z: -2.0, rx: 3.0, ry: 2.6, rz: 3.4, p: 2.3 },
                { x: s * 13.0, y: 73.2, z: -3.2, rx: 2.2, ry: 2.4, rz: 3.0, p: 2.25 },
              ],
              sh.gold,
              'brass',
            );
          } else if (isBroodwarden) {
            h.superEllipsoid(s * 10.8, 74.8, -9.2, 2.4, 2.4, 2.4, 2.1, sh.rune, 'emissive_rune');
          }
        }
        // Central dorsal crest spine
        h.sculptChain(
          [
            { x: 0, y: 60.0, z: -6.4, rx: 2.2, ry: 3.2, rz: 2.2, p: 2.2 },
            { x: 0, y: 70.0, z: -7.8, rx: 2.0, ry: 3.6, rz: 2.2, p: 2.2 },
            { x: 0, y: 76.2, z: -9.8, rx: 1.4, ry: 1.8, rz: 1.6, p: 2.1 },
          ],
          sh.gold,
          'brass',
        );
        h.superEllipsoid(0, 70.8, 1.0, 7.2, 1.8, 5.4, 2.35, sh.gold, 'brass');
      });

      // 4. ARMORED SEGMENTED NECK (`neck`)
      part('neck', 'torso', [0, 71, 1], [-8, 66, -6], [8, 79, 9], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 68.5, z: 0.6, rx: 4.8, ry: 2.4, rz: 4.4, p: 2.2 },
            { x: 0, y: 73.0, z: 1.8, rx: 4.0, ry: 2.6, rz: 3.8, p: 2.2 },
            { x: 0, y: 77.5, z: 3.2, rx: 4.2, ry: 2.4, rz: 4.0, p: 2.2 },
          ],
          (x, y, z, nx, ny, nz) => (Math.round(y) % 2 === 0 ? sh.scaleGold(x, y, z, nx, ny, nz) : sh.scaleArmor(x, y, z, nx, ny, nz)),
          'scale',
        );
      });

      // 5. ROYAL ANT SKULL, GOLDEN EYES, INTERLOCKED MANDIBLES & PLUMED ANTENNAE (`head`)
      part('head', 'neck', HEAD_PIVOT, HEAD_LO_RAW, [18, 96, 26], 'scale', (h) => {
        // Broad commanding skull capsule + flared temple armor
        h.sculptChain(
          [
            { x: 0, y: 82.0, z: 1.5, rx: 9.0, ry: 4.8, rz: 6.8, p: 2.35 },
            { x: 0, y: 79.2, z: 5.5, rx: 8.6, ry: 4.4, rz: 6.4, p: 2.35 },
            { x: 0, y: 76.2, z: 9.6, rx: 6.8, ry: 3.4, rz: 4.8, p: 2.25 },
            { x: 0, y: 74.6, z: 11.4, rx: 4.8, ry: 2.6, rz: 3.2, p: 2.15 },
          ],
          sh.carapace,
          'scale',
        );
        // Contoured crimson-obsidian temple cheekplate flush around eye sockets (no flat boxy visor!)
        h.superEllipsoid(0, 79.2, 10.6, 7.6, 2.8, 2.8, 2.35, sh.scaleArmor, 'scale');
        h.box(-2, 74, 11, 2, 76, 14, sh.mouthDark, 'scale');

        // Towering gilded royal sagittal crown crest
        h.sculptChain(
          [
            { x: 0, y: 85.8, z: -1.5, rx: 2.4, ry: 2.4, rz: 3.0, p: 2.25 },
            { x: 0, y: 89.2, z: 2.5, rx: 1.8, ry: 2.8, rz: 3.4, p: 2.2 },
            { x: 0, y: 88.0, z: 7.2, rx: 1.5, ry: 2.0, rz: 2.4, p: 2.15 },
          ],
          sh.gold,
          'brass',
        );
        if (isSpikedCrest) {
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 5.8, y: 84.0, z: 2.6, rx: 2.1, ry: 2.0, rz: 2.0, p: 2.15 },
                { x: s * 8.6, y: 87.2, z: 0.8, rx: 1.7, ry: 1.7, rz: 1.7, p: 2.15 },
                { x: s * 11.4, y: 90.4, z: -1.0, rx: 1.45, ry: 1.45, rz: 1.45, p: 2.1 },
              ],
              sh.gold,
              'brass',
            );
          }
        }
        if (isBroodwarden) {
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 3.2, y: 87.5, z: 4.0, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.1 },
                { x: s * 7.5, y: 93.2, z: 2.0, rx: 1.2, ry: 1.3, rz: 1.2, p: 2.0 },
              ],
              sh.gold,
              'brass',
            );
            h.box(Math.round(s * 7.5) - 1, 92, 1, Math.round(s * 7.5) + 1, 94, 3, sh.scaleRune, 'scale');
          }
        }

        // Style A bright golden compound eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        h.placeForwardEyePair(EYE_CFG);

        // Tighter, fiercer interlocked golden-obsidian royal mandibles with ivory inner teeth
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 4.4, y: 75.2, z: 10.6, rx: 1.9, ry: 1.5, rz: 1.8, p: 2.25 },
              { x: s * 7.2, y: 74.6, z: 14.8, rx: 1.65, ry: 1.35, rz: 1.7, p: 2.2 },
              { x: s * 5.8, y: 74.4, z: 19.2, rx: 1.35, ry: 1.2, rz: 1.45, p: 2.15 },
              { x: s * 1.6, y: 74.2, z: 21.8, rx: 1.0, ry: 1.0, rz: 1.1, p: 2.05 },
            ],
            (x, y, z, nx, ny, nz) => (z >= 18.5 ? sh.gold(x, y, z, nx, ny, nz) : z >= 13.8 ? sh.scaleArmor(x, y, z, nx, ny, nz) : sh.carapace(x, y, z, nx, ny, nz)),
            'brass',
          );
          h.point(Math.round(s * 4.8), 75, 16, sh.boneLit, 'scale');
          h.point(Math.round(s * 4.0), 75, 19, sh.goldLit, 'brass');
          // Secondary armor-flank tusk guards
          h.sculptChain(
            [
              { x: s * 7.2, y: 76.8, z: 8.8, rx: 1.5, ry: 1.4, rz: 1.5, p: 2.15 },
              { x: s * 9.0, y: 75.6, z: 11.8, rx: 1.0, ry: 1.0, rz: 1.1, p: 2.05 },
            ],
            sh.gold,
            'brass',
          );
        }

        // Sweeping thick plumed royal antennae (guaranteed 1 component at LOD1!)
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 3.8, y: 84.0, z: 8.2, rx: 1.55, ry: 1.55, rz: 1.55, p: 2.15 },
              { x: s * 8.4, y: 89.8, z: 10.6, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.15 },
              { x: s * 12.2, y: 94.0, z: 13.4, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.1 },
              { x: s * 14.0, y: 92.2, z: 19.2, rx: 1.15, ry: 1.15, rz: 1.15, p: 2.05 },
            ],
            (x, y, z, nx, ny, nz) => (z >= 15 || Math.round(y) % 3 === 0 ? sh.gold(x, y, z, nx, ny, nz) : sh.scaleArmor(x, y, z, nx, ny, nz)),
            'scale',
          );
          h.box(Math.round(s * 12) - 1, 93, 12, Math.round(s * 12) + 1, 95, 16, sh.gold, 'brass');
        }
      });

      // 6. HEAVY PALADIN ARMS: TOWER SHIELD (`arm_L_lower`) & ROYAL CHITIN GLAIVE (`arm_R_lower`)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const sx = s * 12.6;
        const elbowX = s * 16.2;
        const uxLo = s < 0 ? -22 : 8;
        const uxHi = s < 0 ? -8 : 22;

        part(`arm_${side}_upper`, 'torso', [sx, 67, 1], [uxLo, 50, -7], [uxHi, 76, 9], 'scale', (h) => {
          // Layered paladin pauldrons with flared gold rim & crest spike
          h.superEllipsoid(s * 13.8, 69.0, 1.0, 5.2, 4.2, 5.2, 2.35, sh.scaleArmor, 'scale');
          h.superEllipsoid(s * 15.2, 71.0, 1.0, 4.0, 1.6, 4.2, 2.3, sh.gold, 'brass');
          h.sculptChain(
            [
              { x: s * 15.8, y: 71.5, z: 0.6, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.1 },
              { x: s * 19.6, y: 74.8, z: -0.6, rx: 1.1, ry: 1.2, rz: 1.1, p: 2.0 },
            ],
            sh.gold,
            'brass',
          );
          h.sculptChain(
            [
              { x: s * 10.2, y: 66.8, z: 1.0, rx: 3.4, ry: 3.4, rz: 3.4, p: 2.2 },
              { x: s * 14.5, y: 61.8, z: 1.4, rx: 3.6, ry: 3.6, rz: 3.6, p: 2.2 },
              { x: elbowX, y: 53.5, z: 1.8, rx: 3.0, ry: 3.0, rz: 3.0, p: 2.25 },
            ],
            sh.carapace,
            'scale',
          );
        });

        const isLeft = s < 0;
        const lxLo = isLeft ? -25 : 12;
        const lxHi = isLeft ? -12 : 25;
        const lyLo = isLeft ? 28 : 16;
        const lyHi = isLeft ? 66 : 95;
        const lzLo = isLeft ? -4 : -4;
        const lzHi = isLeft ? 16 : 16;

        part(`arm_${side}_lower`, `arm_${side}_upper`, [elbowX, 54, 2], [lxLo, lyLo, lzLo], [lxHi, lyHi, lzHi], 'forged_metal', (h) => {
          h.sculptChain(
            [
              { x: elbowX, y: 55.5, z: 1.8, rx: 3.0, ry: 3.0, rz: 3.0, p: 2.25 },
              { x: s * 17.0, y: 46.5, z: 5.0, rx: 2.8, ry: 2.8, rz: 2.9, p: 2.2 },
              { x: s * 16.8, y: 39.0, z: 8.2, rx: 2.4, ry: 2.4, rz: 2.5, p: 2.2 },
            ],
            sh.armor,
            'forged_metal',
          );
          h.superEllipsoid(s * 16.8, 39.0, 8.2, 2.8, 1.5, 2.9, 2.35, sh.gold, 'brass');
          h.box(Math.round(s * 16.8) - 1, 35, 7, Math.round(s * 16.8) + 1, 39, 10, sh.metalCarapace, 'forged_metal');

          if (isLeft) {
            // Sculpted royal chitin tower shield mounted firmly across left forearm
            const shieldX = -20;
            const shieldW = isNestguard ? 10.5 : 8.5;
            for (let y = 30; y <= 63; y += 1) {
              const t = (y - 30) / 33;
              const rz = t < 0.25 ? 2.8 + t * 14 : (t > 0.85 ? shieldW * (1 - (t - 0.85) * 2.5) : shieldW * 0.72);
              const z0 = Math.round(6.5 - rz);
              const z1 = Math.round(6.5 + rz);
              for (let z = z0; z <= z1; z += 1) {
                const isRim = z <= z0 + 1 || z >= z1 - 1 || y <= 31 || y >= 62;
                const isCenterStripe = Math.abs(z - 6.5) <= 1.2 && y >= 37 && y <= 55;
                h.point(shieldX, y, z, isRim ? sh.gold : sh.metalCarapace, isRim ? 'brass' : 'forged_metal');
                h.point(shieldX - 1, y, z, isRim ? sh.gold : isCenterStripe ? sh.rune : sh.armor, isRim ? 'brass' : isCenterStripe ? 'emissive_rune' : 'forged_metal');
                h.point(shieldX + 1, y, z, sh.armor, 'forged_metal');
              }
            }
            h.box(-20, 42, 4, -16, 48, 8, sh.gold, 'brass');
          } else {
            // Imposing royal chitin glaive gripped solidly by right gauntlet!
            h.sculptChain(
              [
                { x: 18.2, y: 18.5, z: 12.2, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.15 },
                { x: 17.8, y: 39.0, z: 8.2, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.2 },
                { x: 18.2, y: 60.0, z: 4.0, rx: 1.25, ry: 1.25, rz: 1.25, p: 2.15 },
                { x: 18.5, y: 74.0, z: 1.4, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.15 },
              ],
              sh.armor,
              'forged_metal',
            );
            h.superEllipsoid(18.2, 18.0, 12.4, 1.8, 1.8, 1.8, 2.25, sh.gold, 'brass');
            h.superEllipsoid(18.5, 73.5, 1.5, 2.2, 2.0, 2.6, 2.3, sh.gold, 'brass');
            h.box(17, 74, 0, 20, 76, 3, sh.gold, 'brass');
            h.sculptChain(
              [
                { x: 18.5, y: 74.8, z: 1.6, rx: 1.6, ry: 2.4, rz: 3.0, p: 2.3 },
                { x: 18.5, y: 81.5, z: 2.4, rx: 1.5, ry: 3.2, rz: 3.6, p: 2.25 },
                { x: 18.5, y: 87.5, z: 1.6, rx: 1.2, ry: 3.0, rz: 2.6, p: 2.2 },
                { x: 18.5, y: 92.8, z: 0.4, rx: 0.95, ry: 2.0, rz: 1.2, p: 2.0 },
              ],
              (x, y, z, nx, ny, nz) => (z >= 3.2 || y >= 90 ? sh.gold(x, y, z, nx, ny, nz) : sh.metalCarapace(x, y, z, nx, ny, nz)),
              'forged_metal',
            );
            h.sculptChain(
              [
                { x: 18.5, y: 74.5, z: 0.6, rx: 1.2, ry: 1.5, rz: 1.4, p: 2.1 },
                { x: 18.5, y: 73.2, z: -2.8, rx: 1.0, ry: 1.2, rz: 1.1, p: 2.05 },
              ],
              sh.gold,
              'brass',
            );
          }
        });
      }

      // 7. HEAVY ARMORED CHITIN PALADIN LEGS GROUNDED AT `y = 0..2`
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xHip = s * 7.8;
        const xKnee = s * 8.8;
        const xFoot = s * 8.6;
        const legLoX = s < 0 ? -15 : 2;
        const legHiX = s < 0 ? -2 : 15;

        part(`leg_${side}_upper`, 'pelvis', [xHip, 40, 0], [legLoX, 19, -7], [legHiX, 45, 9], 'scale', (h) => {
          h.sculptChain(
            [
              { x: s * 6.4, y: 41.8, z: 0.0, rx: 3.4, ry: 3.4, rz: 3.6, p: 2.25 },
              { x: xHip, y: 36.0, z: 0.8, rx: 4.2, ry: 4.0, rz: 4.2, p: 2.3 },
              { x: xKnee, y: 27.5, z: 1.8, rx: 3.6, ry: 3.6, rz: 3.6, p: 2.25 },
              { x: xKnee, y: 21.5, z: 2.2, rx: 3.1, ry: 3.0, rz: 3.2, p: 2.25 },
            ],
            sh.carapace,
            'scale',
          );
          h.superEllipsoid(xHip + s * 2.2, 32.5, 0.8, 1.8, 5.2, 3.0, 2.35, sh.scaleArmor, 'scale');
          h.box(Math.round(xHip + s * 3.2), 29, -1, Math.round(xHip + s * 3.2), 36, 2, sh.scaleGold, 'scale');
        });

        part(`leg_${side}_lower`, `leg_${side}_upper`, [xKnee, 22, 2], [legLoX, 3, -7], [legHiX, 25, 9], 'forged_metal', (h) => {
          h.sculptChain(
            [
              { x: xKnee, y: 23.2, z: 2.2, rx: 3.1, ry: 2.8, rz: 3.2, p: 2.25 },
              { x: xFoot, y: 13.5, z: -0.6, rx: 2.7, ry: 2.8, rz: 2.8, p: 2.25 },
              { x: xFoot, y: 6.0, z: 0.0, rx: 2.8, ry: 2.4, rz: 3.0, p: 2.25 },
            ],
            sh.armor,
            'forged_metal',
          );
          h.superEllipsoid(xKnee, 22.8, 4.2, 2.4, 2.6, 1.8, 2.3, sh.gold, 'brass');
          h.box(Math.round(xFoot) - 1, 9, 2.4, Math.round(xFoot) + 1, 20, 4.4, sh.gold, 'brass');
        });

        part(`foot_${side}`, `leg_${side}_lower`, [xFoot, 5, 0], [legLoX, 0, -8], [legHiX, 9, 13], 'forged_metal', (h) => {
          h.sculptChain(
            [
              { x: xFoot, y: 6.4, z: 0.0, rx: 2.9, ry: 2.2, rz: 3.0, p: 2.25 },
              { x: xFoot, y: 2.8, z: 1.5, rx: 3.3, ry: 1.8, rz: 3.6, p: 2.3 },
            ],
            sh.armor,
            'forged_metal',
          );
          h.cylinderY(xFoot, 0, 1, 1.6, 3.6, 4.6, sh.armor, 'forged_metal');
          for (const dx of [-3, 0, 3]) {
            h.box(Math.round(xFoot + dx), 0, 5, Math.round(xFoot + dx), 1, 7, sh.gold, 'brass');
            h.box(Math.round(xFoot + dx), 0, 8, Math.round(xFoot + dx), 1, 10, sh.metalBone, 'forged_metal');
          }
          h.box(Math.round(xFoot) - 1, 0, -6, Math.round(xFoot) + 1, 1, -2, sh.gold, 'brass');
        });
      }
    },
    extraAnimate(h, t, clip, actionT) {
      const t0 = h.joints.tail_0;
      const t1 = h.joints.tail_1;
      const t2 = h.joints.tail_2;
      const rate = clip === 'run' ? 7.6 : clip === 'walk' ? 4.4 : 1.1;
      const amp = clip === 'run' ? 0.16 : clip === 'walk' ? 0.10 : 0.04;
      if (t0) {
        t0.rotation.y = amp * Math.sin(t * rate);
        t0.object3D?.rotation?.set?.(t0.rotation.x, t0.rotation.y, t0.rotation.z);
      }
      if (t1) {
        t1.rotation.y = amp * 1.1 * Math.sin(t * rate - 0.6);
        t1.object3D?.rotation?.set?.(t1.rotation.x, t1.rotation.y, t1.rotation.z);
      }
      if (t2) {
        t2.rotation.y = amp * 1.2 * Math.sin(t * rate - 1.2);
        t2.object3D?.rotation?.set?.(t2.rotation.x, t2.rotation.y, t2.rotation.z);
      }
      if (clip === 'attack_claw_r' && h.joints.arm_R_upper) {
        h.joints.arm_R_upper.rotation.x = -0.68 * Math.abs(Math.sin(actionT * 5.2));
        h.joints.arm_R_upper.object3D?.rotation?.set?.(h.joints.arm_R_upper.rotation.x, h.joints.arm_R_upper.rotation.y, h.joints.arm_R_upper.rotation.z);
      }
      if (clip === 'attack_claw_l' && h.joints.arm_L_upper) {
        h.joints.arm_L_upper.rotation.x = -0.58 * Math.abs(Math.sin(actionT * 5.2));
        h.joints.arm_L_upper.object3D?.rotation?.set?.(h.joints.arm_L_upper.rotation.x, h.joints.arm_L_upper.rotation.y, h.joints.arm_L_upper.rotation.z);
      }
    },
  });

  if (resolvedCtx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = resolvedCtx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  handle.groundOffsetY = 0;
  handle.lodLevel = Number(resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0) >= 1 ? 1 : 0;
  handle.lodStep = handle.lodLevel >= 1 ? 2 : 1;
  return handle;
}

export const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.504, y: 0, z: -0.792 }),
  max: Object.freeze({ x: 0.504, y: 2.304, z: 0.792 }),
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
  return buildAntfolkEliteRig(ASSET_ID, ctx);
}

export function build(id = ASSET_ID, ctx = {}) {
  return buildAntfolkEliteRig(id, ctx);
}

const _BASE_ENTRY = buildMythicEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '蚂人护巢重卫',
  nameEn: 'Antfolk Nestguard Elite',
  lore: '守卫岩窟、荒漠峡谷与深井矿脉巢穴的精英阶兵蚁重卫，身披鎏金黑曜绯红几丁质重甲，生有冠脊大颚、背甲棘刺、发光琥珀信息素腺体、几丁质塔盾与重刃长戟。',
  category: 'creature',
  rigCategory: 'biped',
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
  tags: ['creature', 'fauna', 'antfolk', 'biped', 'elite', 'nestguard', 'cavern', 'desert', 'canyon', 'mine'],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ..._BASE_ENTRY,
  itemId: ITEM_ID,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  colliders: COLLIDERS,
  motionFit,
  combatStats: Object.freeze({
    level: 9,
    maxHp: 126,
    ac: 18,
    speed: 8.8,
    abilities: Object.freeze({ STR: 19, DEX: 13, CON: 19, INT: 10, WIS: 13, CHA: 11 }),
    actions: Object.freeze(['attack_bite', 'attack_charge', 'attack_stomp', 'roar']),
    xpReward: 620,
  }),
  build,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function createInstance(ctx = {}) {
  return _BASE_ENTRY.createInstance(ctx);
}
