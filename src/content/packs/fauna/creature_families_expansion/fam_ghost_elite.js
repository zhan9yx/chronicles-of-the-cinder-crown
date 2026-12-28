/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_ghost_elite.js
 * Wave CR-04 clean micro-voxel rebuild (`0.024m/v`) using `hostileBipedRigKit.js`.
 *
 * Asset: `cfam_ghost_elite` (古堡怨灵领主 / Castle Wraith Lord)
 * Regal Castle Wraith Lord (~2.00m tall, `floating_ethereal` / `gel`):
 * - Shattered gothic forged-iron crown & chained spiked iron pauldrons (`forged_metal`),
 *   layered wide translucent spectral-blue royal robes & billowing mantle (`translucent_crystal`).
 * - Fiercely glowing spectral soul-lantern core & right-hand spectral blade/scepter accent
 *   (`emissive_rune` ID 18, strictly decoupled from eyes!).
 * - Sculpted ghostly skull visage under crown/hood (solid on `head`, zero separate `jaw` bone!),
 *   housing **Style B `eye_luminous` (ID 33)** luminous cyan/spectral-violet glow framed
 *   in crisp **`eyelid_skin` (ID 31)**.
 * - Swirling multi-stream ectoplasmic mist-tail drapes (`tail_0` -> `tail_1`) grounded
 *   flush at `y = 0..2` (`rawPruned === 0` at LOD0 & LOD1!). All 20 `VARIANT_MATRIX` looks distinct!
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

export const ASSET_ID = 'cfam_ghost_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.024;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'translucent_crystal',
  'forged_metal',
  'ashlar',
  'emissive_rune',
  'eye_luminous',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'crowned_shroud']);
const SPECIALTIES = Object.freeze(['crypt_warden', 'soul_lantern_keeper', 'chain_sovereign']);
const REGIONAL_COATS = Object.freeze([null, 'dungeon_violet']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'ghost',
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
          familyId: 'ghost',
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

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'skeleton_undead',
  archetype: 'agile_biped',
  intelligenceTier: 'Medium',
  dignityTier: 'MindlessUndead',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'ghost',
  speciesId: 'ghost',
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
  id: 'ghost',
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
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.0,
  nightGlow: 0.90,
  moodTint: 'spectral_cyan',
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 62, 2]);
const HEAD_LO_RAW = Object.freeze([-12, 57, -10]);
const _HEAD_LO_Z = evenLo(HEAD_LO_RAW[2]); // -10 even -> odd zCornea=9 pairs [8, 9]

const BASE_EYE_CFG = Object.freeze({
  xStartAbs: 2,
  yEven: 66,
  zCornea: 9,
  widthX: 2,
  heightY: 2,
  depthZ: 2,
  eyeStyle: 'luminous',
  irisHex: 0x9efbff,
  glintHex: 0xffffff,
  lidHex: 0x3f5470,
  browHex: 0x26354a,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  xStartAbs: BASE_EYE_CFG.xStartAbs,
  yEven: BASE_EYE_CFG.yEven,
  zCornea: BASE_EYE_CFG.zCornea,
  widthX: BASE_EYE_CFG.widthX,
  heightY: BASE_EYE_CFG.heightY,
  eyeStyle: 'luminous',
  irisHex: BASE_EYE_CFG.irisHex,
  eyelidHex: BASE_EYE_CFG.lidHex,
  pupilShape: 'GlowingCore',
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createHostileExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#3b4f69',
  lashHex: '#182436',
  lipHex: '#2e5173',
  backingHex: '#101826',
  eyeGlow01: 0.92,
  eyeGlowHex: '#62f4ff',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: Object.freeze(['doze', 'flee_panic', 'patrol_drift']),
  archetype: 'floating_ethereal',
  idle: 'perch',
  strideHz: 1.44,
  sway: 0.072,
  lateral: 0.044,
  counter: 0.080,
  tailLag: 0.46,
  crestLag: 0.32,
  breathHz: 0.42,
  breath: 0.016,
  curiosity: 0.16,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.42,
  availableActions: AVAILABLE_ACTIONS,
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
      at: Object.freeze([0, -29 * VS, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'hand_r', bone: 'arm_R_lower', at: Object.freeze([0.04, -0.38, 0.14]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'hand_l', bone: 'arm_L_lower', at: Object.freeze([-0.04, -0.38, 0.14]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'back_high', bone: 'torso', at: Object.freeze([0, 0.44, -0.26]), up: UP_VEC, forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'head_top', bone: 'head', at: Object.freeze([0, 0.34, 0.04]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.08, 0.18]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.24, -0.18]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, 0, 0]), up: UP_VEC, forward: FWD_VEC }),
  ]),
});

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.22, 0.22], ry: [-0.30, 0.30], rz: [-0.20, 0.20], bend: 0.38 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.26, 0.28], ry: [-0.34, 0.34], rz: [-0.24, 0.24], bend: 0.44 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.28, 0.30], ry: [-0.38, 0.38], rz: [-0.26, 0.26], bend: 0.48 }),
  torso: jointLimits('torso', false, { rx: [-0.22, 0.24], ry: [-0.34, 0.34], rz: [-0.22, 0.22], bend: 0.40 }),
  neck: jointLimits('neck', false, { rx: [-0.26, 0.32], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.48 }),
  head: jointLimits('head', false, { rx: [-0.30, 0.36], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.54 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.25, 0.85], ry: [-0.44, 0.44], rz: [-0.58, 0.30], bend: 1.35 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.25, 0.85], ry: [-0.44, 0.44], rz: [-0.30, 0.58], bend: 1.35 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.15, 0.24], ry: [-0.28, 0.28], rz: [-0.20, 0.20], bend: 1.25 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.15, 0.24], ry: [-0.28, 0.28], rz: [-0.20, 0.20], bend: 1.25 }),
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'chief';
  const specialty = rank === 'specialist' && SPECIALTIES.includes(raw.specialty) ? raw.specialty : null;
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'dungeon_violet' ? 'dungeon_violet' : null;
  return { familyId: 'ghost', rank, specialty, form, regional };
}

function makePalette(look) {
  const isViolet = look.regional === 'dungeon_violet';
  const isLanternKeeper = look.rank === 'specialist' && look.specialty === 'soul_lantern_keeper';

  const ectoLit = makeTone('glaze', isViolet ? 0xb4a4ff : isLanternKeeper ? 0x8efae0 : 0x85e0fc, 0.016);
  const ectoMid = makeTone('glaze', isViolet ? 0x7664d6 : 0x409fd4, 0.018);
  const ectoShade = makeTone('glaze', isViolet ? 0x3b2f80 : 0x1d4e85, 0.02);
  const shroudDark = makeTone('plaster', isViolet ? 0x221a40 : 0x18253b, 0.018);

  const ironLit = makeTone('metal', 0x626e82, 0.015);
  const ironMid = makeTone('metal', 0x3e4654, 0.018);
  const ironRust = makeTone('timber', 0x634538, 0.02);

  const skullLit = makeTone('ashlar', 0xd8e2ee, 0.014);
  const skullMid = makeTone('ashlar', 0x9aaec2, 0.018);
  const skullShade = makeTone('ashlar', 0x5c7087, 0.018);

  return {
    ecto: makeSegmentedShader({ lit: ectoLit, main: ectoMid, shade: ectoShade, mat: 'translucent_crystal' }),
    ectoLit,
    ectoMid,
    ectoShade,
    shroudDark,
    iron: (x, y, z, nx = 0, ny = 0) => {
      if (ny > 0.45) return ironLit(x, y, z);
      const b = (Math.floor(y / 3) + Math.floor(Math.abs(x) / 3)) & 3;
      return b === 0 ? ironRust(x, y, z) : ironMid(x, y, z);
    },
    skull: makeSegmentedShader({ lit: skullLit, main: skullMid, shade: skullShade, mat: 'ashlar' }),
    skullShade,
    soulWhite: 0xeaf6ff,
    soulCore: isViolet ? 0xc084ff : isLanternKeeper ? 0x38f2b8 : 0x64e8ff,
    soulAccent: isViolet ? 0x9268ff : 0x34d399,
    mawDark: 0x101828,
  };
}

function buildGhostEliteRig(id = ASSET_ID, ctx = {}) {
  const look = normalizeLook(ctx.look);
  const pal = makePalette(look);
  const isViolet = look.regional === 'dungeon_violet';
  const isLord = look.rank === 'lord';
  const isCrownedShroud = look.form === 'crowned_shroud';
  const isCryptWarden = look.rank === 'specialist' && look.specialty === 'crypt_warden';
  const isLanternKeeper = look.rank === 'specialist' && look.specialty === 'soul_lantern_keeper';
  const isChainSovereign = look.rank === 'specialist' && look.specialty === 'chain_sovereign';
  const tallCrown = isCrownedShroud || isLord;

  void _HEAD_LO_Z;

  const eyeCfg = {
    ...BASE_EYE_CFG,
    irisHex: isViolet ? 0xd99eff : isLanternKeeper ? 0x82ffe2 : 0x9efbff,
    glintHex: 0xffffff,
  };

  const handle = buildHostileBipedRig({
    id,
    voxelSizeMeters: VS,
    archetype: 'floating_ethereal',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. PELVIS ([0, 29, 0]): Layered wide translucent royal robe skirt, iron chain girdle
      //    & multi-stream grounded ectoplasmic mist drapes reaching flush to y = 0..2
      part('pelvis', 'root', [0, 29, 0], [-16, 0, -14], [16, 39, 13], 'translucent_crystal', (h) => {
        // Inner dark spectral column anchoring core down to ground mist
        h.sculptChain(
          [
            { x: 0, y: 34, z: 0, rx: 9.2, ry: 4.5, rz: 7.8, p: 2.2 },
            { x: 0, y: 20, z: -0.5, rx: 8.8, ry: 6.0, rz: 7.4, p: 2.2 },
            { x: 0, y: 6, z: -1.0, rx: 10.6, ry: 4.8, rz: 8.6, p: 2.25 },
          ],
          (x, y, z, nx, ny, nz) => (y <= 14 ? pal.ecto(x, y, z, nx, ny, nz) : pal.shroudDark(x, y, z)),
          'translucent_crystal',
        );

        // Layered flared royal outer robe drapes with billowing scalloped hem (continuous 6-connected)
        h.sculptChain(
          [
            { x: 0, y: 34, z: 0, rx: 10.6, ry: 3.4, rz: 8.8, p: 2.35 },
            { x: 0, y: 21, z: -0.6, rx: 13.4, ry: 4.6, rz: 10.6, p: 2.35 },
            { x: 0, y: 9, z: -1.4, rx: 15.0, ry: 4.0, rz: 11.8, p: 2.25 },
          ],
          (x, y, z, nx, ny, nz) => {
            const wave = Math.sin(x * 0.6 + z * 0.4) * 1.4;
            if (y < 6 + wave && Math.hypot(x / 14.5, (z + 1.4) / 11.5) > 0.72) return null;
            return pal.ecto(x, y, z, nx, ny, nz);
          },
          'translucent_crystal',
        );

        // Swirling multi-stream mist drapes grounding flush at y = 0..2
        const streams = [
          [-9, -3, 3.0],
          [9, -3, 3.0],
          [-6, 5, 2.6],
          [6, 5, 2.6],
          [0, -7, 3.2],
        ];
        for (const [cx, cz, rad] of streams) {
          h.cylinderY(cx, 0, 12, cz, rad, rad, (x, y, z) => (y <= 1 ? pal.ectoLit(x, y, z) : pal.ectoShade(x, y, z)), 'translucent_crystal');
        }
        // Solid central ground ring at y = 0..2 so LOD1 never drops below y=0
        h.cylinderY(0, 0, 2, -1, 10.8, 8.8, pal.ectoMid, 'translucent_crystal');

        // Forged iron chain waist girdle & glowing soul-seal front buckle
        h.superEllipsoid(0, 33.5, 0.2, 11.4, 2.0, 9.4, 2.4, pal.iron, 'forged_metal');
        h.ellipsoid(0, 33.5, 9.5, 2.2, 2.2, 1.6, pal.soulCore, 'emissive_rune');

        // Specialty silhouettes on lower robe
        if (isCryptWarden) {
          // Heavy crypt-gate iron key-sigil pendant
          h.box(-2, 21, 8, 2, 32, 10, pal.iron, 'forged_metal');
          h.box(-4, 21, 8, 4, 24, 10, pal.iron, 'forged_metal');
          h.ellipsoid(0, 28, 10.0, 1.3, 1.3, 1.2, pal.soulCore, 'emissive_rune');
        } else if (isChainSovereign) {
          // Heavy forged-iron anchor chains draped symmetrically around lower skirt
          for (const [cx, cz] of [[-11, 5], [11, 5]]) {
            h.box(cx - 1, 10, cz - 1, cx + 1, 33, cz + 1, pal.iron, 'forged_metal');
            h.ellipsoid(cx, 11, cz, 2.2, 2.2, 2.2, pal.iron, 'forged_metal');
          }
        } else if (isLanternKeeper) {
          // Luminous wisp trim spiraling down outer robe flanks
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 10.5, y: 31, z: 4, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.0 },
                { x: s * 12.2, y: 20, z: 1, rx: 1.3, ry: 1.4, rz: 1.3, p: 2.0 },
                { x: s * 12.5, y: 11, z: -2, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.0 },
              ],
              pal.soulCore,
              'emissive_rune',
            );
          }
        }
      });

      // 2. TAIL_0 ([0, 22, -6]): Sweeping billowing ectoplasmic mist-tail train
      part('tail_0', 'pelvis', [0, 22, -6], [-12, 0, -16], [12, 28, -2], 'translucent_crystal', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 24, z: -6.0, rx: 8.6, ry: 3.4, rz: 3.6, p: 2.25 },
            { x: 0, y: 13, z: -9.5, rx: 7.4, ry: 3.8, rz: 3.4, p: 2.2 },
            { x: 0, y: 3, z: -12.0, rx: 6.4, ry: 2.6, rz: 3.4, p: 2.2 },
          ],
          (x, y, z, nx, ny, nz) => (y <= 3 ? pal.ectoLit(x, y, z) : pal.ecto(x, y, z, nx, ny, nz)),
          'translucent_crystal',
        );
        h.cylinderY(0, 0, 2, -12, 6.2, 3.6, pal.ectoMid, 'translucent_crystal');
      });

      // 3. TAIL_1 ([0, 9, -11]): Trailing rear ectoplasmic mist-veil flush at y = 0..2
      part('tail_1', 'tail_0', [0, 9, -11], [-9, 0, -21], [9, 13, -8], 'translucent_crystal', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 9.0, z: -11.0, rx: 5.8, ry: 2.6, rz: 3.0, p: 2.2 },
            { x: -1.0, y: 4.5, z: -15.0, rx: 4.8, ry: 2.4, rz: 2.8, p: 2.15 },
            { x: 0.0, y: 2.0, z: -18.0, rx: 4.2, ry: 2.0, rz: 2.6, p: 2.15 },
          ],
          pal.ectoLit,
          'translucent_crystal',
        );
        h.cylinderY(0, 0, 2, -17.5, 4.4, 3.0, pal.ectoMid, 'translucent_crystal');
      });

      // 4. TORSO ([0, 35, 0]): Royal translucent mantle, glowing soul-lantern core, spiked iron pauldrons
      //    & rank/specialty backpieces (all 6-connected at LOD0 & LOD1!)
      part('torso', 'pelvis', [0, 35, 0], [-20, 33, -16], [20, 78, 14], 'translucent_crystal', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 36,
          waistY: 42,
          chestY: 51,
          shoulderY: 58,
          zPelvis: 0,
          zWaist: 0.2,
          zChest: 1.0,
          zShoulder: 0.5,
          rPelvis: [9.0, 4.8, 7.0],
          rWaist: [7.6, 4.4, 6.0],
          rChest: [11.6, 6.2, 7.4],
          rShoulder: [13.2, 4.4, 6.2],
          shadeFn: (x, y, z, nx, ny, nz) => {
            if (z < -3 || Math.abs(nx) > 0.65 || y > 54) return pal.ecto(x, y, z, nx, ny, nz);
            return pal.shroudDark(x, y, z);
          },
          mat: 'translucent_crystal',
        });

        // Open ribcage glowing soul-lantern core (`emissive_rune`, strictly decoupled from eyes!)
        h.ellipsoid(
          0,
          50,
          7.6,
          isLord ? 3.8 : 3.2,
          isLord ? 4.4 : 3.6,
          2.6,
          (x, y, z) => {
            const d = Math.hypot(x, (y - 50) * 0.85, z - 7.6);
            if (d <= 1.6) return pal.soulWhite;
            return d <= 2.8 ? pal.soulCore : pal.soulAccent;
          },
          'emissive_rune',
        );
        // Translucent spectral rib arches framing the blazing heart
        for (const ry of [47, 50, 53]) {
          h.sculptChain(
            [
              { x: -5.2, y: ry, z: 5.5, rx: 1.1, ry: 0.85, rz: 1.0, p: 2.0 },
              { x: -2.8, y: ry, z: 8.0, rx: 1.0, ry: 0.85, rz: 0.9, p: 2.0 },
            ],
            pal.ectoLit,
            'translucent_crystal',
          );
          h.sculptChain(
            [
              { x: 5.2, y: ry, z: 5.5, rx: 1.1, ry: 0.85, rz: 1.0, p: 2.0 },
              { x: 2.8, y: ry, z: 8.0, rx: 1.0, ry: 0.85, rz: 0.9, p: 2.0 },
            ],
            pal.ectoLit,
            'translucent_crystal',
          );
        }

        // Billowing royal rear cape mantle fused continuously down back
        h.sculptChain(
          [
            { x: 0, y: 58, z: -5.5, rx: 12.2, ry: 3.4, rz: 2.6, p: 2.35 },
            { x: 0, y: 48, z: -8.5, rx: 13.6, ry: 4.8, rz: 2.4, p: 2.35 },
            { x: 0, y: 37, z: -10.5, rx: 14.2, ry: 4.2, rz: 2.4, p: 2.3 },
          ],
          pal.ecto,
          'translucent_crystal',
        );

        // High regal upturned gothic collar framing neck
        h.superEllipsoid(0, 60.5, -2.5, 9.6, 4.0, 6.2, 2.35, (x, y, z, nx, ny, nz) => {
          if (z > 1 && Math.abs(x) < 6) return null;
          if (y >= 63) return { color: pal.soulCore, mat: 'emissive_rune' };
          return pal.ecto(x, y, z, nx, ny, nz);
        }, 'translucent_crystal');

        // Heavy spiked forged-iron pauldrons & diagonal chest chains (`forged_metal`)
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 13.0, 58.0, 0.5, 5.2, 3.8, 6.2, 2.35, pal.iron, 'forged_metal');
          h.sculptChain(
            [
              { x: s * 15.0, y: 59.5, z: 0.5, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.0 },
              { x: s * 18.2, y: 63.5, z: 0.0, rx: 1.1, ry: 1.2, rz: 1.1, p: 2.0 },
            ],
            pal.iron,
            'forged_metal',
          );
          // Crossed chest chain anchored solidly into pauldron & lower sternum
          h.sculptChain(
            [
              { x: s * 11.5, y: 56.5, z: 5.2, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.0 },
              { x: s * 6.0, y: 47.0, z: 7.2, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.0 },
              { x: s * 2.0, y: 39.0, z: 6.8, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.0 },
            ],
            pal.iron,
            'forged_metal',
          );
        }

        // Rank & Specialty towering backpieces (all 6-connected solidly into pauldrons/back!)
        if (isLanternKeeper) {
          // Gothic wrought-iron Soul-Lantern Halo Arch + suspended back soul lantern
          const archNodes = [];
          for (let deg = 0; deg <= 180; deg += 15) {
            const rad = (deg * Math.PI) / 180;
            archNodes.push({
              x: Math.cos(rad) * 14.0,
              y: 58 + Math.sin(rad) * 16.0,
              z: -5.5 - Math.sin(rad) * 2.5,
              rx: 1.5,
              ry: 1.5,
              rz: 1.5,
              p: 2.0,
            });
          }
          h.sculptChain(archNodes, pal.iron, 'forged_metal');
          // Bridge arch feet cleanly into torso/pauldrons
          h.box(-14, 55, -8, 14, 59, -3, (x, y, z) => (Math.abs(x) >= 10 ? pal.iron(x, y, z) : null), 'forged_metal');
          h.box(-1, 66, -10, 1, 74, -7, pal.iron, 'forged_metal');
          h.ellipsoid(0, 64, -9.5, 2.5, 2.8, 2.4, pal.soulCore, 'emissive_rune');
          h.box(-2, 61, -11, 2, 66, -8, (x, y, z) => ((Math.abs(x) === 2 && (z === -11 || z === -8)) || y === 61 || y === 66 ? pal.iron(x, y, z) : null), 'forged_metal');
        } else if (isCryptWarden) {
          // Twin sepulchral obelisk shoulder spires + iron cuirass gorget
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 11.5, y: 59, z: -4.5, rx: 2.2, ry: 2.2, rz: 2.2, p: 2.3 },
                { x: s * 13.0, y: 69, z: -5.5, rx: 1.8, ry: 2.4, rz: 1.8, p: 2.3 },
                { x: s * 13.0, y: 74, z: -5.5, rx: 1.25, ry: 1.5, rz: 1.25, p: 2.0 },
              ],
              (x, y, z) => (y >= 67 && y <= 69 ? { color: pal.soulCore, mat: 'emissive_rune' } : pal.iron(x, y, z)),
              'forged_metal',
            );
          }
          h.superEllipsoid(0, 56, 5.5, 8.2, 2.2, 4.0, 2.4, pal.iron, 'forged_metal');
        } else if (isChainSovereign) {
          // Spiked iron collar halo + twin arched chain-wings anchored at pauldrons
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 12.5, y: 59, z: -4.0, rx: 1.9, ry: 1.9, rz: 1.9, p: 2.0 },
                { x: s * 16.5, y: 69, z: -6.5, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.0 },
                { x: s * 17.0, y: 74, z: -4.5, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.0 },
              ],
              pal.iron,
              'forged_metal',
            );
            h.ellipsoid(s * 16.5, 69, -6.5, 1.8, 1.8, 1.8, pal.soulCore, 'emissive_rune');
          }
        } else if (isLord) {
          // Sovereign Wraith Lord: soaring double-horned mantle arches + continuous connected radiant back halo!
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 11.5, y: 58, z: -4.0, rx: 2.4, ry: 2.4, rz: 2.4, p: 2.1 },
                { x: s * 16.5, y: 66, z: -6.5, rx: 2.0, ry: 2.1, rz: 2.0, p: 2.1 },
                { x: s * 13.0, y: 74, z: -8.5, rx: 1.6, ry: 1.7, rz: 1.6, p: 2.0 },
              ],
              pal.iron,
              'forged_metal',
            );
            h.ellipsoid(s * 13.0, 74, -8.5, 1.9, 1.9, 1.9, pal.soulCore, 'emissive_rune');
          }
          // Continuous sculptChain halo ring anchored directly into both soaring arches + iron crossbar into back
          const haloNodes = [];
          for (let deg = 0; deg <= 180; deg += 15) {
            const rad = (deg * Math.PI) / 180;
            haloNodes.push({
              x: Math.cos(rad) * 13.0,
              y: 66.5 + Math.sin(rad) * 9.0,
              z: -8.0,
              rx: 1.45,
              ry: 1.45,
              rz: 1.45,
              p: 2.0,
            });
          }
          h.sculptChain(haloNodes, pal.soulCore, 'emissive_rune');
          h.box(-13, 65, -9, 13, 68, -6, pal.iron, 'forged_metal');
        }
      });

      // 5. NECK ([0, 57, 1]): Shadowed spectral cowl column
      part('neck', 'torso', [0, 57, 1], [-7, 54, -6], [7, 65, 7], 'translucent_crystal', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 55.5, z: 0.5, rx: 4.5, ry: 2.8, rz: 4.2, p: 2.15 },
            { x: 0, y: 61.5, z: 2.0, rx: 4.2, ry: 3.0, rz: 4.0, p: 2.15 },
          ],
          pal.shroudDark,
          'translucent_crystal',
        );
      });

      // 6. HEAD ([0, 62, 2]): Ghostly skull visage, royal hood, shattered gothic crown & Style B eye_luminous
      part('head', 'neck', HEAD_PIVOT, [-12, 57, -10], [12, 84, 13], 'ashlar', (h) => {
        // Pale sculpted ghostly skull & clenched jaw visage (solid on head - NO jaw bone!)
        h.superEllipsoid(0, 66.5, 4.4, 5.2, 5.8, 5.2, 2.2, pal.skull, 'ashlar');
        h.superEllipsoid(0, 61.5, 5.8, 3.6, 2.8, 3.4, 2.2, pal.skull, 'ashlar');
        // Dark hollow wailing mouth carved with pale spectral teeth notches & nasal hollow
        h.box(-2, 61, 8, 2, 62, 9, pal.mawDark, 'ashlar');
        h.clearBox(-2, 61, 10, 2, 62, 11);
        h.point(-1, 62, 9, pal.skull, 'ashlar');
        h.point(1, 62, 9, pal.skull, 'ashlar');
        h.point(0, 61, 9, pal.skull, 'ashlar');
        h.point(0, 64, 9, pal.skullShade, 'ashlar');

        // Wide translucent royal hood/cowl framing skull
        h.superEllipsoid(0, 68.0, 1.0, 8.6, 8.2, 8.4, 2.3, (x, y, z, nx, ny, nz) => {
          if (z >= 4 && Math.abs(x) <= 5 && y >= 60 && y <= 70) return null;
          return pal.ecto(x, y, z, nx, ny, nz);
        }, 'translucent_crystal');

        // Shattered gothic forged-iron crown band around hood brow
        h.superEllipsoid(0, 73.0, 1.8, 8.8, 1.9, 8.6, 2.4, (x, y, z, nx, ny, nz) => {
          const r = Math.hypot(x / 8.2, (z - 1.8) / 8.0);
          if (r < 0.72) return null;
          if (!isLord && x >= 4 && x <= 7 && z <= -1 && y >= 74) return null;
          return pal.iron(x, y, z, nx, ny);
        }, 'forged_metal');

        // Jagged gothic crown spires (branching per rank/form!)
        const hBonus = (isCrownedShroud ? 2 : 0) + (isLord ? 2 : 0);
        const tines = [
          [0, 8.8, 6 + hBonus, true],
          [-5.5, 6.5, 5 + (tallCrown ? 2 : 0), isLord],
          [5.5, 6.5, isLord ? 7 : 4, isLord],
          [-7.5, 1.8, 4 + (isCryptWarden ? 3 : 0), false],
          [7.5, 1.8, 5 + (isCryptWarden ? 3 : 0), false],
          [0, -5.5, 4 + hBonus, isLanternKeeper || isLord],
        ];
        for (const [tx, tz, th, gem] of tines) {
          h.sculptChain(
            [
              { x: tx, y: 74.0, z: tz, rx: 1.35, ry: 1.4, rz: 1.35, p: 2.1 },
              { x: tx, y: 74.0 + th, z: tz, rx: 0.95, ry: 1.05, rz: 0.95, p: 2.0 },
            ],
            pal.iron,
            'forged_metal',
          );
          if (gem) {
            h.ellipsoid(tx, 76.2, tz + 0.5, 1.15, 1.15, 1.15, pal.soulCore, 'emissive_rune');
          }
        }
        // Crowned Shroud form: soaring translucent spectral crest spire above crown
        if (isCrownedShroud) {
          h.sculptChain(
            [
              { x: 0, y: 74.5, z: -2.0, rx: 3.6, ry: 2.2, rz: 2.6, p: 2.2 },
              { x: 0, y: 81.5, z: -4.0, rx: 1.8, ry: 2.0, rz: 1.6, p: 2.0 },
            ],
            pal.ectoLit,
            'translucent_crystal',
          );
        }

        // STYLE B luminous cyan / spectral-violet `eye_luminous` (ID 33) + `eyelid_skin` (ID 31)
        // Strictly decoupled from `emissive_rune`!
        h.placeForwardEyePair(eyeCfg);
        // Clear zCornea+1 overhang so glowing wraith eyes shine fiercely with zero goggle shadow!
        h.clearBox(-4, 68, 10, 4, 68, 12);
        h.clearBox(-4, 66, 10, 4, 67, 12);
      });

      // 7. FLOWING ROYAL SLEEVES, IRON VAMBRACES & SPECTRAL SOUL-BLADE / TALONS
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const shX = s * 13;
        const shIn = s * 9.0;
        const elX = s * 16;

        part(
          `arm_${side}_upper`,
          'torso',
          [shX, 55, 0.5],
          [Math.min(shIn, shX, elX) - 5, 37, -6],
          [Math.max(shIn, shX, elX) + 5, 62, 7],
          'translucent_crystal',
          (h) => {
            h.sculptChain(
              [
                { x: shIn, y: 55.5, z: 0.5, rx: 3.6, ry: 3.4, rz: 3.5, p: 2.15 },
                { x: shX, y: 55.0, z: 0.5, rx: 3.8, ry: 3.5, rz: 3.6, p: 2.2 },
                { x: elX, y: 46.5, z: 1.5, rx: 3.1, ry: 3.0, rz: 3.1, p: 2.15 },
                { x: elX, y: 39.5, z: 2.5, rx: 3.0, ry: 2.8, rz: 3.0, p: 2.15 },
              ],
              pal.ecto,
              'translucent_crystal',
            );
            // Wide royal sleeve cuff trim
            h.superEllipsoid(shX + s * 1.2, 50.0, 0.5, 4.6, 5.5, 4.8, 2.35, pal.ecto, 'translucent_crystal');
            // Upper iron pauldron cuff link
            h.superEllipsoid(shX + s * 1.0, 56.5, 0.5, 4.3, 1.8, 4.6, 2.4, pal.iron, 'forged_metal');
          },
        );

        const isRight = s > 0;
        part(
          `arm_${side}_lower`,
          `arm_${side}_upper`,
          [elX, 40, 2.5],
          [elX - 6, 18, -5],
          [elX + 6, 44, isRight ? 18 : 13],
          'translucent_crystal',
          (h) => {
            h.sculptChain(
              [
                { x: elX, y: 41.5, z: 2.5, rx: 3.0, ry: 2.9, rz: 3.0, p: 2.15 },
                { x: elX, y: 33.5, z: 5.0, rx: 2.6, ry: 2.5, rz: 2.6, p: 2.1 },
                { x: elX, y: 27.0, z: 7.2, rx: 2.5, ry: 2.4, rz: 2.5, p: 2.1 },
              ],
              pal.ecto,
              'translucent_crystal',
            );
            // Trailing tattered royal sleeve drape beneath elbow
            h.box(elX - 2, 24, -2, elX + 2, 39, 3, pal.ectoShade, 'translucent_crystal');
            // Forged iron shackle vambrace
            h.superEllipsoid(elX, 32.5, 5.2, 3.3, 2.2, 3.2, 2.4, pal.iron, 'forged_metal');
            if (isChainSovereign) {
              h.box(elX + s * 2, 22, 4, elX + s * 3, 32, 6, pal.iron, 'forged_metal');
            }

            if (isRight) {
              // Sculpted right-hand spectral soul-blade / royal scepter (`forged_metal` hilt + `emissive_rune` blade!)
              h.box(elX - 1, 22, 6, elX + 1, 30, 8, pal.iron, 'forged_metal');
              h.box(elX - 3, 28, 7, elX + 3, 30, 9, pal.iron, 'forged_metal');
              h.sculptChain(
                [
                  { x: elX, y: 28.0, z: 8.5, rx: 1.5, ry: 1.4, rz: 1.8, p: 2.1 },
                  { x: elX, y: isLord ? 23.5 : 24.5, z: 13.5, rx: 1.35, ry: 1.35, rz: 1.65, p: 2.05 },
                  { x: elX, y: isLord ? 20.5 : 22.0, z: isLord ? 17.0 : 15.5, rx: 1.2, ry: 1.25, rz: 1.25, p: 2.0 },
                ],
                (x, y, z) => (z >= 14 ? pal.soulWhite : pal.soulCore),
                'emissive_rune',
              );
            } else {
              // Left-hand elongated spectral claw fingers tipped with glowing soul-fire
              for (const dx of [-1.6, 0, 1.6]) {
                const cx = elX + Math.round(dx);
                h.sculptChain(
                  [
                    { x: cx, y: 26.5, z: 8.0, rx: 0.95, ry: 1.0, rz: 1.0, p: 2.0 },
                    { x: cx, y: 22.5, z: 10.5, rx: 0.85, ry: 0.9, rz: 0.9, p: 2.0 },
                  ],
                  (x, y) => (y <= 24 ? pal.soulWhite : pal.soulCore),
                  'emissive_rune',
                );
              }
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
        tail0.rotation.z += 0.10 * Math.sin(t * 2.2) * drift;
        tail0.rotation.x += 0.06 * Math.cos(t * 1.8) * drift;
      }
      if (tail1) {
        tail1.rotation.z += 0.14 * Math.sin(t * 2.2 - 0.8) * drift;
        tail1.rotation.x += 0.08 * Math.cos(t * 1.8 - 0.6) * drift;
      }
      const pelvis = h.joints.pelvis;
      if (pelvis && pelvis.pivotLocal && (clip.startsWith('attack') || clip === 'roar' || clip === 'special')) {
        const dz = pelvis.position.z - pelvis.pivotLocal.z;
        if (Math.abs(dz) > 0.45) {
          pelvis.position.z = pelvis.pivotLocal.z + Math.sign(dz) * 0.45;
          pelvis.object3D?.position?.set?.(pelvis.position.x, pelvis.position.y, pelvis.position.z);
        }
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
  min: Object.freeze({ x: -0.48, y: 0, z: -0.456 }),
  max: Object.freeze({ x: 0.48, y: 1.968, z: 0.456 }),
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.04, -0.38, 0.14]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([-0.04, -0.38, 0.14]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, 0.44, -0.26]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, 0.34, 0.04]) }),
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
  const handle = buildGhostEliteRig(ASSET_ID, ctx);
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
  return buildGhostEliteRig(id || ASSET_ID, ctx);
}

export const ASSET_ENTRY = buildHostileBipedEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '古堡怨灵领主',
  nameEn: 'Castle Wraith Lord',
  lore: '游荡于荒废古堡地穴与断壁遗迹的怨灵领主，残破铁王冠与锈蚀锁链肩甲悬浮于层叠幽蓝灵袍之上，双侧魂灯磷火绕身明灭，幽雾尾幔垂地无声滑行。',
  category: 'creature',
  rigCategory: 'floating_ethereal',
  sizeTier: 'large',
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
  combatStats: {
    level: 9,
    maxHp: 112,
    ac: 16,
    speed: 9.4,
    abilities: { STR: 10, DEX: 18, CON: 14, INT: 17, WIS: 16, CHA: 19 },
    actions: ['attack', 'special', 'roar'],
    xpReward: 560,
  },
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'flee_panic', 'patrol_drift']),
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
  tags: ['creature', 'fauna', 'ghost', 'elite', 'floating_ethereal', 'crypt', 'ruin', 'dungeon'],
  buildVisual,
});

export function createInstance() {
  return ASSET_ENTRY.createInstance();
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
