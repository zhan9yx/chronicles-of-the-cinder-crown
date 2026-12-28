/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_ghoul_base.js
 * Wave CR-04 clean micro-voxel rebuild (`0.022m/v`) using `hostileBipedRigKit.js`.
 *
 * Asset: `cfam_ghoul_base` (食尸鬼 / Crypt Ghoul)
 * Gaunt, hunched crypt carrion eater (~1.66m tall, `biped` / `humanoid`):
 * - Mottled corpse-grey-green skin (`skin_living`), sculpted sunken ribcage with
 *   exposed pale ivory ribs & sternum (`ashlar`), protruding dorsal spinal
 *   vertebrae ridge (`ashlar`), and tattered burial shroud wraps (`fabric`, `tail_0`).
 * - Gaunt skull-ridged head with swept pointed undead ears, sculpted ragged
 *   fanged jaw grimace solid inside `head` (no separate `jaw` bone), and
 *   **Style B `eye_luminous` (ID 33)** pale-virulent yellow-green eyes framed in
 *   crisp **`eyelid_skin` (ID 31)**, strictly decoupled from body/claw `emissive_rune`.
 * - Overlong sinewy arms tipped with elongated toxic blight-green claws
 *   (`emissive_rune` glowing venom tips on `rabid_frenzy`/veteran looks),
 *   and clawed undead feet grounded flush at `y = 0..2`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildHostileBipedEntry,
  buildHostileBipedRig,
  computeForwardEyeSockets,
  createHostileExpressionSpec,
  evenLo,
  makeSegmentedShader,
  makeTone,
} from '../../shared/hostileBipedRigKit.js';

export const ASSET_ID = 'cfam_ghoul_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.022;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'skin_living',
  'ashlar',
  'fabric',
  'emissive_rune',
  'eye_luminous',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'rabid_frenzy']);
const COATS = Object.freeze([null, 'bog_rot']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'ghoul',
  rank: 'common',
  specialty: null,
  form: 'base',
  regional: null,
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'skeleton_undead',
  archetype: 'agile_biped',
  intelligenceTier: 'Instinct',
  dignityTier: 'MindlessUndead',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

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
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.65,
  nightGlow: 0.72,
  moodTint: 'carrion_pale',
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 64, 5]);
const HEAD_LO_RAW = Object.freeze([-8, 58, -2]);
const _HEAD_LO_Z = evenLo(HEAD_LO_RAW[2]); // -2 even -> odd zCornea=9 pairs [8, 9]

const EYE_CFG = Object.freeze({
  xStartAbs: 2,
  yEven: 68,
  zCornea: 9,
  widthX: 2,
  heightY: 2,
  depthZ: 2,
  eyeStyle: 'luminous',
  irisHex: 0xb4ff42,
  glintHex: 0xf4ffd4,
  lidHex: 0x2c342a,
  browHex: 0x222920,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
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

export const EXPRESSION_SPEC = createHostileExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#2c342a',
  lashHex: '#1c211b',
  lipHex: '#3f282a',
  backingHex: '#1e1416',
  eyeGlow01: 0.85,
  eyeGlowHex: '#b4ff42',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: Object.freeze(['doze', 'forage_scavenge', 'flee_panic']),
  archetype: 'biped',
  idle: 'prowl',
  strideHz: 1.66,
  sway: 0.052,
  lateral: 0.028,
  counter: 0.095,
  tailLag: 0.44,
  crestLag: 0.25,
  breathHz: 0.52,
  breath: 0.008,
  curiosity: 0.26,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.30,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -5 * VS, 2.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -5 * VS, 2.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 1.0 * VS, 6.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 1.0 * VS, 6.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, 11.0 * VS, -5.0 * VS]),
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
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -14.0 * VS, 5.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -14.0 * VS, 5.0 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'ghoul',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'ghoul', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'ghoul', rank: 'common', specialty: null, form: 'rabid_frenzy', regional: null }),
    Object.freeze({ familyId: 'ghoul', rank: 'veteran', specialty: null, form: 'base', regional: 'bog_rot' }),
    Object.freeze({ familyId: 'ghoul', rank: 'veteran', specialty: null, form: 'rabid_frenzy', regional: 'bog_rot' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'ghoul',
  speciesId: 'ghoul',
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
      look: Object.freeze({ familyId: 'ghoul', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Hunched grey-green crypt ghoul with exposed pale ribs, protruding spine ridge, tattered shroud rags, and venom-stained claws.',
    }),
    Object.freeze({
      key: 'common_rabid_frenzy_plain',
      look: Object.freeze({ familyId: 'ghoul', rank: 'common', specialty: null, form: 'rabid_frenzy', regional: null }),
      structuralSummary: 'Frenzied ghoul with lengthened glowing paralytic-green talons, blight pustules, and wider jagged fanged jaws.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'ghoul', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Elder grave-ghoul with jagged protruding dorsal bone spurs, crest ridge, and frayed iron-buckled burial wrappings.',
    }),
    Object.freeze({
      key: 'veteran_rabid_frenzy_plain',
      look: Object.freeze({ familyId: 'ghoul', rank: 'veteran', specialty: null, form: 'rabid_frenzy', regional: null }),
      structuralSummary: 'Veteran frenzied crypt ghoul combining prominent bone spurs with elongated glowing venom claws.',
    }),
    Object.freeze({
      key: 'common_base_bog_rot',
      look: Object.freeze({ familyId: 'ghoul', rank: 'common', specialty: null, form: 'base', regional: 'bog_rot' }),
      structuralSummary: 'Peat-darkened bog-rot ghoul with mildewed slate hide and sodden burial rags.',
    }),
    Object.freeze({
      key: 'common_rabid_frenzy_bog_rot',
      look: Object.freeze({ familyId: 'ghoul', rank: 'common', specialty: null, form: 'rabid_frenzy', regional: 'bog_rot' }),
      structuralSummary: 'Bog-rot frenzied ghoul with elongated venomous glowing talons and wide stained fangs.',
    }),
    Object.freeze({
      key: 'veteran_base_bog_rot',
      look: Object.freeze({ familyId: 'ghoul', rank: 'veteran', specialty: null, form: 'base', regional: 'bog_rot' }),
      structuralSummary: 'Veteran bog-rot ghoul sporting jagged spinal bone spurs and dark peat-stained wrappings.',
    }),
    Object.freeze({
      key: 'veteran_rabid_frenzy_bog_rot',
      look: Object.freeze({ familyId: 'ghoul', rank: 'veteran', specialty: null, form: 'rabid_frenzy', regional: 'bog_rot' }),
      structuralSummary: 'Full veteran bog-rot frenzied silhouette with bone spurs, sodden rags, and extended glowing venom claws.',
    }),
  ]),
});

const GHOUL_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.22, 0.24], ry: [-0.26, 0.26], rz: [-0.16, 0.16], bend: 0.34 }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.30], ry: [-0.30, 0.30], rz: [-0.18, 0.18], bend: 0.42 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.20, 0.38], ry: [-0.26, 0.26], rz: [-0.18, 0.18], bend: 0.46 }),
  neck: jointLimits('neck', false, { rx: [-0.38, 0.40], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.56 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.40], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.62 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.25, 0.90], ry: [-0.46, 0.46], rz: [-0.68, 0.30], bend: 1.40 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.25, 0.90], ry: [-0.46, 0.46], rz: [-0.30, 0.68], bend: 1.40 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.25, 0.20], ry: [-0.24, 0.24], rz: [-0.18, 0.18], bend: 1.35 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.25, 0.20], ry: [-0.24, 0.24], rz: [-0.18, 0.18], bend: 1.35 }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.88, 0.82], ry: [-0.22, 0.22], rz: [-0.22, 0.16], bend: 1.05 }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.88, 0.82], ry: [-0.22, 0.22], rz: [-0.16, 0.22], bend: 1.05 }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.20, 1.12], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 1.20 }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.20, 1.12], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 1.20 }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.46, 0.46], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.56 }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.46, 0.46], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.56 }),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: 'ghoul',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'rabid_frenzy' ? 'rabid_frenzy' : 'base',
    regional: rawLook.regional === 'bog_rot' ? 'bog_rot' : null,
  };
}

function makePalette(look) {
  const isBog = look.regional === 'bog_rot';
  const skinLit = makeTone('plaster', isBog ? 0x627060 : 0x879680, 0.018);
  const skinMid = makeTone('plaster', isBog ? 0x4c584e : 0x6c7a69, 0.02);
  const skinShade = makeTone('plaster', isBog ? 0x354038 : 0x4b564a, 0.02);
  const shroudLit = makeTone('silk', isBog ? 0x525242 : 0x766e5e, 0.02);
  const shroudMid = makeTone('silk', isBog ? 0x3d3f34 : 0x5a5347, 0.02);
  const shroudShade = makeTone('silk', isBog ? 0x2b2d24 : 0x3e3931, 0.02);
  const boneLit = makeTone('ashlar', isBog ? 0xc2b99b : 0xdad1bb, 0.015);
  const boneMid = makeTone('ashlar', isBog ? 0x9b9276 : 0xb8ad95, 0.018);
  const boneShade = makeTone('ashlar', isBog ? 0x6e6752 : 0x847a66, 0.018);

  return {
    skin: makeSegmentedShader({ lit: skinLit, main: skinMid, shade: skinShade, mat: 'skin_living' }),
    skinDark: skinShade,
    skinBruise: makeTone('plaster', isBog ? 0x3b3530 : 0x4a403e, 0.015),
    shroud: makeSegmentedShader({ lit: shroudLit, main: shroudMid, shade: shroudShade, mat: 'fabric' }),
    shroudDark: shroudShade,
    bone: makeSegmentedShader({ lit: boneLit, main: boneMid, shade: boneShade, mat: 'ashlar' }),
    boneLit,
    boneShade,
    ironBelt: makeTone('metal', 0x5b4a40, 0.018),
    mawDark: 0x261518,
    gumDark: 0x4a2328,
    clawHorn: makeTone('ashlar', 0x484438, 0.014),
    venomDeep: isBog ? 0x3d9932 : 0x46b832,
    venomBright: isBog ? 0x8cf040 : 0x82ff4a,
    venomCore: 0xd0ff8c,
  };
}

export function buildGhoulBaseRig(id = ASSET_ID, ctx = {}) {
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isFrenzy = look.form === 'rabid_frenzy';
  const isBog = look.regional === 'bog_rot';
  const pal = makePalette(look);

  void _HEAD_LO_Z;

  const handle = buildHostileBipedRig({
    id,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: GHOUL_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. PELVIS ([0, 34, -1]): Gaunt bony hips wrapped in tattered burial shroud & loincloth
      part('pelvis', 'root', [0, 34, -1], [-10, 22, -8], [10, 40, 7], 'skin_living', (h) => {
        h.superEllipsoid(0, 34.5, -0.5, 5.6, 4.4, 4.4, 2.2, pal.skin, 'skin_living');
        h.superEllipsoid(0, 37.5, 0.0, 5.0, 2.6, 3.8, 2.15, pal.skin, 'skin_living');

        // Thick tattered burial waist binding
        h.superEllipsoid(0, 35.5, -0.2, 6.4, 2.2, 5.0, 2.35, (x, y, z, nx, ny, nz) => {
          if (isVeteran && y >= 35 && y <= 36 && Math.abs(x) <= 2 && z >= 4) {
            return { color: pal.ironBelt(x, y, z), mat: 'ashlar' };
          }
          if (isVeteran && y === 35 && (Math.abs(x) % 3 === 0)) {
            return { color: pal.ironBelt(x, y, z), mat: 'ashlar' };
          }
          return pal.shroud(x, y, z, nx, ny, nz);
        }, 'fabric');

        // Ragged front burial shroud tabard strips
        h.box(-3, 27, 4, 3, 35, 5, (x, y, z) => {
          const wave = Math.sin(x * 0.9) * 1.4;
          if (y < 28 + wave) return null;
          return y <= 29 ? pal.shroudDark(x, y, z) : pal.shroud(x, y, z);
        }, 'fabric');

        // Side hip shroud tatters wrapping continuously into waist band
        for (const s of [-1, 1]) {
          h.box(s * 5, 29, -3, s * 6, 35, 3, (x, y, z) => {
            if (y < 30 + (Math.abs(z) % 2)) return null;
            return pal.shroud(x, y, z);
          }, 'fabric');
        }
      });

      // 2. TAIL_0 ([0, 34, -5]): Tattered hanging burial shroud wraps sweeping behind hips
      part('tail_0', 'pelvis', [0, 34, -5], [-8, 12, -11], [8, 37, -3], 'fabric', (h) => {
        // Upper shroud yoke overlaps generously into pelvis core (z=-3..-5)
        h.box(-5, 31, -6, 5, 35, -3, pal.shroud, 'fabric');
        // Central bridge + split tattered lower burial wraps (kept 2v thick for LOD1)
        h.sculptChain(
          [
            { x: -3.0, y: 33, z: -5.5, rx: 2.3, ry: 2.0, rz: 1.5, p: 2.2 },
            { x: -3.4, y: 24, z: -7.2, rx: 2.1, ry: 2.2, rz: 1.4, p: 2.2 },
            { x: -3.6, y: isVeteran ? 15 : 17, z: -8.6, rx: 1.8, ry: 2.0, rz: 1.3, p: 2.1 },
          ],
          (x, y, z) => (y <= 19 ? pal.shroudDark(x, y, z) : pal.shroud(x, y, z)),
          'fabric',
        );
        h.sculptChain(
          [
            { x: 3.0, y: 33, z: -5.5, rx: 2.3, ry: 2.0, rz: 1.5, p: 2.2 },
            { x: 3.4, y: 24, z: -7.2, rx: 2.1, ry: 2.2, rz: 1.4, p: 2.2 },
            { x: 3.6, y: isVeteran ? 14 : 18, z: -8.4, rx: 1.8, ry: 2.0, rz: 1.3, p: 2.1 },
          ],
          (x, y, z) => (y <= 20 ? pal.shroudDark(x, y, z) : pal.shroud(x, y, z)),
          'fabric',
        );
        // Connecting tattered hem rag
        h.box(-2, 26, -7, 2, 33, -5, pal.shroudDark, 'fabric');
      });

      // 3. TORSO ([0, 37, 0]): Hunched sinewy torso with sunken exposed pale ribcage & dorsal vertebrae
      part('torso', 'pelvis', [0, 37, 0], [-12, 35, -10], [12, 65, 11], 'skin_living', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 38,
          waistY: 44,
          chestY: 52,
          shoulderY: 58,
          zPelvis: -0.5,
          zWaist: 0.5,
          zChest: 2.2,
          zShoulder: 3.2,
          rPelvis: [5.0, 3.6, 3.8],
          rWaist: [4.2, 3.4, 3.2],
          rChest: [7.2, 4.8, 4.8],
          rShoulder: [8.4, 3.5, 4.2],
          shadeFn: (x, y, z, nx, ny, nz) => {
            // Sunken dark intercostal hollows between ribs on gaunt front chest
            if (z >= 4 && y >= 46 && y <= 55 && Math.abs(x) <= 5) {
              if (y % 3 === 1) return { color: pal.skinBruise(x, y, z), mat: 'skin_living' };
            }
            return pal.skin(x, y, z, nx, ny, nz);
          },
          mat: 'skin_living',
        });

        // Sculpted pale ivory exposed ribs & sternum ridge
        for (const ry of [47, 50, 53, 56]) {
          h.sculptChain(
            [
              { x: -4.2, y: ry, z: 4.5, rx: 1.0, ry: 0.85, rz: 1.0, p: 2.0 },
              { x: 0, y: ry - 0.3, z: 6.4, rx: 1.1, ry: 0.85, rz: 1.0, p: 2.0 },
              { x: 4.2, y: ry, z: 4.5, rx: 1.0, ry: 0.85, rz: 1.0, p: 2.0 },
            ],
            pal.bone,
            'ashlar',
          );
        }
        // Central pale sternum bridge connecting rib pairs
        h.box(-1, 47, 6, 1, 56, 7, pal.bone, 'ashlar');

        // Protruding dorsal spinal vertebrae ridge (dramatically taller spurs on veteran!)
        const spurBack = isVeteran ? 4 : 2;
        const spinePts = [
          [40, -3],
          [45, -3],
          [49, -2],
          [53, -1],
          [58, 0],
        ];
        for (let i = 0; i < spinePts.length; i += 1) {
          const [sy, sz] = spinePts[i];
          const reach = i >= 2 ? spurBack : 2;
          h.sculptChain(
            [
              { x: 0, y: sy, z: sz, rx: 1.4, ry: 1.2, rz: 1.4, p: 2.0 },
              { x: 0, y: sy + (isVeteran ? 2.2 : 1.0), z: sz - reach, rx: 1.1, ry: 1.05, rz: 1.1, p: 2.0 },
            ],
            (x, y, z) => (z <= sz - reach + 1 ? pal.boneLit(x, y, z) : pal.bone(x, y, z)),
            'ashlar',
          );
        }

        // Subtle draped burial shroud strip across left shoulder & chest sash
        h.sculptChain(
          [
            { x: -6.8, y: 59, z: 2.8, rx: 2.0, ry: 1.6, rz: 2.4, p: 2.2 },
            { x: -4.2, y: 53, z: -1.5, rx: 2.0, ry: 1.8, rz: 1.8, p: 2.2 },
            { x: -2.0, y: 46, z: -2.5, rx: 1.8, ry: 1.8, rz: 1.6, p: 2.2 },
          ],
          pal.shroud,
          'fabric',
        );

        // Veteran shoulder bone horns / Frenzy blight pustules (strictly decoupled from eye_luminous)
        if (isVeteran) {
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 6.5, y: 58.5, z: 2.5, rx: 1.6, ry: 1.4, rz: 1.6, p: 2.0 },
                { x: s * 9.0, y: 62.5, z: 0.5, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.0 },
              ],
              pal.bone,
              'ashlar',
            );
          }
        }
        if (isFrenzy) {
          h.ellipsoid(0, 53, 7, 1.5, 1.4, 1.1, (x, y, z) => (Math.abs(x) === 0 ? pal.venomCore : pal.venomBright), 'emissive_rune');
          for (const s of [-1, 1]) {
            h.ellipsoid(s * 5.0, 56, 1.0, 1.3, 1.3, 1.2, pal.venomDeep, 'emissive_rune');
          }
        }
      });

      // 4. NECK ([0, 59, 3]): Forward-craned sinewy undead neck
      part('neck', 'torso', [0, 59, 3], [-4, 56, 0], [4, 66, 8], 'skin_living', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 58.0, z: 2.2, rx: 3.1, ry: 2.4, rz: 2.9, p: 2.1 },
            { x: 0, y: 61.5, z: 4.0, rx: 2.7, ry: 2.4, rz: 2.6, p: 2.1 },
            { x: 0, y: 64.5, z: 5.2, rx: 2.8, ry: 2.4, rz: 2.7, p: 2.1 },
          ],
          (x, y, z, nx, ny, nz) => (Math.abs(x) >= 2 && z >= 4 ? pal.skinBruise(x, y, z) : pal.skin(x, y, z, nx, ny, nz)),
          'skin_living',
        );
      });

      // 5. HEAD ([0, 64, 5]): Gaunt skull visage, pointed ears, fanged jaw grimace & Style B eye_luminous
      part('head', 'neck', HEAD_PIVOT, [-8, 58, -2], [8, 79, 13], 'skin_living', (h) => {
        // Cranium & gaunt sunken cheeks
        h.superEllipsoid(0, 69.0, 5.2, 5.0, 5.6, 5.4, 2.25, (x, y, z, nx, ny, nz) => {
          if (y >= 65 && y <= 66 && Math.abs(x) >= 3 && z >= 7) return pal.skinBruise(x, y, z);
          if (y >= 72 && Math.abs(x) <= 2 && z >= 8) return { color: pal.bone(x, y, z), mat: 'ashlar' };
          return pal.skin(x, y, z, nx, ny, nz);
        }, 'skin_living');

        // Back skull tapering smoothly into neck & spine
        h.ellipsoid(0, 68.0, 2.0, 4.2, 4.4, 3.8, pal.skin, 'skin_living');

        // Sculpted protruding ragged jaw & chin (SOLID on head - NO separate jaw bone!)
        const jawW = isFrenzy ? 4 : 3;
        h.superEllipsoid(0, 63.0, 7.2, jawW + 0.8, 2.8, 3.6, 2.2, pal.skin, 'skin_living');
        // Recessed grimacing mouth cavity + bone fangs
        h.box(-jawW + 1, 63, 9, jawW - 1, 65, 10, pal.mawDark, 'skin_living');
        h.box(-jawW + 1, 62, 8, jawW - 1, 64, 8, pal.gumDark, 'skin_living');
        h.clearBox(-jawW + 1, 63, 11, jawW - 1, 65, 12);
        for (let tx = -jawW + 1; tx <= jawW - 1; tx += 2) {
          h.point(tx, 65, 10, pal.boneLit, 'ashlar');
          h.point(tx, 63, 10, pal.boneLit, 'ashlar');
        }
        // Longer side canine tusks on rabid_frenzy
        if (isFrenzy) {
          for (const s of [-1, 1]) {
            h.box(s * (jawW - 1), 63, 10, s * (jawW - 1), 66, 11, pal.boneLit, 'ashlar');
          }
        }

        // Bony nasal bridge & gaunt cheekbones
        h.box(-1, 66, 9, 1, 69, 10, pal.skinDark, 'skin_living');
        for (const s of [-1, 1]) {
          h.box(s * 4, 65, 7, s * 5, 67, 9, pal.skin, 'skin_living');
          // Swept-back pointed undead ears (2v thick at base so LOD1 preserves cleanly)
          h.sculptChain(
            [
              { x: s * 4.5, y: 68.5, z: 4.5, rx: 1.4, ry: 1.6, rz: 1.5, p: 2.0 },
              { x: s * 6.8, y: 70.0, z: 2.2, rx: 1.05, ry: 1.15, rz: 1.1, p: 2.0 },
            ],
            pal.skinDark,
            'skin_living',
          );
        }

        // Sagittal bone crest on veteran rank
        if (isVeteran) {
          h.sculptChain(
            [
              { x: 0, y: 73.5, z: 6.5, rx: 1.3, ry: 1.3, rz: 1.6, p: 2.0 },
              { x: 0, y: 76.5, z: 3.0, rx: 1.1, ry: 1.2, rz: 1.6, p: 2.0 },
              { x: 0, y: 77.0, z: 0.0, rx: 0.95, ry: 1.0, rz: 1.2, p: 2.0 },
            ],
            pal.bone,
            'ashlar',
          );
        }

        // STYLE B pale-virulent yellow-green `eye_luminous` (ID 33) + `eyelid_skin` (ID 31)
        // Strictly decoupled from `emissive_rune`!
        h.placeForwardEyePair(EYE_CFG);
        // Clear any stray voxels in front of recessed orbits
        h.clearBox(-4, 68, 10, 4, 69, 12);
      });

      // 6. OVERLONG SINEWY ARMS WITH TOXIC BLIGHT-GREEN CLAWS (`L = -X, R = +X`)
      const clawBottom = isFrenzy ? 16 : 19;
      const useGlowClaws = isFrenzy || isVeteran;
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const sx = s * 9;
        const shIn = s * 6.0;
        const elX = s * 10.5;

        part(
          `arm_${side}_upper`,
          'torso',
          [sx, 58, 2],
          [Math.min(shIn, sx, elX) - 4, 39, -3],
          [Math.max(shIn, sx, elX) + 4, 62, 7],
          'skin_living',
          (h) => {
            h.sculptChain(
              [
                { x: shIn, y: 58.5, z: 2.5, rx: 2.8, ry: 2.7, rz: 2.8, p: 2.1 },
                { x: sx, y: 58.0, z: 2.5, rx: 2.7, ry: 2.6, rz: 2.7, p: 2.1 },
                { x: elX, y: 49.0, z: 2.8, rx: 2.2, ry: 2.2, rz: 2.2, p: 2.0 },
                { x: elX, y: 41.5, z: 3.5, rx: 2.3, ry: 2.3, rz: 2.3, p: 2.0 },
              ],
              (x, y, z, nx, ny, nz) => (y >= 48 && y <= 51 ? { color: pal.shroud(x, y, z), mat: 'fabric' } : pal.skin(x, y, z, nx, ny, nz)),
              'skin_living',
            );
          },
        );

        part(
          `arm_${side}_lower`,
          `arm_${side}_upper`,
          [elX, 43, 3.5],
          [elX - 4, clawBottom - 1, 0],
          [elX + 4, 48, 13],
          'skin_living',
          (h) => {
            // Sinewy overlong forearm reaching forward & down
            h.sculptChain(
              [
                { x: elX, y: 45.0, z: 3.5, rx: 2.3, ry: 2.2, rz: 2.3, p: 2.0 },
                { x: elX, y: 36.0, z: 5.5, rx: 2.0, ry: 2.0, rz: 2.0, p: 2.0 },
                { x: elX, y: 27.5, z: 7.5, rx: 2.1, ry: 2.0, rz: 2.2, p: 2.1 },
              ],
              (x, y, z, nx, ny, nz) => (y >= 35 && y <= 38 ? pal.skinBruise(x, y, z) : pal.skin(x, y, z, nx, ny, nz)),
              'skin_living',
            );
            // Gaunt clawed palm
            const hx = Math.round(elX);
            h.superEllipsoid(hx, 26.0, 8.2, 2.2, 2.2, 2.0, 2.2, pal.skin, 'skin_living');
            // 3 elongated curved blight-green claws (2v thick roots for LOD1 integrity)
            for (const dx of [-1.4, 0, 1.4]) {
              const cx = hx + Math.round(dx);
              h.sculptChain(
                [
                  { x: cx, y: 25.5, z: 9.0, rx: 0.9, ry: 1.0, rz: 1.0, p: 2.0 },
                  { x: cx, y: clawBottom + 2, z: 11.2, rx: 0.85, ry: 0.95, rz: 1.0, p: 2.0 },
                  { x: cx, y: clawBottom, z: isFrenzy ? 12.6 : 12.0, rx: 0.75, ry: 0.8, rz: 0.85, p: 2.0 },
                ],
                (x, y, z) => {
                  if (useGlowClaws) {
                    return y <= clawBottom + 1 ? pal.venomBright : pal.venomDeep;
                  }
                  return y <= clawBottom + 1 ? pal.venomDeep : pal.clawHorn(x, y, z);
                },
                useGlowClaws ? 'emissive_rune' : 'ashlar',
              );
            }
          },
        );
      }

      // 7. GAUNT BENT LEGS & CLAWED UNDEAD FEET GROUNDED FLUSH AT y = 0..2
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const hx = s * 4.5;
        const hipIn = s * 2.5;

        part(
          `leg_${side}_upper`,
          'pelvis',
          [hx, 34, 0],
          [Math.min(hipIn, hx) - 4, 16, -4],
          [Math.max(hipIn, hx) + 4, 38, 6],
          'skin_living',
          (h) => {
            h.sculptChain(
              [
                { x: hipIn, y: 35.5, z: -0.5, rx: 3.1, ry: 2.6, rz: 3.0, p: 2.1 },
                { x: hx, y: 33.5, z: -0.5, rx: 3.0, ry: 2.6, rz: 3.0, p: 2.1 },
                { x: hx, y: 26.0, z: 1.0, rx: 2.5, ry: 2.4, rz: 2.5, p: 2.0 },
                { x: hx, y: 18.5, z: 2.2, rx: 2.4, ry: 2.3, rz: 2.4, p: 2.0 },
              ],
              pal.skin,
              'skin_living',
            );
          },
        );

        part(
          `leg_${side}_lower`,
          `leg_${side}_upper`,
          [hx, 19, 2],
          [hx - 4, 3, -4],
          [hx + 4, 22, 6],
          'skin_living',
          (h) => {
            h.sculptChain(
              [
                { x: hx, y: 20.5, z: 2.2, rx: 2.4, ry: 2.2, rz: 2.4, p: 2.0 },
                { x: hx, y: 12.0, z: 0.6, rx: 2.0, ry: 2.1, rz: 2.0, p: 2.0 },
                { x: hx, y: 4.5, z: 0.0, rx: 2.1, ry: 2.0, rz: 2.1, p: 2.0 },
              ],
              (x, y, z, nx, ny, nz) => (y >= 9 && y <= 12 ? { color: pal.shroud(x, y, z), mat: 'fabric' } : pal.skin(x, y, z, nx, ny, nz)),
              'skin_living',
            );
          },
        );

        part(
          `foot_${side}`,
          `leg_${side}_lower`,
          [hx, 5, 0],
          [hx - 4, 0, -4],
          [hx + 4, 8, 9],
          'skin_living',
          (h) => {
            h.sculptGroundedFoot({
              xHip: Math.round(hx),
              ankleY: 5,
              zAnkle: 0,
              zFoot: 2.0,
              footH: 2,
              footRx: 2.5,
              footRz: 3.8,
              style: 'claw',
              footShade: pal.skin,
              soleShade: pal.skinDark,
              clawShade: pal.clawHorn,
              footMat: 'skin_living',
              clawMat: 'ashlar',
            });
          },
        );
      }
    },
    extraAnimate(h, t, clip) {
      if (clip === 'run' || clip === 'attack_pounce') {
        const torso = h.joints.torso;
        const tail0 = h.joints.tail_0;
        if (torso) torso.rotation.x += 0.16;
        if (tail0) tail0.rotation.x = 0.22 + 0.10 * Math.sin(t * 7.2);
      } else if (clip === 'attack_claw_l') {
        const aL = h.joints.arm_L_upper;
        if (aL) aL.rotation.x -= 0.72 * Math.abs(Math.sin(t * 6.4));
      } else if (clip === 'attack_claw_r') {
        const aR = h.joints.arm_R_upper;
        if (aR) aR.rotation.x -= 0.72 * Math.abs(Math.sin(t * 6.4));
      }
    },
  });

  handle.groundOffsetY = 0;
  handle.lodLevel = (ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  handle.lodStep = handle.lodLevel >= 1 ? 2 : 1;
  if (handle.object3D?.userData) {
    handle.object3D.userData.familyLook = look;
  }
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.286, y: 0, z: -0.242 }),
  max: Object.freeze({ x: 0.286, y: 1.65, z: 0.286 }),
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.0, -0.33, 0.11]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([0.0, -0.33, 0.11]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0.0, 0.35, -0.14]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0.0, 0.24, 0.04]) }),
]);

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
  const handle = buildGhoulBaseRig(ASSET_ID, ctx);
  if (ctx.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
    const rawDispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(rawDispose);
    handle.dispose = () => {
      cancel?.();
      rawDispose();
    };
  }
  return handle;
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') return buildVisual(id);
  return buildGhoulBaseRig(id || ASSET_ID, ctx);
}

export const ASSET_ENTRY = buildHostileBipedEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '食尸鬼',
  nameEn: 'Crypt Ghoul',
  lore: '游荡于墓穴、废墟与阴暗地牢的瘦骨嶙峋腐肉啃食者，灰青斑驳尸皮下隐现肋骨与脊椎棱，裹着破烂裹尸布条，细长利爪沾染麻痹绿毒。',
  category: 'creature',
  rigCategory: 'biped',
  sizeTier: 'medium',
  speciesId: 'ghoul',
  vs: VS,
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
  socketSpecs: SOCKET_SPECS,
  colliders: COLLIDERS,
  combatStats: {
    level: 4,
    maxHp: 42,
    ac: 13,
    speed: 9.8,
    abilities: { STR: 13, DEX: 15, CON: 12, INT: 7, WIS: 10, CHA: 6 },
    actions: ['paralytic_claw_swipe', 'carrion_bite', 'crypt_pounce'],
    xpReward: 220,
  },
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'forage_scavenge', 'flee_panic']),
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
  tags: ['fauna', 'creature', 'creature_family', 'ghoul', 'biped', 'crypt', 'ruin', 'dungeon'],
  buildVisual,
});

export function createInstance() {
  return ASSET_ENTRY.createInstance();
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
