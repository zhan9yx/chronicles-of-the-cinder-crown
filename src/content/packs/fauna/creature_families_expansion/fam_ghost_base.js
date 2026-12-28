/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_ghost_base.js
 * Wave CR-04 clean micro-voxel rebuild (`0.022m/v`) using `hostileBipedRigKit.js`.
 *
 * Asset: `cfam_ghost_base` (幽灵基础阶 / Lingering Crypt Ghost)
 * Floating ethereal crypt specter (~1.63m tall, `floating_ethereal` / `gel`):
 * - Tattered hooded dark burial shroud & flowing sleeves (`fabric`), translucent
 *   ice-cyan spectral body (`translucent_crystal`), glowing chest soul-core
 *   (`emissive_rune` ID 18, strictly decoupled from eyes!).
 * - Gaunt ghostly skull visage recessed inside tall pointed burial cowl (solid
 *   on `head`, zero separate `jaw` bone!), housing **Style B `eye_luminous` (ID 33)**
 *   luminous ice-cyan soul-fire glow framed in crisp **`eyelid_skin` (ID 31)**.
 * - Dungeon `iron` shackles & hanging chains on `shackled` form; upturned wraith
 *   collar, shoulder horns & frost-crown tines on `wraith` rank / `pale_frost` coat.
 * - Sculpted swirling ectoplasmic mist-tail veil (`tail_0` -> `tail_1`) sweeping
 *   continuously and solidly down to rest flush at `y = 0..2` (`rawPruned === 0`!).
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

export const ASSET_ID = 'cfam_ghost_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.022;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'translucent_crystal',
  'fabric',
  'iron',
  'emissive_rune',
  'eye_luminous',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['common', 'wraith']);
const FORMS = Object.freeze(['base', 'shackled']);
const COATS = Object.freeze([null, 'pale_frost']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'ghost',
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
  'attack_charge',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.0,
  nightGlow: 0.88,
  moodTint: 'spectral_cyan',
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 57, 2]);
const HEAD_LO_RAW = Object.freeze([-10, 52, -8]);
const _HEAD_LO_Z = evenLo(HEAD_LO_RAW[2]); // -8 even -> odd zCornea=7 pairs [6, 7]

const EYE_CFG = Object.freeze({
  xStartAbs: 2,
  yEven: 60,
  zCornea: 7,
  widthX: 2,
  heightY: 2,
  depthZ: 2,
  eyeStyle: 'luminous',
  irisHex: 0xa2fbff,
  glintHex: 0xffffff,
  lidHex: 0x2a3c54,
  browHex: 0x1e2c40,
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
  eyelidHex: '#243140',
  lashHex: '#151c26',
  lipHex: '#2a6c8e',
  backingHex: '#122030',
  eyeGlow01: 0.92,
  eyeGlowHex: '#76f4ff',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  idle: 'guard',
  strideHz: 1.50,
  sway: 0.072,
  lateral: 0.032,
  counter: 0.060,
  crestLag: 0.34,
  tailLag: 0.56,
  breathHz: 0.44,
  breath: 0.016,
  curiosity: 0.20,
  windup: 0.34,
  strike: 0.18,
  recovery: 0.42,
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['pelvis']),
      at: Object.freeze([0, -28 * VS, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -14 * VS, 4 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -14 * VS, 4 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'back_high',
      bone: 'torso',
      at: Object.freeze([0, 16 * VS, -7 * VS]),
      up: UP_VEC,
      forward: Object.freeze([0, 0, -1]),
    }),
    Object.freeze({
      id: 'head_top',
      bone: 'head',
      at: Object.freeze([0, 12 * VS, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'soul_core',
      bone: 'torso',
      at: Object.freeze([0, 10 * VS, 6 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 2 * VS, 6 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, 10 * VS, -6 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, 0, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const SPECIAL_MATERIAL_CHANNELS = Object.freeze([
  {
    channel: 'translucent_crystal',
    parts: ['pelvis', 'tail_0', 'tail_1', 'torso', 'neck', 'head', 'arm_L_upper', 'arm_L_lower', 'arm_R_upper', 'arm_R_lower'],
    note: 'Translucent ice-cyan and ghostly blue ectoplasmic body, swirling grounded mist-tail veil, and spectral claw hands',
  },
  {
    channel: 'emissive_rune',
    parts: ['torso', 'head', 'arm_L_lower', 'arm_R_lower'],
    note: 'Glowing chest soul core, wraith frost-crown tips, and soul-fire claw tips (strictly decoupled from eye_luminous)',
  },
]);

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'ghost',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'ghost', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'ghost', rank: 'common', specialty: null, form: 'shackled', regional: null }),
    Object.freeze({ familyId: 'ghost', rank: 'wraith', specialty: null, form: 'base', regional: 'pale_frost' }),
    Object.freeze({ familyId: 'ghost', rank: 'wraith', specialty: null, form: 'shackled', regional: 'pale_frost' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'ghost',
  speciesId: 'ghost',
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
      look: Object.freeze({ familyId: 'ghost', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Hooded tattered-shroud crypt ghost with translucent ice-cyan spectral body, glowing soul-core chest, Style B eye_luminous eyes, reaching phantom claws, and swirling grounded mist-tail veil.',
    }),
    Object.freeze({
      key: 'common_shackled_plain',
      look: Object.freeze({ familyId: 'ghost', rank: 'common', specialty: null, form: 'shackled', regional: null }),
      structuralSummary: 'Rusted dungeon iron wrist shackles and heavy waist chain links weighing down the drifting spectral form.',
    }),
    Object.freeze({
      key: 'wraith_base_pale_frost',
      look: Object.freeze({ familyId: 'ghost', rank: 'wraith', specialty: null, form: 'base', regional: 'pale_frost' }),
      structuralSummary: 'Pale frost-white ethereal glow with deeper violet-indigo burial cowl, upturned wraith collar, frost-crown tines, and radiant soul core.',
    }),
    Object.freeze({
      key: 'wraith_shackled_pale_frost',
      look: Object.freeze({ familyId: 'ghost', rank: 'wraith', specialty: null, form: 'shackled', regional: 'pale_frost' }),
      structuralSummary: 'Full frost-pale shackled wraith with blazing soul core, frost crown, rusted dungeon chains, and ragged shroud mantle.',
    }),
  ]),
});

const GHOST_BASE_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.22, 0.24], ry: [-0.34, 0.34], rz: [-0.20, 0.20], bend: 0.40 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.26], ry: [-0.38, 0.38], rz: [-0.24, 0.24], bend: 0.46 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.26, 0.26], ry: [-0.42, 0.42], rz: [-0.26, 0.26], bend: 0.50 }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.36, 0.36], rz: [-0.22, 0.22], bend: 0.44 }),
  neck: jointLimits('neck', false, { rx: [-0.26, 0.30], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.48 }),
  head: jointLimits('head', false, { rx: [-0.30, 0.34], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.54 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.25, 0.85], ry: [-0.46, 0.46], rz: [-0.55, 0.32], bend: 1.35 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.25, 0.85], ry: [-0.46, 0.46], rz: [-0.32, 0.55], bend: 1.35 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.20, 0.24], ry: [-0.30, 0.30], rz: [-0.22, 0.22], bend: 1.25 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.20, 0.24], ry: [-0.30, 0.30], rz: [-0.22, 0.22], bend: 1.25 }),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: 'ghost',
    rank: rawLook.rank === 'wraith' ? 'wraith' : 'common',
    specialty: null,
    form: rawLook.form === 'shackled' ? 'shackled' : 'base',
    regional: rawLook.regional === 'pale_frost' ? 'pale_frost' : null,
  };
}

function makePalette(look) {
  const isWraith = look.rank === 'wraith';
  const isFrost = look.regional === 'pale_frost';

  const shroudLit = makeTone('silk', isWraith ? 0x524570 : 0x4c5d78, 0.02);
  const shroudMid = makeTone('silk', isWraith ? 0x382e52 : 0x333f56, 0.02);
  const shroudShade = makeTone('silk', isWraith ? 0x221b36 : 0x1e2536, 0.02);

  const ectoLit = makeTone('glaze', isFrost ? 0xbff4ff : 0x8be4f5, 0.016);
  const ectoMid = makeTone('glaze', isFrost ? 0x82d8f0 : 0x54bee0, 0.018);
  const ectoShade = makeTone('glaze', isFrost ? 0x3c8ab8 : 0x266596, 0.02);

  const ironDark = makeTone('metal', 0x424852, 0.018);
  const ironRust = makeTone('timber', 0x6b4b38, 0.02);

  return {
    shroud: makeSegmentedShader({ lit: shroudLit, main: shroudMid, shade: shroudShade, mat: 'fabric' }),
    shroudDark: shroudShade,
    ecto: makeSegmentedShader({ lit: ectoLit, main: ectoMid, shade: ectoShade, mat: 'translucent_crystal' }),
    ectoLit,
    ectoMid,
    ectoShade,
    iron: (x, y, z) => (((Math.floor(y / 2) + Math.floor(Math.abs(x) / 2)) & 1) === 0 ? ironDark(x, y, z) : ironRust(x, y, z)),
    soulBright: 0xe6ffff,
    soulCore: isFrost ? 0xa6f8ff : 0x70f2ff,
    soulTeal: 0x2ed8d0,
    voidDark: 0x141a26,
  };
}

function buildGhostRig(id = ASSET_ID, ctx = {}) {
  const look = resolveLook(ctx.look);
  const isWraith = look.rank === 'wraith';
  const isShackled = look.form === 'shackled';
  const pal = makePalette(look);

  void _HEAD_LO_Z;

  const handle = buildHostileBipedRig({
    id,
    voxelSizeMeters: VS,
    archetype: 'floating_ethereal',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: GHOST_BASE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. PELVIS ([0, 28, 0]): Translucent ectoplasmic waist core & tattered burial shroud sash
      part('pelvis', 'root', [0, 28, 0], [-12, 20, -9], [12, 36, 9], 'translucent_crystal', (h) => {
        h.superEllipsoid(0, 28.5, 0, 6.8, 6.2, 5.8, 2.15, pal.ecto, 'translucent_crystal');

        // Tattered dark burial-shroud waist sash & hanging ragged strips
        h.superEllipsoid(0, 30.5, 0, 7.8, 2.6, 6.5, 2.35, pal.shroud, 'fabric');
        for (const sx of [-5, -1, 3]) {
          h.box(sx, 22 + (Math.abs(sx) % 2), 5, sx + 2, 30, 6, pal.shroud, 'fabric');
          h.box(sx, 22 + ((Math.abs(sx) + 1) % 2), -6, sx + 2, 30, -5, pal.shroudDark, 'fabric');
        }

        // Shackled form: rusted dungeon iron waist chain girdle & hanging side chain tails
        if (isShackled) {
          h.superEllipsoid(0, 31.0, 0, 8.4, 1.5, 7.1, 2.4, pal.iron, 'iron');
          for (const s of [-1, 1]) {
            h.box(s * 7, 22, -1, s * 8, 31, 1, pal.iron, 'iron');
          }
        }
      });

      // 2. TAIL_0 ([0, 26, -1]): Swirling curved S-wave ectoplasmic mist-tail upper veil
      part('tail_0', 'pelvis', [0, 26, -1], [-12, 10, -12], [12, 31, 8], 'translucent_crystal', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 28.5, z: -0.5, rx: 6.4, ry: 3.4, rz: 5.4, p: 2.15 },
            { x: 1.4, y: 21.0, z: -3.2, rx: 5.6, ry: 3.4, rz: 4.8, p: 2.1 },
            { x: 0.4, y: 13.5, z: -5.8, rx: 4.8, ry: 3.2, rz: 4.4, p: 2.1 },
          ],
          (x, y, z, nx, ny, nz) => (y <= 15 ? pal.ectoShade(x, y, z) : pal.ecto(x, y, z, nx, ny, nz)),
          'translucent_crystal',
        );
        // Trailing dark tattered shroud side ribbons sweeping back
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 6.0, y: 28.5, z: -1.5, rx: 1.8, ry: 1.8, rz: 1.8, p: 2.1 },
              { x: s * 7.2, y: 21.0, z: -4.2, rx: 1.5, ry: 1.9, rz: 1.6, p: 2.1 },
              { x: s * 5.0, y: 14.0, z: -6.8, rx: 1.35, ry: 1.6, rz: 1.4, p: 2.1 },
            ],
            pal.shroud,
            'fabric',
          );
        }
      });

      // 3. TAIL_1 ([0, 14, -5]): Sweeping S-curved mist-tail veil resting flush at y = 0..2
      part('tail_1', 'tail_0', [0, 14, -5], [-11, 0, -15], [11, 17, 6], 'translucent_crystal', (h) => {
        h.sculptChain(
          [
            { x: 0.4, y: 15.0, z: -5.5, rx: 5.0, ry: 2.6, rz: 4.4, p: 2.1 },
            { x: -1.6, y: 8.5, z: -7.6, rx: 4.8, ry: 2.6, rz: 4.4, p: 2.1 },
            { x: -0.4, y: 2.8, z: -8.6, rx: 5.6, ry: 2.3, rz: 5.0, p: 2.15 },
          ],
          (x, y, z, nx, ny, nz) => (y <= 2 ? pal.ectoShade(x, y, z) : pal.ecto(x, y, z, nx, ny, nz)),
          'translucent_crystal',
        );
        // Solid wide ground-kissing ectoplasmic mist base flush at y = 0..2 (LOD0 & LOD1 minY === 0!)
        h.cylinderY(
          0,
          0,
          2,
          -8.0,
          6.8,
          5.8,
          (x, y, z) => (y === 0 ? pal.ectoShade(x, y, z) : Math.hypot(x, z + 8.0) < 2.8 ? pal.ectoLit(x, y, z) : pal.ectoMid(x, y, z)),
          'translucent_crystal',
        );
        // Secondary swirling mist tendril curl wrapping around base
        h.sculptChain(
          [
            { x: 4.6, y: 2.2, z: -7.5, rx: 1.9, ry: 1.6, rz: 1.9, p: 2.1 },
            { x: 6.4, y: 6.8, z: -4.8, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.0 },
            { x: 3.6, y: 11.8, z: -4.2, rx: 1.5, ry: 1.4, rz: 1.5, p: 2.0 },
          ],
          pal.ectoLit,
          'translucent_crystal',
        );
      });

      // 4. TORSO ([0, 33, 0]): Translucent spectral torso, glowing chest soul-core & burial mantle
      part('torso', 'pelvis', [0, 33, 0], [-14, 30, -11], [14, 60, 11], 'translucent_crystal', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 34,
          waistY: 39,
          chestY: 47,
          shoulderY: 53,
          zPelvis: 0,
          zWaist: 0.2,
          zChest: 0.8,
          zShoulder: 0.5,
          rPelvis: [6.4, 4.2, 5.0],
          rWaist: [5.4, 3.8, 4.4],
          rChest: [8.4, 5.4, 5.8],
          rShoulder: [9.8, 4.0, 5.0],
          shadeFn: pal.ecto,
          mat: 'translucent_crystal',
        });

        // Glowing chest soul-core (`emissive_rune`, strictly decoupled from `eye_luminous`!)
        h.ellipsoid(
          0,
          47,
          5.8,
          2.6,
          3.2,
          2.2,
          (x, y, z) => {
            const d = Math.hypot(x, (y - 47) * 0.85, z - 5.8);
            if (d <= 1.3) return pal.soulBright;
            return d <= 2.2 ? pal.soulCore : pal.soulTeal;
          },
          'emissive_rune',
        );

        // Tattered dark burial-shroud mantle draping shoulders & back
        h.superEllipsoid(0, 53.5, -1.2, 10.6, 3.6, 6.2, 2.3, (x, y, z, nx, ny, nz) => {
          if (z > 2 && Math.abs(x) < 6) return null;
          return pal.shroud(x, y, z, nx, ny, nz);
        }, 'fabric');
        // Hanging ragged curved billowing back cloak folds (no flat rectangular slab!)
        for (const [cx, drop, rz] of [[-6.5, 36, 1.9], [-2.2, 33, 2.2], [2.2, 34, 2.2], [6.5, 37, 1.9]]) {
          h.sculptChain(
            [
              { x: cx, y: 53.0, z: -5.8, rx: 2.2, ry: 2.2, rz, p: 2.2 },
              { x: cx * 1.06, y: 44.0, z: -7.5, rx: 2.1, ry: 2.4, rz: rz * 0.9, p: 2.2 },
              { x: cx * 1.08, y: drop, z: -8.6, rx: 1.5, ry: 1.8, rz: 1.4, p: 2.1 },
            ],
            (x, y, z) => (y <= drop + 2 ? pal.shroudDark(x, y, z) : pal.shroud(x, y, z)),
            'fabric',
          );
        }

        // Wraith rank: upturned high gothic burial collar & spiked spectral shoulder horns
        if (isWraith) {
          h.box(-7, 54, -8, 7, 59, -5, (x, y, z) => {
            if (y === 59 && Math.abs(x) <= 2) return null;
            return pal.shroud(x, y, z);
          }, 'fabric');
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 8.5, y: 54, z: -1.5, rx: 1.8, ry: 1.8, rz: 1.8, p: 2.1 },
                { x: s * 11.5, y: 58, z: -3.5, rx: 1.3, ry: 1.5, rz: 1.3, p: 2.0 },
              ],
              pal.shroud,
              'fabric',
            );
            h.ellipsoid(s * 11.5, 58.5, -3.5, 1.15, 1.15, 1.15, pal.soulCore, 'emissive_rune');
          }
        }
      });

      // 5. NECK ([0, 53, 1]): Translucent spectral neck wisp + dark cowl ring
      part('neck', 'torso', [0, 53, 1], [-6, 51, -5], [6, 59, 6], 'translucent_crystal', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 52.0, z: 0.5, rx: 4.0, ry: 2.4, rz: 3.8, p: 2.1 },
            { x: 0, y: 56.5, z: 1.8, rx: 3.6, ry: 2.6, rz: 3.5, p: 2.1 },
          ],
          pal.ecto,
          'translucent_crystal',
        );
        h.superEllipsoid(0, 53.5, -0.5, 5.2, 1.6, 4.4, 2.25, pal.shroud, 'fabric');
      });

      // 6. HEAD ([0, 57, 2]): Tall pointed burial cowl, gaunt skull visage & Style B eye_luminous
      part('head', 'neck', HEAD_PIVOT, [-10, 52, -8], [10, 74, 10], 'translucent_crystal', (h) => {
        // Inner translucent spectral skull + solid grimacing wailing maw (NO separate jaw bone!)
        h.superEllipsoid(0, 60.5, 2.6, 4.8, 5.4, 4.6, 2.2, pal.ecto, 'translucent_crystal');
        // Dark hollow wailing mouth recess carved into lower visage
        h.box(-2, 56, 6, 2, 58, 7, pal.voidDark, 'translucent_crystal');
        h.clearBox(-2, 57, 8, 2, 58, 9);

        // Tall tattered pointed burial cowl hood framing the shadowy face
        h.superEllipsoid(0, 62.5, 0.5, 7.2, 7.4, 6.8, 2.25, (x, y, z, nx, ny, nz) => {
          // Open front aperture revealing glowing eyes & ghostly visage
          if (z >= 4 && Math.abs(x) <= 4 && y >= 55 && y <= 63) return null;
          return pal.shroud(x, y, z, nx, ny, nz);
        }, 'fabric');
        // Pointed swept-back cowl tail tip
        h.sculptChain(
          [
            { x: 0, y: 66.5, z: -0.5, rx: 5.4, ry: 3.6, rz: 4.8, p: 2.15 },
            { x: 0, y: 69.5, z: -4.0, rx: 3.6, ry: 2.8, rz: 3.4, p: 2.1 },
            { x: 0, y: 71.0, z: -6.5, rx: 2.0, ry: 1.8, rz: 2.0, p: 2.0 },
          ],
          pal.shroud,
          'fabric',
        );
        // Dark cowl visor rim high above eyes (never blocking zCornea=7!)
        h.box(-6, 64, 4, 6, 66, 7, pal.shroud, 'fabric');

        // Wraith rank: 3 glowing spectral frost-crown tines rising above cowl
        if (isWraith) {
          for (const [cx, cz, ch] of [[0, 4, 5], [-4, 2, 4], [4, 2, 4]]) {
            h.sculptChain(
              [
                { x: cx, y: 66, z: cz, rx: 1.1, ry: 1.2, rz: 1.1, p: 2.0 },
                { x: cx, y: 66 + ch, z: cz, rx: 0.9, ry: 1.0, rz: 0.9, p: 2.0 },
              ],
              pal.soulBright,
              'emissive_rune',
            );
          }
        }

        // STYLE B luminous ice-cyan `eye_luminous` (ID 33) + `eyelid_skin` (ID 31)
        // Strictly decoupled from `emissive_rune`!
        h.placeForwardEyePair(EYE_CFG);
        // Clear zCornea+1 brow overhang so glowing eyes blaze freely with zero goggle shadow!
        h.clearBox(-4, 62, 8, 4, 62, 10);
        h.clearBox(-4, 60, 8, 4, 61, 10);
      });

      // 7. FLOWING SLEEVES & TRANSLUCENT PHANTOM CLAW HANDS (`L = -X, R = +X`)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const shX = s * 10;
        const shIn = s * 7.0;
        const elX = s * 12;

        part(
          `arm_${side}_upper`,
          'torso',
          [shX, 52, 0.5],
          [Math.min(shIn, shX, elX) - 4, 35, -5],
          [Math.max(shIn, shX, elX) + 4, 57, 6],
          'translucent_crystal',
          (h) => {
            h.sculptChain(
              [
                { x: shIn, y: 52.5, z: 0.5, rx: 2.9, ry: 2.8, rz: 2.9, p: 2.1 },
                { x: shX, y: 52.0, z: 0.5, rx: 3.0, ry: 2.8, rz: 3.0, p: 2.1 },
                { x: elX, y: 44.5, z: 1.5, rx: 2.6, ry: 2.6, rz: 2.6, p: 2.1 },
                { x: elX, y: 37.5, z: 2.2, rx: 2.5, ry: 2.4, rz: 2.5, p: 2.1 },
              ],
              pal.ecto,
              'translucent_crystal',
            );
            // Draped tattered burial sleeve bell
            h.superEllipsoid(shX + s * 1.0, 47.0, 0.5, 4.0, 6.2, 4.0, 2.3, (x, y, z, nx, ny, nz) => {
              if (y < 43 && z > 2) return null;
              return pal.shroud(x, y, z, nx, ny, nz);
            }, 'fabric');
          },
        );

        part(
          `arm_${side}_lower`,
          `arm_${side}_upper`,
          [elX, 38, 2.2],
          [elX - 5, 20, -3],
          [elX + 5, 41, 11],
          'translucent_crystal',
          (h) => {
            h.sculptChain(
              [
                { x: elX, y: 39.5, z: 2.2, rx: 2.6, ry: 2.5, rz: 2.6, p: 2.1 },
                { x: elX, y: 31.5, z: 4.5, rx: 2.3, ry: 2.3, rz: 2.3, p: 2.1 },
                { x: elX, y: 25.5, z: 6.5, rx: 2.2, ry: 2.1, rz: 2.2, p: 2.1 },
              ],
              pal.ecto,
              'translucent_crystal',
            );
            // Hanging ragged spectral sleeve drape
            h.box(elX - 2, 26, -1, elX + 2, 37, 2, pal.ectoShade, 'translucent_crystal');

            // Optional shackled form dungeon iron wrist shackle & dangling chain link
            if (isShackled) {
              h.superEllipsoid(elX, 29.0, 5.2, 3.0, 1.8, 3.0, 2.4, pal.iron, 'iron');
              h.box(elX + s * 2, 22, 4, elX + s * 3, 29, 5, pal.iron, 'iron');
            }

            // Three slender reaching spectral claw fingers with glowing soul-fire tips
            for (const dx of [-1.4, 0, 1.4]) {
              const cx = elX + Math.round(dx);
              h.sculptChain(
                [
                  { x: cx, y: 25.0, z: 7.0, rx: 0.9, ry: 0.95, rz: 0.95, p: 2.0 },
                  { x: cx, y: 22.0, z: 9.0, rx: 0.85, ry: 0.85, rz: 0.9, p: 2.0 },
                ],
                (x, y) => (y <= 23 ? pal.soulBright : pal.soulCore),
                'emissive_rune',
              );
            }
          },
        );
      }
    },
    extraAnimate(h, t, clip) {
      const drift = clip === 'death' ? 0 : 1.0;
      const tail0 = h.joints.tail_0;
      const tail1 = h.joints.tail_1;
      if (tail0) {
        tail0.rotation.z += 0.12 * Math.sin(t * 2.4) * drift;
        tail0.rotation.x += 0.08 * Math.cos(t * 2.0) * drift;
      }
      if (tail1) {
        tail1.rotation.z += 0.16 * Math.sin(t * 2.4 - 0.8) * drift;
        tail1.rotation.x += 0.10 * Math.cos(t * 2.0 - 0.6) * drift;
      }
      const pelvis = h.joints.pelvis;
      if (pelvis && pelvis.pivotLocal && (clip.startsWith('attack') || clip === 'roar' || clip === 'special')) {
        const dz = pelvis.position.z - pelvis.pivotLocal.z;
        if (Math.abs(dz) > 0.30) {
          pelvis.position.z = pelvis.pivotLocal.z + Math.sign(dz) * 0.30;
          pelvis.object3D?.position?.set?.(pelvis.position.x, pelvis.position.y, pelvis.position.z);
        }
      }
    },
  });

  handle.groundOffsetY = 0;
  handle.lodLevel = (ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  handle.lodStep = handle.lodLevel >= 1 ? 2 : 1;
  handle.specialMaterialChannels = SPECIAL_MATERIAL_CHANNELS;
  if (handle.object3D?.userData) {
    handle.object3D.userData.familyLook = look;
  }
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.33, y: 0, z: -0.33 }),
  max: Object.freeze({ x: 0.33, y: 1.628, z: 0.242 }),
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.0, -0.31, 0.09]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([0.0, -0.31, 0.09]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0.0, 0.35, -0.16]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0.0, 0.26, 0.0]) }),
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
  const handle = buildGhostRig(ASSET_ID, ctx);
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
  return buildGhostRig(id || ASSET_ID, ctx);
}

export const ASSET_ENTRY = buildHostileBipedEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '幽灵基础阶',
  nameEn: 'Lingering Crypt Ghost',
  lore: '受执念滞留古墓、废墟与地牢的半透明灵体，残破兜帽灵袍裹覆冰青幽蓝魂躯，空洞魂瞳与胸口幽火魂核微光闪烁，缕状灵尾雾幔拖曳拂地。',
  category: 'creature',
  rigCategory: 'floating_ethereal',
  sizeTier: 'medium',
  speciesId: 'ghost',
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
  bodyProfile: Object.freeze({
    raceId: ASSET_ID,
    stature: 1.628,
    shoulderWidth: 0.56,
    chestDepth: 0.36,
    waistWidth: 0.32,
    hipWidth: 0.32,
    armLength: 0.66,
    legLength: 0.58,
    headScale: 1.06,
    footPlaneY: 0,
  }),
  combatStats: {
    level: 4,
    maxHp: 42,
    ac: 13,
    speed: 10.0,
    abilities: { STR: 7, DEX: 14, CON: 10, INT: 11, WIS: 12, CHA: 15 },
    actions: ['chilling_touch', 'spectral_wail', 'ethereal_drift'],
    xpReward: 190,
  },
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
  tags: ['fauna', 'creature', 'creature_family', 'ghost', 'floating_ethereal', 'crypt', 'ruin', 'dungeon'],
  buildVisual,
});

export function createInstance() {
  return ASSET_ENTRY.createInstance();
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
