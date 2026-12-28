/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_goatman_elite.js
 * Wave CR-03 Tier-S rebuild using `mythicHumanoidRigKit.js` (`0.024m/v`).
 *
 * Asset: `cfam_goatman_elite` (羊头人荒野角领萨满 / Goatman Wilds Hornlord Shaman)
 * Towering horned goatman war-shaman / chieftain (~2.04m tall):
 * - Massive broad-shouldered beastman V-taper physique clad in bronze-riveted skull
 *   pauldrons (`forged_metal`/`brass`/`ashlar`), diagonal crimson war-sash & flowing
 *   tattered crimson-ochre mantle (`fabric`), shaggy dark mane, and hex-jade body
 *   fetishes (`emissive_rune` strictly decoupled from eyes).
 * - Colossal wide-curled spiral ram/ibex horns (`ashlar`) ringed with brass bands,
 *   sculpted caprine snout, braided beard, alert ears, and bright golden **Style A
 *   `eye_cornea` (ID 30)** eyes with zero socket drift.
 * - Ornate horned battle-cleaver / shaman totem staff silhouette on `arm_R_lower`, armored
 *   digitigrade legs with riveted iron shin greaves & cloven hooves flush at `y = 0..2`.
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

export const ASSET_ID = 'cfam_goatman_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.024;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
  'fabric',
  'brass',
  'forged_metal',
  'emissive_rune',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'quad_horns']);
const SPECIALTIES = Object.freeze(['hex_shaman', 'crag_stalker', 'hornlord']);
const REGIONAL_COATS = Object.freeze([null, 'ash_crag']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'goatman',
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
          familyId: 'goatman',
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
  familyId: 'goatman',
  speciesId: 'goatman',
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
  id: 'goatman',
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
  clade: 'ogre_troll',
  archetype: 'agile_biped',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.45,
  nightGlow: 0.18,
  moodTint: 'ochre_gold',
});
export const eyeProfile = EYE_PROFILE;

const EYE_IRIS_HEX = 0xf7c942;
const EYE_PUPIL_HEX = 0x16100a;
const EYE_GLINT_HEX = 0xfff8e2;
const EYE_LID_HEX = 0x4b3b30;
const EYE_BROW_HEX = 0x382a20;

const HEAD_PIVOT = [0, 68, 2];
const EYE_X_START = 2;
const EYE_Y_EVEN = 70;
const EYE_Z_CORNEA = 7; // odd relative to even lo.z (-14) so [6,7] share LOD1 bin!

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  xStartAbs: EYE_X_START,
  yEven: EYE_Y_EVEN,
  zCornea: EYE_Z_CORNEA,
  widthX: 3,
  heightY: 2,
  eyeStyle: 'cornea',
  irisHex: EYE_IRIS_HEX,
  eyelidHex: EYE_LID_HEX,
  pupilShape: 'HorizontalRect',
  nocturnal: false,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMythicExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#332720',
  lashHex: '#1f1612',
  lipHex: '#3a2b22',
  backingHex: '#1c1410',
  eyeGlow01: 0.22,
  eyeGlowHex: '#f0be36',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'horn_butt',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_PRIMITIVES,
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.48,
  sway: 0.056,
  lateral: 0.03,
  counter: 0.082,
  tailLag: 0.45,
  crestLag: 0.24,
  breathHz: 0.44,
  breath: 0.002,
  curiosity: 0.22,
  windup: 0.36,
  strike: 0.16,
  recovery: 0.42,
  availableActions: AVAILABLE_ACTIONS,
});

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.22, 0.26], ry: [-0.26, 0.26], rz: [-0.18, 0.18], bend: 0.34 }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.32], ry: [-0.32, 0.32], rz: [-0.2, 0.2], bend: 0.38 }),
  neck: jointLimits('neck', false, { rx: [-0.34, 0.44], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.48 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.48], ry: [-0.5, 0.5], rz: [-0.24, 0.24], bend: 0.56 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.45, 0.92], ry: [-0.42, 0.42], rz: [-0.52, 0.3], bend: 1.52 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.3, 0.3], ry: [-0.28, 0.28], rz: [-0.22, 0.22], bend: 1.35 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.45, 0.92], ry: [-0.42, 0.42], rz: [-0.3, 0.52], bend: 1.52 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.3, 0.3], ry: [-0.28, 0.28], rz: [-0.22, 0.22], bend: 1.35 }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.82, 0.72], ry: [-0.2, 0.2], rz: [-0.18, 0.18] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.96], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.82, 0.72], ry: [-0.2, 0.2], rz: [-0.18, 0.18] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.96], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower']),
      at: Object.freeze([0, -20 * VS, 4 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower']),
      at: Object.freeze([0, -20 * VS, 4 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.038, -0.172, 0.172]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([-0.038, -0.132, 0.112]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, 0.44, -0.26]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, 0.4, 0.0]) }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.49, y: 0, z: -0.36 }),
  max: Object.freeze({ x: 0.49, y: 2.02, z: 0.36 }),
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
  heatherLit: makeTone('fur', 0x7b6352, 0.018),
  heatherMain: makeTone('fur', 0x594639, 0.018),
  heatherDark: makeTone('fur', 0x352921, 0.016),
  ashLit: makeTone('fur', 0x908982, 0.018),
  ashMain: makeTone('fur', 0x6b645e, 0.018),
  ashDark: makeTone('fur', 0x3f3a36, 0.016),
  maneDark: makeTone('fur', 0x2a1f19, 0.015),
  skinLit: makeTone('plaster', 0xaa7f64, 0.014),
  skinMain: makeTone('plaster', 0x87624a, 0.014),
  skinShade: makeTone('plaster', 0x604332, 0.012),
  ashSkinMain: makeTone('plaster', 0x75665d, 0.014),
  leatherMain: makeTone('timber', 0x4b2f1c, 0.014),
  leatherDark: makeTone('timber', 0x2c1a0e, 0.012),
  haftWood: makeTone('timber', 0x63442a, 0.015),
  crimsonLit: makeTone('silk', 0xa63128, 0.018),
  crimsonMain: makeTone('silk', 0x7d211b, 0.018),
  crimsonDeep: makeTone('silk', 0x521511, 0.015),
  ochreTrim: makeTone('silk', 0xc78932, 0.016),
  boneLit: makeTone('ashlar', 0xede2cd, 0.012),
  boneMid: makeTone('ashlar', 0xcbc0a6, 0.014),
  hornLight: makeTone('ashlar', 0xc9ad7e, 0.016),
  hornMid: makeTone('ashlar', 0x94794f, 0.016),
  hornRidge: makeTone('ashlar', 0x453523, 0.014),
  hoofDark: makeTone('ashlar', 0x211e1d, 0.012),
  hoofSole: makeTone('ashlar', 0x161414, 0.010),
  brassLit: makeTone('metal', 0xe6b450, 0.014),
  brassMid: makeTone('metal', 0xb37f2c, 0.014),
  ironLit: makeTone('metal', 0xa4b0be, 0.012),
  ironMain: makeTone('metal', 0x5a6472, 0.015),
  ironDark: makeTone('metal', 0x353c45, 0.014),
  jadeBright: makeTone('ashlar', 0x8ef5b4, 0.012),
  jadeGlow: makeTone('ashlar', 0x30c98e, 0.012),
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'chief';
  const specialty = rank === 'specialist' && SPECIALTIES.includes(raw.specialty) ? raw.specialty : null;
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'ash_crag' ? 'ash_crag' : null;
  return { familyId: 'goatman', rank, specialty, form, regional };
}

function buildGoatmanEliteRig(id = ASSET_ID, ctx = {}) {
  const look = normalizeLook(ctx.look);
  const isLord = look.rank === 'lord';
  const isSpecialist = look.rank === 'specialist';
  const isAshCoat = look.regional === 'ash_crag';
  const specRole = look.specialty;
  const isHexShaman = isSpecialist && specRole === 'hex_shaman';
  const isCragStalker = isSpecialist && specRole === 'crag_stalker';
  const isHornlord = isSpecialist && specRole === 'hornlord';
  const isQuadHorns = look.form === 'quad_horns';
  const isQuadBoost = isLord || isHornlord || isQuadHorns;

  const furShade = makeSegmentedShader({
    lit: () => (isAshCoat ? TONES.ashLit : TONES.heatherLit),
    main: () => (isAshCoat ? TONES.ashMain : TONES.heatherMain),
    shade: () => (isAshCoat ? TONES.ashDark : TONES.heatherDark),
    litThreshold: 0.34,
    shadeThreshold: -0.24,
    mat: 'fur',
  });
  const maneShade = makeSegmentedShader({
    lit: () => (isAshCoat ? TONES.ashDark : TONES.heatherDark),
    main: () => TONES.maneDark,
    shade: () => TONES.maneDark,
    litThreshold: 0.38,
    shadeThreshold: -0.2,
    mat: 'fur',
  });
  const skinShade = makeSegmentedShader({
    lit: () => (isAshCoat ? TONES.ashSkinMain : TONES.skinLit),
    main: () => (isAshCoat ? TONES.ashSkinMain : TONES.skinMain),
    shade: () => TONES.skinShade,
    litThreshold: 0.34,
    shadeThreshold: -0.26,
    mat: 'fur',
  });
  const leatherShade = makeSegmentedShader({
    lit: () => TONES.leatherMain,
    main: () => TONES.leatherMain,
    shade: () => TONES.leatherDark,
    litThreshold: 0.35,
    shadeThreshold: -0.24,
    mat: 'fur',
  });
  const sashShade = (x, y, z, nx = 0, ny = 0, nz = 0) => {
    if (Math.abs(x) >= 6 && y <= 36) return { color: TONES.ochreTrim(x, y, z), mat: 'fabric' };
    if (ny > 0.35 || nz > 0.35) return { color: TONES.crimsonLit(x, y, z), mat: 'fabric' };
    if (ny < -0.25) return { color: TONES.crimsonDeep(x, y, z), mat: 'fabric' };
    return { color: TONES.crimsonMain(x, y, z), mat: 'fabric' };
  };
  const brassShade = makeSegmentedShader({
    lit: () => TONES.brassLit,
    main: () => TONES.brassMid,
    shade: () => TONES.brassMid,
    litThreshold: 0.28,
    shadeThreshold: -0.32,
    mat: 'brass',
  });
  const ironShade = (x, y, z, nx = 0, ny = 0, nz = 0) => {
    if (nz > 0.42 || ny > 0.42) return { color: TONES.ironLit(x, y, z), mat: 'forged_metal' };
    if (nz < -0.32) return { color: TONES.ironDark(x, y, z), mat: 'forged_metal' };
    return { color: TONES.ironMain(x, y, z), mat: 'forged_metal' };
  };
  const boneShade = makeSegmentedShader({
    lit: () => TONES.boneLit,
    main: () => TONES.boneMid,
    shade: () => TONES.boneMid,
    litThreshold: 0.3,
    shadeThreshold: -0.3,
    mat: 'ashlar',
  });
  const hornShade = (x, y, z) => {
    const ridge = Math.sin(x * 1.15 + y * 0.9 - z * 0.85);
    if (ridge > 0.42) return { color: TONES.hornLight(x, y, z), mat: 'ashlar' };
    if (ridge < -0.38) return { color: TONES.hornRidge(x, y, z), mat: 'ashlar' };
    return { color: TONES.hornMid(x, y, z), mat: 'ashlar' };
  };
  const hoofShade = (x, y, z) => ({ color: y === 0 ? TONES.hoofSole(x, y, z) : TONES.hoofDark(x, y, z), mat: 'ashlar' });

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
      // 1. PELVIS: Armored war-girdle, flowing crimson war-sash tabards, ritual bronze bells & hex-jade stones
      part('pelvis', 'root', [0, 39, 0], [-14, 27, -14], [14, 47, 11], 'fur', (h) => {
        h.superEllipsoid(0, 38.5, 0, 8.8, 5.4, 6.4, 2.25, furShade, 'fur');
        // Heavy studded leather war-belt with carved skull & jade buckle
        h.superEllipsoid(0, 42.0, 0.2, 9.6, 2.0, 7.0, 2.35, leatherShade, 'fur');
        h.superEllipsoid(0, 42.0, 7.0, 2.6, 2.6, 1.4, 2.3, boneShade, 'ashlar');
        h.ellipsoid(0, 42.2, 8.1, 1.2, 1.2, 1.1, () => TONES.jadeBright, 'emissive_rune');
        // Curved flowing crimson war-sash front & rear tabards with ochre hems
        for (const [tx, drop, tz] of [[-4.0, 29.5, 6.2], [0, 28.0, 6.8], [4.0, 29.5, 6.2], [-4.4, 30.0, -5.8], [0, 28.5, -6.4], [4.4, 30.0, -5.8]]) {
          h.sculptChain(
            [
              { x: tx, y: 40.5, z: tz * 0.85, rx: 2.2, ry: 2.2, rz: 1.6, p: 2.15 },
              { x: tx * 1.05, y: drop, z: tz, rx: 2.0, ry: 1.9, rz: 1.4, p: 2.1 },
            ],
            sashShade,
            'fabric',
          );
        }
        // Brass ritual bells + glowing hex-jade stones dangling at hips
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 9.0, y: 40.0, z: 2.0, rx: 1.3, ry: 1.5, rz: 1.3, p: 2.1 },
              { x: s * 10.2, y: 34.5, z: 2.6, rx: 1.6, ry: 2.0, rz: 1.6, p: 2.2 },
            ],
            () => TONES.jadeGlow,
            'emissive_rune',
          );
          h.sculptChain(
            [
              { x: s * 6.4, y: 40.0, z: 5.4, rx: 1.2, ry: 1.4, rz: 1.2, p: 2.1 },
              { x: s * 6.8, y: 35.8, z: 6.2, rx: 1.5, ry: 1.7, rz: 1.5, p: 2.2 },
            ],
            brassShade,
            'brass',
          );
        }
      });

      // 1b. Articulated shaggy upturned goat tail (`tail_0`)
      part('tail_0', 'pelvis', [0, 40, -6], [-4, 36, -15], [4, 48, -2], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 39.8, z: -4.0, rx: 2.4, ry: 2.4, rz: 2.4, p: 2.1 },
            { x: 0, y: 40.4, z: -6.4, rx: 2.2, ry: 2.2, rz: 2.2, p: 2.1 },
            { x: 0, y: 42.6, z: -9.8, rx: 1.9, ry: 1.9, rz: 1.9, p: 2.1 },
            { x: 0, y: 44.8, z: -12.2, rx: 1.4, ry: 1.5, rz: 1.4, p: 2.0 },
          ],
          maneShade,
          'fur',
        );
      });

      // 2. TORSO: Towering broad-shouldered beastman, bronze-riveted skull pauldrons, crimson war-sash & dorsal horn-totem
      part('torso', 'pelvis', [0, 46, 0], [-19, 43, -15], [19, 80, 12], 'fur', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 46,
          waistY: 51,
          chestY: 59,
          shoulderY: 64,
          zPelvis: 0,
          zWaist: 0.4,
          zChest: 1.2,
          zShoulder: 0.4,
          rPelvis: [7.8, 4.6, 5.2],
          rWaist: [6.8, 4.2, 4.8],
          rChest: [10.4, 6.2, 6.6],
          rShoulder: [12.4, 4.4, 5.6],
          shadeFn: (x, y, z, nx, ny, nz) => (z > 2.2 && y < 62 && Math.abs(x) < 6.5 ? skinShade(x, y, z, nx, ny, nz) : furShade(x, y, z, nx, ny, nz)),
          mat: 'fur',
        });

        // Diagonal crimson war-sash sweeping across chest with brass clasp & jade shaman amulet
        for (let i = 0; i <= 11; i += 1) {
          const t = i / 11;
          const sx = -8.6 + t * 17.2;
          const sy = 65.5 - t * 17.0;
          h.ellipsoid(sx, sy, 5.8 + Math.sin(t * Math.PI) * 1.4, 1.9, 1.9, 1.4, sashShade, 'fabric');
        }
        // Brass chest clasp grouped on forged_metal for lean drawCalls (same metallic hue)
        h.superEllipsoid(0, 58.0, 7.6, 2.4, 2.4, 1.4, 2.35, (x, y, z) => ({ color: TONES.brassLit(x, y, z), mat: 'forged_metal' }), 'forged_metal');
        h.ellipsoid(0, 58.0, 8.7, 1.3, 1.3, 1.1, () => TONES.jadeBright, 'emissive_rune');

        // Thick shaggy dark mane cascading across upper shoulders & back
        h.ellipsoid(0, 65.2, -3.2, 11.2, 4.4, 5.6, maneShade, 'fur');

        // Flowing tattered crimson-ochre war-cloak draping down back with uneven jagged hem pleats!
        for (const [cx, midZ, drop] of [[-7.6, -7.8, 50.5], [-4.2, -8.8, 43.0], [-1.0, -9.2, 46.5], [2.2, -8.6, 42.0], [5.4, -8.2, 48.0], [7.8, -7.6, 52.0]]) {
          h.sculptChain(
            [
              { x: cx * 0.92, y: 63.5, z: -5.6, rx: 2.3, ry: 2.6, rz: 1.7, p: 2.15 },
              { x: cx * 1.05, y: 54.5, z: midZ, rx: 2.1, ry: 3.0, rz: 1.5, p: 2.1 },
              { x: cx * 1.12, y: drop, z: midZ - 1.2, rx: 1.55, ry: 1.8, rz: 1.25, p: 2.0 },
            ],
            Math.abs(cx) >= 7.0 ? () => TONES.ochreTrim : sashShade,
            'fabric',
          );
        }

        // BRONZE-RIVETED SKULL PAULDRONS (`forged_metal` rim + `ashlar` skull dome + brass rivets & curved trophy tusks)
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 12.6, 63.5, 0.2, 4.6, 3.8, 4.8, 2.3, ironShade, 'forged_metal');
          h.ellipsoid(s * 14.2, 65.2, 0.6, 3.4, 3.2, 3.4, boneShade, 'ashlar');
          // Forged brass rim & rivets framing skull pauldron (grouped on forged_metal for lean drawCalls)
          h.ellipsoid(s * 14.6, 61.5, 2.8, 1.4, 1.4, 1.4, (x, y, z) => ({ color: TONES.brassLit(x, y, z), mat: 'forged_metal' }), 'forged_metal');
          h.ellipsoid(s * 14.6, 61.5, -2.0, 1.4, 1.4, 1.4, (x, y, z) => ({ color: TONES.brassLit(x, y, z), mat: 'forged_metal' }), 'forged_metal');
          // Outward curving bone trophy spike atop pauldron
          h.sculptChain(
            [
              { x: s * 14.0, y: 66.8, z: -0.8, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.1 },
              { x: s * 17.0, y: 71.8, z: -2.2, rx: 1.25, ry: 1.35, rz: 1.25, p: 2.05 },
            ],
            boneShade,
            'ashlar',
          );
        }

        // Tall arched dorsal shaman horn-rack totem crowning cleanly behind shoulders
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 2.5, y: 63.5, z: -6.8, rx: 1.85, ry: 2.0, rz: 1.85, p: 2.15 },
              { x: s * 7.4, y: 72.5, z: -9.4, rx: 1.6, ry: 1.8, rz: 1.6, p: 2.1 },
              { x: s * 10.6, y: isLord || isHexShaman ? 79.0 : 77.5, z: -10.4, rx: 1.35, ry: 1.45, rz: 1.35, p: 2.05 },
            ],
            boneShade,
            'ashlar',
          );
          if (isHexShaman || isLord) {
            h.ellipsoid(s * 10.6, 78.2, -10.4, 1.8, 1.8, 1.8, () => TONES.jadeGlow, 'emissive_rune');
          }
        }
        // Variant torso embellishments
        if (isCragStalker) {
          h.superEllipsoid(0, 58.0, 5.8, 6.2, 4.4, 2.2, 2.35, ironShade, 'forged_metal');
        }
        if (isHornlord || isLord) {
          h.superEllipsoid(0, 64.0, 4.6, 5.8, 2.4, 2.8, 2.3, (x, y, z) => ({ color: TONES.brassLit(x, y, z), mat: 'forged_metal' }), 'forged_metal');
        }
      });

      // 3. NECK: Thick mane-framed beastman neck overlapping torso & head cleanly
      part('neck', 'torso', [0, 64, 1], [-7, 61, -7], [7, 71, 6], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 63.5, z: -0.4, rx: 5.0, ry: 3.0, rz: 4.8, p: 2.2 },
            { x: 0, y: 67.0, z: 0.8, rx: 4.4, ry: 3.0, rz: 4.4, p: 2.2 },
            { x: 0, y: 69.5, z: 1.6, rx: 4.0, ry: 2.6, rz: 4.0, p: 2.2 },
          ],
          furShade,
          'fur',
        );
        h.ellipsoid(0, 66.0, -3.2, 3.6, 3.4, 3.2, maneShade, 'fur');
      });

      // 4. HEAD: Fierce caprine warlord visage, braided beard, colossal brass-ringed spiral ram horns & golden `eye_cornea`
      part('head', 'neck', HEAD_PIVOT, [-20, 61, -14], [20, 85, 14], 'fur', (h) => {
        // Cranium tapering forward into sculpted goat snout
        h.sculptChain(
          [
            { x: 0, y: 71.0, z: -2.0, rx: 5.2, ry: 5.0, rz: 5.2, p: 2.25 },
            { x: 0, y: 71.6, z: 2.0, rx: 5.6, ry: 5.0, rz: 5.4, p: 2.25 },
            { x: 0, y: 69.4, z: 7.0, rx: 3.8, ry: 3.6, rz: 4.0, p: 2.2 },
            { x: 0, y: 68.0, z: 11.4, rx: 2.5, ry: 2.4, rz: 2.6, p: 2.15 },
          ],
          (x, y, z, nx, ny, nz) => (z >= 10 && y >= 68.2 ? { color: TONES.maneDark(x, y, z), mat: 'fur' } : furShade(x, y, z, nx, ny, nz)),
          'fur',
        );
        // Sculpted dark cleft nose tip
        h.ellipsoid(0, 68.8, 12.6, 1.9, 1.4, 1.4, () => TONES.hoofDark, 'fur');
        // Shaggy mane crown & long braided shaman goatee beard ringed with brass beads!
        h.ellipsoid(0, 75.0, -1.6, 4.8, 2.8, 4.6, maneShade, 'fur');
        h.sculptChain(
          [
            { x: 0, y: 66.8, z: 9.0, rx: 2.0, ry: 2.0, rz: 2.0, p: 2.1 },
            { x: 0, y: 63.4, z: 8.6, rx: 1.7, ry: 1.9, rz: 1.6, p: 2.1 },
            { x: 0, y: 61.8, z: 8.2, rx: 1.3, ry: 1.4, rz: 1.3, p: 2.0 },
          ],
          (x, y, z) => (y === 64 || y === 65 ? brassShade(x, y, z, 0, 0, 1) : maneShade(x, y, z)),
          'fur',
        );
        h.superEllipsoid(0, 64.5, 8.6, 1.9, 1.2, 1.8, 2.35, brassShade, 'brass');

        // STYLE A: Bright golden goat `eye_cornea` (ID 30) + `eyelid_skin` (ID 31)
        h.placeForwardEyePair({
          xStartAbs: EYE_X_START,
          yEven: EYE_Y_EVEN,
          zCornea: EYE_Z_CORNEA,
          widthX: 3,
          heightY: 2,
          depthZ: 2,
          eyeStyle: 'cornea',
          irisHex: EYE_IRIS_HEX,
          pupilHex: EYE_PUPIL_HEX,
          glintHex: EYE_GLINT_HEX,
          lidHex: EYE_LID_HEX,
          browHex: EYE_BROW_HEX,
        });
        // Crisp caprine pupil + sealed rear orbit walls (zCornea - 1) for exact 0.00v center drift!
        for (const s of [-1, 1]) {
          h.point(s * 3, EYE_Y_EVEN, EYE_Z_CORNEA, EYE_PUPIL_HEX, 'eye_cornea');
          h.point(s * 2, EYE_Y_EVEN, EYE_Z_CORNEA, EYE_IRIS_HEX, 'eye_cornea');
          h.point(s * 4, EYE_Y_EVEN, EYE_Z_CORNEA, EYE_IRIS_HEX, 'eye_cornea');
          for (let gy = EYE_Y_EVEN; gy <= EYE_Y_EVEN + 1; gy += 1) {
            h.point(s * (EYE_X_START + 3), gy, EYE_Z_CORNEA - 1, EYE_LID_HEX, 'eyelid_skin');
            h.point(s * (EYE_X_START - 1), gy, EYE_Z_CORNEA - 1, EYE_LID_HEX, 'eyelid_skin');
          }
          for (let gx = EYE_X_START - 1; gx <= EYE_X_START + 3; gx += 1) {
            h.point(s * gx, EYE_Y_EVEN - 1, EYE_Z_CORNEA - 1, EYE_LID_HEX, 'eyelid_skin');
            h.point(s * gx, EYE_Y_EVEN + 2, EYE_Z_CORNEA - 1, EYE_BROW_HEX, 'eyelid_skin');
          }
        }
        // Keep orbit opening crisp & unshadowed from front
        h.clearBox(-4, EYE_Y_EVEN + 2, EYE_Z_CORNEA + 1, -2, EYE_Y_EVEN + 2, EYE_Z_CORNEA + 2);
        h.clearBox(2, EYE_Y_EVEN + 2, EYE_Z_CORNEA + 1, 4, EYE_Y_EVEN + 2, EYE_Z_CORNEA + 2);

        // Alert notched outward ears (L=-X, R=+X)
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 4.8, y: 72.0, z: 1.0, rx: 1.7, ry: 1.7, rz: 1.6, p: 2.15 },
              { x: s * 8.6, y: 72.2, z: 0.2, rx: 1.6, ry: 1.4, rz: 1.5, p: 2.1 },
              { x: s * 11.4, y: 71.2, z: -0.4, rx: 1.3, ry: 1.2, rz: 1.25, p: 2.0 },
            ],
            furShade,
            'fur',
          );
        }

        // COLOSSAL WIDE-CURLED SPIRAL RAM/IBEX HORNS ringed with forged brass bands!
        const hornSpan = isQuadBoost ? 17.5 : 16.0;
        const hornPeak = isQuadBoost ? 83.2 : 81.8;
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 3.0, y: 75.2, z: 1.8, rx: 2.7, ry: 2.7, rz: 2.7, p: 2.2 },
              { x: s * 7.6, y: hornPeak - 1.2, z: -2.0, rx: 2.4, ry: 2.4, rz: 2.4, p: 2.15 },
              { x: s * (hornSpan * 0.85), y: hornPeak, z: -7.8, rx: 2.1, ry: 2.1, rz: 2.1, p: 2.15 },
              { x: s * hornSpan, y: 74.0, z: -11.4, rx: 1.8, ry: 1.8, rz: 1.8, p: 2.1 },
              { x: s * (hornSpan - 2.6), y: 67.2, z: -8.6, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.05 },
              { x: s * (hornSpan - 5.2), y: 65.5, z: -4.2, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.0 },
            ],
            hornShade,
            'ashlar',
          );
          // Forged brass horn bands clamping the colossal spiral horns
          h.superEllipsoid(s * 7.4, hornPeak - 1.2, -2.0, 2.7, 2.7, 2.7, 2.35, brassShade, 'brass');
          h.superEllipsoid(s * (hornSpan * 0.94), 78.2, -9.8, 2.2, 2.2, 2.2, 2.35, brassShade, 'brass');

          if (isQuadHorns || isLord) {
            // Fierce secondary pair of sweeping crown battle-horns!
            h.sculptChain(
              [
                { x: s * 2.8, y: 76.0, z: 3.4, rx: 1.7, ry: 1.7, rz: 1.7, p: 2.15 },
                { x: s * 6.4, y: 81.2, z: 0.4, rx: 1.45, ry: 1.5, rz: 1.45, p: 2.1 },
                { x: s * 8.6, y: 83.2, z: -3.6, rx: 1.25, ry: 1.3, rz: 1.25, p: 2.05 },
              ],
              hornShade,
              'ashlar',
            );
          }
        }
      });

      // 5. MASSIVE BEASTMAN ARMS (2-segment `arm_*_upper -> arm_*_lower` with bracer & weapon on `arm_R_lower`)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const shX = s * 13;
        const elX = shX + s * 3;
        const elY = 45;
        const elZ = 2;
        const isRight = s > 0;
        const upLoX = isRight ? 6 : -21;
        const upHiX = isRight ? 21 : -6;
        const lowLoX = isRight ? 11 : -20;
        const lowHiX = isRight ? 26 : -10;
        const lowHiZ = isRight ? 18 : 11;
        const lowHiY = isRight ? 74 : 50;

        part(`arm_${side}_upper`, 'torso', [shX, 62, 0], [upLoX, 40, -5], [upHiX, 68, 7], 'fur', (h) => {
          h.sculptChain(
            [
              { x: shX - s * 1.6, y: 63.0, z: 0, rx: 4.2, ry: 4.0, rz: 4.2, p: 2.2 },
              { x: shX + s * 2.2, y: 53.5, z: 0.6, rx: 3.6, ry: 4.0, rz: 3.6, p: 2.2 },
              { x: shX + s * (isRight ? 3.2 : 2.6), y: 44.8, z: 2.2, rx: 3.4, ry: 3.4, rz: 3.4, p: 2.2 },
            ],
            furShade,
            'fur',
          );
        });

        part(`arm_${side}_lower`, `arm_${side}_upper`, [elX, elY, elZ], [lowLoX, 24, -2], [lowHiX, lowHiY, lowHiZ], 'fur', (h) => {
          h.sculptChain(
            [
              { x: shX + s * (isRight ? 3.2 : 2.6), y: 45.2, z: 2.2, rx: 3.3, ry: 3.4, rz: 3.3, p: 2.2 },
              { x: shX + s * (isRight ? 3.8 : 2.4), y: 36.2, z: 5.4, rx: 2.8, ry: 3.0, rz: 2.8, p: 2.2 },
              { x: shX + s * (isRight ? 4.2 : 2.2), y: 32.0, z: 6.8, rx: 2.6, ry: 2.6, rz: 2.7, p: 2.25 },
            ],
            furShade,
            'fur',
          );
          // Heavy forged iron & bronze-trimmed war-bracer with inlaid hex-jade stud (grouped on forged_metal for lean drawCalls)
          h.superEllipsoid(shX + s * (isRight ? 3.4 : 2.4), 39.8, 4.0, 3.3, 2.8, 3.3, 2.35, ironShade, 'forged_metal');
          h.ellipsoid(shX + s * (isRight ? 5.6 : 4.5), 40.0, 4.2, 1.25, 1.4, 1.4, (x, y, z) => ({ color: TONES.jadeBright(x, y, z), mat: 'forged_metal' }), 'forged_metal');
          h.superEllipsoid(shX + s * (isRight ? 3.4 : 2.4), 42.6, 4.0, 3.1, 1.3, 3.1, 2.35, (x, y, z) => ({ color: TONES.brassLit(x, y, z), mat: 'forged_metal' }), 'forged_metal');

          if (isRight) {
            const gx = shX + 4.2;
            // Thick ironwood-toned bronze-capped war-staff / cleaver haft angling forward & outward!
            h.sculptChain(
              [
                { x: gx - 0.8, y: 26.0, z: 5.2, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.15 },
                { x: gx + 0.6, y: 38.0, z: 7.4, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.15 },
                { x: gx + 2.4, y: 52.0, z: 9.8, rx: 1.55, ry: 1.55, rz: 1.55, p: 2.15 },
                { x: gx + 3.4, y: 64.0, z: 11.4, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.15 },
              ],
              (x, y, z) => ({ color: TONES.haftWood(x, y, z), mat: 'fur' }),
              'fur',
            );
            // Bronze pommel & head collar (grouped on forged_metal for lean drawCalls)
            h.superEllipsoid(gx - 0.8, 26.0, 5.2, 2.0, 2.0, 2.0, 2.3, (x, y, z) => ({ color: TONES.brassLit(x, y, z), mat: 'forged_metal' }), 'forged_metal');
            h.superEllipsoid(gx + 2.8, 56.0, 10.4, 2.2, 2.4, 2.4, 2.35, (x, y, z) => ({ color: TONES.brassLit(x, y, z), mat: 'forged_metal' }), 'forged_metal');

            if (isHexShaman || isLord) {
              // Horned shaman totem staff finial cradling a blazing hex-jade orb!
              for (const hs of [-1, 1]) {
                h.sculptChain(
                  [
                    { x: gx + 3.4 + hs * 1.4, y: 62.5, z: 11.4, rx: 1.3, ry: 1.5, rz: 1.3, p: 2.1 },
                    { x: gx + 3.4 + hs * 3.4, y: 67.5, z: 11.8, rx: 1.2, ry: 1.5, rz: 1.2, p: 2.05 },
                    { x: gx + 3.4 + hs * 2.0, y: 71.5, z: 11.6, rx: 1.1, ry: 1.3, rz: 1.1, p: 2.0 },
                  ],
                  hornShade,
                  'ashlar',
                );
              }
              h.ellipsoid(gx + 3.4, 66.8, 11.6, 2.3, 2.6, 2.3, () => TONES.jadeBright, 'emissive_rune');
            } else {
              // Ornate horned crescent battle-cleaver blade + inlaid hex-jade collar charm!
              h.sculptChain(
                [
                  { x: gx + 3.0, y: 56.5, z: 11.2, rx: 1.4, ry: 4.0, rz: 2.0, p: 2.3 },
                  { x: gx + 3.8, y: 59.5, z: 13.8, rx: 1.15, ry: 5.4, rz: 1.9, p: 2.25 },
                  { x: gx + 4.0, y: 66.8, z: 15.0, rx: 1.05, ry: 3.2, rz: 1.4, p: 2.1 },
                ],
                ironShade,
                'forged_metal',
              );
              // Twin forged horn hooks curving from spine of cleaver
              h.sculptChain(
                [
                  { x: gx + 3.2, y: 64.0, z: 10.6, rx: 1.3, ry: 1.5, rz: 1.4, p: 2.1 },
                  { x: gx + 2.6, y: 69.5, z: 8.2, rx: 1.1, ry: 1.3, rz: 1.2, p: 2.0 },
                ],
                hornShade,
                'ashlar',
              );
              h.ellipsoid(gx + 2.8, 54.0, 12.2, 1.4, 1.6, 1.4, (x, y, z) => ({ color: TONES.jadeBright(x, y, z), mat: 'forged_metal' }), 'forged_metal');
            }
          }
        });
      }

      // 6. ARMORED DIGITIGRADE LEGS WITH RIVETED IRON GREAVES & CLOVEN HOOVES (flush at y = 0..2)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const hipX = s * 6;
        part(`leg_${side}_upper`, 'pelvis', [hipX, 38, 0], [hipX - 6, 18, -8], [hipX + 6, 41, 8], 'fur', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 38.5, z: 0, rx: 4.4, ry: 4.2, rz: 4.4, p: 2.2 },
              { x: hipX, y: 30.5, z: 3.0, rx: 3.8, ry: 3.8, rz: 3.8, p: 2.2 },
              { x: hipX, y: 21.5, z: -3.4, rx: 3.2, ry: 3.2, rz: 3.2, p: 2.2 },
            ],
            furShade,
            'fur',
          );
          // Bronze-trimmed iron knee guard plate
          h.superEllipsoid(hipX, 29.8, 5.4, 2.8, 2.8, 1.8, 2.3, ironShade, 'forged_metal');
        });

        part(`leg_${side}_lower`, `leg_${side}_upper`, [hipX, 21, -3], [hipX - 6, 0, -8], [hipX + 6, 23, 9], 'forged_metal', (h) => {
          h.sculptBipedLeg({
            xHip: hipX,
            hipY: 21.5,
            kneeY: 13.5,
            ankleY: 5.5,
            zHip: -3.4,
            kneeZOff: 2.2,
            ankleZOff: 5.0,
            footZOff: 6.4,
            rThigh: [3.2, 3.2],
            rKnee: [2.9, 2.9],
            rShin: [2.8, 3.0],
            rAnkle: [2.6, 2.7],
            footH: 2,
            footRx: 3.0,
            footRz: 4.0,
            footStyle: 'hoof',
            legShade: (x, y, z, nx, ny, nz) => (y >= 7 && y <= 17 ? ironShade(x, y, z, nx, ny, nz) : furShade(x, y, z, nx, ny, nz)),
            footShade: hoofShade,
            soleShade: (x, y, z) => ({ color: TONES.hoofSole(x, y, z), mat: 'ashlar' }),
            legMat: 'forged_metal',
            footMat: 'ashlar',
          });
          // Riveted bronze-gold shin band & ankle collar (grouped on forged_metal for lean drawCalls)
          h.superEllipsoid(hipX, 15.0, -0.5, 3.2, 1.3, 3.2, 2.35, (x, y, z) => ({ color: TONES.brassLit(x, y, z), mat: 'forged_metal' }), 'forged_metal');
          h.superEllipsoid(hipX, 5.5, 1.8, 3.0, 1.3, 3.0, 2.35, (x, y, z) => ({ color: TONES.brassMid(x, y, z), mat: 'forged_metal' }), 'forged_metal');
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
  return buildGoatmanEliteRig(ASSET_ID, ctx);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildGoatmanEliteRig(ASSET_ID, id);
  }
  return buildGoatmanEliteRig(id || ASSET_ID, ctx);
}

export function createInstance() {
  return ASSET_ENTRY.createInstance();
}

const BASE_ENTRY = buildMythicEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '羊头人荒野角领萨满',
  nameEn: 'Goatman Wilds Hornlord Shaman',
  lore: '山脊古林废墟间统率羊头人部落的荒野角领与萨满，头生宽阔铜箍螺旋巨角，身披兽骨铜甲与猩红战带披风，腰悬发光巫咒翠石与铜铃，手持带角战刀萨满杖，反曲铁蹄踏岩如飞。',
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
  tags: ['creature', 'fauna', 'goatman', 'elite', 'biped', 'hills', 'highland', 'deep_forest', 'ruin'],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  domain: 'fauna',
  rigCategory: 'biped',
  sizeTier: 'medium_herd_predator',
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
    sizeTier: 'medium',
    plainNamingVerified: true,
    speciesId: 'goatman',
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_charge', 'roar']),
  }),
  combatStats: Object.freeze({
    level: 7,
    maxHp: 82,
    ac: 15,
    speed: 10.2,
    abilities: Object.freeze({ STR: 15, DEX: 16, CON: 15, INT: 13, WIS: 17, CHA: 14 }),
    actions: Object.freeze(['attack_charge', 'attack_stomp', 'roar']),
    xpReward: 430,
  }),
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
