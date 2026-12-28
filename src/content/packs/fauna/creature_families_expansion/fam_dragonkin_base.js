/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_dragonkin_base.js
 * Wave CR-04 P2 Rebuild using `hostileBipedRigKit.js` (`0.024m/v`).
 *
 * Asset: `cfam_dragonkin_base` (龙人基础阶 / Dragonkin Scalewarden)
 * Sub-draconic Scalewarden (~1.94m tall):
 * - Hard crimson-russet and charcoal-obsidian horned scales over segmented antique-bronze
 *   ventral belly plates (`ash_scale` shifts dorsal scales to volcanic caldera charcoal).
 * - Elongated horned dragon snout with swept-back twin horns sculpted solid into `head`
 *   (no separate `jaw` bone; forked secondary horns on `crested_horns`), amber vertical-slit
 *   Style A eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31).
 * - Compact solid 2-3v-thick folded back wing-spines hugging upper back (`-Z`), bronze
 *   scale-mail war-skirt, forged dragonkin glaive held in right arm (`arm_R_lower`),
 *   2-segment spined dragon tail (`tail_0`, `tail_1`), digitigrade clawed feet at `y = 0..2`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildHostileBipedEntry,
  buildHostileBipedRig,
  computeForwardEyeSockets,
  createHostileExpressionSpec,
  evenLo,
  makeSegmentedShader,
  makeTone,
} from '../../shared/hostileBipedRigKit.js';

export const ASSET_ID = 'cfam_dragonkin_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.024;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'scale',
  'forged_metal',
  'ashlar',
  'timber',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'crested_horns']);
const COATS = Object.freeze([null, 'ash_scale']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'dragonkin',
  rank: 'common',
  specialty: null,
  form: 'base',
  regional: null,
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'dragonkin',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'dragonkin', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'dragonkin', rank: 'common', specialty: null, form: 'crested_horns', regional: null }),
    Object.freeze({ familyId: 'dragonkin', rank: 'veteran', specialty: null, form: 'base', regional: 'ash_scale' }),
    Object.freeze({ familyId: 'dragonkin', rank: 'veteran', specialty: null, form: 'crested_horns', regional: 'ash_scale' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'dragonkin',
  speciesId: 'dragonkin',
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
      look: Object.freeze({ familyId: 'dragonkin', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Deep russet-obsidian horned dragonkin biped with antique-bronze ventral plates, swept-back horns, folded dorsal wing-spines, forged glaive, and 2-segment spined tail.',
    }),
    Object.freeze({
      key: 'common_crested_horns_plain',
      look: Object.freeze({ familyId: 'dragonkin', rank: 'common', specialty: null, form: 'crested_horns', regional: null }),
      structuralSummary: 'Pronounced forked rear cranial horn crest paired with standard scalewarden russet-obsidian plates.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'dragonkin', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Reinforced bronze-studded shoulder ridge scales, thicker dark war-belt, and battle-scarred dorsal osteoderms.',
    }),
    Object.freeze({
      key: 'veteran_crested_horns_plain',
      look: Object.freeze({ familyId: 'dragonkin', rank: 'veteran', specialty: null, form: 'crested_horns', regional: null }),
      structuralSummary: 'Veteran bronze-studded shoulder scale-mantle combined with forked swept cranial horns.',
    }),
    Object.freeze({
      key: 'common_base_ash_scale',
      look: Object.freeze({ familyId: 'dragonkin', rank: 'common', specialty: null, form: 'base', regional: 'ash_scale' }),
      structuralSummary: 'Volcanic caldera ash-obsidian dorsal scales with smoldering dark-copper belly scutes on the base scalewarden silhouette.',
    }),
    Object.freeze({
      key: 'common_crested_horns_ash_scale',
      look: Object.freeze({ familyId: 'dragonkin', rank: 'common', specialty: null, form: 'crested_horns', regional: 'ash_scale' }),
      structuralSummary: 'Volcanic ash-obsidian scales paired with prominent forked cranial horns.',
    }),
    Object.freeze({
      key: 'veteran_base_ash_scale',
      look: Object.freeze({ familyId: 'dragonkin', rank: 'veteran', specialty: null, form: 'base', regional: 'ash_scale' }),
      structuralSummary: 'Volcanic veteran dragonkin with ash-obsidian horned shoulders and bronze-riveted war-belt.',
    }),
    Object.freeze({
      key: 'veteran_crested_horns_ash_scale',
      look: Object.freeze({ familyId: 'dragonkin', rank: 'veteran', specialty: null, form: 'crested_horns', regional: 'ash_scale' }),
      structuralSummary: 'Full caldera veteran dragonkin featuring ash-obsidian horned scales, forked swept horns, and bronze-studded war-belt.',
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
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'humanoid',
  archetype: 'heavy_biped',
  intelligenceTier: 'High',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.65,
  moodTint: 'amber_gold',
});
export const eyeProfile = EYE_PROFILE;

export const INTELLIGENCE_TIER = 'High';
export const EMERGENT_PRIMITIVES = Object.freeze(['yawn', 'doze']);

const EYE_IRIS_HEX = 0xf5a623;
const EYE_PUPIL_HEX = 0x16100c;
const EYE_GLINT_HEX = 0xfff8dc;
const EYE_LID_HEX = 0x522018;
const EYE_BROW_HEX = 0x3b1510;

const HEAD_PIVOT = [0, 68, 4];
const HEAD_LO = [-12, 62, -10];
const EYE_X_START = 2;
const EYE_Y_EVEN = 70;
// Odd relative to evenLo(HEAD_LO[2]) (-10) so [10, 11] pool cleanly at front brow plane!
const EYE_Z_CORNEA = 11;
const _HEAD_LO_Z = evenLo(HEAD_LO[2]);
void _HEAD_LO_Z;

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
  pupilShape: 'VerticalSlit',
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createHostileExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#262024',
  lashHex: '#1b1618',
  lipHex: '#3b2c22',
  backingHex: '#1f1612',
  eyeGlow01: 0.68,
  eyeGlowHex: '#ffb02e',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.54,
  sway: 0.052,
  lateral: 0.024,
  counter: 0.095,
  tailLag: 0.40,
  crestLag: 0.22,
  breathHz: 0.50,
  breath: 0.012,
  curiosity: 0.20,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.42,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'tail_whip',
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: EMERGENT_PRIMITIVES,
  eyeProfile: EYE_PROFILE,
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -6 * VS, 2.0 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -6 * VS, 2.0 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'snout', bone: 'head', at: Object.freeze([0, -1 * VS, 15 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'tail_tip', bone: 'tail_1', at: Object.freeze([0, -6 * VS, -14 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'hand_r', bone: 'arm_R_lower', at: Object.freeze([0, -14 * VS, 5 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'hand_l', bone: 'arm_L_lower', at: Object.freeze([0, -14 * VS, 5 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 12 * VS, -8 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, 0, -4 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, -1]) }),
  ]),
});
export const motionFit = MOTION_FIT;

export const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.024, -0.336, 0.120]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([-0.024, -0.336, 0.120]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, 0.384, -0.240]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, 0.240, 0]) }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.456, y: 0, z: -0.768 }),
  max: Object.freeze({ x: 0.504, y: 1.968, z: 0.504 }),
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
  russetLit: makeTone('scale', 0x7e3126, 0.022),
  russetMain: makeTone('scale', 0x62241c, 0.022),
  russetShade: makeTone('scale', 0x3b1510, 0.02),
  ashLit: makeTone('scale', 0x524d54, 0.022),
  ashMain: makeTone('scale', 0x38343a, 0.022),
  ashShade: makeTone('scale', 0x221f24, 0.02),
  obsidian: makeTone('scale', 0x241f24, 0.016),
  wingMembrane: makeTone('scale', 0x74241c, 0.022),
  bronzeLit: makeTone('metal', 0xd19f56, 0.018),
  bronzeMain: makeTone('metal', 0xa67736, 0.018),
  bronzeDark: makeTone('metal', 0x6a4920, 0.016),
  copperLit: makeTone('metal', 0xb3744a, 0.018),
  copperDark: makeTone('metal', 0x6b4024, 0.018),
  bladeEdge: makeTone('metal', 0xc2ccd6, 0.014),
  bladeSpine: makeTone('metal', 0x58626e, 0.016),
  hornDark: makeTone('ashlar', 0x3b312d, 0.016),
  hornIvory: makeTone('plaster', 0xe2d5bb, 0.014),
  leatherLit: makeTone('timber', 0x5c3c28, 0.018),
  leatherDark: makeTone('timber', 0x382216, 0.018),
  haftLit: makeTone('timber', 0x5a3e28, 0.018),
  haftDark: makeTone('timber', 0x332216, 0.018),
  mawDark: makeTone('scale', 0x5c1d26, 0.014),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'dragonkin',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'crested_horns' ? 'crested_horns' : 'base',
    regional: rawLook.regional === 'ash_scale' ? 'ash_scale' : null,
  };
}

function buildDragonkinBaseRig(id = ASSET_ID, ctx = {}) {
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isCrested = look.form === 'crested_horns';
  const isAsh = look.regional === 'ash_scale';

  const scaleShade = makeSegmentedShader({
    lit: isAsh ? TONES.ashLit : TONES.russetLit,
    main: isAsh ? TONES.ashMain : TONES.russetMain,
    shade: isAsh ? TONES.ashShade : TONES.russetShade,
    accent: TONES.obsidian,
    litThreshold: 0.36,
    shadeThreshold: -0.26,
    mat: 'scale',
  });

  const bronzeShade = makeSegmentedShader({
    lit: isAsh ? TONES.copperLit : TONES.bronzeLit,
    main: isAsh ? TONES.copperLit : TONES.bronzeMain,
    shade: isAsh ? TONES.copperDark : TONES.bronzeDark,
    mat: 'forged_metal',
  });

  const bellyScaleShade = (x, y, z) => ({
    color: (y % 3 === 0)
      ? (isAsh ? TONES.copperDark(x, y, z) : TONES.bronzeDark(x, y, z))
      : (isAsh ? TONES.copperLit(x, y, z) : TONES.bronzeLit(x, y, z)),
    mat: 'forged_metal',
  });

  const bladeShade = (x, y, z) => ({
    color: z >= 12 ? TONES.bladeEdge(x, y, z) : (y % 4 === 0 ? TONES.bronzeLit(x, y, z) : TONES.bladeSpine(x, y, z)),
    mat: 'forged_metal',
  });

  const leatherShade = makeSegmentedShader({
    lit: TONES.leatherLit,
    main: TONES.leatherLit,
    shade: TONES.leatherDark,
    mat: 'timber',
  });

  const haftShade = makeSegmentedShader({
    lit: TONES.haftLit,
    main: TONES.haftLit,
    shade: TONES.haftDark,
    mat: 'timber',
  });

  const hornShade = (x, y, z) => ({
    color: z <= -6 || y >= 78 ? TONES.hornIvory(x, y, z) : TONES.hornDark(x, y, z),
    mat: 'ashlar',
  });

  const handle = buildHostileBipedRig({
    id,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    socketSpecs: SOCKET_SPECS,
    extraAnimate(rigHandle, t, clip) {
      const tail0 = rigHandle.joints.tail_0;
      const tail1 = rigHandle.joints.tail_1;
      const armR = rigHandle.joints.arm_R_upper;
      const head = rigHandle.joints.head;
      if (clip === 'attack_tail_sweep') {
        if (tail0) tail0.rotation.y += 0.34 * Math.sin(t * 5.8);
        if (tail1) tail1.rotation.y += 0.42 * Math.sin(t * 5.8 - 0.4);
      } else if (clip === 'roar' || clip === 'special') {
        const wave = 0.5 + 0.5 * Math.sin(t * 3.8);
        if (head) head.rotation.x -= 0.22 * wave;
        if (armR) armR.rotation.x -= 0.38 * wave;
      }
    },
    sculpt(part) {
      // 1. PELVIS ([0, 35, 0]) - Draconic hip girdle, leather-and-bronze scale-mail war-skirt
      part('pelvis', 'root', [0, 35, 0], [-12, 24, -10], [12, 44, 11], 'scale', (h) => {
        h.superEllipsoid(0, 35.5, 0, 8.6, 6.2, 6.8, 2.25, scaleShade, 'scale');
        // War-belt & bronze clasp
        h.superEllipsoid(0, 38.5, 0.2, 9.2, 2.1, 7.2, 2.35, leatherShade, 'timber');
        h.box(-2, 37, 6, 2, 40, 8, bronzeShade, 'forged_metal');
        // Tapered scale-mail war-skirt lappets (stop cleanly above digitigrade knees)
        h.box(-3, 27, 5, 3, 37, 8, (x, y, z) => (
          y <= 28 || Math.abs(x) === 3 ? bronzeShade(x, y, z) : leatherShade(x, y, z)
        ), 'timber');
        h.box(-1, 25, 6, 1, 27, 8, bronzeShade, 'forged_metal');
        h.box(-4, 28, -8, 4, 37, -5, leatherShade, 'timber');
        if (isVeteran) {
          h.box(-10, 34, -3, -8, 40, 3, bronzeShade, 'forged_metal');
          h.box(8, 34, -3, 10, 40, 3, bronzeShade, 'forged_metal');
        }
      });

      // 2. 2-SEGMENT SPINED DRAGON TAIL (tail_0 -> tail_1)
      part('tail_0', 'pelvis', [0, 34, -6], [-7, 25, -18], [7, 41, -4], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 34.5, z: -5.0, rx: 4.8, ry: 4.4, rz: 4.4, p: 2.15 },
            { x: 0, y: 31.8, z: -11.0, rx: 4.0, ry: 3.8, rz: 4.0, p: 2.15 },
            { x: 0, y: 29.5, z: -16.5, rx: 3.4, ry: 3.4, rz: 3.6, p: 2.15 },
          ],
          (x, y, z, nx, ny, nz) => (ny < -0.36 ? (isAsh ? TONES.copperLit(x, y, z) : TONES.bronzeLit(x, y, z)) : scaleShade(x, y, z, nx, ny, nz)),
          'scale',
        );
        for (const z of [-9, -13]) {
          h.box(-1, 35, z, 1, 38, z + 1, TONES.obsidian, 'scale');
        }
      });

      part('tail_1', 'tail_0', [0, 29, -16], [-6, 19, -32], [6, 36, -14], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 29.5, z: -14.5, rx: 3.4, ry: 3.4, rz: 3.4, p: 2.15 },
            { x: 0, y: 25.8, z: -22.5, rx: 2.8, ry: 2.8, rz: 3.0, p: 2.1 },
            { x: 0, y: 23.0, z: -29.5, rx: 1.8, ry: 1.8, rz: 2.2, p: 2.0 },
          ],
          (x, y, z, nx, ny, nz) => (ny < -0.38 ? (isAsh ? TONES.copperLit(x, y, z) : TONES.bronzeLit(x, y, z)) : (z <= -27 ? TONES.obsidian(x, y, z) : scaleShade(x, y, z, nx, ny, nz))),
          'scale',
        );
        for (const [y, z] of [[31, -18], [28, -23], [26, -28]]) {
          h.box(0, y, z, 0, y + 2, z + 1, TONES.obsidian, 'scale');
        }
      });

      // 3. TORSO ([0, 42, 0]) - Horned scales, antique-bronze belly scutes & solid folded wing-spines (-Z)
      part('torso', 'pelvis', [0, 42, 0], [-14, 38, -14], [14, 66, 12], 'scale', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 40.5,
          waistY: 46.5,
          chestY: 55.5,
          shoulderY: 60.0,
          zPelvis: 0.0,
          zWaist: 0.4,
          zChest: 1.6,
          zShoulder: 1.4,
          rPelvis: [7.6, 4.4, 5.8],
          rWaist: [6.8, 4.0, 5.2],
          rChest: [10.4, 6.4, 7.2],
          rShoulder: [11.6, 4.6, 6.4],
          shadeFn: (x, y, z, nx, ny, nz) => {
            if (z >= 5.0 && Math.abs(x) <= 4.5 && y >= 42 && y <= 60) {
              return bellyScaleShade(x, y, z);
            }
            if (z <= -4.5 && Math.abs(x) <= 1.8) return { color: TONES.obsidian(x, y, z), mat: 'scale' };
            return scaleShade(x, y, z, nx, ny, nz);
          },
          mat: 'scale',
        });

        // Veteran bronze-plated shoulder mantle trim
        if (isVeteran) {
          for (const s of [-1, 1]) {
            h.superEllipsoid(s * 9.5, 60.5, 1.0, 3.6, 2.2, 4.6, 2.35, bronzeShade, 'forged_metal');
          }
        }

        // Dorsal vertebral osteoderm spikes down spine
        for (const y of [45, 50, 55, 60]) {
          h.box(-1, y, -8, 1, y + 2, -5, TONES.obsidian, 'scale');
        }

        // Compact solid 2-3v-thick folded dragon wing-spines flaring slightly outward (-Z)
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 3.5, y: 57.5, z: -4.5, rx: 2.2, ry: 2.2, rz: 2.2, p: 2.2 },
              { x: s * 7.8, y: 62.0, z: -8.8, rx: 2.0, ry: 2.6, rz: 2.2, p: 2.2 },
              { x: s * 9.8, y: 54.0, z: -10.8, rx: 1.9, ry: 4.5, rz: 2.0, p: 2.2 },
              { x: s * 7.6, y: 47.0, z: -9.5, rx: 1.8, ry: 3.2, rz: 1.9, p: 2.15 },
            ],
            (x, y, z) => ({ color: Math.abs(x) >= 8.2 || y >= 62 ? TONES.obsidian(x, y, z) : TONES.wingMembrane(x, y, z), mat: 'scale' }),
            'scale',
          );
          // Rich crimson inner fold bridging rib to upper back
          h.box(s * 4, 51, -9, s * 7, 59, -6, TONES.wingMembrane, 'scale');
          // Horned apex wing-elbow spur (solid >= 2v thick)
          h.box(s * 8, 63, -10, s * 10, 65, -8, TONES.obsidian, 'scale');
        }
      });

      // 4. NECK ([0, 61, 1]) - Scaled draconic neck with ventral bronze plates
      part('neck', 'torso', [0, 61, 1], [-8, 56, -5], [8, 70, 9], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 59.0, z: 1.0, rx: 5.0, ry: 4.4, rz: 4.8, p: 2.2 },
            { x: 0, y: 63.5, z: 2.2, rx: 4.4, ry: 4.2, rz: 4.4, p: 2.2 },
            { x: 0, y: 68.0, z: 3.4, rx: 4.2, ry: 4.0, rz: 4.2, p: 2.2 },
          ],
          (x, y, z, nx, ny, nz) => (z >= 4.2 ? { color: isAsh ? TONES.copperLit(x, y, z) : TONES.bronzeLit(x, y, z), mat: 'scale' } : scaleShade(x, y, z, nx, ny, nz)),
          'scale',
        );
        h.box(-1, 61, -3, 1, 67, -1, TONES.obsidian, 'scale');
      });

      // 5. HEAD ([0, 68, 4]) - Regal elongated horned dragon snout, amber slit Style A eyes & swept twin horns
      part('head', 'neck', HEAD_PIVOT, HEAD_LO, [12, 83, 21], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 65.5, z: 3.0, rx: 4.4, ry: 4.2, rz: 4.4, p: 2.2 },
            { x: 0, y: 69.8, z: 4.6, rx: 5.8, ry: 5.2, rz: 5.6, p: 2.25 },
            { x: 0, y: 71.0, z: 7.4, rx: 5.4, ry: 4.4, rz: 3.8, p: 2.25 },
          ],
          scaleShade,
          'scale',
        );
        // Elongated regal dragon snout sculpted solid into head (NO separate jaw bone!)
        h.sculptChain(
          [
            { x: 0, y: 67.0, z: 9.4, rx: 4.1, ry: 3.1, rz: 3.6, p: 2.25 },
            { x: 0, y: 66.4, z: 14.0, rx: 3.1, ry: 2.5, rz: 3.4, p: 2.25 },
            { x: 0, y: 66.0, z: 18.0, rx: 2.2, ry: 1.9, rz: 2.4, p: 2.2 },
          ],
          scaleShade,
          'scale',
        );
        // Snarling dark mouth line, ivory fangs & flared nostrils
        h.box(-2, 64, 13, 2, 65, 17, TONES.mawDark, 'scale');
        h.box(0, 69, 15, 0, 71, 17, hornShade, 'ashlar');
        for (const s of [-1, 1]) {
          h.box(s * 2, 63, 16, s * 2, 65, 17, hornShade, 'ashlar');
          h.point(s * 1, 67, 19, TONES.obsidian, 'scale');
        }

        // Swept-back curved twin dragon horns (thick solid >= 2v base, reaching y = 81 -> 1.944m!)
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 3.5, y: 72.5, z: 2.2, rx: 2.0, ry: 2.0, rz: 2.0, p: 2.15 },
              { x: s * 5.8, y: 76.2, z: -2.2, rx: 1.7, ry: 1.7, rz: 1.7, p: 2.1 },
              { x: s * 7.6, y: 79.8, z: -6.8, rx: 1.3, ry: 1.4, rz: 1.4, p: 2.0 },
            ],
            hornShade,
            'ashlar',
          );
          // Secondary lower cheek-horns (expanded into forked crest on `crested_horns`)
          h.sculptChain(
            [
              { x: s * 4.5, y: 68.5, z: 2.0, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.1 },
              { x: s * (isCrested ? 8.8 : 6.8), y: isCrested ? 71.5 : 69.8, z: isCrested ? -4.8 : -2.5, rx: 1.2, ry: 1.2, rz: 1.3, p: 2.0 },
            ],
            hornShade,
            'ashlar',
          );
        }

        // Style A amber vertical-slit eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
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
          verticalSlit: true,
        });
        for (const s of [-1, 1]) {
          h.box(s * 5, EYE_Y_EVEN - 1, EYE_Z_CORNEA - 3, s * 5, EYE_Y_EVEN + 2, EYE_Z_CORNEA - 1, scaleShade, 'scale');
        }
        h.box(-1, EYE_Y_EVEN, EYE_Z_CORNEA - 2, 1, EYE_Y_EVEN + 2, EYE_Z_CORNEA, scaleShade, 'scale');
      });

      // 6. SCALED ARMS, BRONZE VAMBRACES & FORGED DRAGONKIN GLAIVE ON RIGHT ARM
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const isRight = side === 'R';
        const shX = s * 11;
        const elX = s * 12;

        part(`arm_${side}_upper`, 'torso', [shX, 58, 1], [s < 0 ? -18 : 6, 42, -5], [s < 0 ? -6 : 18, 64, 7], 'scale', (h) => {
          h.sculptChain(
            [
              { x: shX - s * 2.5, y: 58.5, z: 1.5, rx: 4.0, ry: 3.8, rz: 4.0, p: 2.2 },
              { x: shX + s * 1.0, y: 51.5, z: 1.5, rx: 3.5, ry: 3.5, rz: 3.5, p: 2.2 },
              { x: elX, y: 44.0, z: 2.0, rx: 3.2, ry: 3.2, rz: 3.2, p: 2.2 },
            ],
            scaleShade,
            'scale',
          );
        });

        part(`arm_${side}_lower`, `arm_${side}_upper`, [elX, 44, 2], [elX - 6, 22, -4], [elX + (isRight ? 10 : 6), 70, 22], 'scale', (h) => {
          h.sculptChain(
            [
              { x: elX, y: 44.8, z: 2.0, rx: 3.2, ry: 3.2, rz: 3.2, p: 2.2 },
              { x: elX + s * 0.6, y: 37.0, z: 4.2, rx: 2.9, ry: 2.9, rz: 2.9, p: 2.2 },
              { x: elX + s * 0.6, y: 30.5, z: 6.2, rx: 2.7, ry: 2.6, rz: 2.7, p: 2.25 },
            ],
            scaleShade,
            'scale',
          );
          // Bronze armored vambrace cuff
          h.superEllipsoid(elX + s * 0.6, 35.8, 4.6, 3.2, 2.5, 3.2, 2.35, bronzeShade, 'forged_metal');
          // 3-clawed gripping dragon hand
          h.superEllipsoid(elX + s * 0.6, 29.5, 7.2, 2.6, 2.0, 2.5, 2.3, TONES.obsidian, 'scale');
          for (const dx of [-2, 0, 2]) {
            h.box(elX + dx, 27, 8, elX + dx, 29, 10, hornShade, 'ashlar');
          }

          // Forged dragonkin glaive held heroically angled outward clear of face & snout!
          if (isRight) {
            const gx = elX + 1.8;
            h.sculptChain(
              [
                { x: gx - 0.6, y: 24.5, z: 4.0, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.15 },
                { x: gx + 0.2, y: 30.5, z: 6.8, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.15 },
                { x: gx + 2.4, y: 42.0, z: 10.6, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.15 },
                { x: gx + 4.2, y: 52.0, z: 13.6, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.15 },
              ],
              haftShade,
              'timber',
            );
            // Bronze butt-cap & guard collar
            h.box(gx - 2, 23, 2, gx + 1, 26, 5, bronzeShade, 'forged_metal');
            h.box(gx + 3, 50, 12, gx + 6, 54, 15, bronzeShade, 'forged_metal');
            // Sweeping curved glaive blade (solid 2-3v thick, clear of snout)
            h.sculptChain(
              [
                { x: gx + 4.4, y: 53.5, z: 14.0, rx: 1.4, ry: 2.2, rz: 2.6, p: 2.3 },
                { x: gx + 5.0, y: 59.0, z: 16.0, rx: 1.3, ry: 3.4, rz: isVeteran ? 3.5 : 3.0, p: 2.25 },
                { x: gx + 5.2, y: 65.0, z: 17.6, rx: 1.1, ry: 2.6, rz: 2.0, p: 2.1 },
              ],
              bladeShade,
              'forged_metal',
            );
            // Rear hook spur on glaive socket
            h.box(gx + 3, 52, 9, gx + 5, 54, 12, bladeShade, 'forged_metal');
          }
        });
      }

      // 7. DIGITIGRADE DRAGON LEGS & 3-CLAWED FEET FLUSH AT y = 0..2
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const hipX = s * 6;

        part(`leg_${side}_upper`, 'pelvis', [hipX, 34, 0], [hipX - 6, 16, -10], [hipX + 6, 40, 9], 'scale', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 35.5, z: 0.2, rx: 4.5, ry: 4.3, rz: 4.5, p: 2.2 },
              { x: hipX, y: 27.2, z: 3.8, rx: 4.0, ry: 4.0, rz: 4.0, p: 2.2 },
              { x: hipX, y: 18.2, z: -4.2, rx: 3.2, ry: 3.1, rz: 3.2, p: 2.2 },
            ],
            scaleShade,
            'scale',
          );
        });

        part(`leg_${side}_lower`, `leg_${side}_upper`, [hipX, 18, -4], [hipX - 5, 4, -9], [hipX + 5, 22, 6], 'scale', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 19.0, z: -4.2, rx: 3.0, ry: 3.0, rz: 3.0, p: 2.2 },
              { x: hipX, y: 12.0, z: -1.4, rx: 2.7, ry: 2.7, rz: 2.7, p: 2.2 },
              { x: hipX, y: 5.5, z: 1.4, rx: 2.8, ry: 2.6, rz: 2.8, p: 2.2 },
            ],
            (x, y, z, nx, ny, nz) => (z <= -2 ? TONES.obsidian(x, y, z) : scaleShade(x, y, z, nx, ny, nz)),
            'scale',
          );
        });

        part(`foot_${side}`, `leg_${side}_lower`, [hipX, 6, 1], [hipX - 5, 0, -5], [hipX + 5, 9, 11], 'scale', (h) => {
          h.sculptGroundedFoot({
            xHip: hipX,
            ankleY: 6.2,
            zAnkle: 1.4,
            zFoot: 2.6,
            footH: 2,
            footRx: 3.2,
            footRz: 4.2,
            style: 'talon',
            footShade: TONES.obsidian,
            soleShade: TONES.obsidian,
            clawShade: hornShade,
            footMat: 'scale',
            clawMat: 'ashlar',
          });
        });
      }
    },
  });

  if (ctx.scope?.onDispose) {
    const rawDispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(rawDispose);
    handle.dispose = () => {
      cancel?.();
      rawDispose();
    };
  }
  return handle;
}

export function buildVisual(ctx = {}) {
  return buildDragonkinBaseRig(ASSET_ID, ctx);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildDragonkinBaseRig(ASSET_ID, id);
  }
  return buildDragonkinBaseRig(id || ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildDragonkinBaseRig(ASSET_ID, ctx);
}

const BASE_ENTRY = buildHostileBipedEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '龙人基础阶',
  nameEn: 'Dragonkin Scalewarden',
  lore: '披覆深赤褐与炭曜石硬质角鳞、尾骨强健的高阶亚龙形魔物，常栖于高地崖窟与火山口周边，背生紧凑残翼骨棘，反曲龙爪稳健凌厉。',
  category: 'creature',
  rigCategory: 'biped',
  sizeTier: 'medium',
  speciesId: 'dragonkin',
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
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  combatStats: Object.freeze({
    level: 7,
    maxHp: 72,
    ac: 16,
    speed: 9.0,
    abilities: Object.freeze({ STR: 17, DEX: 13, CON: 16, INT: 11, WIS: 12, CHA: 12 }),
    actions: Object.freeze(['halberd_cleave', 'tail_sweep', 'draconic_roar']),
    xpReward: 420,
  }),
  tags: [
    'fauna',
    'creature',
    'creature_family',
    'dragonkin',
    'biped',
    'highland',
    'volcanic',
  ],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
