/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_werewolf_elite.js
 * Wave CR-04 P2 Rebuild using `hostileBipedRigKit.js` (`0.024m/v`).
 *
 * Asset: `cfam_werewolf_elite` (满月霜鬃狼王 / Full-Moon Frostmane Werewolf Alpha)
 * Towering Full-Moon Frostmane Werewolf Alpha (~2.04m tall):
 * - Cascading frost-silver and charcoal shoulder mane shawl (crimson-streaked on
 *   `bloodmoon_mane`, snow-silver on `snow_pass`, extra armored crests on `lord`,
 *   bone trophies on `pack_alpha`, chain harness on `chainbreaker`, frost ridges
 *   on `frost_stalker`).
 * - Diagonal battle scars across broad chest, shattered forged silver-iron shackle
 *   armbands with thick dangling broken iron chain links, bone-plated rending claws.
 * - Fierce wolf skull with elongated fanged muzzle and tall pointed ears sculpted
 *   solid into `head` (no separate `jaw` bone), amber-gold Style A eyes (`eye_cornea`
 *   ID 30 + `eyelid_skin` ID 31), 2-segment lush alpha wolf tail, digitigrade clawed
 *   hind paws grounded flush at `y = 0..2`.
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

export const ASSET_ID = 'cfam_werewolf_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.024;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'forged_metal',
  'ashlar',
  'timber',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'bloodmoon_mane']);
const SPECIALTIES = Object.freeze(['pack_alpha', 'frost_stalker', 'chainbreaker']);
const REGIONAL_COATS = Object.freeze([null, 'snow_pass']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'werewolf',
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
          familyId: 'werewolf',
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
  familyId: 'werewolf',
  speciesId: 'werewolf',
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
  id: 'werewolf',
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
  'attack_bite',
  'attack_pounce',
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'wolf_canid',
  archetype: 'heavy_biped',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.9,
  nightGlow: 0.56,
  moodTint: 'lunar_gold',
});
export const eyeProfile = EYE_PROFILE;

export const INTELLIGENCE_TIER = 'Medium';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'prowl', 'flee_panic']);

const EYE_IRIS_HEX = 0xfbbf24;
const EYE_PUPIL_HEX = 0x16191f;
const EYE_GLINT_HEX = 0xfef9c3;
const EYE_LID_HEX = 0x3b4452;
const EYE_BROW_HEX = 0x252b34;

const HEAD_PIVOT = [0, 70, 5];
const HEAD_LO = [-12, 63, -4];
const EYE_X_START = 2;
const EYE_Y_EVEN = 72;
// Odd relative to evenLo(HEAD_LO[2]) (-4) so [10, 11] pool cleanly at front brow plane!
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
  eyelidHex: '#252b34',
  lashHex: '#181c22',
  lipHex: '#3b2c22',
  backingHex: '#1f1612',
  eyeGlow01: 0.65,
  eyeGlowHex: '#fbbf24',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  speciesId: 'humanoid_standard',
  bendSign: 1,
  attackStyle: 'bear_maul',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_PRIMITIVES,
  idle: 'guard',
  strideHz: 1.52,
  sway: 0.062,
  lateral: 0.036,
  counter: 0.092,
  tailLag: 0.68,
  crestLag: 0.24,
  breathHz: 0.44,
  breath: 0,
  curiosity: 0.2,
  windup: 0.33,
  strike: 0.15,
  recovery: 0.39,
  availableActions: AVAILABLE_ACTIONS,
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
    Object.freeze({ id: 'hand_r', bone: 'arm_R_lower', at: Object.freeze([0.048, -16 * VS, 6 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'hand_l', bone: 'arm_L_lower', at: Object.freeze([-0.048, -16 * VS, 6 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'back_high', bone: 'torso', at: Object.freeze([0, 20 * VS, -10 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 11 * VS, -7 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, 0, -4 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'snout', bone: 'head', at: Object.freeze([0, 0, 14 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'head_top', bone: 'head', at: Object.freeze([0, 14 * VS, 0]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});
export const motionFit = MOTION_FIT;

export const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.048, -0.384, 0.144]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([-0.048, -0.384, 0.144]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, 0.480, -0.240]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, 0.336, 0.024]) }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.576, y: 0, z: -0.720 }),
  max: Object.freeze({ x: 0.576, y: 2.064, z: 0.528 }),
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
  charcoalLit: makeTone('fur', 0x5d6a7a, 0.022),
  charcoalMain: makeTone('fur', 0x3b4452, 0.022),
  charcoalShade: makeTone('fur', 0x252b34, 0.02),
  snowLit: makeTone('fur', 0xd8e2ec, 0.018),
  snowMain: makeTone('fur', 0x9fb0c2, 0.02),
  snowShade: makeTone('fur', 0x5c6b7c, 0.02),
  maneFrost: makeTone('fur', 0xe2eaf2, 0.018),
  maneSilver: makeTone('fur', 0xa6b5c6, 0.02),
  maneSlate: makeTone('fur', 0x566475, 0.02),
  maneBloodLit: makeTone('fur', 0xa2323a, 0.022),
  maneBloodShade: makeTone('fur', 0x691e24, 0.02),
  bellyAsh: makeTone('fur', 0x8f9dad, 0.018),
  scarDeep: makeTone('fur', 0x99353c, 0.012),
  scarEdge: makeTone('fur', 0xc96970, 0.014),
  earInner: makeTone('fur', 0x6b5860, 0.016),
  noseWet: makeTone('fur', 0x16191f, 0.01),
  mawDark: makeTone('fur', 0x3d1622, 0.012),
  silverLit: makeTone('metal', 0xd3dee8, 0.016),
  silverMain: makeTone('metal', 0x96a4b4, 0.018),
  silverDark: makeTone('metal', 0x55606e, 0.016),
  boneLit: makeTone('plaster', 0xf0e7d4, 0.014),
  boneShade: makeTone('plaster', 0xc5b89f, 0.016),
  leatherLit: makeTone('timber', 0x573a28, 0.018),
  leatherDark: makeTone('timber', 0x352216, 0.018),
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'chief';
  const specialty = rank === 'specialist' && SPECIALTIES.includes(raw.specialty) ? raw.specialty : null;
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'snow_pass' ? 'snow_pass' : null;
  return { familyId: 'werewolf', rank, specialty, form, regional };
}

function buildWerewolfEliteRig(id = ASSET_ID, ctx = {}) {
  const look = normalizeLook(ctx.look);
  const isBloodMane = look.form === 'bloodmoon_mane';
  const isSnowCoat = look.regional === 'snow_pass';
  const isLord = look.rank === 'lord';
  const isPackAlpha = look.specialty === 'pack_alpha';
  const isFrostStalker = look.specialty === 'frost_stalker';
  const isChainbreaker = look.specialty === 'chainbreaker';

  const activeIrisHex = isBloodMane && !isSnowCoat
    ? 0xff3b3f
    : isFrostStalker
      ? 0x72ecff
      : EYE_IRIS_HEX;

  const peltShade = makeSegmentedShader({
    lit: isSnowCoat ? TONES.snowLit : TONES.charcoalLit,
    main: isSnowCoat ? TONES.snowMain : TONES.charcoalMain,
    shade: isSnowCoat ? TONES.snowShade : TONES.charcoalShade,
    accent: isSnowCoat ? TONES.maneFrost : TONES.charcoalShade,
    litThreshold: 0.34,
    shadeThreshold: -0.26,
    mat: 'fur',
  });

  const maneShade = (x, y, z, nx = 0, ny = 0, nz = 0) => {
    if (isBloodMane && (Math.abs(x) <= 3 || ny > 0.55 || (y + Math.abs(x)) % 4 === 0)) {
      return { color: ny > 0.25 ? TONES.maneBloodLit(x, y, z) : TONES.maneBloodShade(x, y, z), mat: 'fur' };
    }
    const sunDot = ny * 0.72 + nz * 0.18 + Math.abs(nx) * 0.10;
    if (sunDot >= 0.28 || y >= 68) return { color: TONES.maneFrost(x, y, z), mat: 'fur' };
    if (ny <= -0.26) return { color: TONES.maneSlate(x, y, z), mat: 'fur' };
    return { color: TONES.maneSilver(x, y, z), mat: 'fur' };
  };

  const bellyShade = (x, y, z) => ({
    color: isSnowCoat ? TONES.maneFrost(x, y, z) : TONES.bellyAsh(x, y, z),
    mat: 'fur',
  });

  const silverShade = makeSegmentedShader({
    lit: TONES.silverLit,
    main: TONES.silverMain,
    shade: TONES.silverDark,
    mat: 'forged_metal',
  });

  const boneShade = makeSegmentedShader({
    lit: TONES.boneLit,
    main: TONES.boneLit,
    shade: TONES.boneShade,
    mat: 'ashlar',
  });

  const leatherShade = makeSegmentedShader({
    lit: TONES.leatherLit,
    main: TONES.leatherLit,
    shade: TONES.leatherDark,
    mat: 'timber',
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
      const neck = rigHandle.joints.neck;
      const head = rigHandle.joints.head;
      const freq = (clip === 'run' || clip === 'attack_charge') ? 6.2 : 2.3;
      if (tail0) tail0.rotation.y += 0.18 * Math.sin(t * freq);
      if (tail1) tail1.rotation.y += 0.24 * Math.sin(t * freq - 0.6);
      if (clip === 'roar' || clip === 'special') {
        const howl = 0.5 + 0.5 * Math.sin(t * 3.8);
        if (neck) neck.rotation.x -= 0.20 * howl;
        if (head) head.rotation.x -= 0.24 * howl;
      }
    },
    sculpt(part) {
      // 1. PELVIS ([0, 38, 0]) - Heavy alpha hips, leather war-belt & forged silver buckle
      part('pelvis', 'root', [0, 38, 0], [-14, 27, -10], [14, 46, 11], 'fur', (h) => {
        h.superEllipsoid(0, 38.0, 0, 9.2, 6.8, 7.2, 2.25, peltShade, 'fur');
        h.superEllipsoid(0, 41.2, 0.2, 9.8, 2.4, 7.6, 2.35, leatherShade, 'timber');
        h.box(-2, 39, 6, 2, 43, 9, silverShade, 'forged_metal');
        for (const [lx, drop] of [[-6, 32], [-3, 29], [0, 31], [3, 29], [6, 33]]) {
          h.box(lx - 1, drop, 6, lx, 39, 8, leatherShade, 'timber');
          h.box(lx - 1, drop + 1, -8, lx, 39, -6, leatherShade, 'timber');
        }
        if (isLord) {
          h.box(-10, 39, -3, -8, 43, 3, silverShade, 'forged_metal');
          h.box(8, 39, -3, 10, 43, 3, silverShade, 'forged_metal');
        }
      });

      // 2. LUSH 2-SEGMENT ALPHA WOLF TAIL (tail_0 -> tail_1)
      part('tail_0', 'pelvis', [0, 37, -6], [-6, 29, -18], [6, 43, -4], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 37.5, z: -5.0, rx: 3.6, ry: 3.6, rz: 3.6, p: 2.1 },
            { x: 0, y: 35.5, z: -11.0, rx: 4.2, ry: 4.2, rz: 4.2, p: 2.1 },
            { x: 0, y: 33.8, z: -16.5, rx: 4.0, ry: 4.0, rz: 4.0, p: 2.1 },
          ],
          (x, y, z, nx, ny, nz) => (ny < -0.3 ? maneShade(x, y, z, nx, ny, nz) : peltShade(x, y, z, nx, ny, nz)),
          'fur',
        );
      });

      part('tail_1', 'tail_0', [0, 34, -15], [-6, 24, -30], [6, 40, -13], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 33.8, z: -14.0, rx: 4.0, ry: 4.0, rz: 4.0, p: 2.1 },
            { x: 0, y: 30.8, z: -21.5, rx: 3.8, ry: 3.8, rz: 4.0, p: 2.1 },
            { x: 0, y: 29.0, z: -27.5, rx: 2.2, ry: 2.2, rz: 2.6, p: 2.0 },
          ],
          (x, y, z, nx, ny, nz) => (z <= -24 ? TONES.charcoalShade(x, y, z) : maneShade(x, y, z, nx, ny, nz)),
          'fur',
        );
      });

      // 3. TORSO ([0, 44, 0]) - Towering chest, diagonal battle scars & cascading frost-silver mane shawl
      part('torso', 'pelvis', [0, 44, 0], [-18, 40, -14], [18, 74, 14], 'fur', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 43.0,
          waistY: 49.0,
          chestY: 59.0,
          shoulderY: 64.5,
          zPelvis: 0.0,
          zWaist: 0.5,
          zChest: 2.2,
          zShoulder: 2.4,
          rPelvis: [8.4, 4.8, 6.2],
          rWaist: [7.6, 4.2, 5.8],
          rChest: [12.0, 7.2, 8.6],
          rShoulder: [13.5, 5.2, 7.2],
          shadeFn: (x, y, z, nx, ny, nz) => {
            // Diagonal battle scars across muscular front chest and back
            if (z >= 7 && Math.abs(x) <= 7.5 && y >= 50 && y <= 65) {
              const s1 = Math.abs((y - 57) - x * 0.85);
              if (s1 <= 1.0) return { color: s1 <= 0.45 ? TONES.scarDeep(x, y, z) : TONES.scarEdge(x, y, z), mat: 'fur' };
            }
            if (z <= -6 && Math.abs(x) <= 7 && y >= 50 && y <= 63) {
              const s2 = Math.abs((y - 56) + x * 0.78);
              if (s2 <= 0.95) return { color: s2 <= 0.45 ? TONES.scarDeep(x, y, z) : TONES.scarEdge(x, y, z), mat: 'fur' };
            }
            if (z >= 6.5 && Math.abs(x) <= 5.5 && y >= 46 && y <= 63) return bellyShade(x, y, z);
            if (y >= 62) return maneShade(x, y, z, nx, ny, nz);
            return peltShade(x, y, z, nx, ny, nz);
          },
          mat: 'fur',
        });

        // Massive cascading frost-silver & charcoal shoulder mane shawl (wider alpha silhouette!)
        h.sculptChain(
          [
            { x: -16.5, y: 62.0, z: 0.0, rx: 5.0, ry: 4.8, rz: 4.8, p: 2.1 },
            { x: -9.5, y: 67.2, z: -2.0, rx: 5.8, ry: 5.2, rz: 5.2, p: 2.1 },
            { x: 0, y: 68.5 + (isBloodMane || isLord ? 1.5 : 0), z: -3.2, rx: 6.8, ry: 5.6, rz: 5.6, p: 2.1 },
            { x: 9.5, y: 67.2, z: -2.0, rx: 5.8, ry: 5.2, rz: 5.2, p: 2.1 },
            { x: 16.5, y: 62.0, z: 0.0, rx: 5.0, ry: 4.8, rz: 4.8, p: 2.1 },
          ],
          maneShade,
          'fur',
        );
        // Layered jagged dorsal hackles fanning down upper back (breaks up central oval!)
        for (const [hx, hy, hz, rx, ry] of [
          [0, 66.0, -5.8, 4.8, 3.2],
          [-5.0, 63.0, -6.2, 3.0, 3.6],
          [5.0, 63.0, -6.2, 3.0, 3.6],
          [0, 58.0, -6.8, 3.6, 3.4],
          [-3.2, 54.0, -6.4, 2.2, 2.8],
          [3.2, 54.0, -6.4, 2.2, 2.8],
          [0, 50.5, -6.2, 2.6, 2.8],
        ]) {
          h.ellipsoid(hx, hy, hz, rx, ry, 2.6, (x, y, z, nx, ny, nz) => (
            Math.abs(x) <= 1.2 && y <= 60 ? TONES.charcoalShade(x, y, z) : maneShade(x, y, z, nx, ny, nz)
          ), 'fur');
        }

        // Role / Rank / Form structural signifiers (kept tightly inside draw budget!)
        if (isBloodMane) {
          h.sculptChain([{ x: 0, y: 68.5, z: -5.5, rx: 2.4, ry: 3.8, rz: 2.4, p: 2.0 }, { x: 0, y: 72.0, z: -7.0, rx: 1.6, ry: 2.2, rz: 1.6, p: 2.0 }], TONES.maneBloodLit, 'fur');
        }
        if (isFrostStalker) {
          for (const s of [-1, 1]) {
            h.sculptChain([{ x: s * 5.5, y: 67.0, z: -5.5, rx: 2.2, ry: 3.2, rz: 2.2, p: 2.05 }, { x: s * 7.5, y: 71.0, z: -7.5, rx: 1.5, ry: 2.2, rz: 1.5, p: 2.0 }], TONES.maneFrost, 'fur');
          }
        }
        if (isPackAlpha) {
          for (const s of [-1, 1]) {
            h.box(s * 11, 64, 3, s * 14, 70, 6, boneShade, 'ashlar');
          }
        }
        if (isChainbreaker) {
          h.sculptChain(
            [
              { x: -10.5, y: 64.0, z: 6.0, rx: 1.8, ry: 1.8, rz: 1.8, p: 2.2 },
              { x: -2.0, y: 56.0, z: 10.6, rx: 1.9, ry: 1.9, rz: 1.9, p: 2.2 },
              { x: 7.5, y: 47.0, z: 9.0, rx: 1.8, ry: 1.8, rz: 1.8, p: 2.2 },
            ],
            silverShade,
            'forged_metal',
          );
        }
        if (isLord) {
          for (const s of [-1, 1]) {
            h.superEllipsoid(s * 13.0, 65.0, 1.5, 4.2, 2.8, 4.8, 2.35, silverShade, 'forged_metal');
          }
        }
      });

      // 4. NECK ([0, 65, 2]) - Thick ruffed wolf alpha neck
      part('neck', 'torso', [0, 65, 2], [-10, 59, -5], [10, 74, 11], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 62.5, z: 1.5, rx: 6.2, ry: 4.8, rz: 6.0, p: 2.2 },
            { x: 0, y: 67.5, z: 3.2, rx: 5.5, ry: 4.5, rz: 5.2, p: 2.2 },
            { x: 0, y: 71.2, z: 4.8, rx: 5.0, ry: 4.2, rz: 5.0, p: 2.2 },
          ],
          maneShade,
          'fur',
        );
        h.ellipsoid(0, 67.0, -1.6, 6.2, 4.8, 3.6, maneShade, 'fur');
      });

      // 5. HEAD ([0, 70, 5]) - Fierce alpha skull, solid fanged muzzle, tall ears & Style A eyes
      part('head', 'neck', HEAD_PIVOT, HEAD_LO, [12, 86, 22], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 67.0, z: 3.2, rx: 5.2, ry: 4.6, rz: 5.2, p: 2.2 },
            { x: 0, y: 71.5, z: 4.4, rx: 6.8, ry: 5.6, rz: 6.0, p: 2.25 },
            { x: 0, y: 73.2, z: 7.2, rx: 6.0, ry: 4.8, rz: 4.2, p: 2.25 },
          ],
          peltShade,
          'fur',
        );
        // Heavy silver-frosted cheek ruffs
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 5.4, y: 69.5, z: 4.5, rx: 2.8, ry: 2.8, rz: 2.8, p: 2.1 },
              { x: s * 9.5, y: 68.5, z: 2.0, rx: 2.2, ry: 2.4, rz: 2.2, p: 2.05 },
            ],
            maneShade,
            'fur',
          );
        }
        // Elongated snarling alpha wolf muzzle sculpted solid into head (NO separate jaw bone!)
        h.sculptChain(
          [
            { x: 0, y: 68.6, z: 9.2, rx: 4.6, ry: 3.5, rz: 3.8, p: 2.25 },
            { x: 0, y: 68.0, z: 13.8, rx: 3.7, ry: 2.8, rz: 3.6, p: 2.25 },
            { x: 0, y: 67.6, z: 18.0, rx: 2.7, ry: 2.2, rz: 2.8, p: 2.2 },
          ],
          (x, y, z, nx, ny, nz) => (y <= 66 ? bellyShade(x, y, z) : peltShade(x, y, z, nx, ny, nz)),
          'fur',
        );
        h.box(-1, 67, 19, 1, 69, 21, TONES.noseWet, 'fur');
        h.box(-3, 65, 13, 3, 66, 17, TONES.mawDark, 'fur');
        for (const s of [-1, 1]) {
          h.box(s * 2, 64, 16, s * 2, 67, 18, boneShade, 'ashlar');
          h.box(s * 3, 65, 13, s * 3, 66, 14, boneShade, 'ashlar');
        }
        // Tall pointed alert alpha wolf ears (reaching y = 85 -> 2.040m!)
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 4.2, y: 74.8, z: 3.4, rx: 2.2, ry: 2.4, rz: 2.2, p: 2.15 },
              { x: s * 6.0, y: 79.8, z: 2.6, rx: 1.7, ry: 2.2, rz: 1.7, p: 2.1 },
              { x: s * 7.2, y: 84.2, z: 1.8, rx: 1.1, ry: 1.4, rz: 1.2, p: 2.0 },
            ],
            (x, y, z) => ({
              color: z >= 3.2 && y <= 81 && Math.abs(x) <= 6.5 ? TONES.earInner(x, y, z) : TONES.charcoalShade(x, y, z),
              mat: 'fur',
            }),
            'fur',
          );
        }

        // Style A recessed moon-gold vertical-slit eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        h.placeForwardEyePair({
          xStartAbs: EYE_X_START,
          yEven: EYE_Y_EVEN,
          zCornea: EYE_Z_CORNEA,
          widthX: 3,
          heightY: 2,
          depthZ: 2,
          eyeStyle: 'cornea',
          irisHex: activeIrisHex,
          pupilHex: EYE_PUPIL_HEX,
          glintHex: EYE_GLINT_HEX,
          lidHex: EYE_LID_HEX,
          browHex: EYE_BROW_HEX,
          verticalSlit: true,
        });
        for (const s of [-1, 1]) {
          h.box(s * 5, EYE_Y_EVEN - 1, EYE_Z_CORNEA - 3, s * 5, EYE_Y_EVEN + 2, EYE_Z_CORNEA - 1, peltShade, 'fur');
        }
        h.box(-1, EYE_Y_EVEN, EYE_Z_CORNEA - 2, 1, EYE_Y_EVEN + 2, EYE_Z_CORNEA, peltShade, 'fur');
      });

      // 6. POWERFUL ARMS, SHATTERED SILVER SHACKLES + BROKEN CHAINS, BONE-PLATED RENDING CLAWS
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const shX = s * 13;
        const elX = s * 15;

        part(`arm_${side}_upper`, 'torso', [shX, 62, 2], [s < 0 ? -21 : 7, 44, -6], [s < 0 ? -7 : 21, 70, 9], 'fur', (h) => {
          h.sculptChain(
            [
              { x: shX - s * 3.0, y: 62.5, z: 2.0, rx: 4.8, ry: 4.6, rz: 4.8, p: 2.2 },
              { x: shX + s * 1.0, y: 55.0, z: 2.0, rx: 4.2, ry: 4.2, rz: 4.2, p: 2.2 },
              { x: elX, y: 46.5, z: 2.5, rx: 3.8, ry: 3.8, rz: 3.8, p: 2.2 },
            ],
            (x, y, z, nx, ny, nz) => (y >= 60 ? maneShade(x, y, z, nx, ny, nz) : peltShade(x, y, z, nx, ny, nz)),
            'fur',
          );
        });

        part(`arm_${side}_lower`, `arm_${side}_upper`, [elX, 46, 2], [elX - 9, 21, -5], [elX + 9, 50, 14], 'fur', (h) => {
          h.sculptChain(
            [
              { x: elX, y: 47.0, z: 2.5, rx: 3.8, ry: 3.8, rz: 3.8, p: 2.2 },
              { x: elX + s * 0.6, y: 38.5, z: 5.0, rx: 3.5, ry: 3.5, rz: 3.5, p: 2.2 },
              { x: elX + s * 0.6, y: 31.0, z: 7.2, rx: 3.2, ry: 2.9, rz: 3.2, p: 2.25 },
            ],
            peltShade,
            'fur',
          );
          // Shattered forged silver-iron shackle armband
          h.superEllipsoid(elX + s * 0.6, 37.0, 5.4, 4.4, 2.2, 4.4, 2.35, silverShade, 'forged_metal');
          // Thick 6-connected dangling broken iron chain links projecting clearly outward!
          h.sculptChain(
            [
              { x: elX + s * 4.4, y: 36.8, z: 5.4, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.2 },
              { x: elX + s * 5.8, y: 32.5, z: 5.6, rx: 1.5, ry: 1.8, rz: 1.5, p: 2.2 },
              { x: elX + s * 6.0, y: 28.0, z: 5.2, rx: 1.4, ry: 1.6, rz: 1.4, p: 2.2 },
            ],
            silverShade,
            'forged_metal',
          );
          // Tapered bone-plated dorsal claw gauntlet & 3 splayed dark-tipped rending claws
          h.superEllipsoid(elX + s * 0.6, 29.0, 8.2, 3.0, 2.2, 2.9, 2.3, TONES.charcoalShade, 'fur');
          h.box(elX - 1, 29, 9, elX + 2, 32, 11, boneShade, 'ashlar');
          for (const dx of [-2, 0, 2]) {
            const xTip = dx === 0 ? elX : elX + dx + (dx < 0 ? -1 : 1);
            h.box(elX + dx, 25, 10, elX + dx, 28, 12, boneShade, 'ashlar');
            h.box(xTip, 22, 11, xTip, 25, 12, (x, y, z) => ({
              color: y <= 23 ? TONES.charcoalShade(x, y, z) : TONES.boneShade(x, y, z),
              mat: 'ashlar',
            }), 'ashlar');
          }
        });
      }

      // 7. DIGITIGRADE ALPHA WOLF HIND LEGS & WIDE CLAWED PAWS (flush at y = 0..2)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const hipX = s * 7;

        part(`leg_${side}_upper`, 'pelvis', [hipX, 36, 0], [hipX - 6, 17, -10], [hipX + 6, 42, 10], 'fur', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 37.5, z: 0.2, rx: 5.0, ry: 4.6, rz: 4.9, p: 2.2 },
              { x: hipX, y: 28.8, z: 4.0, rx: 4.4, ry: 4.2, rz: 4.3, p: 2.2 },
              { x: hipX, y: 20.0, z: -4.2, rx: 3.5, ry: 3.4, rz: 3.5, p: 2.2 },
            ],
            peltShade,
            'fur',
          );
        });

        part(`leg_${side}_lower`, `leg_${side}_upper`, [hipX, 20, -4], [hipX - 5, 4, -9], [hipX + 5, 24, 7], 'fur', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 20.8, z: -4.2, rx: 3.4, ry: 3.3, rz: 3.4, p: 2.2 },
              { x: hipX, y: 12.6, z: -1.4, rx: 3.1, ry: 3.0, rz: 3.1, p: 2.2 },
              { x: hipX, y: 5.5, z: 1.5, rx: 3.1, ry: 2.8, rz: 3.1, p: 2.2 },
            ],
            (x, y, z, nx, ny, nz) => (y <= 10 ? maneShade(x, y, z, nx, ny, nz) : peltShade(x, y, z, nx, ny, nz)),
            'fur',
          );
        });

        part(`foot_${side}`, `leg_${side}_lower`, [hipX, 6, 1], [hipX - 6, 0, -4], [hipX + 6, 9, 11], 'fur', (h) => {
          h.sculptGroundedFoot({
            xHip: hipX,
            ankleY: 6.5,
            zAnkle: 1.5,
            zFoot: 2.8,
            footH: 2,
            footRx: 3.5,
            footRz: 4.6,
            style: 'claw',
            footShade: peltShade,
            soleShade: TONES.charcoalShade,
            clawShade: boneShade,
            footMat: 'fur',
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
  return buildWerewolfEliteRig(ASSET_ID, ctx);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildWerewolfEliteRig(ASSET_ID, id);
  }
  return buildWerewolfEliteRig(id || ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildWerewolfEliteRig(ASSET_ID, ctx);
}

const BASE_ENTRY = buildHostileBipedEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '满月霜鬃狼王',
  nameEn: 'Full-Moon Frostmane Werewolf Alpha',
  lore: '满月之夜统率深林雪隘狼群的魁梧霜鬃狼王，厚重银黑狼鬃披肩覆满宽阔胸背，旧日锁银镣铐崩断悬于双臂，琥珀金月瞳炽亮，锋利骨甲爪套与粗壮巨尾尽显凶悍。',
  category: 'creature',
  rigCategory: 'biped',
  sizeTier: 'large',
  speciesId: 'werewolf',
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
    level: 8,
    maxHp: 106,
    ac: 16,
    speed: 11.0,
    abilities: Object.freeze({ STR: 20, DEX: 17, CON: 18, INT: 11, WIS: 14, CHA: 13 }),
    actions: Object.freeze(['attack_pounce', 'attack_bite', 'roar']),
    xpReward: 490,
  }),
  tags: [
    'creature',
    'fauna',
    'werewolf',
    'elite',
    'biped',
    'deep_forest',
    'hills',
    'snow_pass',
    'grove',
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
