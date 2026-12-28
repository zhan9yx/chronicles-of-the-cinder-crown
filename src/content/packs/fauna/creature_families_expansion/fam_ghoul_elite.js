/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_ghoul_elite.js
 * Wave CR-04 clean micro-voxel rebuild (`0.024m/v`) using `hostileBipedRigKit.js`.
 *
 * Asset: `cfam_ghoul_elite` (墓穴瘟爪厉鬼 / Crypt Blightclaw Ghoul Elite)
 * Towering Crypt Ravager / Blight Lord (~2.26m tall, `biped` / `humanoid`):
 * - Jagged ossified dorsal bone spikes erupting along a stooped spine (`bone_crest`
 *   adds soaring forehead spires & taller spine crest), rusted tomb-iron shackles
 *   & broken chain links at neck, wrists, and ankles (`forged_metal`).
 * - Tattered dark-purple burial shroud cape (`tail_0` -> `tail_1`, `fabric`).
 * - Enlarged curved claws glowing with virulent blight-green toxin (`emissive_rune`
 *   ID 18, strictly decoupled from eye voxels!).
 * - Gaunt skull-ridged visage with swept pointed ears, prominent canine underbite
 *   tusks sculpted solid into `head` (no separate `jaw` bone), and **Style B
 *   `eye_luminous` (ID 33)** vivid blight-green eyes framed in **`eyelid_skin` (ID 31)**.
 * - Clawed feet grounded flush at `y = 0..2`. All 18 `VARIANT_MATRIX` looks distinct!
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

export const ASSET_ID = 'cfam_ghoul_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.024;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'skin_living',
  'ashlar',
  'fabric',
  'forged_metal',
  'emissive_rune',
  'eye_luminous',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['elite', 'crypt_ravager', 'blight_lord']);
const FORMS = Object.freeze(['base', 'bone_crest']);
const COATS = Object.freeze([null, 'crypt_ash', 'plague_mire']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'ghoul',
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
        familyId: 'ghoul',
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

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'skeleton_undead',
  archetype: 'agile_biped',
  intelligenceTier: 'Instinct',
  dignityTier: 'MindlessUndead',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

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
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'ghoul',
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
  'attack_claw_l',
  'attack_claw_r',
  'attack_bite',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.72,
  nightGlow: 0.80,
  moodTint: 'blight_green',
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 76, 4]);
const HEAD_LO_RAW = Object.freeze([-12, 70, -4]);
const _HEAD_LO_Z = evenLo(HEAD_LO_RAW[2]); // -4 even -> odd zCornea=11 pairs [10, 11]

const EYE_CFG = Object.freeze({
  xStartAbs: 2,
  yEven: 80,
  zCornea: 11,
  widthX: 2,
  heightY: 2,
  depthZ: 2,
  eyeStyle: 'luminous',
  irisHex: 0x58ff38,
  glintHex: 0xefffdc,
  lidHex: 0x222922,
  browHex: 0x191f19,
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
  eyelidHex: '#222922',
  lashHex: '#151a15',
  lipHex: '#482026',
  backingHex: '#1b1114',
  eyeGlow01: 0.90,
  eyeGlowHex: '#58ff38',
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
  idle: 'guard',
  strideHz: 1.56,
  sway: 0.06,
  lateral: 0.024,
  counter: 0.095,
  tailLag: 0.58,
  crestLag: 0.22,
  breathHz: 0.44,
  breath: 0.009,
  curiosity: 0.24,
  windup: 0.38,
  strike: 0.16,
  recovery: 0.44,
});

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
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 2 * VS, 8 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, 16 * VS, -8 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, 0, -2 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -18 * VS, 7 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -18 * VS, 7 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const GHOUL_ELITE_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.20, 0.22], ry: [-0.24, 0.24], rz: [-0.16, 0.16], bend: 0.30 }),
  torso: jointLimits('torso', false, { rx: [-0.20, 0.24], ry: [-0.26, 0.26], rz: [-0.16, 0.16], bend: 0.32 }),
  neck: jointLimits('neck', false, { rx: [-0.28, 0.36], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.44 }),
  head: jointLimits('head', false, { rx: [-0.28, 0.38], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.48 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.18, 0.20], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.28 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.20, 0.22], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.32 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.15, 0.85], ry: [-0.40, 0.40], rz: [-0.55, 0.28], bend: 1.25 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.15, 0.85], ry: [-0.40, 0.40], rz: [-0.28, 0.55], bend: 1.25 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.10, 0.26], ry: [-0.22, 0.22], rz: [-0.18, 0.18], bend: 1.15 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.10, 0.26], ry: [-0.22, 0.22], rz: [-0.18, 0.18], bend: 1.15 }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.70, 0.72], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.85 }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.70, 0.72], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.85 }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.12, 0.90], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.95 }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.12, 0.90], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.95 }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.52 }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.52 }),
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'elite';
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = COATS.includes(raw.regional) ? raw.regional : null;
  return { familyId: 'ghoul', rank, specialty: null, form, regional };
}

function makePalette(look) {
  const isAsh = look.regional === 'crypt_ash';
  const isMire = look.regional === 'plague_mire';

  const fleshLit = makeTone('plaster', isAsh ? 0x868a91 : isMire ? 0x5d7252 : 0x717d6e, 0.018);
  const fleshMid = makeTone('plaster', isAsh ? 0x696d75 : isMire ? 0x46583f : 0x546053, 0.02);
  const fleshShade = makeTone('plaster', isAsh ? 0x464a52 : isMire ? 0x2e3b2b : 0x384239, 0.02);

  const shroudLit = makeTone('silk', isAsh ? 0x585366 : isMire ? 0x52315c : 0x622f78, 0.02);
  const shroudMid = makeTone('silk', isAsh ? 0x3f3a4a : isMire ? 0x3b2042 : 0x461f58, 0.02);
  const shroudShade = makeTone('silk', isAsh ? 0x282430 : isMire ? 0x24132a : 0x2a1236, 0.02);

  const boneLit = makeTone('ashlar', isAsh ? 0xe4dfd2 : 0xded4be, 0.014);
  const boneMid = makeTone('ashlar', isAsh ? 0xc2bcb0 : 0xb8aa90, 0.018);
  const boneShade = makeTone('ashlar', isAsh ? 0x888378 : 0x82755e, 0.018);

  const ironDark = makeTone('metal', 0x3b4048, 0.018);
  const ironEdge = makeTone('metal', 0x626973, 0.015);
  const ironRust = makeTone('timber', 0x844022, 0.02);

  return {
    flesh: makeSegmentedShader({ lit: fleshLit, main: fleshMid, shade: fleshShade, mat: 'skin_living' }),
    fleshDark: fleshShade,
    bone: makeSegmentedShader({ lit: boneLit, main: boneMid, shade: boneShade, mat: 'ashlar' }),
    boneLit,
    boneShade,
    shroud: makeSegmentedShader({ lit: shroudLit, main: shroudMid, shade: shroudShade, mat: 'fabric' }),
    shroudDark: shroudShade,
    iron: (x, y, z, nx = 0, ny = 0) => {
      if (ny > 0.45) return ironEdge(x, y, z);
      const band = ((Math.floor(y / 3) + Math.floor(Math.abs(x) / 3)) & 3);
      return band === 0 ? ironRust(x, y, z) : ironDark(x, y, z);
    },
    mawDark: 0x1e1114,
    gumDark: 0x4f1e26,
    blightCore: 0xbfff72,
    blightBright: isMire ? 0x7eff2c : 0x64ff30,
    blightAcid: 0x30d41a,
    blightDeep: 0x177c38,
  };
}

function buildGhoulEliteRig(id = ASSET_ID, ctx = {}) {
  const look = normalizeLook(ctx.look);
  const pal = makePalette(look);
  const isRavager = look.rank === 'crypt_ravager';
  const isBlightLord = look.rank === 'blight_lord';
  const isBoneCrest = look.form === 'bone_crest';
  const tallCrest = isBoneCrest || isBlightLord;

  void _HEAD_LO_Z;

  const handle = buildHostileBipedRig({
    id,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? motionFit,
    availableActions: AVAILABLE_ACTIONS,
    limits: GHOUL_ELITE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. PELVIS ([0, 40, 0]): Gaunt hip girdle, iron chain belt & tattered dark-purple shroud sash
      part('pelvis', 'root', [0, 40, 0], [-12, 22, -10], [12, 48, 10], 'fabric', (h) => {
        h.superEllipsoid(0, 41.5, -0.5, 8.8, 5.4, 6.8, 2.25, pal.shroud, 'fabric');
        // Heavy rusted tomb-iron chain waist belt
        h.superEllipsoid(0, 44.5, 0.2, 9.2, 1.8, 7.0, 2.4, pal.iron, 'forged_metal');
        // Hanging front tattered dark-purple burial loincloth with dangling iron links
        h.box(-4, 26, 5, 4, 42, 7, (x, y, z) => {
          const wave = Math.sin(x * 0.85) * 1.5;
          if (y < 27 + wave) return null;
          if (Math.abs(x) === 3 && y >= 33 && y <= 41) return { color: pal.iron(x, y, z), mat: 'forged_metal' };
          return y <= 29 ? pal.shroudDark(x, y, z) : pal.shroud(x, y, z);
        }, 'fabric');
        // Side hip shroud flaps
        for (const s of [-1, 1]) {
          h.box(s * 7, 29, -4, s * 9, 41, 4, (x, y, z) => {
            if (y < 30 + (Math.abs(z) % 2)) return null;
            return pal.shroud(x, y, z);
          }, 'fabric');
        }
      });

      // 2. TAIL_0 ([0, 43, -5]): Upper tattered dark-purple burial shroud cape with deep narrow pelvis socket plug
      part('tail_0', 'pelvis', [0, 43, -5], [-14, 24, -15], [14, 52, 0], 'fabric', (h) => {
        // Inner socket plug stays well inside pelvis radii (rx=6.0 < 8.8, y=39..45, z=-6..-1) so LOD1 limits never split!
        h.superEllipsoid(0, 42.5, -3.5, 6.0, 3.8, 4.0, 2.15, pal.shroud, 'fabric');
        // Rounded draped cape yoke positioned below dorsal spine spikes (no bone speck piercing flat top!)
        h.sculptChain(
          [
            { x: 0, y: 46.0, z: -6.5, rx: 7.4, ry: 3.0, rz: 2.3, p: 2.2 },
            { x: 0, y: 42.0, z: -7.8, rx: 9.2, ry: 3.2, rz: 2.2, p: 2.3 },
            { x: 0, y: 34.5, z: -10.0, rx: 10.2, ry: 3.6, rz: 2.1, p: 2.35 },
            { x: 0, y: 26.5, z: -11.5, rx: 10.6, ry: 3.2, rz: 2.0, p: 2.3 },
          ],
          (x, y, z, nx, ny, nz) => {
            const notch = Math.sin(x * 0.65) * 1.4;
            if (y < 26 + notch && Math.abs(x) > 8) return null;
            return pal.shroud(x, y, z, nx, ny, nz);
          },
          'fabric',
        );
      });

      // 3. TAIL_1 ([0, 28, -11]): Lower tattered dark-purple burial shroud hem sweeping down to y=8
      part('tail_1', 'tail_0', [0, 28, -11], [-14, 6, -18], [14, 32, -8], 'fabric', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 28, z: -11.0, rx: 10.2, ry: 3.0, rz: 1.9, p: 2.3 },
            { x: 0, y: 19, z: -13.5, rx: 11.0, ry: 3.2, rz: 1.8, p: 2.3 },
            { x: 0, y: 11, z: -15.0, rx: 11.2, ry: 2.8, rz: 1.7, p: 2.3 },
          ],
          (x, y, z) => {
            if (y < 11 + Math.sin(x * 0.72) * 2.2) return null;
            return y <= 14 ? pal.shroudDark(x, y, z) : pal.shroud(x, y, z);
          },
          'fabric',
        );
      });

      // 4. TORSO ([0, 45, 0]): Towering hunched ribcage, dorsal bone spikes, iron collar & rank regalia
      part('torso', 'pelvis', [0, 45, 0], [-16, 42, -16], [16, 82, 14], 'skin_living', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 46,
          waistY: 52,
          chestY: 62,
          shoulderY: 70,
          zPelvis: 0,
          zWaist: 0.5,
          zChest: 2.0,
          zShoulder: 2.5,
          rPelvis: [7.6, 4.4, 5.4],
          rWaist: [6.4, 4.2, 4.8],
          rChest: [10.6, 6.2, 6.6],
          rShoulder: [12.4, 4.4, 5.6],
          shadeFn: (x, y, z, nx, ny, nz) => {
            if (z >= 5 && y >= 54 && y <= 67 && Math.abs(x) <= 7) {
              if (y % 3 === 1) return { color: pal.fleshDark(x, y, z), mat: 'skin_living' };
            }
            return pal.flesh(x, y, z, nx, ny, nz);
          },
          mat: 'skin_living',
        });

        // Exposed gaunt pale rib arches & central sternum
        for (const ry of [55, 59, 63, 67]) {
          h.sculptChain(
            [
              { x: -6.5, y: ry, z: 5.5, rx: 1.35, ry: 1.15, rz: 1.35, p: 2.0 },
              { x: 0, y: ry - 0.5, z: 8.6, rx: 1.5, ry: 1.15, rz: 1.35, p: 2.0 },
              { x: 6.5, y: ry, z: 5.5, rx: 1.35, ry: 1.15, rz: 1.35, p: 2.0 },
            ],
            pal.bone,
            'ashlar',
          );
        }
        h.box(-1, 54, 7, 1, 69, 9, pal.bone, 'ashlar');

        // Jagged ossified dorsal bone spikes erupting along hunched spine (thick >= 1.3v for LOD1)
        const spikes = [
          { y: 50, z0: -3, z1: -10, dy: 2.5, r0: 2.0, r1: 1.35 },
          { y: 57, z0: -3, z1: -12, dy: 4.0, r0: 2.1, r1: 1.35 },
          { y: 65, z0: -2, z1: -13, dy: 5.5, r0: 2.2, r1: 1.4 },
          { y: 71, z0: -1, z1: -11, dy: tallCrest ? 8.5 : 6.5, r0: 2.2, r1: 1.35 },
        ];
        for (const sp of spikes) {
          h.sculptChain(
            [
              { x: 0, y: sp.y, z: sp.z0, rx: sp.r0, ry: sp.r0, rz: sp.r0, p: 2.0 },
              { x: 0, y: sp.y + sp.dy * 0.55, z: (sp.z0 + sp.z1) * 0.5, rx: (sp.r0 + sp.r1) * 0.55, ry: 1.6, rz: 1.6, p: 2.0 },
              { x: 0, y: sp.y + sp.dy, z: sp.z1, rx: sp.r1, ry: sp.r1, rz: sp.r1, p: 2.0 },
            ],
            (x, y, z) => (z <= sp.z1 + 2 ? pal.boneLit(x, y, z) : pal.bone(x, y, z)),
            'ashlar',
          );
          if (sp.y >= 57) {
            for (const s of [-1, 1]) {
              h.sculptChain(
                [
                  { x: s * 4.5, y: sp.y, z: sp.z0 + 1, rx: 1.6, ry: 1.5, rz: 1.6, p: 2.0 },
                  { x: s * 7.8, y: sp.y + sp.dy * 0.65, z: sp.z1 + 3, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.0 },
                ],
                pal.bone,
                'ashlar',
              );
            }
          }
        }

        // Rusted tomb-iron neck shackle collar & thick fused chest chain straps
        h.superEllipsoid(0, 72.5, 2.5, 9.2, 2.0, 6.8, 2.4, pal.iron, 'forged_metal');
        for (const cx of [-4, 4]) {
          h.box(cx - 1, 61, 6, cx, 73, 9, pal.iron, 'forged_metal');
        }

        // Rank-distinct silhouettes
        if (isRavager) {
          // Crypt Ravager: sweeping jagged shoulder bone-scythe blades
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 9.5, y: 70, z: -1.0, rx: 2.0, ry: 2.0, rz: 2.0, p: 2.0 },
                { x: s * 13.5, y: 77, z: -5.0, rx: 1.45, ry: 1.6, rz: 1.45, p: 2.0 },
              ],
              pal.boneLit,
              'ashlar',
            );
          }
        } else if (isBlightLord) {
          // Blight Lord: glowing necrotic acid-blight pustule sacs across sternum & shoulders (decoupled from eyes!)
          h.ellipsoid(0, 62, 9.2, 2.3, 2.1, 1.8, (x, y, z) => (Math.abs(x) <= 1 ? pal.blightCore : pal.blightBright), 'emissive_rune');
          for (const s of [-1, 1]) {
            h.ellipsoid(s * 8.5, 69, -2.0, 2.2, 2.2, 2.0, (x, y, z) => (y >= 70 ? pal.blightCore : pal.blightBright), 'emissive_rune');
          }
        }
      });

      // 5. NECK ([0, 72, 3]): Hunched muscular undead neck
      part('neck', 'torso', [0, 72, 3], [-6, 68, -1], [6, 80, 9], 'skin_living', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 70.0, z: 2.0, rx: 4.2, ry: 3.0, rz: 3.9, p: 2.15 },
            { x: 0, y: 74.5, z: 3.2, rx: 3.7, ry: 2.8, rz: 3.5, p: 2.1 },
            { x: 0, y: 78.0, z: 4.5, rx: 3.6, ry: 2.8, rz: 3.5, p: 2.1 },
          ],
          pal.flesh,
          'skin_living',
        );
      });

      // 6. HEAD ([0, 76, 4]): Gaunt skull-ridged visage, pointed ears, underbite tusks & Style B eye_luminous
      part('head', 'neck', HEAD_PIVOT, [-12, 70, -4], [12, 96, 16], 'skin_living', (h) => {
        // Cranium & sunken gaunt cheeks
        h.superEllipsoid(0, 82.5, 5.5, 6.2, 6.8, 6.4, 2.25, (x, y, z, nx, ny, nz) => {
          if (y >= 87 && Math.abs(x) <= 2) return { color: pal.bone(x, y, z), mat: 'ashlar' };
          if (y >= 77 && y <= 79 && Math.abs(x) >= 4 && z >= 7) return pal.fleshDark(x, y, z);
          return pal.flesh(x, y, z, nx, ny, nz);
        }, 'skin_living');
        h.ellipsoid(0, 81.0, 2.0, 5.2, 5.4, 4.5, pal.flesh, 'skin_living');

        // Protruding fanged underbite jaw sculpted SOLID on head (no separate jaw bone!)
        h.superEllipsoid(0, 75.0, 8.2, 4.6, 3.0, 4.4, 2.2, pal.flesh, 'skin_living');
        h.box(-3, 75, 10, 3, 77, 12, pal.mawDark, 'skin_living');
        h.box(-3, 75, 9, 3, 76, 9, pal.gumDark, 'skin_living');
        h.clearBox(-3, 76, 13, 3, 77, 14);
        for (const s of [-1, 1]) {
          // Massive curved lower canine tusks rising past upper lip
          h.sculptChain(
            [
              { x: s * 3.0, y: 74.5, z: 10.5, rx: 1.15, ry: 1.15, rz: 1.15, p: 2.0 },
              { x: s * 3.4, y: 78.2, z: 12.2, rx: 0.95, ry: 1.0, rz: 0.95, p: 2.0 },
            ],
            pal.boneLit,
            'ashlar',
          );
          // Pointed tattered ghoul ears swept outward & back
          h.sculptChain(
            [
              { x: s * 5.6, y: 82.0, z: 4.5, rx: 1.5, ry: 1.7, rz: 1.5, p: 2.0 },
              { x: s * 9.0, y: 84.0, z: 1.5, rx: 1.25, ry: 1.35, rz: 1.25, p: 2.0 },
            ],
            pal.fleshDark,
            'skin_living',
          );
          // Swept-back ossified brow horns
          h.sculptChain(
            [
              { x: s * 4.5, y: 86.5, z: 7.0, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.0 },
              { x: s * 7.2, y: 90.0, z: 3.5, rx: 1.25, ry: 1.3, rz: 1.25, p: 2.0 },
              { x: s * 8.6, y: tallCrest ? 93.5 : 91.5, z: 0.5, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.0 },
            ],
            pal.bone,
            'ashlar',
          );
        }

        // Upper predator fangs
        h.point(-1, 77, 12, pal.boneLit, 'ashlar');
        h.point(1, 77, 12, pal.boneLit, 'ashlar');

        // Central sagittal bone crest (soaring triple crown on `bone_crest` form!)
        h.sculptChain(
          [
            { x: 0, y: 88.0, z: 6.5, rx: 1.5, ry: 1.5, rz: 1.8, p: 2.0 },
            { x: 0, y: tallCrest ? 94.0 : 91.0, z: 2.5, rx: 1.25, ry: 1.35, rz: 1.6, p: 2.0 },
            { x: 0, y: tallCrest ? 94.5 : 91.5, z: -0.5, rx: 1.1, ry: 1.2, rz: 1.3, p: 2.0 },
          ],
          pal.boneLit,
          'ashlar',
        );
        if (isBoneCrest) {
          h.sculptChain(
            [
              { x: 0, y: 88.0, z: 9.0, rx: 1.35, ry: 1.4, rz: 1.35, p: 2.0 },
              { x: 0, y: 94.0, z: 10.2, rx: 1.05, ry: 1.15, rz: 1.05, p: 2.0 },
            ],
            pal.boneLit,
            'ashlar',
          );
        }

        // STYLE B vivid blight-green `eye_luminous` (ID 33) + `eyelid_skin` (ID 31)
        // Strictly decoupled from `emissive_rune`!
        h.placeForwardEyePair(EYE_CFG);
        h.clearBox(-4, 80, 12, 4, 81, 14);
      });

      // 7. SHACKLED BLIGHTCLAW ARMS (`L = -X, R = +X`)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const shX = s * 12;
        const shIn = s * 8.0;
        const elX = s * 15;

        part(
          `arm_${side}_upper`,
          'torso',
          [shX, 66, 2],
          [Math.min(shIn, shX, elX) - 6, 44, -6],
          [Math.max(shIn, shX, elX) + 6, 74, 8],
          'skin_living',
          (h) => {
            h.sculptChain(
              [
                { x: shIn, y: 67.0, z: 2.0, rx: 3.8, ry: 3.6, rz: 3.8, p: 2.15 },
                { x: shX, y: 66.0, z: 2.0, rx: 3.9, ry: 3.6, rz: 3.9, p: 2.2 },
                { x: elX, y: 56.0, z: 2.5, rx: 3.1, ry: 3.0, rz: 3.1, p: 2.1 },
                { x: elX, y: 47.0, z: 3.5, rx: 2.9, ry: 2.8, rz: 2.9, p: 2.1 },
              ],
              pal.flesh,
              'skin_living',
            );
            // Rusted tomb-iron shoulder shackle ring + spiked flange
            h.superEllipsoid(shX + s * 1.5, 68.0, 2.0, 4.2, 2.2, 4.4, 2.35, pal.iron, 'forged_metal');
            h.sculptChain(
              [
                { x: shX + s * 3.0, y: 69.0, z: 1.5, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.0 },
                { x: shX + s * 5.8, y: 72.5, z: -0.5, rx: 1.0, ry: 1.1, rz: 1.0, p: 2.0 },
              ],
              pal.iron,
              'forged_metal',
            );
          },
        );

        part(
          `arm_${side}_lower`,
          `arm_${side}_upper`,
          [elX, 49, 3.5],
          [elX - 6, 21, -2],
          [elX + 6, 52, 17],
          'skin_living',
          (h) => {
            h.sculptChain(
              [
                { x: elX, y: 50.0, z: 3.5, rx: 3.0, ry: 2.9, rz: 3.0, p: 2.1 },
                { x: elX, y: 41.0, z: 6.0, rx: 2.8, ry: 2.7, rz: 2.8, p: 2.1 },
                { x: elX, y: 32.5, z: 8.5, rx: 2.7, ry: 2.6, rz: 2.8, p: 2.1 },
              ],
              pal.flesh,
              'skin_living',
            );
            // Heavy rusted tomb-iron wrist shackle cuff + fused hanging broken chain link
            h.superEllipsoid(elX, 37.5, 7.2, 3.4, 2.1, 3.3, 2.4, pal.iron, 'forged_metal');
            h.box(elX + s * 2, 30, 6, elX + s * 4, 37, 8, (x, y) => (y % 2 === 0 ? pal.iron(x, y, 7) : null), 'forged_metal');
            // Make sure chain stays strictly 6-connected at LOD0 & LOD1
            h.box(elX + s * 3, 29, 6, elX + s * 3, 37, 7, pal.iron, 'forged_metal');

            // Monstrous hand + 3 oversized curved virulent blight-green glowing claws (`emissive_rune`)
            h.superEllipsoid(elX, 30.5, 9.5, 2.8, 2.6, 2.6, 2.2, pal.flesh, 'skin_living');
            for (const dx of [-2.0, 0, 2.0]) {
              const cx = Math.round(elX + dx);
              h.sculptChain(
                [
                  { x: cx, y: 30.0, z: 10.5, rx: 1.15, ry: 1.15, rz: 1.15, p: 2.0 },
                  { x: cx, y: 25.5, z: 12.8, rx: 1.0, ry: 1.05, rz: 1.05, p: 2.0 },
                  { x: cx, y: 22.5, z: 14.5, rx: 0.85, ry: 0.9, rz: 0.9, p: 2.0 },
                ],
                (x, y) => {
                  if (y <= 24) return pal.blightCore;
                  if (y <= 27) return pal.blightBright;
                  return pal.blightDeep;
                },
                'emissive_rune',
              );
            }
          },
        );
      }

      // 8. SINEWY SHACKLED LEGS & CLAWED FEET GROUNDED FLUSH AT y = 0..2
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const hx = s * 6;
        const hipIn = s * 3.5;

        part(
          `leg_${side}_upper`,
          'pelvis',
          [hx, 40, 0],
          [Math.min(hipIn, hx) - 5, 19, -5],
          [Math.max(hipIn, hx) + 5, 45, 7],
          'skin_living',
          (h) => {
            h.sculptChain(
              [
                { x: hipIn, y: 42.0, z: 0, rx: 3.9, ry: 3.2, rz: 3.8, p: 2.15 },
                { x: hx, y: 39.5, z: 0, rx: 3.8, ry: 3.1, rz: 3.8, p: 2.15 },
                { x: hx, y: 30.0, z: 1.5, rx: 3.3, ry: 3.0, rz: 3.3, p: 2.1 },
                { x: hx, y: 21.5, z: 2.5, rx: 3.0, ry: 2.9, rz: 3.0, p: 2.1 },
              ],
              pal.flesh,
              'skin_living',
            );
          },
        );

        part(
          `leg_${side}_lower`,
          `leg_${side}_upper`,
          [hx, 22, 2.5],
          [hx - 5, 3, -5],
          [hx + 5, 25, 7],
          'skin_living',
          (h) => {
            h.sculptChain(
              [
                { x: hx, y: 23.5, z: 2.5, rx: 3.0, ry: 2.6, rz: 3.0, p: 2.1 },
                { x: hx, y: 14.0, z: 1.0, rx: 2.7, ry: 2.6, rz: 2.7, p: 2.1 },
                { x: hx, y: 5.0, z: 0.0, rx: 2.7, ry: 2.5, rz: 2.7, p: 2.1 },
              ],
              pal.flesh,
              'skin_living',
            );
            // Rusted tomb-iron ankle shackle cuff
            h.superEllipsoid(hx, 8.5, 0.5, 3.3, 1.9, 3.3, 2.4, pal.iron, 'forged_metal');
          },
        );

        part(
          `foot_${side}`,
          `leg_${side}_lower`,
          [hx, 5, 0],
          [hx - 5, 0, -5],
          [hx + 5, 9, 11],
          'skin_living',
          (h) => {
            h.sculptGroundedFoot({
              xHip: hx,
              ankleY: 5,
              zAnkle: 0,
              zFoot: 2.5,
              footH: 2,
              footRx: 3.2,
              footRz: 4.5,
              style: 'claw',
              footShade: pal.flesh,
              soleShade: pal.fleshDark,
              clawShade: (x, y, z) => (z >= 7 ? pal.boneLit(x, y, z) : pal.bone(x, y, z)),
              footMat: 'skin_living',
              clawMat: 'ashlar',
            });
          },
        );
      }
    },
    extraAnimate(h, t, clip) {
      if (clip === 'attack_claw_l') {
        const aL = h.joints.arm_L_upper;
        if (aL) aL.rotation.x -= 0.72 * Math.abs(Math.sin(t * 6.0));
      } else if (clip === 'attack_claw_r') {
        const aR = h.joints.arm_R_upper;
        if (aR) aR.rotation.x -= 0.72 * Math.abs(Math.sin(t * 6.0));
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
  min: Object.freeze({ x: -0.48, y: 0, z: -0.384 }),
  max: Object.freeze({ x: 0.48, y: 2.256, z: 0.384 }),
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.0, -0.43, 0.14]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([0.0, -0.43, 0.14]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0.0, 0.48, -0.24]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0.0, 0.34, 0.05]) }),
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
  const handle = buildGhoulEliteRig(ASSET_ID, ctx);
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
  return buildGhoulEliteRig(id || ASSET_ID, ctx);
}

export const ASSET_ENTRY = buildHostileBipedEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '墓穴瘟爪厉鬼',
  nameEn: 'Crypt Blightclaw Ghoul Elite',
  lore: '盘踞于古墓、遗迹与阴暗地牢深处的精英阶食尸厉鬼，佝偻脊背刺出狰狞骨棘，颈腕踝锁着锈蚀墓铁断链镣铐，披挂破烂暗紫裹尸大氅，外突獠牙颌骨配幽绿怨瞳，挥舞泛着腐毒荧光绿的巨化双爪撕裂闯入者。',
  category: 'creature',
  rigCategory: 'biped',
  sizeTier: 'large',
  speciesId: 'ghoul',
  vs: VS,
  bounds: DEFAULT_BOUNDS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  socketSpecs: SOCKET_SPECS,
  colliders: COLLIDERS,
  combatStats: {
    level: 11,
    maxHp: 138,
    ac: 16,
    speed: 10.2,
    abilities: { STR: 18, DEX: 17, CON: 17, INT: 9, WIS: 12, CHA: 10 },
    actions: ['attack_claw_r', 'attack_claw_l', 'attack_bite', 'roar'],
    xpReward: 740,
  },
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'forage_scavenge', 'flee_panic']),
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
  tags: ['creature', 'fauna', 'ghoul', 'biped', 'elite', 'crypt_ravager', 'crypt', 'ruin', 'dungeon'],
  buildVisual,
});

export function createInstance() {
  return ASSET_ENTRY.createInstance();
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
