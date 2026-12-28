/**
 * @file src/content/packs/fauna/creature_families_hostiles/fam_lizardfolk_elite.js
 * Wave-CR-04 clean rebuild using `hostileBipedRigKit.js` (`0.024m/v`).
 *
 * Asset: `cfam_lizardfolk_marsh_hierarchy` (泽鳞部族精锐与酋长 / Lizardfolk Marsh Specialist and Chief)
 * Marsh Specialists and Sun-Crest Chieftain (~1.92m tall):
 * - Elongated reptilian skull and closed serrated fang jaw sculpted solid into `head`
 *   (no separate `jaw` bone), towering flared bone-and-amber dorsal head crest,
 *   sun-crest fan on `chief` + `broad_crest`, and Style A vertical-slit amber
 *   `eye_cornea` (ID 30) eyes framed by crisp `eyelid_skin` (ID 31) orbits.
 * - Role-distinct silhouettes across all 20 looks (`archer`, `heavy`, `mage`,
 *   `shaman`, `chief` x `base`/`broad_crest` x `null`/`reed_frill`): turtle-shell
 *   and bone war-pauldrons, carved reed-and-bone breastplate, feathered shaman mantle,
 *   amber spirit-shard runes (`emissive_rune`, strictly separate from `eye_cornea`).
 * - Muscular 2-segment aquatic finned tail (`tail_0`, `tail_1`), webbed splayed clawed
 *   feet grounded flush at `y = 0..2`, canonical detachable gear delegation.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  DEFAULT_HOSTILE_LIMITS,
  buildHostileBipedEntry,
  buildHostileBipedRig,
  computeForwardEyeSockets,
  createHostileExpressionSpec,
  evenLo,
  makeSegmentedShader,
  makeTone,
  sculptLizardfolkGearBuffers,
} from '../../shared/hostileBipedRigKit.js';

export const ASSET_ID = 'cfam_lizardfolk_marsh_hierarchy';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_hostiles';
export const VOXEL_SIZE = 0.024;
export const VOXEL_SIZE_M = VOXEL_SIZE;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'scale',
  'ashlar',
  'timber',
  'thatch',
  'fur',
  'feather',
  'brass',
  'emissive_rune',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['specialist', 'chief']);
const FORMS = Object.freeze(['base', 'broad_crest']);
const SPECIALTIES = Object.freeze(['archer', 'heavy', 'mage', 'shaman']);
const COATS = Object.freeze([null, 'reed_frill']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'lizardfolk',
  rank: 'chief',
  specialty: null,
  form: 'base',
  regional: null,
});

const EXPLICIT_LOOKS = [];
const ALL_COVERED_LOOKS = [];

for (const rank of RANKS) {
  const roles = rank === 'specialist' ? SPECIALTIES : [null];
  for (const specialty of roles) {
    for (const form of FORMS) {
      for (const regional of COATS) {
        const tuple = Object.freeze({
          familyId: 'lizardfolk',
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

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'lizardfolk',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'lizardfolk',
  speciesId: 'lizardfolk_stalker',
  assetId: ASSET_ID,
  voxelSizeMeters: VS,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  specialistRoles: SPECIALTIES,
  regionalCoats: COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'sleep',
  'hit_flinch',
  'stagger',
  'death',
  'attack_tail_sweep',
  'attack_bite',
  'roar',
  'swim',
  'prowl',
  'attack_charge',
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
]);

export const NIGHT_EYE_STYLE = Object.freeze({
  mode: 'luminous_iris_ring',
  ringHex: '#f5b82e',
  catchlightHex: '#fff4d2',
  maxPupilFillRatio: 0.62,
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.44,
  moodTint: Object.freeze([0.92, 0.76, 0.16]),
  nightEyeStyle: NIGHT_EYE_STYLE,
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

export const INTELLIGENCE_TIER = 'High';

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'lizardfolk_reptile',
  archetype: 'biped',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EMERGENT_ACTIONS = Object.freeze([
  'doze',
  'sleep',
  'dance',
  'flee_panic',
]);

const HEAD_PIVOT = Object.freeze([0, 64, 4]);
const HEAD_LO = Object.freeze([-14, 58, -8]);
const HEAD_HI = Object.freeze([14, 86, 24]);

// zCornea = 11 is odd relative to evenLo(HEAD_LO[2]) = -8 so [10, 11] share one LOD1 bin.
const EYE_SPEC = Object.freeze({
  xStartAbs: 3,
  yEven: 70,
  zCornea: 11,
  widthX: 3,
  heightY: 2,
  depthZ: 2,
});

const PAL = Object.freeze({
  irisHex: 0xf6bc30,
  pupilHex: 0x13110e,
  glintHex: 0xfff8de,
  lidHex: 0x223e31,
  browHex: 0x162b21,
  amberRune: 0xf0a624,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  ...EYE_SPEC,
  eyeStyle: 'cornea',
  irisHex: PAL.irisHex,
  eyelidHex: PAL.lidHex,
  pupilShape: 'VerticalSlit',
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createHostileExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#223e31',
  lashHex: '#122019',
  lipHex: '#1e3f33',
  backingHex: '#1a1412',
  eyeGlow01: 0.44,
  eyeGlowHex: '#f5b82e',
});
export const expressionSpec = EXPRESSION_SPEC;

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);
const BACK_AXIS = Object.freeze([0, 0, -1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: 1,
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L', 'foot_L']),
      at: Object.freeze([0, Number((-5 * VS).toFixed(5)), Number((2.5 * VS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
      bendSign: 1,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R', 'foot_R']),
      at: Object.freeze([0, Number((-5 * VS).toFixed(5)), Number((2.5 * VS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
      bendSign: 1,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([Number((1 * VS).toFixed(5)), Number((-12 * VS).toFixed(5)), Number((4 * VS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([Number((-1 * VS).toFixed(5)), Number((-12 * VS).toFixed(5)), Number((4 * VS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'back_high',
      bone: 'torso',
      at: Object.freeze([0, Number((14 * VS).toFixed(5)), Number((-8 * VS).toFixed(5))]),
      up: UP_AXIS,
      forward: BACK_AXIS,
    }),
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((4 * VS).toFixed(5)), Number((16 * VS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

export const MOTION_PROFILE = Object.freeze({
  topology: 'humanoid',
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'tail_whip',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_ACTIONS,
  idle: 'guard',
  strideHz: 1.24,
  sway: 0.064,
  lateral: 0.019,
  counter: 0.11,
  crestLag: 0.24,
  breathHz: 0.44,
  breath: 0.008,
  curiosity: 0.15,
  windup: 0.42,
  strike: 0.19,
  recovery: 0.48,
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([Number((1 * VS).toFixed(5)), Number((-12 * VS).toFixed(5)), Number((4 * VS).toFixed(5))]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([Number((-1 * VS).toFixed(5)), Number((-12 * VS).toFixed(5)), Number((4 * VS).toFixed(5))]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, Number((14 * VS).toFixed(5)), Number((-8 * VS).toFixed(5))]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, Number((12 * VS).toFixed(5)), Number((1 * VS).toFixed(5))]) }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.528, y: 0, z: -1.032 }),
  max: Object.freeze({ x: 0.528, y: 1.92, z: 0.576 }),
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

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'chief';
  const specialty = rank === 'specialist' && SPECIALTIES.includes(raw.specialty)
    ? raw.specialty
    : null;
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'reed_frill' ? 'reed_frill' : null;
  return { familyId: 'lizardfolk', rank, specialty, form, regional };
}

function makePalettes(isChief) {
  const lit = makeTone('scale', isChief ? 0x3b6756 : 0x456e4d, 0.018);
  const main = makeTone('scale', isChief ? 0x264b3f : 0x31563b, 0.020);
  const deep = makeTone('scale', 0x1a3a2f, 0.018);
  const bellyOchre = makeTone('scale', 0xa6ae6f, 0.018);
  const bellyShade = makeTone('scale', 0x7e8a4e, 0.016);
  const crestAmber = makeTone('scale', 0xa4a23b, 0.020);
  const crestMoss = makeTone('scale', 0x24472e, 0.018);
  const sinew = makeTone('fur', 0x674c2e, 0.020);
  const hideDark = makeTone('fur', 0x3b2d1e, 0.020);
  const bone = makeTone('plaster', 0xe2d9c2, 0.014);
  const shellDark = makeTone('ashlar', 0x384732, 0.018);
  const shellRim = makeTone('ashlar', 0x7c7448, 0.018);
  const reedGreen = makeTone('thatch', 0x486d33, 0.020);
  const reedDry = makeTone('thatch', 0x8e8048, 0.020);
  const featherRed = makeTone('feather', 0x963a28, 0.020);
  const featherTeal = makeTone('feather', 0x2a766d, 0.020);
  const brass = makeTone('metal', 0xc99234, 0.016);
  const wood = makeTone('timber', 0x5c4429, 0.020);

  const skin = makeSegmentedShader({
    lit,
    main,
    shade: deep,
    accent: crestMoss,
    litThreshold: 0.36,
    shadeThreshold: -0.26,
    mat: 'scale',
  });
  const body = (x, y, z, nx = 0, ny = 0, nz = 0) => {
    if (nz >= 0.42 && Math.abs(x) <= 5.4 && y <= 58) {
      const band = Math.floor(y) % 3 === 0 ? bellyShade : bellyOchre;
      return { color: band(x, y, z), mat: 'scale' };
    }
    if (nz <= -0.45 || Math.floor(y + Math.abs(x) * 0.5) % 6 === 0) {
      return { color: deep(x, y, z), mat: 'scale' };
    }
    return skin(x, y, z, nx, ny, nz);
  };
  const belly = (x, y, z) => ({
    color: (Math.floor(y) % 3 === 0 ? bellyShade : bellyOchre)(x, y, z),
    mat: 'scale',
  });
  const belt = (x, y, z, _nx = 0, ny = 0) => (ny > 0.3 ? sinew : hideDark)(x, y, z);
  const shell = (x, y, z, nx = 0, ny = 0) => (Math.abs(nx) > 0.72 || ny > 0.65 ? shellRim : shellDark)(x, y, z);
  const reed = (x, y, z) => ((Math.round(x + y) & 1) === 0 ? reedGreen : reedDry)(x, y, z);

  return {
    skin,
    body,
    belly,
    belt,
    shell,
    reed,
    deep,
    main,
    crestAmber,
    crestMoss,
    bone,
    sinew,
    hideDark,
    featherRed,
    featherTeal,
    brass,
    wood,
  };
}

function animateLizardfolkElite(handle, t, clip, actionT) {
  const tail0 = handle.joints.tail_0;
  const tail1 = handle.joints.tail_1;
  const torso = handle.joints.torso;
  const armLU = handle.joints.arm_L_upper;
  const armRU = handle.joints.arm_R_upper;
  const armLL = handle.joints.arm_L_lower;
  const armRL = handle.joints.arm_R_lower;

  if (clip === 'swim') {
    const wave = Math.sin(t * 5.8);
    if (torso) torso.rotation.x = 0.22;
    if (tail0) tail0.rotation.y = 0.30 * wave;
    if (tail1) tail1.rotation.y = 0.42 * Math.sin(t * 5.8 - 0.7);
    if (armLU) armLU.rotation.x = 0.26 + 0.16 * wave;
    if (armRU) armRU.rotation.x = 0.26 - 0.16 * wave;
  } else if (clip === 'attack_tail_sweep') {
    const sweep = Math.sin(actionT * 6.8);
    if (tail0) tail0.rotation.y = 0.40 * sweep;
    if (tail1) tail1.rotation.y = 0.46 * Math.sin(actionT * 6.8 - 0.5);
  } else if (clip === 'attack' || clip === 'attack_claw_r' || clip === 'attack_claw_l') {
    const swing = Math.sin(actionT * 5.4);
    if (armRU) armRU.rotation.x = -0.88 + 0.50 * swing;
    if (armRL) armRL.rotation.x = -0.44;
    if (armLU) armLU.rotation.x = -0.50 - 0.28 * swing;
    if (armLL) armLL.rotation.x = -0.34;
  } else if (clip === 'prowl') {
    if (torso) torso.rotation.x = 0.16;
    if (tail0) tail0.rotation.y = 0.15 * Math.sin(t * 2.6);
    if (tail1) tail1.rotation.y = 0.20 * Math.sin(t * 2.6 - 0.6);
  }
}

export function buildVisual(ctx = {}) {
  const look = normalizeLook(ctx.look);
  const { rank, specialty, form, regional } = look;
  const isChief = rank === 'chief';
  const isBroadCrest = form === 'broad_crest';
  const hasReedFrill = regional === 'reed_frill';
  const isSunCrest = isChief && isBroadCrest;
  const isSpineFrill = rank === 'specialist' && specialty === 'shaman' && hasReedFrill;

  const P = makePalettes(isChief);
  const headLoZEven = evenLo(HEAD_LO[2]);
  const zCornea = (EYE_SPEC.zCornea - headLoZEven) % 2 === 1 ? EYE_SPEC.zCornea : EYE_SPEC.zCornea + 1;
  const bulk = isChief || specialty === 'heavy' ? 1.09 : specialty === 'archer' ? 0.94 : 1.0;

  const handle = buildHostileBipedRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: DEFAULT_HOSTILE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    socketSpecs: SOCKET_SPECS,
    extraAnimate: animateLizardfolkElite,
    sculpt(part) {
      // 1. Pelvis: broad reptilian hip basin & role-specific belt/tassets
      part('pelvis', 'root', [0, 34, 0], [-15, 22, -10], [15, 42, 11], 'scale', (h) => {
        h.superEllipsoid(0, 34, 0, 8.6 * bulk, 5.2, 6.0, 2.25, P.body, 'scale');
        h.superEllipsoid(0, 39, 0.2, 6.8 * bulk, 4.0, 5.2, 2.2, P.body, 'scale');
        h.ellipsoid(0, 33, -6.4, 5.0, 4.4, 4.8, P.deep, 'scale');
        for (const s of [-1, 1]) {
          h.ellipsoid(s * 6.8, 32.5, 0, 4.3, 4.3, 4.3, P.skin, 'scale');
        }
        h.superEllipsoid(0, 36.2, 0.2, 9.4 * bulk, 1.9, 6.7, 2.4, P.belt, 'fur');
        h.superEllipsoid(0, 36.2, 7.0, 2.8, 2.0, 1.3, 2.3, P.bone, 'fur');
        for (let y = 25; y <= 35; y += 1) {
          const hw = 4.8 - Math.max(0, 30 - y) * 0.45;
          const curve = Math.cos(((y - 30) / 6) * 0.7) * 0.85;
          for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x += 1) {
            if (Math.abs(x) > hw) continue;
            const c = Math.abs(x) <= 1 ? P.sinew : P.hideDark;
            h.point(x, y, 5.7 + curve, c, 'fur');
            h.point(x, y, 4.8 + curve, c, 'fur');
            if (y >= 27) h.point(x, y, -5.6 - curve * 0.8, P.hideDark, 'fur');
          }
        }
        if (isChief) {
          // Trophy bone jaw-buckle & layered turtle-shell hip tassets (welded for LOD1!)
          h.sculptChain(
            [
              { x: -1.8, y: 36.2, z: 6.2, rx: 1.5, ry: 1.5, rz: 1.5 },
              { x: -4.2, y: 38.2, z: 7.4, rx: 1.15, ry: 1.15, rz: 1.15 },
            ],
            P.bone,
            'fur',
          );
          h.sculptChain(
            [
              { x: 1.8, y: 36.2, z: 6.2, rx: 1.5, ry: 1.5, rz: 1.5 },
              { x: 4.2, y: 38.2, z: 7.4, rx: 1.15, ry: 1.15, rz: 1.15 },
            ],
            P.bone,
            'fur',
          );
          for (const s of [-1, 1]) {
            h.superEllipsoid(s * 9.8, 33, 0, 2.2, 4.0, 4.6, 2.35, P.shell, 'fur');
            h.box(s * 11, 32, -1, s * 11, 34, 1, P.brass, 'fur');
          }
        } else if (specialty === 'heavy') {
          h.superEllipsoid(0, 32.5, 7.0, 5.6, 4.2, 1.8, 2.4, P.shell, 'fur');
          for (const s of [-1, 1]) {
            h.superEllipsoid(s * 9.6, 33, 0, 2.2, 3.8, 4.4, 2.35, P.shell, 'fur');
          }
        } else if (specialty === 'archer') {
          h.superEllipsoid(8.8, 33.5, 0, 2.4, 3.6, 3.2, 2.4, P.reed, 'thatch');
          h.box(8, 37, -1, 10, 38, 1, P.bone, 'fur');
        } else if (specialty === 'mage') {
          for (const sx of [-7.0, 7.0]) {
            h.superEllipsoid(sx, 33.5, 4.0, 1.8, 2.2, 1.6, 2.2, P.bone, 'fur');
            h.box(Math.round(sx), 33, 5, Math.round(sx), 34, 6, PAL.amberRune, 'emissive_rune');
          }
        } else if (specialty === 'shaman') {
          for (const sx of [-7.5, -4.5, 4.5, 7.5]) {
            h.sculptChain(
              [
                { x: sx, y: 35.5, z: 4.4, rx: 1.1, ry: 1.1, rz: 1.1 },
                { x: sx, y: 29.5, z: 5.2, rx: 0.9, ry: 0.9, rz: 0.9 },
              ],
              P.bone,
              'fur',
            );
          }
        }
        if (hasReedFrill) {
          for (const s of [-1, 1]) {
            for (const zOff of [-3, 0, 3]) {
              h.sculptChain(
                [
                  { x: s * 7.6, y: 35.5, z: zOff, rx: 1.35, ry: 1.35, rz: 1.35 },
                  { x: s * 11.4, y: 29.5, z: zOff - 1.0, rx: 1.0, ry: 1.0, rz: 1.0 },
                ],
                P.reed,
                'thatch',
              );
            }
          }
        }
      });

      // 2. Tail 0: heavy alpha/elite crocodilian tail base
      part('tail_0', 'pelvis', [0, 33, -6], [-9, 22, -24], [9, 43, -2], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 33, z: -6, rx: 5.0 * bulk, ry: 4.6 * bulk, rz: 4.8, p: 2.1 },
            { x: 0, y: 29.5, z: -13.5, rx: 4.2 * bulk, ry: 4.0 * bulk, rz: 4.2, p: 2.1 },
            { x: 0, y: 26.5, z: -21, rx: 3.6, ry: 3.6, rz: 3.6, p: 2.1 },
          ],
          (x, y, z, nx, ny, nz) => (ny < -0.45 ? P.belly(x, y, z) : P.skin(x, y, z, nx, ny, nz)),
          'scale',
        );
        for (let z = -8; z >= -20; z -= 3) {
          const yTop = Math.round(37 - ((-z - 8) / 12) * 6.5);
          const finH = isChief || isBroadCrest ? 4 : specialty === 'heavy' ? 3 : 2;
          h.sculptChain(
            [
              { x: 0, y: yTop - 1, z, rx: 0.9, ry: 0.9, rz: 1.0 },
              { x: 0, y: yTop + finH, z: z - 0.8, rx: 0.6, ry: 0.65, rz: 0.65 },
            ],
            isChief || isBroadCrest ? P.crestAmber : P.crestMoss,
            'scale',
          );
        }
      });

      // 3. Tail 1: tapered finned rudder tail (+ serrated bone tail blade on Sun-Crest Chieftain)
      part('tail_1', 'tail_0', [0, 26.5, -21], [-6, 17, -43], [6, 36, -17], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 26.5, z: -21, rx: 3.6, ry: 3.6, rz: 3.6, p: 2.1 },
            { x: 0, y: 23.5, z: -30, rx: 2.5, ry: 3.3, rz: 2.7, p: 2.1 },
            { x: 0, y: 22.0, z: -39, rx: 1.25, ry: 2.9, rz: 1.9, p: 2.1 },
          ],
          (x, y, z, nx, ny, nz) => (ny < -0.5 ? P.belly(x, y, z) : P.deep(x, y, z)),
          'scale',
        );
        for (let z = -23; z >= -39; z -= 2) {
          const finH = isSunCrest ? (z > -34 ? 5 : 4) : (z > -33 ? 3 : 2);
          const yBase = Math.round(28 - ((-z - 23) / 16) * 4);
          h.box(0, yBase - 1, z - 1, 0, yBase + finH, z, isSunCrest && z <= -32 ? P.bone : P.crestAmber, isSunCrest && z <= -32 ? 'ashlar' : 'scale');
        }
        if (isSunCrest) {
          h.sculptChain(
            [
              { x: 0, y: 22.5, z: -37, rx: 1.4, ry: 2.8, rz: 1.8 },
              { x: 0, y: 25.0, z: -42, rx: 0.75, ry: 1.6, rz: 1.0 },
            ],
            P.bone,
            'ashlar',
          );
        }
      });

      // 4. Torso: broad hierarchy chest, carved reed-and-bone tribal breastplate, role mantles & amber runes
      part('torso', 'pelvis', [0, 39, 0], [-20, 34, -15], [20, 68, 14], 'scale', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 39.5,
          waistY: 44.5,
          chestY: 53.0,
          shoulderY: 58.8,
          zPelvis: 0,
          zWaist: 0.4,
          zChest: 1.2,
          zShoulder: 0.8,
          rPelvis: [6.8 * bulk, 4.3, 5.0],
          rWaist: [5.6 * bulk, 3.8, 4.4],
          rChest: [9.5 * bulk, 5.9, 6.0],
          rShoulder: [11.4 * bulk, 4.0, 5.0],
          shadeFn: P.body,
          mat: 'scale',
        });
        for (const s of [-1, 1]) {
          h.ellipsoid(s * 12.2, 56.2, 1, 4.5, 4.5, 4.5, P.skin, 'scale');
        }
        for (let y = 41; y <= 56; y += 3) {
          h.superEllipsoid(0, y, 5.6, 4.8, 1.2, 1.4, 2.4, P.belly, 'scale');
        }
        for (let y = 40; y <= 59; y += 3) {
          const depth = isChief ? 4.0 : isBroadCrest || specialty === 'heavy' ? 3.2 : 1.8;
          h.sculptChain(
            [
              { x: 0, y, z: -4.4, rx: 0.95, ry: 0.9, rz: 1.0 },
              { x: 0, y: y + 0.8, z: -5.4 - depth, rx: 0.6, ry: 0.65, rz: 0.7 },
            ],
            isChief || isBroadCrest ? P.crestAmber : P.crestMoss,
            'scale',
          );
        }

        if (specialty === 'archer') {
          h.sculptChain(
            [
              { x: -9.0, y: 58, z: 4.0, rx: 1.2, ry: 1.2, rz: 1.2 },
              { x: 7.0, y: 41, z: 4.8, rx: 1.2, ry: 1.2, rz: 1.2 },
            ],
            P.belt,
            'fur',
          );
          h.sculptChain(
            [
              { x: -3.0, y: 43, z: -5.4, rx: 2.8, ry: 2.6, rz: 2.6 },
              { x: 5.0, y: 58, z: -7.8, rx: 2.8, ry: 2.6, rz: 2.6 },
            ],
            P.reed,
            'thatch',
          );
          h.sculptChain(
            [
              { x: 4.5, y: 57, z: -8.0, rx: 1.0, ry: 1.0, rz: 1.0 },
              { x: 7.2, y: 63.5, z: -9.5, rx: 0.9, ry: 0.9, rz: 0.9 },
            ],
            P.featherRed,
            'feather',
          );
        } else if (specialty === 'heavy') {
          h.superEllipsoid(0, 52, 2.0, 10.8, 6.8, 7.6, 2.3, P.shell, 'ashlar');
          h.superEllipsoid(0, 51.5, 7.6, 6.6, 5.2, 2.0, 2.4, P.bone, 'ashlar');
          for (const s of [-1, 1]) {
            for (const py of [47, 53]) {
              h.superEllipsoid(s * 4.6, py, -4.5, 2.2, 2.4, 2.6, 2.3, P.bone, 'ashlar');
            }
          }
        } else if (specialty === 'mage') {
          for (const [mx, my, mz] of [[-4, 54, 7], [0, 51, 8], [4, 54, 7], [-3, 46, 6], [3, 46, 6]]) {
            h.box(mx - 1, my - 1, mz - 1, mx + 1, my + 1, mz + 1, PAL.amberRune, 'emissive_rune');
          }
          h.sculptChain(
            [
              { x: -8.5, y: 57.5, z: 3.8, rx: 1.6, ry: 1.5, rz: 1.5 },
              { x: 0, y: 55.2, z: 6.8, rx: 1.8, ry: 1.6, rz: 1.5 },
              { x: 8.5, y: 57.5, z: 3.8, rx: 1.6, ry: 1.5, rz: 1.5 },
            ],
            P.bone,
            'ashlar',
          );
        } else if (specialty === 'shaman') {
          h.sculptChain(
            [
              { x: -13.0, y: 57.5, z: -0.8, rx: 3.4, ry: 3.0, rz: 5.0 },
              { x: 0, y: 60.0, z: -2.4, rx: 4.4, ry: 3.6, rz: 6.0 },
              { x: 13.0, y: 57.5, z: -0.8, rx: 3.4, ry: 3.0, rz: 5.0 },
            ],
            P.featherTeal,
            'feather',
          );
          h.sculptChain(
            [
              { x: 0, y: 50, z: -5.4, rx: 1.5, ry: 1.5, rz: 1.6 },
              { x: 0, y: 65, z: -8.4, rx: 1.35, ry: 1.35, rz: 1.35 },
            ],
            P.belt,
            'fur',
          );
          h.sculptChain(
            [
              { x: -6.5, y: 63, z: -8.4, rx: 1.25, ry: 1.25, rz: 1.25 },
              { x: 6.5, y: 63, z: -8.4, rx: 1.25, ry: 1.25, rz: 1.25 },
            ],
            P.bone,
            'ashlar',
          );
          h.box(-7, 56, -9, -5, 63, -7, P.featherRed, 'feather');
          h.box(5, 56, -9, 7, 63, -7, P.featherRed, 'feather');
          h.box(-1, 52, 6, 1, 54, 8, PAL.amberRune, 'emissive_rune');
        } else if (isChief) {
          h.superEllipsoid(0, 52.0, 6.4, 5.8, 3.8, 2.0, 2.4, P.shell, 'ashlar');
          h.superEllipsoid(0, 52.0, 8.0, 2.4, 2.4, 1.3, 2.2, P.brass, 'ashlar');
          h.sculptChain(
            [
              { x: -13.6, y: 58.5, z: -0.5, rx: 3.6, ry: 3.0, rz: 5.2 },
              { x: 0, y: 60.8, z: -2.2, rx: 4.8, ry: 3.4, rz: 6.2 },
              { x: 13.6, y: 58.5, z: -0.5, rx: 3.6, ry: 3.0, rz: 5.2 },
            ],
            P.bone,
            'ashlar',
          );
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 11.2, y: 59.5, z: -1.0, rx: 1.5, ry: 1.5, rz: 1.5 },
                { x: s * 16.5, y: 65.2, z: -2.6, rx: 1.15, ry: 1.15, rz: 1.15 },
              ],
              P.bone,
              'ashlar',
            );
            h.sculptChain(
              [
                { x: s * 8.2, y: 58.5, z: 3.4, rx: 1.25, ry: 1.25, rz: 1.25 },
                { x: s * 3.0, y: 52.5, z: 7.0, rx: 1.15, ry: 1.15, rz: 1.15 },
              ],
              P.reed,
              'ashlar',
            );
          }
        }

        if (hasReedFrill) {
          for (const s of [-1, 1]) {
            for (const zOff of [-2, 1]) {
              h.sculptChain(
                [
                  { x: s * 8.8, y: 58.0, z: zOff, rx: 1.6, ry: 1.6, rz: 1.5 },
                  { x: s * 14.8, y: 59.8, z: zOff - 1.2, rx: 1.3, ry: 1.3, rz: 1.25 },
                  { x: s * 17.2, y: 55.2, z: zOff - 1.8, rx: 1.1, ry: 1.15, rz: 1.1 },
                ],
                P.reed,
                'thatch',
              );
            }
          }
          for (const rx of [-5, 0, 5]) {
            h.sculptChain(
              [
                { x: rx, y: 57.5, z: -3.6, rx: 1.5, ry: 1.5, rz: 1.4 },
                { x: rx, y: 49.0, z: -7.2, rx: 1.3, ry: 1.3, rz: 1.25 },
              ],
              P.reed,
              'thatch',
            );
          }
        }
      });

      // 5. Neck: thick alpha reptilian neck with throat dewlap & optional spiny shaman frill
      part('neck', 'torso', [0, 59, 2], [-12, 54, -9], [12, 69, 12], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 58.5, z: 1.5, rx: 5.0, ry: 4.3, rz: 5.0, p: 2.1 },
            { x: 0, y: 62.5, z: 3.0, rx: 4.6, ry: 4.1, rz: 4.6, p: 2.1 },
            { x: 0, y: 65.5, z: 4.0, rx: 4.8, ry: 4.1, rz: 4.8, p: 2.1 },
          ],
          P.skin,
          'scale',
        );
        h.sculptChain(
          [
            { x: 0, y: 59.5, z: 6.0, rx: 1.9, ry: 2.3, rz: 1.9 },
            { x: 0, y: 63.5, z: 6.6, rx: 1.6, ry: 2.1, rz: 1.7 },
          ],
          P.belly,
          'scale',
        );
        for (const ny of [59, 62, 65]) {
          h.sculptChain(
            [
              { x: 0, y: ny, z: -0.6, rx: 1.4, ry: 1.35, rz: 1.35 },
              { x: 0, y: ny + 0.6, z: isChief || isBroadCrest ? -6.2 : -3.4, rx: 1.15, ry: 1.15, rz: 1.15 },
            ],
            isChief || isBroadCrest ? P.crestAmber : P.crestMoss,
            'scale',
          );
        }
        if (hasReedFrill) {
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 3.0, y: 63.2, z: 2.0, rx: 1.5, ry: 1.45, rz: 1.45 },
                { x: s * 8.6, y: 65.0, z: -0.8, rx: 1.25, ry: 1.25, rz: 1.25 },
              ],
              P.reed,
              'thatch',
            );
          }
        }
        if (isSpineFrill) {
          for (const s of [-1, 1]) {
            for (const [fy, fz] of [[66, -1.5], [62, -3.5], [58, -4.5]]) {
              h.sculptChain(
                [
                  { x: s * 3.2, y: fy - 1, z: 1.5, rx: 1.4, ry: 1.35, rz: 1.35 },
                  { x: s * 9.8, y: fy + 1.8, z: fz, rx: 1.15, ry: 1.15, rz: 1.15 },
                ],
                P.crestAmber,
                'scale',
              );
              h.box(s * 10, fy + 1, Math.round(fz), s * 11, fy + 2, Math.round(fz) + 1, P.bone, 'ashlar');
            }
          }
        }
      });

      // 6. Head: elongated reptilian skull, solid jaw (NO jaw bone!), towering bone-and-amber crests & Style A eyes
      part('head', 'neck', HEAD_PIVOT, HEAD_LO, HEAD_HI, 'scale', (h) => {
        h.ellipsoid(0, 64.5, 4.0, 5.0, 4.5, 5.0, P.skin, 'scale');
        h.superEllipsoid(0, 70.0, 4.2, 7.4, 5.9, 7.4, 2.15, P.skin, 'scale');
        h.superEllipsoid(0, 66.2, 5.4, 6.6, 3.3, 6.0, 2.25, P.deep, 'scale');
        h.sculptChain(
          [
            { x: 0, y: 67.2, z: 9.0, rx: 5.5, ry: 3.1, rz: 4.0, p: 2.2 },
            { x: 0, y: 66.6, z: 14.5, rx: 4.3, ry: 2.6, rz: 3.6, p: 2.2 },
            { x: 0, y: 66.2, z: 19.8, rx: 3.2, ry: 2.1, rz: 2.8, p: 2.2 },
          ],
          (x, y, z, nx, ny, nz) => (y <= 64.8 ? P.belly(x, y, z) : P.skin(x, y, z, nx, ny, nz)),
          'scale',
        );
        for (const s of [-1, 1]) {
          h.box(s * 3, 66, 13, s * 4, 66, 18, 0x16221b, 'scale');
          h.point(s * 4, 65, 13, P.bone, 'ashlar');
          h.point(s * 4, 66, 15, P.bone, 'ashlar');
          h.point(s * 3, 65, 17, P.bone, 'ashlar');
          h.point(s * 3, 66, 19, P.bone, 'ashlar');
          h.point(s * 2, 68, 20, P.crestMoss, 'scale');
          h.point(s * 2, 68, 21, 0x16201a, 'scale');
          h.sculptChain(
            [
              { x: s * 2.5, y: 73.2, z: 11.2, rx: 1.5, ry: 1.1, rz: 1.4 },
              { x: s * 6.0, y: 73.6, z: 8.6, rx: 1.6, ry: 1.2, rz: 1.5 },
              { x: s * 6.6, y: 72.0, z: 4.5, rx: 1.4, ry: 1.1, rz: 1.4 },
            ],
            P.crestMoss,
            'scale',
          );
        }

        // Broad crest / base crest
        if (isBroadCrest) {
          for (const [a, b] of [
            [[0, 75, 10], [0, 79, 8]],
            [[0, 75, 6], [0, 82, 3]],
            [[0, 74, 2], [0, 81, -2]],
            [[0, 70, -1], [0, 76, -6]],
          ]) {
            h.sculptChain(
              [
                { x: a[0], y: a[1], z: a[2], rx: 1.0, ry: 1.2, rz: 1.6 },
                { x: b[0], y: b[1], z: b[2], rx: 0.7, ry: 0.9, rz: 1.1 },
              ],
              P.crestAmber,
              'scale',
            );
          }
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 6.8, y: 69.5, z: 4.5, rx: 1.6, ry: 1.6, rz: 1.6 },
                { x: s * 10.6, y: 70.5, z: 0.5, rx: 1.2, ry: 1.3, rz: 1.2 },
                { x: s * 11.2, y: 68.5, z: -3.2, rx: 0.85, ry: 0.95, rz: 0.9 },
              ],
              P.crestAmber,
              'scale',
            );
          }
        } else if (!isChief) {
          for (const cz of [8, 4, 0, -2]) {
            h.sculptChain(
              [
                { x: 0, y: 73.2, z: cz + 1, rx: 1.25, ry: 1.25, rz: 1.25 },
                { x: 0, y: cz === 4 ? 78 : 76.5, z: cz, rx: 0.9, ry: 0.95, rz: 0.95 },
              ],
              P.crestMoss,
              'scale',
            );
          }
        }

        // Role & Rank 3D Headgear
        if (specialty === 'archer') {
          h.superEllipsoid(0, 74.8, 2.8, 7.8, 3.0, 7.8, 2.2, P.reed, 'thatch');
        } else if (specialty === 'heavy') {
          h.superEllipsoid(0, 74.8, 3.5, 8.2, 3.8, 8.2, 2.25, P.shell, 'ashlar');
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 4.8, y: 74.2, z: 6.5, rx: 1.7, ry: 1.7, rz: 1.7 },
                { x: s * 8.4, y: 78.8, z: 8.2, rx: 1.25, ry: 1.25, rz: 1.25 },
              ],
              P.bone,
              'ashlar',
            );
          }
        } else if (specialty === 'mage') {
          h.superEllipsoid(0, 75.0, 4.2, 7.6, 1.5, 7.6, 2.3, P.bone, 'ashlar');
          h.box(-1, 75, 11, 1, 79, 13, PAL.amberRune, 'emissive_rune');
        } else if (specialty === 'shaman') {
          h.superEllipsoid(0, 75.6, 4.8, 7.0, 3.2, 6.8, 2.2, P.bone, 'ashlar');
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 4.6, y: 74.5, z: 4.5, rx: 2.0, ry: 2.0, rz: 2.0 },
                { x: s * 9.2, y: 78.8, z: 2.5, rx: 1.5, ry: 1.5, rz: 1.5 },
                { x: s * 11.2, y: 82.8, z: 4.2, rx: 1.2, ry: 1.2, rz: 1.2 },
              ],
              P.bone,
              'ashlar',
            );
          }
          h.sculptChain(
            [
              { x: 0, y: 74.5, z: 2.0, rx: 1.8, ry: 1.8, rz: 1.8 },
              { x: 0, y: 82.8, z: -2.8, rx: 1.3, ry: 1.3, rz: 1.3 },
            ],
            P.featherRed,
            'feather',
          );
          if (isSpineFrill) {
            h.box(-1, 76, 11, 1, 79, 13, PAL.amberRune, 'emissive_rune');
          }
        } else if (isChief) {
          // Towering flared bone-and-amber dorsal head crest (exact ~1.92m on chief/base!)
          for (const [a, b] of [
            [[0, 73.5, 8.5], [0, 79.0, 7.5]],
            [[0, 73.5, 5], [0, 79.0, 3]],
            [[0, 72.5, 1], [0, 78.5, -2.5]],
            [[0, 70.0, -1.5], [0, 76.0, -5.5]],
          ]) {
            h.sculptChain(
              [
                { x: a[0], y: a[1], z: a[2], rx: 1.4, ry: 1.4, rz: 1.6 },
                { x: b[0], y: b[1], z: b[2], rx: 1.15, ry: 1.15, rz: 1.25 },
              ],
              P.crestAmber,
              'scale',
            );
          }
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 4.2, y: 73.5, z: 4.5, rx: 2.0, ry: 1.9, rz: 2.0 },
                { x: s * 8.6, y: 77.0, z: 2.2, rx: 1.5, ry: 1.45, rz: 1.5 },
                { x: s * 10.6, y: 78.2, z: -0.2, rx: 1.25, ry: 1.25, rz: 1.25 },
              ],
              P.bone,
              'scale',
            );
          }
          if (isSunCrest) {
            // Flared radial sun-crest fan crowning the Chieftain
            for (const [dx, dy, dz] of [[-8.5, 81.2, 2.5], [-4.5, 83.6, 4], [0, 84.2, 5], [4.5, 83.6, 4], [8.5, 81.2, 2.5]]) {
              h.sculptChain(
                [
                  { x: dx * 0.25, y: 73.5, z: 4.5, rx: 1.5, ry: 1.5, rz: 1.5 },
                  { x: dx, y: dy, z: dz, rx: 1.15, ry: 1.2, rz: 1.2 },
                ],
                P.brass,
                'brass',
              );
            }
            h.box(-1, 75, 10, 1, 78, 12, PAL.amberRune, 'emissive_rune');
          }
        }

        if (hasReedFrill) {
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 4.2, y: 68.5, z: 3.2, rx: 1.5, ry: 1.5, rz: 1.5 },
                { x: s * 10.0, y: 70.8, z: -1.6, rx: 1.2, ry: 1.2, rz: 1.2 },
              ],
              P.reed,
              'thatch',
            );
          }
        }

        // Style A recessed forward vertical-slit amber eyes (placed last!)
        h.placeForwardEyePair({
          xStartAbs: EYE_SPEC.xStartAbs,
          yEven: EYE_SPEC.yEven,
          zCornea,
          widthX: EYE_SPEC.widthX,
          heightY: EYE_SPEC.heightY,
          depthZ: EYE_SPEC.depthZ,
          eyeStyle: 'cornea',
          irisHex: PAL.irisHex,
          pupilHex: PAL.pupilHex,
          glintHex: PAL.glintHex,
          lidHex: PAL.lidHex,
          browHex: PAL.browHex,
          verticalSlit: true,
        });
      });

      // 7-14. Paired arms, legs & webbed clawed feet
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';

        part(
          `arm_${side}_upper`,
          'torso',
          [s * 12.2, 56, 1],
          [s < 0 ? -21 : 6, 39, -7],
          [s < 0 ? -6 : 21, 64, 9],
          'scale',
          (h) => {
            h.sculptChain(
              [
                { x: s * 12.2, y: 56.5, z: 1.0, rx: 4.0 * bulk, ry: 4.0 * bulk, rz: 4.0 * bulk, p: 2.1 },
                { x: s * 14.0, y: 50.0, z: 1.6, rx: 3.5 * bulk, ry: 3.5, rz: 3.5, p: 2.1 },
                { x: s * 15.0, y: 44.0, z: 2.2, rx: 3.5, ry: 3.5, rz: 3.5, p: 2.1 },
              ],
              P.skin,
              'scale',
            );
            if (specialty === 'heavy') {
              h.superEllipsoid(s * 14.5, 56.5, 1.0, 4.8, 3.6, 5.0, 2.25, P.shell, 'ashlar');
              h.sculptChain(
                [
                  { x: s * 14.5, y: 57.5, z: 1.0, rx: 1.35, ry: 1.35, rz: 1.35 },
                  { x: s * 18.4, y: 61.5, z: 1.0, rx: 0.95, ry: 0.95, rz: 0.95 },
                ],
                P.bone,
                'ashlar',
              );
            } else if (isChief) {
              h.superEllipsoid(s * 14.5, 56.5, 1.0, 5.0, 3.8, 5.2, 2.25, P.bone, 'ashlar');
              h.sculptChain(
                [
                  { x: s * 14.5, y: 57.8, z: 0.5, rx: 1.35, ry: 1.35, rz: 1.35 },
                  { x: s * 18.6, y: 62.0, z: -0.5, rx: 0.95, ry: 0.95, rz: 0.95 },
                ],
                P.brass,
                'ashlar',
              );
            } else if (specialty === 'shaman') {
              h.ellipsoid(s * 14.0, 51.0, 1.6, 3.9, 1.8, 3.9, P.bone, 'ashlar');
              h.box(s * 17, 48, -2, s * 18, 51, 1, P.featherRed, 'ashlar');
            } else if (specialty === 'mage') {
              h.ellipsoid(s * 14.0, 51.0, 1.6, 3.9, 1.8, 3.9, P.bone, 'ashlar');
            } else {
              h.ellipsoid(s * 14.0, 50.5, 1.6, 3.8, 1.5, 3.8, P.belt, 'scale');
            }
            if (hasReedFrill) {
              h.sculptChain(
                [
                  { x: s * 11.4, y: 56.2, z: -0.2, rx: 1.55, ry: 1.5, rz: 1.5 },
                  { x: s * 16.5, y: 57.5, z: -2.8, rx: 1.25, ry: 1.25, rz: 1.25 },
                ],
                P.reed,
                'thatch',
              );
            }
          },
        );

        const armLoZ = (isSunCrest || isSpineFrill) && s > 0 ? -12 : -4;
        const armHiZ = (isSunCrest || isSpineFrill) && s > 0 ? 29 : 11;
        part(
          `arm_${side}_lower`,
          `arm_${side}_upper`,
          [s * 15, 44, 2],
          [s < 0 ? -22 : 9, 27, armLoZ],
          [s < 0 ? -9 : 22, 49, armHiZ],
          'scale',
          (h) => {
            h.sculptChain(
              [
                { x: s * 15.0, y: 44.0, z: 2.2, rx: 3.4, ry: 3.4, rz: 3.4, p: 2.1 },
                { x: s * 15.6, y: 37.5, z: 4.0, rx: 3.1, ry: 3.1, rz: 3.1, p: 2.1 },
                { x: s * 16.0, y: 32.0, z: 5.5, rx: 3.2, ry: 2.7, rz: 3.1, p: 2.1 },
              ],
              P.skin,
              'scale',
            );
            if (specialty === 'heavy' || isChief) {
              h.superEllipsoid(s * 15.6, 38.0, 3.8, 3.6, 3.4, 3.6, 2.3, P.shell, 'scale');
            } else if (specialty === 'archer' && s < 0) {
              h.superEllipsoid(-15.6, 38.0, 3.8, 3.8, 3.8, 3.6, 2.35, P.belt, 'scale');
            } else {
              h.ellipsoid(s * 15.6, 37.0, 4.0, 3.4, 1.8, 3.4, P.belt, 'scale');
            }
            h.ellipsoid(s * 16.0, 31.2, 6.0, 3.0, 2.4, 2.8, P.main, 'scale');
            for (const fz of [5, 6, 8]) {
              h.box(s * 15, 29, fz, s * 17, 31, fz, P.main, 'scale');
              h.box(s * 17, 28, fz, s * 17, 29, fz + 1, P.bone, 'scale');
            }
            if (isSunCrest && s > 0) {
              h.sculptChain(
                [
                  { x: 16.0, y: 31.2, z: -10, rx: 1.1, ry: 1.1, rz: 1.1 },
                  { x: 16.0, y: 31.2, z: 21, rx: 1.15, ry: 1.15, rz: 1.15 },
                ],
                P.wood,
                'timber',
              );
              h.box(14, 29, 19, 18, 33, 21, P.brass, 'brass');
              h.sculptChain(
                [
                  { x: 16.0, y: 31.2, z: 21, rx: 1.9, ry: 1.9, rz: 1.9 },
                  { x: 16.0, y: 31.2, z: 28, rx: 0.9, ry: 0.9, rz: 0.9 },
                ],
                P.bone,
                'ashlar',
              );
            } else if (isSpineFrill && s > 0) {
              h.sculptChain(
                [
                  { x: 16.0, y: 31.2, z: -10, rx: 1.1, ry: 1.1, rz: 1.1 },
                  { x: 16.0, y: 31.2, z: 22, rx: 1.15, ry: 1.15, rz: 1.15 },
                ],
                P.wood,
                'timber',
              );
              h.ellipsoid(16.0, 31.2, 23.5, 2.5, 2.3, 2.6, P.bone, 'ashlar');
              h.box(15, 30, 25, 17, 32, 27, PAL.amberRune, 'emissive_rune');
            }
          },
        );

        part(
          `leg_${side}`,
          'pelvis',
          [s * 6.8, 33, 0],
          [s < 0 ? -14 : 1, 3, -7],
          [s < 0 ? -1 : 14, 38, 8],
          'scale',
          (h) => {
            h.sculptChain(
              [
                { x: s * 6.8, y: 33.5, z: 0.0, rx: 4.2, ry: 4.2, rz: 4.2, p: 2.1 },
                { x: s * 7.5, y: 24.5, z: 1.2, rx: 3.8, ry: 3.8, rz: 3.8, p: 2.1 },
                { x: s * 7.5, y: 18.0, z: 1.8, rx: 3.5, ry: 3.4, rz: 3.5, p: 2.1 },
                { x: s * 7.2, y: 11.0, z: -0.2, rx: 3.1, ry: 3.1, rz: 3.1, p: 2.1 },
                { x: s * 7.2, y: 5.2, z: -0.8, rx: 3.0, ry: 2.9, rz: 3.0, p: 2.1 },
              ],
              P.skin,
              'scale',
            );
            if (specialty === 'heavy' || isChief) {
              h.superEllipsoid(s * 7.4, 13.5, 2.0, 2.8, 4.4, 1.8, 2.3, P.shell, 'scale');
            } else {
              h.ellipsoid(s * 7.2, 12.0, -0.1, 3.4, 1.6, 3.4, P.belt, 'scale');
            }
          },
        );

        part(
          `foot_${side}`,
          `leg_${side}`,
          [s * 7.2, 5, -0.8],
          [s < 0 ? -14 : 1, 0, -6],
          [s < 0 ? -1 : 14, 9, 12],
          'scale',
          (h) => {
            h.sculptGroundedFoot({
              xHip: s * 7.2,
              ankleY: 4.8,
              zAnkle: -0.8,
              zFoot: 2.5,
              footH: 2,
              footRx: 3.3,
              footRz: 4.5,
              style: 'claw',
              footShade: P.skin,
              soleShade: () => P.deep(0, 0, 0),
              clawShade: () => P.bone(0, 0, 0),
              footMat: 'scale',
              clawMat: 'scale',
            });
            h.box(s * 7 - 3, 0, 4, s * 7 + 3, 1, 6, P.crestAmber, 'scale');
          },
        );
      }
    },
  });

  handle.nightEyeStyle = NIGHT_EYE_STYLE;
  if (handle.object3D?.userData) {
    handle.object3D.userData.voxelStats = handle.stats;
    handle.object3D.userData.familyLook = look;
    handle.object3D.userData.expressionSpec = EXPRESSION_SPEC;
    handle.object3D.userData.speciesTaxonomy = SPECIES_TAXONOMY;
    handle.object3D.userData.eyeSockets = EYE_SOCKETS;
    handle.object3D.userData.nightEyeStyle = NIGHT_EYE_STYLE;
  }
  return handle;
}

export function sculptDetachableGearBuffers(itemId, lodLevel = 0) {
  return sculptLizardfolkGearBuffers(itemId, lodLevel);
}

export const ASSET_ENTRY = buildHostileBipedEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '泽鳞部族精锐与酋长',
  nameEn: 'Lizardfolk Marsh Specialist and Chief',
  lore: '沼泽蜥蜴人营地的专精猎手、甲壳重卫、琥珀咒鳞术士、羽冠萨满与巨脊酋长，凭借骨甲图腾与厚重尾脊统御河泽防线。',
  category: 'creature',
  rigCategory: 'biped',
  sizeTier: 'medium',
  speciesId: 'lizardfolk_stalker',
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
  combatStats: Object.freeze({
    level: 5,
    maxHp: 58,
    ac: 16,
    speed: 9.0,
    abilities: Object.freeze({ STR: 16, DEX: 14, CON: 16, INT: 10, WIS: 14, CHA: 11 }),
    actions: Object.freeze(['attack_tail_sweep', 'attack_bite', 'attack_charge', 'roar']),
    xpReward: 260,
  }),
  bodyProfile: Object.freeze({
    raceId: ASSET_ID,
    stature: 1.92,
    shoulderWidth: 0.56,
    chestDepth: 0.33,
    waistWidth: 0.35,
    hipWidth: 0.37,
    armLength: 0.665,
    legLength: 0.735,
    headScale: 1.08,
    footPlaneY: 0,
  }),
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: EMERGENT_ACTIONS,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'lizardfolk',
    'lizardfolk_stalker',
    'biped',
    'camp',
    'marsh',
    'river',
    'swamp',
    'elite',
    'specialist',
    'chief',
  ]),
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
