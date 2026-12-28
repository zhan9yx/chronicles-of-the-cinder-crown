/**
 * @file src/content/packs/fauna/creature_families_hostiles/fam_lizardfolk_base.js
 * Wave-CR-04 clean rebuild using `hostileBipedRigKit.js` (`0.022m/v`).
 *
 * Asset: `cfam_lizardfolk_marsh_stalker` (泽鳞潜伏蜥蜴人 / Lizardfolk Marsh Stalker)
 * Amphibious marsh-olive and deep-teal reptilian stalker (~1.74m tall):
 * - Elongated crocodilian snout and serrated fang jawline sculpted solid into `head`
 *   (no separate `jaw` bone, zero oral defects), dorsal spine-crest flaring wider on
 *   `broad_crest`, and Style A vertical-slit amber `eye_cornea` (ID 30) eyes framed
 *   by crisp `eyelid_skin` (ID 31) orbits.
 * - Athletic forward-leaning torso with warm ochre ventral belly plates, woven sinew
 *   and bone war-belt/totem charms, veteran turtle-shell shoulder/hip armor, and
 *   swamp-reed camouflage fronds on `reed_frill`.
 * - Muscular 2-segment aquatic finned tail (`tail_0`, `tail_1`), clawed limbs, and
 *   webbed splayed reptilian feet grounded flush at `y = 0..2`.
 * - Covers all 8 canonical looks: `common`/`veteran` x `base`/`broad_crest` x
 *   `null`/`reed_frill`.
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

export const ASSET_ID = 'cfam_lizardfolk_marsh_stalker';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_hostiles';
export const VOXEL_SIZE = 0.022;
export const VOXEL_SIZE_M = VOXEL_SIZE;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'scale',
  'ashlar',
  'timber',
  'thatch',
  'fur',
  'emissive_rune',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'broad_crest']);
const COATS = Object.freeze([null, 'reed_frill']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'lizardfolk',
  rank: 'common',
  specialty: null,
  form: 'base',
  regional: null,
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
  nightGlow: 0.40,
  moodTint: Object.freeze([0.88, 0.72, 0.16]),
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
  nightEyeStyle: NIGHT_EYE_STYLE,
});

export const INTELLIGENCE_TIER = 'Medium';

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
const HEAD_LO = Object.freeze([-12, 58, -8]);
const HEAD_HI = Object.freeze([12, 84, 24]);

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
  irisHex: 0xeeb828,
  pupilHex: 0x13110e,
  glintHex: 0xfff5d4,
  lidHex: 0x2a4636,
  browHex: 0x1c3125,
  venomGlow: 0x86f034,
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
  eyelidHex: '#2a4636',
  lashHex: '#15221b',
  lipHex: '#264436',
  backingHex: '#1b1614',
  eyeGlow01: 0.40,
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
  speciesTaxonomy: SPECIES_TAXONOMY,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  nightEyeStyle: NIGHT_EYE_STYLE,
  expressionSpec: EXPRESSION_SPEC,
  emergentActions: EMERGENT_ACTIONS,
  idle: 'forage',
  strideHz: 1.32,
  sway: 0.072,
  lateral: 0.022,
  counter: 0.12,
  crestLag: 0.26,
  breathHz: 0.48,
  breath: 0.007,
  curiosity: 0.19,
  windup: 0.38,
  strike: 0.18,
  recovery: 0.45,
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'lizardfolk',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'lizardfolk', rank: 'common', specialty: null, form: 'base', regional: 'reed_frill' }),
    Object.freeze({ familyId: 'lizardfolk', rank: 'common', specialty: null, form: 'broad_crest', regional: 'reed_frill' }),
    Object.freeze({ familyId: 'lizardfolk', rank: 'veteran', specialty: null, form: 'base', regional: 'reed_frill' }),
    Object.freeze({ familyId: 'lizardfolk', rank: 'veteran', specialty: null, form: 'broad_crest', regional: 'reed_frill' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'lizardfolk',
  speciesId: 'lizardfolk_stalker',
  assetId: ASSET_ID,
  voxelSizeMeters: VS,
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Low reptilian cranial ridge, smooth marsh-olive osteoderm spine, woven sinew hip belt, and 2-segment keeled swimming tail.',
    }),
    Object.freeze({
      key: 'common_broad_crest_plain',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'common', specialty: null, form: 'broad_crest', regional: null }),
      structuralSummary: 'Tall flared iguana cranial-dorsal scale crest with swept jaw frill ridges over lean marsh stalker frame.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Battle-scarred heavier dorsal osteoderm scutes, snout slash scar, lashed bone shoulder guard, and thick armored forearm and shin plates.',
    }),
    Object.freeze({
      key: 'veteran_broad_crest_plain',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'veteran', specialty: null, form: 'broad_crest', regional: null }),
      structuralSummary: 'Notched broad basilisk cranial-dorsal crest paired with veteran armored osteoderm plates, snout scar, and bone shoulder guard.',
    }),
    Object.freeze({
      key: 'common_base_reed_frill',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'common', specialty: null, form: 'base', regional: 'reed_frill' }),
      structuralSummary: 'Marsh-reed camouflage gill-frills fanning behind jaw and neck with woven sedge shoulder tufts and back-reed drape.',
    }),
    Object.freeze({
      key: 'common_broad_crest_reed_frill',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'common', specialty: null, form: 'broad_crest', regional: 'reed_frill' }),
      structuralSummary: 'Tall broad basilisk scale crest integrated with swamp reed gill-frills and woven sedge camouflage shoulder tufts.',
    }),
    Object.freeze({
      key: 'veteran_base_reed_frill',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'veteran', specialty: null, form: 'base', regional: 'reed_frill' }),
      structuralSummary: 'Veteran battle-scarred osteoderm plates and bone shoulder guard layered with marsh-reed gill-frills and woven sedge camouflage tufts.',
    }),
    Object.freeze({
      key: 'veteran_broad_crest_reed_frill',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'veteran', specialty: null, form: 'broad_crest', regional: 'reed_frill' }),
      structuralSummary: 'Notched broad cranial-dorsal crest, veteran scarred osteoderm armor, marsh-reed gill-frills, and woven sedge shoulder tufts.',
    }),
  ]),
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([Number((1 * VS).toFixed(5)), Number((-12 * VS).toFixed(5)), Number((4 * VS).toFixed(5))]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([Number((-1 * VS).toFixed(5)), Number((-12 * VS).toFixed(5)), Number((4 * VS).toFixed(5))]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, Number((14 * VS).toFixed(5)), Number((-8 * VS).toFixed(5))]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, Number((12 * VS).toFixed(5)), Number((1 * VS).toFixed(5))]) }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.44, y: 0, z: -0.924 }),
  max: Object.freeze({ x: 0.44, y: 1.738, z: 0.55 }),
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

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'lizardfolk',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'broad_crest' ? 'broad_crest' : 'base',
    regional: rawLook.regional === 'reed_frill' ? 'reed_frill' : null,
  };
}

function makePalettes() {
  const scaleLit = makeTone('scale', 0x4b7752, 0.018);
  const scaleMain = makeTone('scale', 0x355d40, 0.020);
  const scaleTeal = makeTone('scale', 0x1e4034, 0.018);
  const bellyOchre = makeTone('scale', 0xa6ae6d, 0.018);
  const bellyShade = makeTone('scale', 0x7e8a4e, 0.016);
  const crestAmber = makeTone('scale', 0x999d3e, 0.020);
  const crestMoss = makeTone('scale', 0x284b31, 0.018);
  const scarPale = makeTone('plaster', 0x989476, 0.016);
  const sinew = makeTone('fur', 0x62492d, 0.020);
  const hideDark = makeTone('fur', 0x3c2e1f, 0.020);
  const bone = makeTone('plaster', 0xe2d8be, 0.014);
  const shellDark = makeTone('ashlar', 0x3a4933, 0.018);
  const shellRim = makeTone('ashlar', 0x797249, 0.018);
  const reedGreen = makeTone('thatch', 0x4a6f34, 0.020);
  const reedDry = makeTone('thatch', 0x8b7e48, 0.020);
  const wood = makeTone('timber', 0x5c4429, 0.020);

  const skin = makeSegmentedShader({
    lit: scaleLit,
    main: scaleMain,
    shade: scaleTeal,
    accent: crestMoss,
    litThreshold: 0.36,
    shadeThreshold: -0.26,
    mat: 'scale',
  });
  const body = (x, y, z, nx = 0, ny = 0, nz = 0) => {
    if (nz >= 0.42 && Math.abs(x) <= 5.2 && y <= 58) {
      const band = Math.floor(y) % 3 === 0 ? bellyShade : bellyOchre;
      return { color: band(x, y, z), mat: 'scale' };
    }
    if (nz <= -0.45 || Math.floor(y + Math.abs(x) * 0.5) % 6 === 0) {
      return { color: scaleTeal(x, y, z), mat: 'scale' };
    }
    return skin(x, y, z, nx, ny, nz);
  };
  const belly = (x, y, z) => ({
    color: (Math.floor(y) % 3 === 0 ? bellyShade : bellyOchre)(x, y, z),
    mat: 'scale',
  });
  const belt = (x, y, z, _nx = 0, ny = 0) => ({
    color: (ny > 0.3 ? sinew : hideDark)(x, y, z),
    mat: 'fur',
  });
  const shell = (x, y, z, nx = 0, ny = 0) => ({
    color: (Math.abs(nx) > 0.72 || ny > 0.65 ? shellRim : shellDark)(x, y, z),
    mat: 'ashlar',
  });
  const reed = (x, y, z) => ({
    color: ((Math.round(x + y) & 1) === 0 ? reedGreen : reedDry)(x, y, z),
    mat: 'thatch',
  });

  return {
    skin,
    body,
    belly,
    belt,
    shell,
    reed,
    scaleTeal,
    scaleMain,
    crestAmber,
    crestMoss,
    scarPale,
    bone,
    sinew,
    hideDark,
    wood,
    reedGreen,
    reedDry,
  };
}

function animateLizardfolk(handle, t, clip, actionT) {
  const tail0 = handle.joints.tail_0;
  const tail1 = handle.joints.tail_1;
  const torso = handle.joints.torso;
  const armLU = handle.joints.arm_L_upper;
  const armRU = handle.joints.arm_R_upper;
  const armLL = handle.joints.arm_L_lower;
  const armRL = handle.joints.arm_R_lower;

  if (clip === 'swim') {
    const wave = Math.sin(t * 6.0);
    if (torso) torso.rotation.x = 0.22;
    if (tail0) tail0.rotation.y = 0.30 * wave;
    if (tail1) tail1.rotation.y = 0.42 * Math.sin(t * 6.0 - 0.7);
    if (armLU) armLU.rotation.x = 0.28 + 0.18 * wave;
    if (armRU) armRU.rotation.x = 0.28 - 0.18 * wave;
  } else if (clip === 'attack_tail_sweep') {
    const sweep = Math.sin(actionT * 7.0);
    if (tail0) tail0.rotation.y = 0.38 * sweep;
    if (tail1) tail1.rotation.y = 0.44 * Math.sin(actionT * 7.0 - 0.5);
  } else if (clip === 'attack' || clip === 'attack_claw_r' || clip === 'attack_claw_l') {
    const swing = Math.sin(actionT * 5.6);
    if (armRU) armRU.rotation.x = -0.82 + 0.48 * swing;
    if (armRL) armRL.rotation.x = -0.42;
    if (armLU) armLU.rotation.x = -0.48 - 0.26 * swing;
    if (armLL) armLL.rotation.x = -0.32;
  } else if (clip === 'prowl') {
    if (torso) torso.rotation.x = 0.18;
    if (tail0) tail0.rotation.y = 0.16 * Math.sin(t * 2.8);
    if (tail1) tail1.rotation.y = 0.22 * Math.sin(t * 2.8 - 0.6);
  }
}

export function buildVisual(ctx = {}) {
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isBroadCrest = look.form === 'broad_crest';
  const hasReedFrill = look.regional === 'reed_frill';
  const isMarshStalker = isVeteran && isBroadCrest && hasReedFrill;
  const isReedBlowgunner = isVeteran && !isBroadCrest && hasReedFrill;

  const P = makePalettes();
  const headLoZEven = evenLo(HEAD_LO[2]);
  const zCornea = (EYE_SPEC.zCornea - headLoZEven) % 2 === 1 ? EYE_SPEC.zCornea : EYE_SPEC.zCornea + 1;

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
    extraAnimate: animateLizardfolk,
    sculpt(part) {
      // 1. Pelvis: muscular hip basin, woven sinew war-belt, bone totem buckle & tapered hide loin-flaps
      part('pelvis', 'root', [0, 34, 0], [-14, 22, -10], [14, 42, 10], 'scale', (h) => {
        h.superEllipsoid(0, 34, 0, 8.2, 5.0, 5.8, 2.25, P.body, 'scale');
        h.superEllipsoid(0, 39, 0.2, 6.4, 4.0, 5.0, 2.2, P.body, 'scale');
        h.ellipsoid(0, 33, -6.2, 4.8, 4.2, 4.6, P.scaleTeal, 'scale');
        for (const s of [-1, 1]) {
          h.ellipsoid(s * 6.5, 32.5, 0, 4.2, 4.2, 4.2, P.skin, 'scale');
        }
        // Woven sinew war-belt & carved bone buckle
        h.superEllipsoid(0, 36.2, 0.2, 9.0, 1.8, 6.4, 2.4, P.belt, 'fur');
        h.superEllipsoid(0, 36.2, 6.6, 2.6, 1.8, 1.2, 2.3, P.bone, 'fur');
        // Curved tapered hide loin-flaps (rounded profile avoids flat end caps)
        for (let y = 25; y <= 35; y += 1) {
          const hw = 4.6 - Math.max(0, 30 - y) * 0.45;
          const curve = Math.cos(((y - 30) / 6) * 0.7) * 0.8;
          for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x += 1) {
            if (Math.abs(x) > hw) continue;
            const c = Math.abs(x) <= 1 ? P.sinew : P.hideDark;
            h.point(x, y, 5.4 + curve, c, 'fur');
            h.point(x, y, 4.5 + curve, c, 'fur');
            if (y >= 27) {
              h.point(x, y, -5.4 - curve * 0.8, P.hideDark, 'fur');
            }
          }
        }
        // Bone charm bead on left hip (welded into belt flank)
        h.ellipsoid(-8.2, 33.2, 1.2, 1.6, 2.4, 1.6, P.bone, 'fur');

        if (isVeteran) {
          for (const s of [-1, 1]) {
            h.superEllipsoid(s * 8.6, 33, 0, 2.2, 3.8, 4.2, 2.35, P.shell, 'fur');
            h.box(s * 10, 32, -1, s * 10, 34, 1, P.bone, 'fur');
          }
        }
        if (hasReedFrill) {
          for (const s of [-1, 1]) {
            for (const zOff of [-3, 0, 3]) {
              h.sculptChain(
                [
                  { x: s * 7.2, y: 35.5, z: zOff, rx: 1.35, ry: 1.35, rz: 1.35 },
                  { x: s * 10.8, y: 29.5, z: zOff - 1.0, rx: 1.0, ry: 1.0, rz: 1.0 },
                ],
                P.reed,
                'thatch',
              );
            }
          }
        }
      });

      // 2. Tail 0: thick muscular aquatic tail base with ochre underside & dorsal osteoderm ridge
      part('tail_0', 'pelvis', [0, 33, -6], [-8, 22, -24], [8, 42, -2], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 33, z: -6, rx: 4.8, ry: 4.4, rz: 4.6, p: 2.1 },
            { x: 0, y: 29.5, z: -13.5, rx: 4.0, ry: 3.9, rz: 4.0, p: 2.1 },
            { x: 0, y: 26.5, z: -21, rx: 3.4, ry: 3.5, rz: 3.4, p: 2.1 },
          ],
          (x, y, z, nx, ny, nz) => (ny < -0.45 ? P.belly(x, y, z) : P.skin(x, y, z, nx, ny, nz)),
          'scale',
        );
        for (let z = -8; z >= -20; z -= 3) {
          const yTop = Math.round(36.5 - ((-z - 8) / 12) * 6.5);
          const finH = isBroadCrest || isVeteran ? 3 : 2;
          h.sculptChain(
            [
              { x: 0, y: yTop - 1, z, rx: 0.85, ry: 0.9, rz: 1.0 },
              { x: 0, y: yTop + finH, z: z - 0.8, rx: 0.55, ry: 0.65, rz: 0.65 },
            ],
            isBroadCrest ? P.crestAmber : P.crestMoss,
            'scale',
          );
        }
      });

      // 3. Tail 1: tapered muscular swimming rudder fin tail
      part('tail_1', 'tail_0', [0, 26.5, -21], [-6, 17, -42], [6, 36, -17], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 26.5, z: -21, rx: 3.4, ry: 3.5, rz: 3.4, p: 2.1 },
            { x: 0, y: 23.5, z: -30, rx: 2.4, ry: 3.2, rz: 2.6, p: 2.1 },
            { x: 0, y: 22.0, z: -39, rx: 1.2, ry: 2.8, rz: 1.8, p: 2.1 },
          ],
          (x, y, z, nx, ny, nz) => (ny < -0.5 ? P.belly(x, y, z) : P.scaleTeal(x, y, z)),
          'scale',
        );
        for (let z = -23; z >= -39; z -= 2) {
          const finH = isMarshStalker ? (z > -34 ? 5 : 4) : (z > -33 ? 3 : 2);
          const yBase = Math.round(28 - ((-z - 23) / 16) * 4);
          h.box(0, yBase - 1, z - 1, 0, yBase + finH, z, isMarshStalker && z <= -32 ? P.bone : P.crestAmber, isMarshStalker && z <= -32 ? 'ashlar' : 'scale');
        }
        if (isMarshStalker) {
          h.sculptChain(
            [
              { x: 0, y: 22.5, z: -37, rx: 1.3, ry: 2.6, rz: 1.6 },
              { x: 0, y: 24.5, z: -41, rx: 0.7, ry: 1.4, rz: 0.9 },
            ],
            P.bone,
            'ashlar',
          );
        }
      });

      // 4. Torso: athletic V-taper reptilian chest, ochre belly plates, sinew harness & reed camouflage
      part('torso', 'pelvis', [0, 39, 0], [-18, 34, -14], [18, 64, 13], 'scale', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 39.5,
          waistY: 44.5,
          chestY: 53.0,
          shoulderY: 58.5,
          zPelvis: 0,
          zWaist: 0.4,
          zChest: 1.2,
          zShoulder: 0.8,
          rPelvis: [6.4, 4.2, 4.8],
          rWaist: [5.4, 3.8, 4.2],
          rChest: [9.0, 5.8, 5.8],
          rShoulder: [10.8, 3.8, 4.8],
          shadeFn: P.body,
          mat: 'scale',
        });
        for (const s of [-1, 1]) {
          h.ellipsoid(s * 11.5, 56, 1, 4.2, 4.2, 4.2, P.skin, 'scale');
        }
        // Layered ventral ochre belly scutes
        for (let y = 41; y <= 56; y += 3) {
          h.superEllipsoid(0, y, 5.4, 4.6, 1.2, 1.4, 2.4, P.belly, 'scale');
        }
        // Dorsal spinal osteoderm ridge
        for (let y = 40; y <= 59; y += 3) {
          const depth = isBroadCrest ? 3.2 : isVeteran ? 2.4 : 1.6;
          h.sculptChain(
            [
              { x: 0, y, z: -4.2, rx: 0.9, ry: 0.9, rz: 1.0 },
              { x: 0, y: y + 0.8, z: -5.2 - depth, rx: 0.55, ry: 0.6, rz: 0.65 },
            ],
            isBroadCrest ? P.crestAmber : P.crestMoss,
            'scale',
          );
        }
        // Diagonal woven sinew chest harness & carved bone totem pendant
        h.sculptChain(
          [
            { x: -8.5, y: 58, z: 4.0, rx: 1.1, ry: 1.1, rz: 1.0 },
            { x: 0, y: 50, z: 6.4, rx: 1.2, ry: 1.1, rz: 1.0 },
            { x: 7.0, y: 41, z: 5.0, rx: 1.1, ry: 1.1, rz: 1.0 },
          ],
          P.belt,
          'fur',
        );
        h.sculptChain(
          [
            { x: -8.5, y: 58, z: -3.2, rx: 1.0, ry: 1.0, rz: 1.0 },
            { x: 7.0, y: 41, z: -4.2, rx: 1.0, ry: 1.0, rz: 1.0 },
          ],
          P.belt,
          'fur',
        );
        h.superEllipsoid(0, 49.5, 7.1, 1.8, 2.2, 1.0, 2.2, P.bone, 'scale');

        if (isVeteran) {
          // Turtle-shell & bone left shoulder guard + welded dorsal scute plates
          h.superEllipsoid(-11.0, 58.2, 0.8, 5.2, 3.6, 5.2, 2.25, P.shell, 'scale');
          h.box(-13, 60.5, -1, -9, 62, 2, P.bone, 'scale');
          for (const s of [-1, 1]) {
            for (const py of [47, 53]) {
              h.superEllipsoid(s * 4.2, py, -3.6, 2.2, 2.4, 2.6, 2.3, P.shell, 'scale');
            }
          }
          h.sculptChain(
            [
              { x: 8.5, y: 58, z: 4.0, rx: 1.15, ry: 1.15, rz: 1.05 },
              { x: -6.5, y: 41, z: 4.8, rx: 1.15, ry: 1.15, rz: 1.05 },
            ],
            P.hideDark,
            'fur',
          );
        }
        if (hasReedFrill) {
          for (const s of [-1, 1]) {
            for (const zOff of [-2, 1]) {
              h.sculptChain(
                [
                  { x: s * 8.2, y: 58.0, z: zOff, rx: 1.6, ry: 1.6, rz: 1.5 },
                  { x: s * 13.5, y: 59.5, z: zOff - 1.2, rx: 1.3, ry: 1.3, rz: 1.25 },
                  { x: s * 15.8, y: 55.2, z: zOff - 1.8, rx: 1.1, ry: 1.15, rz: 1.1 },
                ],
                P.reed,
                'thatch',
              );
            }
          }
          for (const rx of [-5, 0, 5]) {
            h.sculptChain(
              [
                { x: rx, y: 57.5, z: -3.2, rx: 1.5, ry: 1.5, rz: 1.4 },
                { x: rx, y: 49.0, z: -6.6, rx: 1.3, ry: 1.35, rz: 1.25 },
                { x: rx, y: 41.5, z: -7.2, rx: 1.15, ry: 1.2, rz: 1.1 },
              ],
              P.reed,
              'thatch',
            );
          }
        }
        if (isReedBlowgunner) {
          // Woven reed dart-quiver across back with glowing venom-tipped darts
          h.sculptChain(
            [
              { x: -2.5, y: 44, z: -5.2, rx: 2.5, ry: 2.4, rz: 2.6 },
              { x: 4.5, y: 57, z: -7.4, rx: 2.6, ry: 2.4, rz: 2.6 },
            ],
            P.reed,
            'thatch',
          );
          for (const [dx, dy] of [[3, 60], [6, 59]]) {
            h.box(dx, dy - 3, -8, dx + 1, dy, -6, P.bone, 'ashlar');
            h.box(dx, dy + 1, -8, dx + 1, dy + 2, -6, PAL.venomGlow, 'emissive_rune');
          }
        }
      });

      // 5. Neck: muscular forward-angled reptilian neck with throat dewlap & reed gill-frills
      part('neck', 'torso', [0, 59, 2], [-10, 54, -8], [10, 68, 12], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 58.5, z: 1.5, rx: 4.8, ry: 4.2, rz: 4.8, p: 2.1 },
            { x: 0, y: 62.5, z: 3.0, rx: 4.4, ry: 4.0, rz: 4.5, p: 2.1 },
            { x: 0, y: 65.5, z: 4.0, rx: 4.6, ry: 4.0, rz: 4.6, p: 2.1 },
          ],
          P.skin,
          'scale',
        );
        // Ridged ochre throat dewlap
        h.sculptChain(
          [
            { x: 0, y: 59.5, z: 5.8, rx: 1.8, ry: 2.2, rz: 1.8 },
            { x: 0, y: 63.5, z: 6.4, rx: 1.5, ry: 2.0, rz: 1.6 },
          ],
          P.belly,
          'scale',
        );
        // Dorsal neck spines
        for (const ny of [59, 62, 65]) {
          h.sculptChain(
            [
              { x: 0, y: ny, z: -1.5, rx: 0.85, ry: 0.9, rz: 0.9 },
              { x: 0, y: ny + 0.8, z: isBroadCrest ? -5.8 : -3.4, rx: 0.55, ry: 0.65, rz: 0.6 },
            ],
            isBroadCrest ? P.crestAmber : P.crestMoss,
            'scale',
          );
        }
        if (hasReedFrill) {
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 3.0, y: 63.2, z: 2.0, rx: 1.5, ry: 1.45, rz: 1.45 },
                { x: s * 8.2, y: 65.0, z: -0.8, rx: 1.25, ry: 1.25, rz: 1.25 },
              ],
              P.reed,
              'thatch',
            );
            h.sculptChain(
              [
                { x: s * 3.0, y: 60.2, z: 1.5, rx: 1.5, ry: 1.45, rz: 1.45 },
                { x: s * 8.6, y: 61.2, z: -1.6, rx: 1.25, ry: 1.25, rz: 1.25 },
              ],
              P.reed,
              'thatch',
            );
          }
        }
      });

      // 6. Head: elongated crocodilian snout & solid serrated jaw (NO separate jaw bone!), crests & Style A eyes
      part('head', 'neck', HEAD_PIVOT, HEAD_LO, HEAD_HI, 'scale', (h) => {
        // Cranium & neck socket overlap
        h.ellipsoid(0, 64.5, 4.0, 4.8, 4.4, 4.8, P.skin, 'scale');
        h.superEllipsoid(0, 70.0, 4.2, 7.2, 5.8, 7.2, 2.15, P.skin, 'scale');
        // Heavy tapered reptilian cheek mass & solid lower mandible (stops cleanly under y = 69 for eye visibility)
        h.superEllipsoid(0, 66.2, 5.4, 6.4, 3.2, 5.8, 2.25, P.scaleTeal, 'scale');
        // Elongated crocodilian snout (upper + lower closed jaw welded cleanly with ochre chin)
        h.sculptChain(
          [
            { x: 0, y: 67.2, z: 9.0, rx: 5.4, ry: 3.1, rz: 4.0, p: 2.2 },
            { x: 0, y: 66.6, z: 14.5, rx: 4.2, ry: 2.6, rz: 3.6, p: 2.2 },
            { x: 0, y: 66.2, z: 19.8, rx: 3.1, ry: 2.1, rz: 2.8, p: 2.2 },
          ],
          (x, y, z, nx, ny, nz) => (y <= 64.8 ? P.belly(x, y, z) : P.skin(x, y, z, nx, ny, nz)),
          'scale',
        );
        // Dark closed mouth seam & interlocking ivory fang tips along outer snout flanks
        for (const s of [-1, 1]) {
          h.box(s * 3, 66, 13, s * 4, 66, 18, 0x1a261f, 'scale');
          h.point(s * 4, 65, 13, P.bone, 'scale');
          h.point(s * 4, 66, 15, P.bone, 'scale');
          h.point(s * 3, 65, 17, P.bone, 'scale');
          h.point(s * 3, 66, 19, P.bone, 'scale');
          // Raised snout nostril bosses
          h.point(s * 2, 68, 20, P.crestMoss, 'scale');
          h.point(s * 2, 68, 21, 0x18211b, 'scale');
        }
        // Subtle fierce supraorbital ridge above eye plane
        for (const s of [-1, 1]) {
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

        // Cranial crest: low moss dorsal ridge (base) vs tall flared amber basilisk crest (broad_crest)
        if (isBroadCrest) {
          const rays = [
            [[0, 74.5, 9], [0, 79, 7.5]],
            [[0, 74.5, 5.5], [0, 82, 3]],
            [[0, 73.5, 2], [0, 81, -2]],
            [[0, 70, -0.5], [0, 76, -5.5]],
          ];
          for (const [a, b] of rays) {
            h.sculptChain(
              [
                { x: a[0], y: a[1], z: a[2], rx: 1.2, ry: 1.3, rz: 1.6 },
                { x: b[0], y: b[1], z: b[2], rx: 0.85, ry: 1.0, rz: 1.2 },
              ],
              P.crestAmber,
              'scale',
            );
          }
          // Flared cheek frill ridges
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 5.2, y: 69.5, z: 4.2, rx: 1.8, ry: 1.8, rz: 1.8 },
                { x: s * 9.8, y: 70.5, z: 0.5, rx: 1.35, ry: 1.4, rz: 1.35 },
                { x: s * 10.6, y: 68.5, z: -2.8, rx: 1.05, ry: 1.1, rz: 1.05 },
              ],
              P.crestAmber,
              'scale',
            );
          }
        } else {
          for (const cz of [8, 4, 0, -3]) {
            const top = cz === 4 ? 78 : 77;
            h.sculptChain(
              [
                { x: 0, y: 74.0, z: cz, rx: 1.2, ry: 1.2, rz: 1.3 },
                { x: 0, y: top, z: cz - 1, rx: 0.85, ry: 0.95, rz: 0.95 },
              ],
              P.crestMoss,
              'scale',
            );
          }
        }

        if (isVeteran) {
          // Pale snout battle scar & lashed bone brow-plate talisman
          h.sculptChain(
            [
              { x: -3.0, y: 71.0, z: 12.8, rx: 0.85, ry: 0.85, rz: 0.85 },
              { x: 1.0, y: 69.0, z: 16.5, rx: 0.85, ry: 0.85, rz: 0.85 },
            ],
            P.scarPale,
            'scale',
          );
          if (isBroadCrest) {
            h.clearBox(-2, 79, 0, 2, 83, 3);
          }
          h.superEllipsoid(0, 74.8, 9.2, 3.2, 1.1, 1.8, 2.4, P.bone, 'scale');
        }
        if (hasReedFrill) {
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 4.6, y: 68.5, z: 3.2, rx: 1.35, ry: 1.35, rz: 1.35 },
                { x: s * 10.2, y: 70.8, z: -2.0, rx: 0.95, ry: 1.0, rz: 0.95 },
              ],
              P.reed,
              'thatch',
            );
            h.sculptChain(
              [
                { x: s * 4.6, y: 66.2, z: 2.8, rx: 1.3, ry: 1.3, rz: 1.3 },
                { x: s * 10.4, y: 66.5, z: -2.5, rx: 0.95, ry: 1.0, rz: 0.95 },
              ],
              P.reed,
              'thatch',
            );
          }
        }
        if (isReedBlowgunner) {
          // Woven sedge ambush cowl draping over crown & nape
          h.superEllipsoid(0, 74.8, 2.8, 7.6, 3.0, 7.6, 2.2, P.reed, 'thatch');
        }

        // Style A recessed forward vertical-slit amber eyes (placed last so orbit stays unobstructed!)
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

      // 7-14. Paired articulated upper/lower arms, muscular bent legs & webbed clawed feet
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';

        part(
          `arm_${side}_upper`,
          'torso',
          [s * 12, 56, 1],
          [s < 0 ? -20 : 6, 39, -6],
          [s < 0 ? -6 : 20, 62, 8],
          'scale',
          (h) => {
            h.sculptChain(
              [
                { x: s * 11.5, y: 56.5, z: 1.0, rx: 3.8, ry: 3.8, rz: 3.8, p: 2.1 },
                { x: s * 13.5, y: 50.0, z: 1.6, rx: 3.3, ry: 3.4, rz: 3.3, p: 2.1 },
                { x: s * 14.5, y: 44.0, z: 2.2, rx: 3.4, ry: 3.4, rz: 3.4, p: 2.1 },
              ],
              P.skin,
              'scale',
            );
            if (isVeteran) {
              h.superEllipsoid(s * 13.5, 51.0, 1.5, 3.8, 2.4, 3.8, 2.3, P.shell, 'scale');
            } else {
              h.ellipsoid(s * 13.5, 50.5, 1.5, 3.6, 1.4, 3.6, P.belt, 'scale');
            }
            if (hasReedFrill) {
              h.sculptChain(
                [
                  { x: s * 11.2, y: 56.2, z: -0.2, rx: 1.55, ry: 1.5, rz: 1.5 },
                  { x: s * 16.0, y: 57.5, z: -2.8, rx: 1.25, ry: 1.25, rz: 1.25 },
                ],
                P.reed,
                'thatch',
              );
            }
          },
        );

        const armLoZ = (isMarshStalker || isReedBlowgunner) && s > 0 ? -12 : -4;
        const armHiZ = (isMarshStalker || isReedBlowgunner) && s > 0 ? 28 : 11;
        part(
          `arm_${side}_lower`,
          `arm_${side}_upper`,
          [s * 14.5, 44, 2],
          [s < 0 ? -21 : 9, 27, armLoZ],
          [s < 0 ? -9 : 21, 49, armHiZ],
          'scale',
          (h) => {
            h.sculptChain(
              [
                { x: s * 14.5, y: 44.0, z: 2.2, rx: 3.3, ry: 3.3, rz: 3.3, p: 2.1 },
                { x: s * 15.2, y: 37.5, z: 4.0, rx: 3.0, ry: 3.0, rz: 3.0, p: 2.1 },
                { x: s * 15.5, y: 32.0, z: 5.5, rx: 3.1, ry: 2.6, rz: 3.0, p: 2.1 },
              ],
              P.skin,
              'scale',
            );
            if (isVeteran) {
              h.superEllipsoid(s * 15.0, 38.0, 3.8, 3.4, 3.2, 3.4, 2.3, P.shell, 'scale');
            } else {
              h.ellipsoid(s * 15.0, 37.0, 4.0, 3.3, 1.8, 3.3, P.belt, 'scale');
            }
            // Clawed 3-finger reptilian hand + thumb (strictly 6-connected!)
            h.ellipsoid(s * 15.5, 31.2, 6.0, 2.9, 2.3, 2.7, P.scaleMain, 'scale');
            for (const fz of [5, 6, 8]) {
              h.box(s * 15, 29, fz, s * 16, 31, fz, P.scaleMain, 'scale');
              h.box(s * 16, 28, fz, s * 16, 29, fz + 1, P.bone, 'scale');
            }
            h.box(s * 13, 30, 6, s * 14, 31, 8, P.scaleMain, 'scale');
            h.point(s * 13, 30, 8, P.bone, 'scale');

            if (isMarshStalker && s > 0) {
              // Barbed bone-tipped marsh harpoon spear
              h.sculptChain(
                [
                  { x: 15.5, y: 31.2, z: -10, rx: 1.1, ry: 1.1, rz: 1.1 },
                  { x: 15.5, y: 31.2, z: 21, rx: 1.15, ry: 1.15, rz: 1.15 },
                ],
                P.wood,
                'timber',
              );
              h.sculptChain(
                [
                  { x: 15.5, y: 31.2, z: 20, rx: 1.8, ry: 1.8, rz: 1.8 },
                  { x: 15.5, y: 31.2, z: 27, rx: 0.9, ry: 0.9, rz: 0.9 },
                ],
                P.bone,
                'ashlar',
              );
            } else if (isReedBlowgunner && s > 0) {
              // Hollow reed blowgun tube with glowing poison muzzle ring
              h.sculptChain(
                [
                  { x: 15.5, y: 31.2, z: -8, rx: 1.1, ry: 1.1, rz: 1.1 },
                  { x: 15.5, y: 31.2, z: 25, rx: 1.15, ry: 1.15, rz: 1.15 },
                ],
                P.reed,
                'thatch',
              );
              h.box(14, 30, 24, 17, 32, 26, PAL.venomGlow, 'emissive_rune');
            }
          },
        );

        // Leg (pelvis hip -> bent knee -> ankle)
        part(
          `leg_${side}`,
          'pelvis',
          [s * 6.5, 33, 0],
          [s < 0 ? -13 : 1, 3, -7],
          [s < 0 ? -1 : 13, 38, 8],
          'scale',
          (h) => {
            h.sculptChain(
              [
                { x: s * 6.5, y: 33.5, z: 0.0, rx: 4.0, ry: 4.0, rz: 4.0, p: 2.1 },
                { x: s * 7.2, y: 24.5, z: 1.2, rx: 3.6, ry: 3.6, rz: 3.6, p: 2.1 },
                { x: s * 7.2, y: 18.0, z: 1.8, rx: 3.3, ry: 3.2, rz: 3.3, p: 2.1 },
                { x: s * 7.0, y: 11.0, z: -0.2, rx: 3.0, ry: 3.0, rz: 3.0, p: 2.1 },
                { x: s * 7.0, y: 5.2, z: -0.8, rx: 2.9, ry: 2.8, rz: 2.9, p: 2.1 },
              ],
              P.skin,
              'scale',
            );
            if (isVeteran) {
              h.superEllipsoid(s * 7.2, 13.5, 1.8, 2.6, 4.2, 1.6, 2.3, P.shell, 'scale');
            } else {
              h.ellipsoid(s * 7.0, 12.0, -0.1, 3.3, 1.6, 3.3, P.belt, 'scale');
            }
          },
        );

        // Grounded webbed clawed foot strictly flush at y = 0..2
        part(
          `foot_${side}`,
          `leg_${side}`,
          [s * 7, 5, -0.8],
          [s < 0 ? -13 : 1, 0, -6],
          [s < 0 ? -1 : 13, 9, 12],
          'scale',
          (h) => {
            h.sculptGroundedFoot({
              xHip: s * 7,
              ankleY: 4.8,
              zAnkle: -0.8,
              zFoot: 2.5,
              footH: 2,
              footRx: 3.2,
              footRz: 4.4,
              style: 'claw',
              footShade: P.skin,
              soleShade: () => P.scaleTeal(0, 0, 0),
              clawShade: () => P.bone(0, 0, 0),
              footMat: 'scale',
              clawMat: 'scale',
            });
            // Inter-digital ochre amphibious webbing at y = 0..1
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
  name: '泽鳞潜伏蜥蜴人',
  nameEn: 'Lizardfolk Marsh Stalker',
  lore: '栖息于芦苇泽地与河岸浅滩的两栖蜥蜴人潜伏兵与老练猎手，擅借长尾游弋与水草伪装伏击，亦能在领地边界以低吼威慑或短暂议和。',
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
    level: 3,
    maxHp: 34,
    ac: 14,
    speed: 9.0,
    abilities: Object.freeze({ STR: 14, DEX: 13, CON: 14, INT: 8, WIS: 12, CHA: 8 }),
    actions: Object.freeze(['attack_bite', 'attack_tail_sweep', 'attack_claw_r']),
    xpReward: 125,
  }),
  bodyProfile: Object.freeze({
    raceId: ASSET_ID,
    stature: 1.74,
    shoulderWidth: 0.476,
    chestDepth: 0.306,
    waistWidth: 0.323,
    hipWidth: 0.34,
    armLength: 0.629,
    legLength: 0.714,
    headScale: 1.06,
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
  ]),
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
