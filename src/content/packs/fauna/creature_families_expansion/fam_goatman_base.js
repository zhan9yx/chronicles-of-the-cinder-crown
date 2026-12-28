/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_goatman_base.js
 * Wave CR-03 Tier-S rebuild using `mythicHumanoidRigKit.js` (`0.022m/v`).
 *
 * Asset: `cfam_goatman_base` (羊头人游牧猎手 / Goatman Highland Hunter)
 * Agile highland satyr/goatman raider (~1.76m tall):
 * - Athletic V-taper bare-chested / fur-strapped torso (`skin_living` + `fur`) with
 *   diagonal leather cross-belt, forged brass buckle, bone charms & herd-bell.
 * - Sculpted caprine goat head with tapered snout, tufted chin beard, alert angled ears,
 *   sweeping ridged back-curving horns (`ashlar`), and bright golden **Style A `eye_cornea`
 *   (ID 30)** eyes with zero socket drift.
 * - Muscular bent raider arms (`arm_L_upper`/`arm_L_lower` and `arm_R_upper`/`arm_R_lower`)
 *   wielding a rugged jagged iron-headed war-axe on `arm_R_lower`, and digitigrade furred satyr
 *   legs ending in crisp cloven hooves grounded flush at `y = 0..2`.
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

export const ASSET_ID = 'cfam_goatman_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.022;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'skin_living',
  'ashlar',
  'timber',
  'brass',
  'forged_metal',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'great_horns']);
const COATS = Object.freeze([null, 'crag_ash']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'goatman',
  rank: 'common',
  specialty: null,
  form: 'base',
  regional: null,
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'goatman',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'goatman', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'goatman', rank: 'common', specialty: null, form: 'great_horns', regional: null }),
    Object.freeze({ familyId: 'goatman', rank: 'veteran', specialty: null, form: 'base', regional: 'crag_ash' }),
    Object.freeze({ familyId: 'goatman', rank: 'veteran', specialty: null, form: 'great_horns', regional: 'crag_ash' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'goatman',
  speciesId: 'goatman',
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
      look: Object.freeze({ familyId: 'goatman', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Agile highland goatman raider with ridged back-curving horns, sculpted snout and tufted beard, bare-chested leather cross-belt, jagged iron war-axe, and digitigrade cloven hooves.',
    }),
    Object.freeze({
      key: 'common_great_horns_plain',
      look: Object.freeze({ familyId: 'goatman', rank: 'common', specialty: null, form: 'great_horns', regional: null }),
      structuralSummary: 'Wider sweeping ram-spiral horns curling past the cheeks over the athletic highland raider silhouette.',
    }),
    Object.freeze({
      key: 'veteran_base_crag_ash',
      look: Object.freeze({ familyId: 'goatman', rank: 'veteran', specialty: null, form: 'base', regional: 'crag_ash' }),
      structuralSummary: 'Ash-slate highland fleece with weathered copper-brass herd-bells, heavier shoulder pelt mantle, and studded war-belt.',
    }),
    Object.freeze({
      key: 'veteran_great_horns_crag_ash',
      look: Object.freeze({ familyId: 'goatman', rank: 'veteran', specialty: null, form: 'great_horns', regional: 'crag_ash' }),
      structuralSummary: 'Full veteran crag-ash raider with sweeping great spiral horns, twin brass bells, and layered pelt mantle.',
    }),
  ]),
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
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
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
const EYE_LID_HEX = 0x45352b;
const EYE_BROW_HEX = 0x33261d;

const HEAD_PIVOT = [0, 64, 2];
const EYE_X_START = 2;
const EYE_Y_EVEN = 66;
const EYE_Z_CORNEA = 7; // odd relative to even lo.z (-12) so [6,7] share LOD1 bin!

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
  eyelidHex: '#362a22',
  lashHex: '#201814',
  lipHex: '#3b2c22',
  backingHex: '#1d1410',
  eyeGlow01: 0.2,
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
  idle: 'forage',
  strideHz: 1.56,
  sway: 0.056,
  lateral: 0.028,
  counter: 0.082,
  crestLag: 0.24,
  breathHz: 0.56,
  breath: 0.002,
  curiosity: 0.26,
  windup: 0.32,
  strike: 0.16,
  recovery: 0.4,
  availableActions: AVAILABLE_ACTIONS,
});

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.28, 0.32], ry: [-0.32, 0.32], rz: [-0.2, 0.2], bend: 0.38 }),
  torso: jointLimits('torso', false, { rx: [-0.26, 0.34], ry: [-0.38, 0.38], rz: [-0.22, 0.22], bend: 0.42 }),
  neck: jointLimits('neck', false, { rx: [-0.34, 0.42], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.48 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.46], ry: [-0.54, 0.54], rz: [-0.24, 0.24], bend: 0.56 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.42, 0.92], ry: [-0.46, 0.46], rz: [-0.56, 0.34], bend: 1.5 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.35, 0.32], ry: [-0.3, 0.3], rz: [-0.24, 0.24], bend: 1.4 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.42, 0.92], ry: [-0.46, 0.46], rz: [-0.34, 0.56], bend: 1.5 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.35, 0.32], ry: [-0.3, 0.3], rz: [-0.24, 0.24], bend: 1.4 }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.88, 0.78], ry: [-0.24, 0.24], rz: [-0.2, 0.2] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.96], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.88, 0.78], ry: [-0.24, 0.24], rz: [-0.2, 0.2] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.96], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower']),
      at: Object.freeze([0, -19 * VS, 4 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower']),
      at: Object.freeze([0, -19 * VS, 4 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.024, -0.19, 0.156]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([-0.024, -0.17, 0.096]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, 0.36, -0.2]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, 0.28, 0.0]) }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.37, y: 0, z: -0.31 }),
  max: Object.freeze({ x: 0.45, y: 1.76, z: 0.36 }),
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
  tawnyLit: makeTone('fur', 0x94785b, 0.018),
  tawnyMain: makeTone('fur', 0x735b44, 0.018),
  tawnyDark: makeTone('fur', 0x4b3a2b, 0.016),
  ashLit: makeTone('fur', 0x8f8a82, 0.018),
  ashMain: makeTone('fur', 0x6b6660, 0.018),
  ashDark: makeTone('fur', 0x44403c, 0.016),
  creamFur: makeTone('fur', 0xc9b89d, 0.016),
  skinLit: makeTone('plaster', 0xb68d70, 0.014),
  skinMain: makeTone('plaster', 0x987258, 0.014),
  skinShade: makeTone('plaster', 0x6e503c, 0.012),
  ashSkinLit: makeTone('plaster', 0x9c887a, 0.014),
  ashSkinMain: makeTone('plaster', 0x7d6d62, 0.014),
  ashSkinShade: makeTone('plaster', 0x584b42, 0.012),
  peltLit: makeTone('fur', 0x6e4e34, 0.016),
  peltDark: makeTone('fur', 0x412d1d, 0.015),
  leatherMain: makeTone('timber', 0x5a3922, 0.014),
  leatherDark: makeTone('timber', 0x352012, 0.012),
  woodLit: makeTone('timber', 0x7a5738, 0.016),
  woodDark: makeTone('timber', 0x48311d, 0.014),
  hornLight: makeTone('ashlar', 0xa89b84, 0.016),
  hornMid: makeTone('ashlar', 0x726756, 0.016),
  hornRidge: makeTone('ashlar', 0x3c342b, 0.014),
  boneIvory: makeTone('ashlar', 0xe2d5be, 0.012),
  hoofDark: makeTone('ashlar', 0x26211e, 0.012),
  hoofSole: makeTone('ashlar', 0x181412, 0.010),
  brassLit: makeTone('metal', 0xdca74c, 0.014),
  brassMid: makeTone('metal', 0xab772b, 0.014),
  ironEdge: makeTone('metal', 0xb6c0cb, 0.012),
  ironMain: makeTone('metal', 0x656f7a, 0.015),
  ironDark: makeTone('metal', 0x3e454e, 0.014),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'goatman',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'great_horns' ? 'great_horns' : 'base',
    regional: rawLook.regional === 'crag_ash' ? 'crag_ash' : null,
  };
}

function buildGoatmanBaseRig(id = ASSET_ID, ctx = {}) {
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isGreatHorns = look.form === 'great_horns';
  const isCragAsh = look.regional === 'crag_ash';

  const furShade = makeSegmentedShader({
    lit: () => (isCragAsh ? TONES.ashLit : TONES.tawnyLit),
    main: () => (isCragAsh ? TONES.ashMain : TONES.tawnyMain),
    shade: () => (isCragAsh ? TONES.ashDark : TONES.tawnyDark),
    litThreshold: 0.34,
    shadeThreshold: -0.26,
    mat: 'fur',
  });

  const skinShade = makeSegmentedShader({
    lit: () => (isCragAsh ? TONES.ashSkinLit : TONES.skinLit),
    main: () => (isCragAsh ? TONES.ashSkinMain : TONES.skinMain),
    shade: () => (isCragAsh ? TONES.ashSkinShade : TONES.skinShade),
    litThreshold: 0.36,
    shadeThreshold: -0.28,
    mat: 'skin_living',
  });

  const peltShade = makeSegmentedShader({
    lit: () => TONES.peltLit,
    main: () => TONES.peltLit,
    shade: () => TONES.peltDark,
    litThreshold: 0.35,
    shadeThreshold: -0.22,
    mat: 'fur',
  });

  const leatherShade = makeSegmentedShader({
    lit: () => TONES.leatherMain,
    main: () => TONES.leatherMain,
    shade: () => TONES.leatherDark,
    litThreshold: 0.35,
    shadeThreshold: -0.22,
    mat: 'timber',
  });

  const brassShade = makeSegmentedShader({
    lit: () => TONES.brassLit,
    main: () => TONES.brassMid,
    shade: () => TONES.brassMid,
    litThreshold: 0.3,
    shadeThreshold: -0.3,
    mat: 'brass',
  });

  const ironBladeShade = (x, y, z, nx = 0, ny = 0, nz = 0) => {
    if (nz > 0.45 || ny > 0.45) return { color: TONES.ironEdge(x, y, z), mat: 'forged_metal' };
    if (nz < -0.35) return { color: TONES.ironDark(x, y, z), mat: 'forged_metal' };
    return { color: TONES.ironMain(x, y, z), mat: 'forged_metal' };
  };

  const hornShade = (x, y, z) => {
    const ridge = Math.sin(x * 1.1 + y * 0.9 - z * 0.8);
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
      // 1. PELVIS: Lean satyr hips, rugged pelt loin-wrap, leather belt, brass buckle, bone charms & goat tail
      part('pelvis', 'root', [0, 38, 0], [-12, 26, -14], [12, 45, 9], 'fur', (h) => {
        h.superEllipsoid(0, 37.5, 0, 7.6, 5.2, 5.8, 2.25, furShade, 'fur');
        // Leather war-belt with brass front buckle
        h.superEllipsoid(0, 40.5, 0.2, 8.2, 1.8, 6.2, 2.35, leatherShade, 'timber');
        h.superEllipsoid(0, 40.5, 6.2, 2.2, 2.0, 1.2, 2.4, brassShade, 'brass');
        // Ragged sculpted pelt loincloth flaps (firmly overlapped into pelvis belt!)
        for (const [fx, drop, fz] of [[-4.8, 30.5, 4.4], [-1.6, 28.5, 5.6], [1.6, 29.0, 5.6], [4.8, 31.0, 4.4], [-3.8, 30.0, -5.0], [0, 29.0, -5.6], [3.8, 30.0, -5.0]]) {
          h.sculptChain(
            [
              { x: fx, y: 39.0, z: fz * 0.85, rx: 1.8, ry: 2.0, rz: 1.6, p: 2.15 },
              { x: fx * 1.04, y: drop, z: fz, rx: 1.5, ry: 1.8, rz: 1.3, p: 2.1 },
            ],
            Math.abs(fx) <= 1.8 && fz > 0 ? () => TONES.creamFur : peltShade,
            'fur',
          );
        }
        // Dangling bone shard charms on left hip (-X)
        h.sculptChain(
          [
            { x: -7.8, y: 39.0, z: 1.5, rx: 1.2, ry: 1.4, rz: 1.2, p: 2.1 },
            { x: -8.6, y: 34.0, z: 2.0, rx: 1.1, ry: 1.6, rz: 1.1, p: 2.05 },
          ],
          () => TONES.boneIvory,
          'ashlar',
        );
        // Aged brass herd-bell on right hip (+X)
        h.sculptChain(
          [
            { x: 7.8, y: 39.0, z: 1.6, rx: 1.2, ry: 1.4, rz: 1.2, p: 2.1 },
            { x: 8.6, y: 34.8, z: 2.0, rx: 1.7, ry: 1.9, rz: 1.7, p: 2.2 },
          ],
          brassShade,
          'brass',
        );
      });

      // 1b. Articulated perky upturned tufted goat tail (`tail_0`)
      part('tail_0', 'pelvis', [0, 39, -5], [-4, 35, -14], [4, 47, -2], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 39.2, z: -3.4, rx: 2.2, ry: 2.2, rz: 2.2, p: 2.1 },
            { x: 0, y: 39.8, z: -5.6, rx: 2.0, ry: 2.0, rz: 2.0, p: 2.1 },
            { x: 0, y: 42.0, z: -8.8, rx: 1.8, ry: 1.8, rz: 1.8, p: 2.1 },
            { x: 0, y: 44.2, z: -11.4, rx: 1.3, ry: 1.4, rz: 1.3, p: 2.0 },
          ],
          () => TONES.creamFur,
          'fur',
        );
      });

      // 2. TORSO: Athletic bare-chested / fur-strapped V-taper torso + leather cross-belt & brass buckle
      part('torso', 'pelvis', [0, 44, 0], [-14, 41, -10], [14, 66, 10], 'skin_living', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 44,
          waistY: 49,
          chestY: 56,
          shoulderY: 60.5,
          zPelvis: 0,
          zWaist: 0.2,
          zChest: 1.0,
          zShoulder: 0.4,
          rPelvis: [6.8, 4.4, 4.8],
          rWaist: [5.8, 4.0, 4.4],
          rChest: [8.8, 5.6, 5.6],
          rShoulder: [10.4, 4.0, 4.8],
          shadeFn: (x, y, z, nx, ny, nz) => (z < -0.5 || y >= 59.5 ? furShade(x, y, z, nx, ny, nz) : skinShade(x, y, z, nx, ny, nz)),
          mat: 'skin_living',
        });

        // Subtle sculpted pectoral definition
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 3.8, 56.5, 4.4, 3.6, 2.5, 2.4, 2.25, skinShade, 'skin_living');
        }
        // Shaggy fur ruff draped over upper back & shoulders
        h.ellipsoid(0, 61.0, -2.5, 9.6, 3.4, 4.6, furShade, 'fur');

        // Diagonal leather cross-belt baldric across chest & back with brass buckle
        for (let i = 0; i <= 10; i += 1) {
          const t = i / 10;
          const bx = -7.2 + t * 14.4;
          const by = 61.5 - t * 14.0;
          h.ellipsoid(bx, by, 5.2 + Math.sin(t * Math.PI) * 1.4, 1.45, 1.45, 1.3, leatherShade, 'timber');
          h.ellipsoid(bx, by, -4.4 - Math.sin(t * Math.PI) * 1.2, 1.4, 1.4, 1.25, leatherShade, 'timber');
        }
        // Forged brass center buckle on cross-belt
        h.superEllipsoid(-0.2, 55.0, 6.6, 1.9, 1.9, 1.2, 2.35, brassShade, 'brass');

        if (isVeteran) {
          // Layered pelt shoulder mantle on L (-X) + extra brass clasp & bell
          h.ellipsoid(-7.5, 61.5, -0.5, 5.2, 3.0, 5.2, peltShade, 'fur');
          h.ellipsoid(-5.8, 59.5, 4.8, 1.6, 1.8, 1.5, brassShade, 'brass');
        }
      });

      // 3. NECK: Lean agile caprine neck with shaggy mane crest overlapping torso & head
      part('neck', 'torso', [0, 60, 1], [-6, 58, -6], [6, 67, 6], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 59.5, z: 0, rx: 4.4, ry: 2.8, rz: 4.2, p: 2.2 },
            { x: 0, y: 63.0, z: 1.0, rx: 3.9, ry: 2.8, rz: 3.8, p: 2.2 },
            { x: 0, y: 65.5, z: 1.6, rx: 3.6, ry: 2.4, rz: 3.6, p: 2.2 },
          ],
          furShade,
          'fur',
        );
        // Shaggy mane ridge down back of neck
        h.sculptChain(
          [
            { x: 0, y: 65.0, z: -2.2, rx: 2.0, ry: 2.2, rz: 2.0, p: 2.1 },
            { x: 0, y: 60.5, z: -3.2, rx: 2.4, ry: 2.4, rz: 2.2, p: 2.1 },
          ],
          () => (isCragAsh ? TONES.ashDark : TONES.tawnyDark),
          'fur',
        );
      });

      // 4. HEAD: Sculpted caprine goat head, snout, tufted chin beard, alert ears, sweeping ridged horns & golden `eye_cornea`
      part('head', 'neck', HEAD_PIVOT, [-16, 58, -12], [16, 82, 14], 'fur', (h) => {
        // Cranium tapering forward cleanly into sculpted goat snout
        h.sculptChain(
          [
            { x: 0, y: 67.2, z: -1.8, rx: 4.8, ry: 4.6, rz: 4.8, p: 2.2 },
            { x: 0, y: 67.6, z: 2.2, rx: 5.2, ry: 4.8, rz: 5.2, p: 2.2 },
            { x: 0, y: 65.8, z: 7.0, rx: 3.6, ry: 3.4, rz: 3.8, p: 2.2 },
            { x: 0, y: 64.4, z: 11.4, rx: 2.3, ry: 2.3, rz: 2.5, p: 2.15 },
          ],
          (x, y, z, nx, ny, nz) => (z >= 10 && y >= 64.4 ? { color: TONES.tawnyDark(x, y, z), mat: 'fur' } : furShade(x, y, z, nx, ny, nz)),
          'fur',
        );
        // Sculpted dark cleft caprine nose tip & closed jaw line (no floppy open tongue!)
        h.ellipsoid(0, 65.0, 12.6, 1.8, 1.4, 1.4, () => TONES.hoofDark, 'fur');
        // Tufted cream chin goatee beard hanging below snout
        h.sculptChain(
          [
            { x: 0, y: 63.0, z: 9.2, rx: 1.8, ry: 1.8, rz: 1.8, p: 2.1 },
            { x: 0, y: 59.8, z: 8.6, rx: 1.4, ry: 1.6, rz: 1.3, p: 2.0 },
          ],
          () => TONES.creamFur,
          'fur',
        );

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
        // Crisp caprine pupil + sealed rear orbit walls (zCornea - 1) so baked cluster center hits exact 0.00v drift!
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

        // Alert angled-outward goat ears (L=-X, R=+X)
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 4.2, y: 68.2, z: 1.2, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.15 },
              { x: s * 7.8, y: 68.4, z: 0.4, rx: 1.5, ry: 1.3, rz: 1.5, p: 2.1 },
              { x: s * 10.6, y: 67.6, z: -0.2, rx: 1.25, ry: 1.2, rz: 1.25, p: 2.0 },
            ],
            furShade,
            'fur',
          );
        }

        // Sweeping ridged back-curving ibex / spiral ram horns (`ashlar`)
        const hornW = isGreatHorns ? 14.2 : 10.4;
        const hornH = isGreatHorns ? 79.2 : 77.6;
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 2.6, y: 71.0, z: 1.6, rx: 2.15, ry: 2.15, rz: 2.15, p: 2.2 },
              { x: s * 5.8, y: hornH - 1.2, z: -2.0, rx: 1.95, ry: 1.95, rz: 1.95, p: 2.15 },
              { x: s * (hornW * 0.85), y: hornH, z: -6.8, rx: 1.7, ry: 1.7, rz: 1.7, p: 2.1 },
              { x: s * hornW, y: 70.6, z: -9.8, rx: 1.45, ry: 1.45, rz: 1.45, p: 2.05 },
              ...(isGreatHorns ? [{ x: s * (hornW - 1.8), y: 64.5, z: -7.2, rx: 1.25, ry: 1.25, rz: 1.25, p: 2.0 }] : []),
            ],
            hornShade,
            'ashlar',
          );
        }
      });

      // 5. MUSCULAR RAIDER ARMS (2-segment `arm_*_upper -> arm_*_lower` wielding war-axe on `arm_R_lower`)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const shX = s * 11;
        const elX = shX + s * 3;
        const elY = 43;
        const elZ = 2;
        const isRight = s > 0;
        const upLoX = isRight ? 5 : -18;
        const upHiX = isRight ? 18 : -5;
        const lowLoX = isRight ? 10 : -18;
        const lowHiX = isRight ? 22 : -9;
        const lowHiZ = isRight ? 18 : 11;
        const lowHiY = isRight ? 65 : 48;

        part(`arm_${side}_upper`, 'torso', [shX, 58, 0], [upLoX, 38, -5], [upHiX, 63, 7], 'skin_living', (h) => {
          // Muscular deltoid & upper arm ending in solid elbow ball overlapping `arm_*_lower`
          h.sculptChain(
            [
              { x: shX - s * 1.4, y: 59.0, z: 0, rx: 3.6, ry: 3.4, rz: 3.6, p: 2.2 },
              { x: shX + s * 2.0, y: 50.5, z: 0.4, rx: 3.0, ry: 3.4, rz: 3.0, p: 2.2 },
              { x: shX + s * 2.8, y: 42.5, z: 2.2, rx: 3.0, ry: 3.0, rz: 3.0, p: 2.2 },
            ],
            (x, y, z, nx, ny, nz) => (y >= 55 ? furShade(x, y, z, nx, ny, nz) : skinShade(x, y, z, nx, ny, nz)),
            'skin_living',
          );
        });

        part(`arm_${side}_lower`, `arm_${side}_upper`, [elX, elY, elZ], [lowLoX, 26, -2], [lowHiX, lowHiY, lowHiZ], 'skin_living', (h) => {
          // Forearm overlapping elbow pivot solidly down into clenched fist
          h.sculptChain(
            [
              { x: shX + s * 2.8, y: 43.2, z: 2.2, rx: 2.9, ry: 3.0, rz: 2.9, p: 2.2 },
              { x: shX + s * (isRight ? 3.4 : 2.4), y: 35.2, z: 5.4, rx: 2.4, ry: 2.6, rz: 2.4, p: 2.2 },
              { x: shX + s * (isRight ? 3.8 : 2.2), y: 31.4, z: 6.8, rx: 2.3, ry: 2.3, rz: 2.4, p: 2.25 },
            ],
            skinShade,
            'skin_living',
          );
          // Leather & brass wrist bracer
          h.superEllipsoid(shX + s * (isRight ? 3.1 : 2.2), 38.2, 4.0, 2.8, 2.2, 2.8, 2.35, leatherShade, 'timber');
          h.ellipsoid(shX + s * (isRight ? 4.8 : 3.8), 38.2, 4.2, 1.15, 1.2, 1.2, brassShade, 'brass');

          // Rugged jagged iron-headed war-axe gripped in right hand (`arm_R_lower`), swung boldly out & forward!
          if (isRight) {
            const gx = shX + 3.8;
            h.sculptChain(
              [
                { x: gx - 0.8, y: 27.5, z: 5.2, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.1 },
                { x: gx + 0.6, y: 36.5, z: 7.4, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.1 },
                { x: gx + 2.6, y: 48.0, z: 10.2, rx: 1.45, ry: 1.45, rz: 1.45, p: 2.15 },
                { x: gx + 3.8, y: 58.0, z: 12.0, rx: 1.35, ry: 1.35, rz: 1.35, p: 2.1 },
              ],
              (x, y, z) => ({ color: y >= 31 && y <= 34 ? TONES.leatherDark(x, y, z) : TONES.woodLit(x, y, z), mat: 'timber' }),
              'timber',
            );
            // Brass axe collar socket
            h.superEllipsoid(gx + 3.2, 52.5, 11.2, 1.85, 2.2, 2.2, 2.35, brassShade, 'brass');
            // Jagged crescent bearded iron axe head projecting forward (+Z) & outward (+X)
            h.sculptChain(
              [
                { x: gx + 3.2, y: 52.5, z: 11.2, rx: 1.3, ry: 3.1, rz: 1.9, p: 2.3 },
                { x: gx + 4.4, y: 52.0, z: 14.0, rx: 1.15, ry: 4.5, rz: 1.9, p: 2.2 },
                { x: gx + 4.8, y: 49.0, z: 15.2, rx: 1.05, ry: 2.8, rz: 1.4, p: 2.15 },
              ],
              ironBladeShade,
              'forged_metal',
            );
            // Upper honed crescent horn of axe blade
            h.sculptChain(
              [
                { x: gx + 4.2, y: 55.5, z: 13.6, rx: 1.1, ry: 1.7, rz: 1.4, p: 2.1 },
                { x: gx + 4.6, y: 59.5, z: 14.8, rx: 1.0, ry: 1.6, rz: 1.2, p: 2.0 },
              ],
              ironBladeShade,
              'forged_metal',
            );
            // Rear forged-metal pick spike
            h.sculptChain(
              [
                { x: gx + 2.8, y: 53.0, z: 9.6, rx: 1.2, ry: 1.5, rz: 1.4, p: 2.15 },
                { x: gx + 2.0, y: 53.4, z: 6.8, rx: 1.0, ry: 1.1, rz: 1.2, p: 2.0 },
              ],
              ironBladeShade,
              'forged_metal',
            );
          }
        });
      }

      // 6. DIGITIGRADE FURRED SATYR LEGS & CRISP CLOVEN HOOVES (flush at y = 0..2)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const hipX = s * 5;
        // Forward-angled muscular thigh sweeping back sharply into reverse-jointed hock (y=20, z=-3.5)
        part(`leg_${side}_upper`, 'pelvis', [hipX, 36, 0], [hipX - 5, 17, -7], [hipX + 5, 39, 7], 'fur', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 36.5, z: 0, rx: 4.1, ry: 4.0, rz: 4.1, p: 2.2 },
              { x: hipX, y: 29.0, z: 3.0, rx: 3.6, ry: 3.6, rz: 3.6, p: 2.2 },
              { x: hipX, y: 20.5, z: -3.2, rx: 2.9, ry: 2.9, rz: 2.9, p: 2.2 },
            ],
            furShade,
            'fur',
          );
        });

        // Lower cannon bone angling forward to ankle & grounded cloven goat hooves at y=0..2
        part(`leg_${side}_lower`, `leg_${side}_upper`, [hipX, 20, -3], [hipX - 5, 0, -7], [hipX + 5, 22, 8], 'fur', (h) => {
          h.sculptBipedLeg({
            xHip: hipX,
            hipY: 20.5,
            kneeY: 13.0,
            ankleY: 5.5,
            zHip: -3.2,
            kneeZOff: 2.0,
            ankleZOff: 4.8,
            footZOff: 6.2,
            rThigh: [2.9, 2.9],
            rKnee: [2.6, 2.6],
            rShin: [2.4, 2.5],
            rAnkle: [2.3, 2.4],
            footH: 2,
            footRx: 2.8,
            footRz: 3.8,
            footStyle: 'hoof',
            legShade: furShade,
            footShade: hoofShade,
            soleShade: (x, y, z) => ({ color: TONES.hoofSole(x, y, z), mat: 'ashlar' }),
            legMat: 'fur',
            footMat: 'ashlar',
          });
          // Leather & brass fetlock ankle wrap above cloven hoof
          h.superEllipsoid(hipX, 5.2, 1.8, 2.6, 1.4, 2.6, 2.3, leatherShade, 'timber');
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
  return buildGoatmanBaseRig(ASSET_ID, ctx);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildGoatmanBaseRig(ASSET_ID, id);
  }
  return buildGoatmanBaseRig(id || ASSET_ID, ctx);
}

export function createInstance() {
  return ASSET_ENTRY.createInstance();
}

const BASE_ENTRY = buildMythicEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '羊头人游牧猎手',
  nameEn: 'Goatman Highland Hunter',
  lore: '出没于丘陵高地、密林与古废墟的荒野亚人游牧猎手，头生螺旋弯角、山羊长吻与飘逸颌须，反曲偶蹄矫健善攀，手持锯齿铁斧并悬佩铜铃与碎骨护符。',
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
  tags: [
    'fauna',
    'creature',
    'creature_family',
    'goatman',
    'biped',
    'hills',
    'highland',
    'deep_forest',
    'ruin',
  ],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  domain: 'fauna',
  rigCategory: 'biped',
  sizeTier: 'medium',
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
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.76,
      shoulderWidth: 0.56,
      chestDepth: 0.36,
      waistWidth: 0.32,
      hipWidth: 0.36,
      armLength: 0.66,
      legLength: 0.79,
      headScale: 1.04,
      footPlaneY: 0,
    }),
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_charge', 'roar', 'graze']),
  }),
  combatStats: Object.freeze({
    level: 3,
    maxHp: 38,
    ac: 14,
    speed: 10.5,
    abilities: Object.freeze({ STR: 14, DEX: 15, CON: 13, INT: 10, WIS: 13, CHA: 10 }),
    actions: Object.freeze(['spiral_horn_ram', 'crag_spear_thrust', 'highland_bleat']),
    xpReward: 160,
  }),
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
