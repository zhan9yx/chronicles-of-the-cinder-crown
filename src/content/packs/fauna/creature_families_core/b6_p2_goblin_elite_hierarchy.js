import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { commitJoint } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "goblin",
  archetype: "agile_biped",
  intelligenceTier: "Medium",
  dignityTier: "MischievousSocial",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#4f6838",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.5,
      eyeGlowHex: "#ffd84a",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.075,
        0.015,
        0.135
      ],
      "max": [
        -0.03,
        0.045,
        0.165
      ]
    },
    "center": [
      -0.0525,
      0.03,
      0.15
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.015,
    "pupilShape": "Round",
    "irisHex": "#f48c1e",
    "eyelidHex": "#3b4826",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f48c1e",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.045,
        0.015,
        0.135
      ],
      "max": [
        0.09,
        0.045,
        0.165
      ]
    },
    "center": [
      0.0675,
      0.03,
      0.15
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.015,
    "pupilShape": "Round",
    "irisHex": "#f48c1e",
    "eyelidHex": "#3b4826",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f48c1e",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w8aAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w8aWrapAssetEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const patched = {
    ...entry,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    eyeSockets: EYE_SOCKETS,
  };
  for (const key of ['buildVisual', 'build', 'createInstance']) {
    if (typeof entry[key] === 'function') {
      const orig = entry[key].bind(entry);
      patched[key] = (...args) => _w8aAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}


export const ASSET_ID = 'cfam_goblin_elite_hierarchy';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_core';
export const VOXEL_SIZE = 0.015;

export const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
export const FORMS = Object.freeze(['base', 'short_ear']);
export const SPECIALTIES = Object.freeze(['archer', 'heavy', 'mage', 'shaman']);
export const COATS = Object.freeze([null, 'dust_coat']);

export const DEFAULT_LOOK = Object.freeze({
  familyId: 'goblin',
  rank: 'chief',
  specialty: null,
  form: 'base',
  regional: null,
});

const EXPLICIT_LOOKS = (() => {
  const rows = [];
  for (const form of FORMS) {
    for (const regional of COATS) {
      for (const specialty of SPECIALTIES) {
        rows.push(Object.freeze({ familyId: 'goblin', rank: 'specialist', specialty, form, regional }));
      }
      rows.push(Object.freeze({ familyId: 'goblin', rank: 'chief', specialty: null, form, regional }));
      rows.push(Object.freeze({ familyId: 'goblin', rank: 'lord', specialty: null, form, regional }));
    }
  }
  return Object.freeze(rows);
})();

export const VARIANT_MATRIX = Object.freeze({
  ranks: RANKS,
  forms: FORMS,
  specialties: SPECIALTIES,
  regional: COATS,
  looks: EXPLICIT_LOOKS,
  botwRoleVariants: Object.freeze([
    'scrap_warlord',
    'bone_shaman',
    'fire_alchemist',
    'fire_bomber',
    'horn_lookout',
    'horn_blower',
    'lookout',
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
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.42,
  moodTint: Object.freeze([0.96, 0.56, 0.12]),
});

export const intelligenceTier = 'High';

export const emergentActions = Object.freeze([
  'doze',
  'sleep',
  'dance',
  'tantrum',
  'flee_panic',
]);

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.075, 0, 0.12]),
      max: Object.freeze([-0.03, 0.075, 0.18]),
    }),
    center: Object.freeze([-0.0525, 0.03, 0.1425]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.015,
    pupilShape: 'Round',
    irisHex: '#f48c1e',
    eyelidHex: '#3b4826',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.045, 0, 0.12]),
      max: Object.freeze([0.09, 0.075, 0.18]),
    }),
    center: Object.freeze([0.0675, 0.03, 0.1425]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.015,
    pupilShape: 'Round',
    irisHex: '#f48c1e',
    eyelidHex: '#3b4826',
    nocturnal: true,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
  idle: 'guard',
  handAction: 'sword',
  shield: true,
  strideHz: 1.38,
  sway: 0.056,
  stanceRoll: 0.032,
  bob: 0.022,
  headBob: 0.048,
  jawOpen: 0.44,
  earTwitch: 0.22,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.46,
  availableActions: AVAILABLE_ACTIONS,
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'weapon_r',
      bone: 'arm_R_lower',
      at: Object.freeze([-1 * VOXEL_SIZE, -10 * VOXEL_SIZE, 6 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'shield_l',
      bone: 'arm_L_lower',
      at: Object.freeze([1 * VOXEL_SIZE, -8 * VOXEL_SIZE, 5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'mouth_origin',
      bone: 'head',
      at: Object.freeze([0, -5 * VOXEL_SIZE, 9 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const CREATURE_SOCKETS = Object.freeze({
  root: Object.freeze([0, 0, 0]),
  pelvis: Object.freeze([0, 31 * VOXEL_SIZE, -7 * VOXEL_SIZE]),
  torso: Object.freeze([0, 39 * VOXEL_SIZE, -3 * VOXEL_SIZE]),
  neck: Object.freeze([0, 54 * VOXEL_SIZE, 5 * VOXEL_SIZE]),
  head: Object.freeze([0, 61 * VOXEL_SIZE, 10 * VOXEL_SIZE]),
  jaw: Object.freeze([0, 56 * VOXEL_SIZE, 12 * VOXEL_SIZE]),
  weapon_r: Object.freeze([15 * VOXEL_SIZE, 27 * VOXEL_SIZE, 8 * VOXEL_SIZE]),
  shield_l: Object.freeze([-15 * VOXEL_SIZE, 29 * VOXEL_SIZE, 7 * VOXEL_SIZE]),
});

const GOBLIN_ELITE_ROLE_ALIASES = Object.freeze({
  horn_lookout: 'archer',
  horn_blower: 'archer',
  lookout: 'archer',
  fire_alchemist: 'mage',
  fire_bomber: 'mage',
  bone_shaman: 'shaman',
  scrap_warlord: 'lord',
});

function resolveLook(ctx = {}) {
  const raw = ctx.look ?? ctx.variant ?? ctx;
  const rawRank = typeof raw?.rank === 'string' ? raw.rank.trim().toLowerCase() : '';
  const rawSpec = typeof raw?.specialty === 'string' ? raw.specialty.trim().toLowerCase() : '';
  let rank = RANKS.includes(rawRank) ? rawRank : DEFAULT_LOOK.rank;
  let specialty = SPECIALTIES.includes(rawSpec)
    ? rawSpec
    : GOBLIN_ELITE_ROLE_ALIASES[rawSpec] ?? (rank === 'specialist' ? 'heavy' : null);
  let roleTag = GOBLIN_ELITE_ROLE_ALIASES[rawSpec] ? rawSpec : null;
  if (rawSpec === 'scrap_warlord') {
    rank = 'lord';
    specialty = null;
  }
  const form = FORMS.includes(raw?.form) ? raw.form : DEFAULT_LOOK.form;
  const regional = COATS.includes(raw?.regional) ? raw.regional : DEFAULT_LOOK.regional;
  return { familyId: 'goblin', rank, specialty, form, regional, roleTag };
}

function hash3(x, y, z) {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function makePalette(look) {
  const dusty = look.regional === 'dust_coat';
  const lord = look.rank === 'lord';
  const chief = look.rank === 'chief';
  const shaman = look.specialty === 'shaman';
  const mage = look.specialty === 'mage';
  const archer = look.specialty === 'archer';

  return {
    skinBase: dusty ? 0x7b7c4e : lord ? 0x4c6838 : chief ? 0x56743c : 0x628044,
    skinLight: dusty ? 0x979361 : lord ? 0x67844c : 0x769454,
    skinDark: dusty ? 0x5c5b37 : lord ? 0x354b27 : 0x3f572c,
    skinBelly: dusty ? 0xa59a6a : 0x869a5c,
    earInner: dusty ? 0x8e6b56 : 0x7d584b,
    wart: dusty ? 0x4f4e30 : 0x394b25,
    gum: 0x7a3438,
    palate: 0x5c2429,
    tongue: 0x9b4448,
    tooth: 0xdfd3b4,
    tusk: 0xe8ddc2,
    eyeGlow: mage ? 0x55d8ff : shaman ? 0x7bf064 : lord ? 0xff4b2b : 0xffaa28,
    eyeRim: 0x241b17,
    ironDark: dusty ? 0x554c44 : 0x3b3d42,
    ironMid: dusty ? 0x72675c : 0x575b63,
    ironEdge: dusty ? 0x998e7e : 0x858b94,
    rust: 0x733f26,
    bronze: lord ? 0xc29346 : 0x966e3a,
    leatherDark: dusty ? 0x634b34 : 0x432e20,
    leatherMid: dusty ? 0x826546 : 0x63432d,
    clothPrimary: dusty
      ? 0xb59b72
      : lord
        ? 0x7e2020
        : chief
          ? 0x6b2c24
          : mage
            ? 0x3b2c68
            : shaman
              ? 0x2c5c4a
              : archer
                ? 0x3c4d31
                : 0x5a3b2c,
    clothShade: dusty
      ? 0x8c7451
      : lord
        ? 0x541313
        : mage
          ? 0x251a46
          : 0x3a241b,
    bone: 0xd9ceb2,
    boneShade: 0xb0a384,
    woodDark: 0x4a311f,
    woodMid: 0x6d4a2e,
    warpaint: shaman ? 0xe5dec9 : mage ? 0x4cb8e8 : 0xb33824,
    magicCore: mage ? 0x66e6ff : shaman ? 0x88ff66 : 0xff6b2b,
    claw: 0x3a3228,
  };
}

function buildProfiles(look) {
  const scaleW = look.rank === 'lord' ? 1.12 : look.rank === 'chief' ? 1.04 : 0.96;

  // Continuous hunched axial spine from pelvis (-14) through ribcage (+5) to neck (+12)
  const spine = axialProfile([
    [-14, 30, 7.2 * scaleW, 5.2],
    [-10, 31, 9.6 * scaleW, 6.8],
    [-6, 33, 10.2 * scaleW, 7.6],
    [-2, 38, 10.8 * scaleW, 9.2],
    [1, 44, 12.2 * scaleW, 10.4],
    [4, 49, 12.6 * scaleW, 9.8],
    [6, 53, 8.2 * scaleW, 6.4],
    [8, 55, 5.6, 4.9],
    [11, 58, 5.2, 4.6],
    [13, 60, 4.8, 4.4],
  ]);

  // Prognathous goblin skull and snout running along +Z (z = 6..25)
  const head = axialProfile([
    [2, 58.0, 5.0, 4.6],
    [6, 61.5, 6.8, 6.2],
    [9, 63.0, 8.8, 7.8],
    [12, 63.2, 9.2, 8.2],
    [15, 62.2, 8.6, 7.5],
    [18, 60.6, 7.0, 6.2],
    [21, 59.4, 5.2, 4.9],
    [23, 58.6, 3.8, 3.8],
    [25, 58.0, 2.4, 2.6],
  ]);

  return { spine, head, scaleW };
}

function fillBox({ point }, x0, y0, z0, x1, y1, z1, shadeFn, matKey) {
  const ix0 = Math.floor(Math.min(x0, x1));
  const ix1 = Math.ceil(Math.max(x0, x1));
  const iy0 = Math.floor(Math.min(y0, y1));
  const iy1 = Math.ceil(Math.max(y0, y1));
  const iz0 = Math.floor(Math.min(z0, z1));
  const iz1 = Math.ceil(Math.max(z0, z1));
  for (let z = iz0; z <= iz1; z++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const c = typeof shadeFn === 'function' ? shadeFn(x, y, z) : shadeFn;
        if (c != null) point(x, y, z, c, matKey);
      }
    }
  }
}

function fillEllipsoid({ point }, cx, cy, cz, rx, ry, rz, shadeFn, matKey) {
  const ix0 = Math.floor(cx - rx);
  const ix1 = Math.ceil(cx + rx);
  const iy0 = Math.floor(cy - ry);
  const iy1 = Math.ceil(cy + ry);
  const iz0 = Math.floor(cz - rz);
  const iz1 = Math.ceil(cz + rz);
  for (let z = iz0; z <= iz1; z++) {
    const dz = (z - cz) / rz;
    for (let y = iy0; y <= iy1; y++) {
      const dy = (y - cy) / ry;
      for (let x = ix0; x <= ix1; x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = typeof shadeFn === 'function' ? shadeFn(x, y, z, dx, dy, dz) : shadeFn;
          if (c != null) point(x, y, z, c, matKey);
        }
      }
    }
  }
}

function smoothstep(v) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
}

function jointsMap(joints) {
  if (!joints) return null;
  return Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
}

const GOBLIN_WEAPON_CLIPS = new Set([
  'attack',
  'attack_sweep',
  'attack_cleave',
  'attack_thrust',
  'attack_smash',
  'attack_cast',
]);

function applyGoblinWeaponSlash(joints, t, clip, params, hasShield, handAction) {
  if (!GOBLIN_WEAPON_CLIPS.has(clip)) return;
  const byName = jointsMap(joints);
  if (!byName) return;
  const w = 0.36;
  const s = 0.18;
  const r = 0.46;
  const raw = params?.attackElapsed ?? params?.actionElapsed;
  let elapsed = Math.max(0, raw ?? t);
  if (raw == null) elapsed %= w + s + r;
  const strike = smoothstep((elapsed - w) / s);
  const load = smoothstep(elapsed / w) * (1 - strike);
  const force = strike * (1 - smoothstep((elapsed - w - s) / r));
  const set = (name, rx, ry, rz) => {
    const j = byName[name];
    if (!j) return;
    if (rx != null) j.rotation.x = rx;
    if (ry != null) j.rotation.y = ry;
    if (rz != null) j.rotation.z = rz;
    commitJoint(j);
  };
  set('torso', -0.08 * load + 0.16 * force, 0.22 * (load - force), null);
  set('head', -0.06 * load + 0.06 * force, -0.14 * (load - force), null);
  set('jaw', 0.14 * force, 0, 0);
  if (handAction === 'staff') {
    set('arm_R_upper', -1.25 * load - 0.72 * force, 0.28 * (load - force), 0.52 * load);
    set('arm_R_lower', -0.45 * load - 0.18 * force, null, null);
    set('arm_L_upper', -0.68 * load - 0.48 * force, null, -0.35 * load);
  } else {
    // High-back diagonal windup into sweeping cleaver slash across the front
    set('arm_R_upper', -1.18 * load - 0.52 * force, 0.68 * load - 0.88 * force, 0.62 * load - 0.14 * force);
    set('arm_R_lower', -0.82 * load - 0.18 * force, 0.2 * (load - force), -0.18 * force);
    if (hasShield) {
      // Raise notched war shield forward-inward to guard the chest during slash
      set('arm_L_upper', -0.88 * load - 0.62 * force, 0.34 * load + 0.42 * force, -0.38 * (load + force));
      set('arm_L_lower', -0.58 * load - 0.42 * force, null, null);
    } else {
      set('arm_L_upper', -0.45 * load + 0.22 * force, null, -0.25 * load);
    }
  }
}

const BOTW_CAMP_CLIPS = new Set([
  'roast_food', 'warm_fire', 'doze_nod', 'blow_alarm_horn', 'point_taunt',
  'rock_toss', 'cower_rain', 'campfire_banter', 'celebrate_beat', 'grab_weapon',
]);
const _botwSmooth01 = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
const _botwRotXYZ = (vx, vy, vz, rx, ry, rz) => {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const y1 = vy * cx - vz * sx, z1 = vy * sx + vz * cx;
  const x2 = vx * cy + z1 * sy, z2 = -vx * sy + z1 * cy;
  return [x2 * cz - y1 * sz, x2 * sz + y1 * cz, z2];
};
function applyGoblinBotwClip(joints, t, clip) {
  const key = String(clip || '').trim().toLowerCase();
  if (!BOTW_CAMP_CLIPS.has(key)) return false;
  const byName = jointsMap(joints);
  if (!byName?.pelvis) return false;
  for (const j of Object.values(byName)) {
    if (!j?.pivotLocal) continue;
    j.position.x = j.pivotLocal.x; j.position.y = j.pivotLocal.y; j.position.z = j.pivotLocal.z;
    j.rotation.x = 0; j.rotation.y = 0; j.rotation.z = 0;
  }
  const set = (name, rx, ry, rz) => {
    const j = byName[name]; if (!j) return;
    if (rx != null) j.rotation.x = rx;
    if (ry != null) j.rotation.y = ry;
    if (rz != null) j.rotation.z = rz;
    commitJoint(j);
  };
  const s = Math.sin(t * 2.2), c = Math.cos(t * 2.2), s2 = Math.sin(t * 4.4);
  let pRx = 0, legUp = -0.08, legLo = 0.16;
  if (key === 'roast_food') {
    pRx = 0.08; legUp = -0.26; legLo = 0.44;
    set('torso', 0.16 + 0.03 * s, 0.08 * c, 0.02 * s);
    set('neck', 0.12, 0.05 * c, 0); set('head', 0.18 + 0.04 * Math.sin(t * 3.1), 0.12 * c, 0);
    set('jaw', 0.14 * Math.max(0, Math.sin(t * 3.4)), 0, 0);
    set('arm_R_upper', -0.78 + 0.12 * s, 0.08, 0.14); set('arm_R_lower', -0.92 + 0.16 * c, 0, 0);
    set('arm_L_upper', -0.48 - 0.06 * s, 0, -0.14); set('arm_L_lower', -0.78, 0, 0);
  } else if (key === 'warm_fire') {
    pRx = 0.06; legUp = -0.28; legLo = 0.5;
    set('torso', 0.15, 0.05 * s, 0.045 * Math.sin(t * 6.5));
    set('neck', 0.08, 0, 0); set('head', 0.1, 0.08 * s, 0);
    set('arm_L_upper', -0.84 + 0.06 * s2, 0.1, -0.12); set('arm_L_lower', -0.68, 0, 0);
    set('arm_R_upper', -0.84 - 0.06 * s2, -0.1, 0.12); set('arm_R_lower', -0.68, 0, 0);
  } else if (key === 'doze_nod') {
    const u = ((t % 3.2) + 3.2) % 3.2 / 3.2;
    const snap = _botwSmooth01((u - 0.70) / 0.10) * (1 - _botwSmooth01((u - 0.88) / 0.12));
    const droop = (1 - snap) * (0.45 + 0.55 * Math.min(1, u / 0.70));
    pRx = 0.04 * droop; legUp = -0.14 * droop; legLo = 0.26 * droop;
    set('torso', 0.18 * droop - 0.12 * snap, 0, 0.05 * s * droop);
    set('neck', 0.24 * droop - 0.18 * snap, 0, 0); set('head', 0.34 * droop - 0.26 * snap, 0, 0.14 * droop);
    set('ear_L', 0, 0, -0.2 * droop + 0.22 * snap); set('ear_R', 0, 0, 0.2 * droop - 0.22 * snap);
    set('arm_L_upper', 0.14 * droop - 0.38 * snap, 0, -0.12); set('arm_R_upper', 0.14 * droop - 0.38 * snap, 0, 0.12);
    set('arm_L_lower', -0.32, 0, 0); set('arm_R_lower', -0.32, 0, 0);
  } else if (key === 'blow_alarm_horn') {
    const blast = _botwSmooth01(0.5 + 0.5 * Math.sin(t * 2.4));
    pRx = -0.05 * blast; legUp = -0.16; legLo = 0.3;
    set('torso', -0.18 * blast, 0.1 * blast, 0);
    set('neck', -0.16 * blast, 0, 0); set('head', -0.24 * blast, 0, 0); set('jaw', 0.36 * blast, 0, 0);
    set('arm_R_upper', -1.16 - 0.12 * blast, 0.16, 0.18); set('arm_R_lower', -1.12, 0, 0);
    set('arm_L_upper', -0.44 + 0.12 * blast, 0, -0.24); set('arm_L_lower', -0.68, 0, 0);
    set('ear_L', 0, 0, 0.18 * blast); set('ear_R', 0, 0, -0.18 * blast);
  } else if (key === 'point_taunt') {
    const jab = Math.max(0, Math.sin(t * 4.2));
    pRx = 0.06; legUp = -0.14; legLo = 0.26;
    set('torso', 0.12, -0.2 + 0.32 * jab, 0.04 * s);
    set('head', -0.14, 0.18 * s, 0); set('jaw', 0.42 * Math.abs(Math.sin(t * 6.0)), 0, 0);
    set('arm_R_upper', -1.2 - 0.12 * jab, -0.08, 0.12); set('arm_R_lower', -0.16, 0, 0);
    set('arm_L_upper', 0.24 - 0.14 * s, 0, -0.24); set('arm_L_lower', -0.82, 0, 0);
  } else if (key === 'rock_toss') {
    const u = ((t % 1.8) + 1.8) % 1.8 / 1.8;
    const scoop = _botwSmooth01(u / 0.28) * (1 - _botwSmooth01((u - 0.28) / 0.14));
    const wind = _botwSmooth01((u - 0.25) / 0.22) * (1 - _botwSmooth01((u - 0.50) / 0.14));
    const throwF = _botwSmooth01((u - 0.50) / 0.14) * (1 - _botwSmooth01((u - 0.72) / 0.28));
    pRx = 0.14 * scoop - 0.06 * wind + 0.12 * throwF;
    legUp = -0.34 * scoop - 0.18 * wind - 0.22 * throwF; legLo = 0.62 * scoop + 0.32 * wind + 0.38 * throwF;
    set('torso', 0.18 * scoop - 0.18 * wind + 0.18 * throwF, 0.28 * wind - 0.32 * throwF, 0);
    set('head', 0.1 * scoop - 0.16 * wind + 0.16 * throwF, -0.14 * wind + 0.16 * throwF, 0);
    set('arm_R_upper', -0.45 * scoop - 1.3 * wind - 0.38 * throwF, 0.18 * wind - 0.18 * throwF, 0.22 * wind);
    set('arm_R_lower', -0.4 * scoop - 1.0 * wind - 0.16 * throwF, 0, 0);
    set('arm_L_upper', -0.32 * wind + 0.26 * throwF, 0, -0.2); set('arm_L_lower', -0.52, 0, 0);
  } else if (key === 'cower_rain') {
    const chill = Math.sin(t * 10.5);
    pRx = 0.08; legUp = -0.34; legLo = 0.62;
    set('torso', 0.18, 0, 0.055 * chill);
    set('neck', 0.16, 0, 0); set('head', 0.24, 0, 0.08 * s);
    set('arm_L_upper', -1.14, 0.24, -0.16); set('arm_L_lower', -1.12, 0, 0);
    set('arm_R_upper', -1.14, -0.24, 0.16); set('arm_R_lower', -1.12, 0, 0);
    set('ear_L', 0, 0, -0.22); set('ear_R', 0, 0, 0.22);
  } else if (key === 'campfire_banter') {
    const talk = Math.sin(t * 3.4);
    pRx = 0.04; legUp = -0.12; legLo = 0.22;
    set('torso', 0.06 + 0.05 * Math.cos(t * 2.2), 0.18 * talk, 0.04 * s);
    set('head', 0.08 * s2, 0.22 * c, 0); set('jaw', 0.3 * Math.abs(Math.sin(t * 5.8)), 0, 0);
    set('arm_L_upper', -0.62 + 0.28 * talk, 0, -0.14); set('arm_L_lower', -0.86 + 0.18 * c, 0, 0);
    set('arm_R_upper', -0.62 - 0.28 * talk, 0, 0.14); set('arm_R_lower', -0.86 - 0.18 * c, 0, 0);
  } else if (key === 'celebrate_beat') {
    const beat = Math.sin(t * 5.4), hop = 0.5 + 0.5 * Math.sin(t * 10.8);
    pRx = -0.04; legUp = -0.16 - 0.16 * (1 - hop); legLo = 0.3 + 0.28 * (1 - hop);
    set('torso', -0.14, 0.14 * beat, 0.05 * s);
    set('head', -0.2, 0, 0); set('jaw', 0.38 * Math.abs(beat), 0, 0);
    set('arm_L_upper', -0.92 + 0.32 * beat, 0.14, -0.2); set('arm_L_lower', -1.04, 0, 0);
    set('arm_R_upper', -0.92 - 0.32 * beat, -0.14, 0.2); set('arm_R_lower', -1.04, 0, 0);
  } else if (key === 'grab_weapon') {
    const u = ((t % 1.6) + 1.6) % 1.6 / 1.6;
    const stoop = _botwSmooth01(u / 0.38) * (1 - _botwSmooth01((u - 0.38) / 0.24));
    const rise = _botwSmooth01((u - 0.44) / 0.26);
    pRx = 0.14 * stoop - 0.04 * rise; legUp = -0.44 * stoop - 0.14 * rise; legLo = 0.78 * stoop + 0.24 * rise;
    set('torso', 0.18 * stoop - 0.06 * rise, -0.16 * stoop + 0.16 * rise, 0);
    set('head', 0.24 * stoop - 0.12 * rise, 0, 0);
    set('arm_R_upper', -0.62 * stoop - 0.88 * rise, 0, 0.12); set('arm_R_lower', -0.34 * stoop - 0.94 * rise, 0, 0);
    set('arm_L_upper', -0.36 * stoop - 0.24 * rise, 0, -0.14); set('arm_L_lower', -0.5, 0, 0);
  }
  set('pelvis', pRx, 0, 0);
  const footX = -(pRx + legUp + legLo);
  for (const side of ['L', 'R']) {
    set(`leg_${side}_upper`, legUp, 0, 0);
    set(`leg_${side}_lower`, legLo, 0, 0);
    set(`foot_${side}`, footX, 0, 0);
  }
  const p = byName.pelvis, rt = byName.root;
  if (p && rt) {
    let minY = Infinity;
    const soles = [[-3 * VOXEL_SIZE, -4 * VOXEL_SIZE, -3 * VOXEL_SIZE], [3 * VOXEL_SIZE, -4 * VOXEL_SIZE, -3 * VOXEL_SIZE], [-3 * VOXEL_SIZE, -4 * VOXEL_SIZE, 8 * VOXEL_SIZE], [3 * VOXEL_SIZE, -4 * VOXEL_SIZE, 8 * VOXEL_SIZE]];
    for (const side of ['L', 'R']) {
      const up = byName[`leg_${side}_upper`], lo = byName[`leg_${side}_lower`], ft = byName[`foot_${side}`];
      if (!up || !lo || !ft) continue;
      for (const pt of soles) {
        let [x, y, z] = _botwRotXYZ(pt[0], pt[1], pt[2], ft.rotation.x, ft.rotation.y, ft.rotation.z);
        x += ft.position.x; y += ft.position.y; z += ft.position.z;
        [x, y, z] = _botwRotXYZ(x, y, z, lo.rotation.x, lo.rotation.y, lo.rotation.z);
        x += lo.position.x; y += lo.position.y; z += lo.position.z;
        [x, y, z] = _botwRotXYZ(x, y, z, up.rotation.x, up.rotation.y, up.rotation.z);
        x += up.position.x; y += up.position.y; z += up.position.z;
        [x, y, z] = _botwRotXYZ(x, y, z, p.rotation.x, p.rotation.y, p.rotation.z);
        minY = Math.min(minY, rt.position.y + p.position.y + y);
      }
    }
    if (Number.isFinite(minY)) {
      p.position.y -= minY;
      p.object3D?.position.set(p.position.x, p.position.y, p.position.z);
    }
  }
  return true;
}

function wrapGoblinHandle(handle, hasShield, handAction) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateGoblin(t, clip = 'idle', params) {
    if (applyGoblinBotwClip(handle.joints, t, clip)) return true;
    const out = baseAnimate(t, clip, params);
    if (out !== false) applyGoblinWeaponSlash(handle.joints, t, clip, params, hasShield, handAction);
    return out;
  };
  handle.bindMotion = function bindGoblinMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateGoblin(t, clip = 'idle', params) {
      if (applyGoblinBotwClip(driver.handle?.joints, t, clip)) return true;
      const out = baseUpdate(t, clip, params);
      if (out !== false) applyGoblinWeaponSlash(driver.handle?.joints, t, clip, params, hasShield, handAction);
      return out;
    };
    return driver;
  };
  return handle;
}

function sculptMatBone(model, name, parent, pivot, lo, hi, draw, defaultMat = 'skin_living') {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const safeMat = (m) => (typeof m === 'string' || typeof m === 'number' ? m : defaultMat);
    const point = (x, y, z, color, matKey = defaultMat) => (
      g.set(x - a, y - b, z - c, color, safeMat(matKey))
    );
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const rod = (nodes, color, matKey = defaultMat) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, matKey: safeMat(matKey), stepsPerSeg: 44 },
    );
    function loft(profile, start, end, shade, matKey = defaultMat) {
      const mk = safeMat(matKey);
      for (let z = start; z <= end; z++) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x++) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
            const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
            if (color != null) point(x, y, z, color, mk);
          }
        }
      }
    }
    draw({ point, rod, loft, grid: g, clear });
  });
}

function buildGoblinEliteRig(id = ASSET_ID, ctx = {}) {
  const look = resolveLook(ctx);
  const pal = makePalette(look);
  const { spine, head, scaleW } = buildProfiles(look);
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;
  const isCaster = look.specialty === 'mage' || look.specialty === 'shaman';
  const isArcher = look.specialty === 'archer';
  const handAction = isCaster ? 'staff' : isArcher ? 'spear' : 'sword';
  const hasShield = !isCaster && !isArcher;
  const lookMotionProfile = Object.freeze({
    ...MOTION_PROFILE,
    handAction,
    shield: hasShield,
  });

  const skinShade = (x, y, z, ny = 0, nx = 0) => {
    const n = hash3(x, y, z);
    if (ny < -0.45 && Math.abs(nx) < 0.65) return n > 0.35 ? pal.skinBelly : pal.skinLight;
    if (ny > 0.55) return n > 0.72 ? pal.wart : pal.skinDark;
    return n > 0.65 ? pal.skinLight : n < 0.22 ? pal.skinDark : pal.skinBase;
  };

  const mouth = oralSculpt(head, {
    hinge: [0, 56, 12],
    lip: (z) => 56.6 + 0.08 * (z - 12),
    tip: 24,
    skin: (x, y, z, ny, nx) => skinShade(x, y, z, ny, nx),
    gum: pal.gum,
    palate: pal.palate,
    tongue: pal.tongue,
  });

  const isOuterLip = (x, z) => {
    const [, rx] = head(z);
    return Math.abs(x) >= rx - 2.0;
  };

  const plugPelvisTorso = loftSocketPlug(spine, -4, -1, 0.42, 3);
  const plugTorsoNeck = loftSocketPlug(spine, 6, -1, 0.45, 3);
  const plugNeckHead = loftSocketPlug(head, 10, -1, 0.42, 3);

  const kernel = rig(id, VOXEL_SIZE, 'biped', ctx, {
    oral: mouth.meta,
    motionFit: MOTION_FIT,
    motionProfile: lookMotionProfile,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  sculptor(kernel);
  const part = (name, parent, pivot, lo, hi, drawFn, defaultMat = 'skin_living') =>
    sculptMatBone(kernel, name, parent, pivot, lo, hi, drawFn, defaultMat);
  const isHornLookout = look.roleTag === 'horn_lookout' || look.roleTag === 'horn_blower' || look.roleTag === 'lookout';
  const isFireAlchemist = look.roleTag === 'fire_alchemist' || look.roleTag === 'fire_bomber';

  // 1. PELVIS (main root child, sculpted via axial loft + studded war-belt & tassets)
  part('pelvis', 'root', [0, 31, -7], [-15, 21, -17], [15, 40, 4], (draw) => {
    draw.loft(spine, -14, -3, (x, y, z, ny, nx) => {
      if (y >= 29 && y <= 34) {
        if (Math.abs(x) <= 3 && z >= -5) return look.rank === 'lord' ? pal.bronze : pal.ironMid;
        return (x + z) % 3 === 0 ? pal.ironDark : pal.leatherDark;
      }
      if (y < 29) {
        return Math.abs(x) < 4 ? pal.clothPrimary : pal.leatherMid;
      }
      return skinShade(x, y, z, ny, nx);
    });

    // Front & rear armored loincloth / war-skirt flaps
    fillBox(draw, -4, 22, -4, 4, 30, -1, (x, y, z) => {
      if (y === 22 && (x + 10) % 2 === 0) return null;
      if (Math.abs(x) === 4) return look.rank === 'lord' ? pal.bronze : pal.leatherDark;
      return y % 3 === 0 ? pal.clothShade : pal.clothPrimary;
    });
    fillBox(draw, -5, 24, -14, 5, 30, -11, (x, y) => (y === 24 && Math.abs(x) > 3 ? null : pal.clothShade));

    // Belt trophy skull for chief/lord + curved signaling horn at hip for chief/lookout
    if (look.rank !== 'specialist') {
      fillEllipsoid(draw, 8, 29, -4, 2.4, 2.5, 2.4, (x, y, z) => (y === 29 && z > -2 && Math.abs(x - 8) === 1 ? pal.eyeRim : pal.bone));
    }
    if (look.rank === 'chief' || isHornLookout) {
      draw.rod([[-8, 32, -4, 1.4], [-11, 29, -2, 1.8], [-12, 24, 0, 2.1]], pal.bone);
      fillBox(draw, -13, 27, -4, -9, 29, 0, pal.bronze);
      fillBox(draw, -14, 23, -2, -10, 25, 2, pal.bronze);
    }
    if (look.specialty === 'shaman' || look.specialty === 'mage') {
      for (const sx of [-9, 9]) {
        fillBox(draw, sx - 1, 26, -6, sx + 1, 31, -3, pal.magicCore);
        fillBox(draw, sx, 31, -5, sx, 33, -4, pal.bone);
      }
    }
  }, 'fur');

  // 2. TORSO (hunched ribcage loft + socket plug + rank armor / dust mantle / archer quiver / BotW war-banner)
  part('torso', 'pelvis', [0, 39, -3], [-19, 29, -18], [19, 71, 14], (draw) => {
    plugPelvisTorso.draw(draw.loft, pal.skinDark);
    draw.loft(spine, -4, 6, (x, y, z, ny, nx) => {
      const absX = Math.abs(x);
      // Armored chestplate / lamellar cuirass
      if (look.rank === 'lord' && y >= 37 && y <= 55) {
        if (absX <= 2 && z > 2) return pal.bronze;
        if (y % 4 === 0) return pal.ironEdge;
        return hash3(x, y, z) > 0.78 ? pal.rust : pal.ironDark;
      }
      if ((look.rank === 'chief' || look.specialty === 'heavy') && y >= 38 && y <= 53 && absX <= 11) {
        if (y === 52 || y === 39) return pal.ironEdge;
        return (x + y) % 5 === 0 ? pal.rust : pal.ironMid;
      }
      // Dust coat regional desert mantle draped across upper back and shoulders
      if (look.regional === 'dust_coat' && y >= 45 && z <= 3) {
        return hash3(x, y, z) > 0.45 ? pal.clothPrimary : pal.clothShade;
      }
      // Leather cross-straps for specialist / shaman / mage / archer
      if (Math.abs(x - (y - 44) * 0.7) < 1.8 || Math.abs(x + (y - 44) * 0.7) < 1.8) {
        return pal.leatherDark;
      }
      if (look.specialty === 'shaman' && y >= 41 && y <= 50 && z > 1 && (y % 3 === 0)) {
        return pal.warpaint;
      }
      return skinShade(x, y, z, ny, nx);
    });

    // Iron / leather gorget collar
    fillEllipsoid(draw, 0, 53, 3, 9.5 * scaleW, 2.8, 7.5, (x, y, z, dx, dy, dz) => {
      if (dx * dx + dz * dz < 0.45) return null;
      return look.rank === 'lord' && y >= 54 ? pal.bronze : pal.ironDark;
    });

    // Rank/specialty back attachments & rich BotW silhouettes
    if (look.rank === 'lord') {
      // Twin iron war-banner poles rising behind shoulders with skull finials + forked clan war-banner
      for (const side of [-1, 1]) {
        draw.rod(
          [
            [side * 8, 46, -6, 1.3],
            [side * 10, 56, -9, 1.2],
            [side * 12, 66, -11, 1.1],
          ],
          pal.ironDark,
          'forged_metal',
        );
        fillEllipsoid(draw, side * 12, 66, -11, 2.4, 2.4, 2.4, pal.bone);
        fillBox(draw, side * 12 - 1, 68, -11, side * 12 + 1, 70, -10, pal.bronze, 'forged_metal');
      }
      // Crossbar + sculpted tattered crimson war-banner cloth billowing behind lord shoulders
      draw.rod([[-12, 63, -11, 1.0], [12, 63, -11, 1.0]], pal.bronze, 'forged_metal');
      for (let x = -10; x <= 10; x += 1) {
        const billow = Math.round(Math.sin((x + 10) * 0.45) * 1.4);
        const drop = 31 + Math.abs(x % 4) + (Math.abs(x) <= 2 ? 4 : 0);
        for (let y = drop; y <= 62; y += 1) {
          const zWave = -13 + Math.round(((62 - y) / 31) * -2.2) + (y < 42 ? billow : 0);
          const col = Math.abs(x) >= 9 || y <= drop + 1 ? pal.bronze
            : Math.abs(x) <= 3 && y >= 47 && y <= 55 && ((x === 0) || y === 51) ? pal.warpaint
            : y % 5 === 0 ? pal.clothShade : pal.clothPrimary;
          draw.point(x, y, zWave, col);
          draw.point(x, y, zWave - 1, pal.clothShade);
        }
      }
      // Crimson tribal war-paint chevrons seated strictly flush on iron breastplate
      fillBox(draw, -4, 49, 5, 4, 52, 8, pal.warpaint);
      // Ragged crimson war-cape draped lower back with forked notch
      fillBox(draw, -8, 30, -11, 8, 49, -10, (x, y) => {
        if (y < 36 && Math.abs(x) <= 1) return null;
        return Math.abs(x) >= 7 ? pal.clothShade : pal.clothPrimary;
      });
    } else if (look.rank === 'chief') {
      // Compact shoulder war-banner & curved horn strap (keeps default bounds drift <= 8%!)
      draw.rod([[-8, 47, -7, 1.2], [-10, 56, -10, 1.1], [-11, 64, -12, 1.0]], pal.ironDark, 'forged_metal');
      fillBox(draw, -15, 51, -13, -8, 63, -11, (x, y) => {
        if (y <= 53 && (x + 15) % 2 === 0) return null;
        return x === -11 || y === 62 ? pal.bronze : pal.clothPrimary;
      });
      draw.rod([[-9, 54, 6, 1.5], [0, 47, 9, 1.6], [8, 45, 8, 1.8]], pal.bone);
      fillBox(draw, -3, 47, 8, 0, 50, 11, pal.bronze, 'forged_metal');
      // Crimson war-paint slash across chestplate
      draw.rod([[-7, 50, 7, 1.0], [-2, 46, 8, 1.0]], pal.warpaint);
      draw.rod([[7, 50, 7, 1.0], [2, 46, 8, 1.0]], pal.warpaint);
    } else if (look.specialty === 'heavy') {
      // Riveted iron ram-plate backing & exhaust spikes
      fillBox(draw, -9, 44, -12, 9, 54, -9, pal.ironDark, 'forged_metal');
      for (const sx of [-7, 0, 7]) {
        draw.rod([[sx, 53, -10, 1.4], [sx, 61, -13, 0.9]], pal.ironEdge, 'forged_metal');
      }
      fillBox(draw, -4, 46, 10, 4, 49, 12, pal.warpaint);
    } else if (look.specialty === 'archer') {
      // Back quiver with red-fletched arrows + optional signaling horn for horn_lookout
      draw.rod(
        [
          [-4, 38, -8, 2.6],
          [5, 53, -8, 2.9],
        ],
        pal.leatherMid,
      );
      fillBox(draw, 4, 53, -10, 8, 60, -7, (x, y) => (y >= 57 ? pal.warpaint : pal.woodMid));
      if (isHornLookout) {
        draw.rod([[-10, 52, 6, 1.5], [-2, 46, 9, 1.7], [6, 44, 8, 1.9]], pal.bone);
        fillBox(draw, 5, 43, 7, 9, 47, 10, pal.bronze, 'forged_metal');
      }
    } else if (look.specialty === 'mage') {
      // Fire-alchemist glowing ember pack with twin potion vials (emissive_rune!)
      fillBox(draw, -7, 39, -13, 7, 53, -8, pal.woodDark);
      fillBox(draw, -8, 41, -12, 8, 43, -8, pal.ironDark);
      for (const vx of [-4, 4]) {
        fillBox(draw, vx - 2, 44, -15, vx + 2, 54, -11, isFireAlchemist ? 0xff6b1c : pal.magicCore, 'emissive_rune');
        fillBox(draw, vx - 1, 54, -14, vx + 1, 57, -12, pal.bone);
      }
      fillBox(draw, -2, 48, 5, 2, 52, 8, isFireAlchemist ? 0xff7e24 : pal.magicCore, 'emissive_rune');
    } else if (look.specialty === 'shaman') {
      // Towering dorsal bone-totem banner rack with glowing lime rune beads & feather tassels
      draw.rod([[0, 44, -8, 1.5], [0, 68, -12, 1.3]], pal.woodMid);
      draw.rod([[-10, 63, -12, 1.2], [10, 63, -12, 1.2]], pal.bone);
      fillEllipsoid(draw, 0, 64, -10, 2.5, 2.5, 2.5, pal.bone);
      for (const sx of [-8, 8]) {
        draw.rod([[sx, 62, -12, 1.0], [sx, 50, -14, 1.1]], pal.warpaint);
        fillBox(draw, sx - 1, 47, -15, sx + 1, 50, -13, pal.magicCore, 'emissive_rune');
      }
      // Bone war-paint ribs across chest
      for (const ry of [43, 47, 51]) {
        draw.rod([[-6, ry, 8, 0.9], [6, ry, 8, 0.9]], pal.warpaint);
      }
    }
  });

  // 3. NECK (forward-thrusting muscular goblin neck with socket plug)
  part('neck', 'torso', [0, 54, 5], [-9, 49, 0], [9, 64, 15], (draw) => {
    plugTorsoNeck.draw(draw.loft, pal.skinDark);
    draw.loft(spine, 5, 13, (x, y, z, ny, nx) => {
      if (look.regional === 'dust_coat' && y <= 57) return pal.clothPrimary;
      if (look.specialty === 'mage' && y <= 58) return pal.clothPrimary;
      return skinShade(x, y, z, ny, nx);
    });
  });

  // 4. HEAD (continuous loft with oralSculpt upper cavity, hooked nose, glowing eyes, helm/crown)
  sculptMatBone(kernel, 'head', 'neck', [0, 61, 10], [-13, 52, 2], [13, 80, 28], (draw) => {
    plugNeckHead.draw(draw.loft, pal.skinDark);
    draw.loft(head, 6, 25, (x, y, z, ny, nx, localY) => {
      let c = mouth.upper(x, y, z, ny, nx, localY);
      if (c == null) return null;
      if ((c === pal.gum || c === pal.palate) && isOuterLip(x, z)) {
        c = skinShade(x, y, z, ny, nx);
      }
      if (c === mouth.meta.throat && (isOuterLip(x, z) || localY <= 1.5)) {
        c = skinShade(x, y, z, ny, nx);
      }
      // Shaman warpaint stripes on cheeks & brow
      if (look.specialty === 'shaman' && z >= 14 && z <= 20 && Math.abs(x) >= 4 && y >= 59 && y <= 64 && y % 2 === 0) {
        return pal.warpaint;
      }
      return c;
    });
    mouth.dentition(draw, true);

    // Strictly enclosed internal throat bulkhead (z=12..15) behind closed mouth
    for (let z = 12; z <= 15; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 54; y <= 58; y++) {
          draw.point(x, y, z, mouth.meta.throat);
        }
      }
    }
    // Prominent hooked goblin nose bridge & overhanging brow ridge
    draw.rod(
      [
        [0, 63, 18, 2.3],
        [0, 61, 23, 2.0],
        [0, 58, 26, 1.3],
      ],
      pal.skinLight,
    );
    // Strictly interior vaulted palate (z=19..21) carved after nose rod, enclosed by outer goblin lips & nose bridge
    for (let z = 19; z <= 21; z++) {
      draw.point(-2, 57, z, pal.skinBase);
      draw.point(2, 57, z, pal.skinBase);
      for (let x = -1; x <= 1; x++) {
        const roofY = x === 0 ? 60 : 59;
        for (let y = 56; y < roofY; y++) draw.clear(x, y, z);
        draw.point(x, roofY, z, pal.palate);
      }
    }
    fillBox(draw, -7, 64, 16, 7, 66, 20, (x, y, z) => (Math.abs(x) <= 1 && y === 64 ? pal.skinDark : pal.skinBase));

    // Option B recessed goblin elite eye socket: clear outer recess, solid dark backing, 2x2+ cornea, 2-vox brow overhang & lower shutter
    for (const side of [-1, 1]) {
      for (let x = side * 4 - 1; x <= side * 4 + 1; x++) {
        for (let y = 62; y <= 63; y++) {
          draw.clear(x, y, 20);
          draw.clear(x, y, 21);
        }
        for (let y = 61; y <= 65; y++) {
          draw.point(x, y, 17, 0x141012);
        }
        for (let y = 62; y <= 63; y++) {
          for (let z = 18; z <= 20; z++) {
            draw.point(x, y, z, pal.eyeGlow, 'eye_cornea');
          }
        }
        for (let z = 18; z <= 21; z++) {
          draw.point(x, 64, z, pal.eyeRim, 'eyelid_skin');
          draw.point(x, 65, z, pal.eyeRim, 'eyelid_skin');
          draw.point(x, 61, z, pal.eyeRim, 'eyelid_skin');
        }
      }
    }

    // Rank & specialty headgear + tribal war-paint
    if (look.rank === 'lord') {
      // Spiked horned iron war-crown with crimson crest & cheek war-paint
      fillEllipsoid(draw, 0, 68, 12, 9.8, 5.4, 9.0, (x, y, z, dx, dy) => {
        if (dy < -0.15) return null;
        return y <= 67 ? pal.bronze : hash3(x, y, z) > 0.8 ? pal.rust : pal.ironDark;
      }, 'forged_metal');
      for (const side of [-1, 1]) {
        draw.rod(
          [
            [side * 7, 70, 13, 2.1],
            [side * 11, 74, 14, 1.6],
            [side * 12, 79, 16, 1.0],
          ],
          pal.bone,
        );
        draw.rod([[side * 6, 60, 17, 0.9], [side * 4, 58, 20, 0.9]], pal.warpaint);
      }
      fillBox(draw, -1, 71, 13, 1, 77, 16, pal.bronze, 'forged_metal');
      fillBox(draw, -1, 67, 19, 1, 70, 21, 0xff5a22);
    } else if (look.rank === 'chief') {
      // Riveted horned iron skullcap with crest spike & war-paint stripes
      fillEllipsoid(draw, 0, 68, 12, 9.4, 4.8, 8.6, (x, y, z, dx, dy) => {
        if (dy < -0.1) return null;
        return (x + z) % 4 === 0 ? pal.ironEdge : pal.ironMid;
      }, 'forged_metal');
      draw.rod([[0, 71, 12, 1.9], [0, 76, 11, 0.9]], pal.ironEdge, 'forged_metal');
      for (const side of [-1, 1]) {
        draw.rod([[side * 7, 69, 12, 1.5], [side * 10, 73, 13, 1.1]], pal.bone);
        draw.rod([[side * 6, 60, 17, 0.8], [side * 4, 58, 20, 0.8]], pal.warpaint);
      }
    } else if (look.specialty === 'mage') {
      // Pointed arcane/fire-alchemist cowl hood & ember brow goggles
      fillEllipsoid(draw, 0, 68, 11, 10.0, 5.8, 9.6, (x, y, z, dx, dy) => (dy < -0.25 ? null : pal.clothPrimary));
      draw.rod([[0, 71, 9, 4.2], [0, 76, 4, 2.2], [0, 77, 2, 1.4]], pal.clothShade);
      fillBox(draw, -7, 65, 17, 7, 68, 20, pal.bronze, 'forged_metal');
      if (isFireAlchemist) {
        fillBox(draw, -5, 65, 19, -2, 67, 21, 0xff8426);
        fillBox(draw, 2, 65, 19, 5, 67, 21, 0xff8426);
      }
    } else if (look.specialty === 'shaman') {
      // Antlered beast-skull mask headdress with glowing rune beads & feather crest
      fillEllipsoid(draw, 0, 69, 13, 8.8, 4.4, 8.2, (x, y, z, dx, dy) => (dy < 0 ? null : pal.bone));
      for (const side of [-1, 1]) {
        draw.rod([[side * 5, 71, 12, 1.5], [side * 9, 75, 11, 1.2], [side * 11, 79, 13, 0.9]], pal.bone);
        draw.rod([[side * 8, 74, 11, 1.0], [side * 10, 74, 16, 0.8]], pal.boneShade);
        fillBox(draw, side * 6 - 1, 66, 17, side * 6 + 1, 68, 19, pal.magicCore);
      }
      draw.rod([[0, 72, 9, 1.3], [0, 79, 5, 1.1]], pal.warpaint);
      draw.rod([[-3, 72, 9, 1.0], [-5, 78, 6, 0.9]], pal.magicCore);
      draw.rod([[3, 72, 9, 1.0], [5, 78, 6, 0.9]], pal.magicCore);
    } else {
      // Iron horned brow-band for specialist (archer/heavy/lookout)
      fillBox(draw, -9, 65, 9, 9, 68, 19, (x, y, z) => {
        if (Math.abs(x) < 7 && z > 10 && z < 17) return null;
        return pal.ironDark;
      }, 'forged_metal');
      if (look.specialty === 'heavy') {
        for (const side of [-1, 1]) {
          draw.rod([[side * 7, 68, 12, 1.5], [side * 11, 72, 14, 1.0]], pal.ironEdge, 'forged_metal');
        }
        fillBox(draw, -1, 62, 19, 1, 68, 21, pal.bronze, 'forged_metal');
      } else if (isHornLookout) {
        draw.rod([[0, 69, 10, 1.3], [0, 76, 6, 1.1]], pal.warpaint);
        draw.rod([[3, 69, 10, 1.0], [6, 75, 7, 0.9]], pal.bone);
      }
    }
  });

  // 5. JAW (independent articulated lower jaw carved by oralSculpt + tusks)
  sculptMatBone(kernel, 'jaw', 'head', [0, 56, 12], [-9, 50, 10], [9, 60, 26], (draw) => {
    draw.loft(head, 11, 24, (x, y, z, ny, nx, depth) => {
      const c = mouth.lower(x, y, z, ny, nx, depth);
      if (c == null) return null;
      if ((c === pal.gum || c === pal.tongue) && (isOuterLip(x, z) || depth <= 1.2)) {
        return skinShade(x, y, z, ny, nx);
      }
      return c;
    });
    mouth.dentition(draw, false);
    // Strictly interior recessed tongue trough (z=19..21) enclosed by solid outer chin & lips
    for (let z = 19; z <= 21; z++) {
      for (let x = -1; x <= 1; x++) {
        const floorY = x === 0 ? 53 : 54;
        for (let y = 57; y > floorY; y--) draw.clear(x, y, z);
        draw.point(x, floorY, z, pal.tongue);
        draw.point(x, floorY - 1, z, pal.skinDark);
        draw.point(x, floorY - 2, z, pal.skinDark);
      }
      draw.point(-2, 53, z, pal.skinDark);
      draw.point(2, 53, z, pal.skinDark);
      draw.point(-2, 54, z, pal.skinBase);
      draw.point(2, 54, z, pal.skinBase);
    }
    // Solid outer front lip & chin shell (z=22..23) sealing oral cavity completely from front/side views
    for (let z = 22; z <= 23; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 52; y <= 56; y++) {
          draw.point(x, y, z, y <= 53 ? pal.skinDark : pal.skinBase);
        }
      }
    }
    draw.rod([[-2.6, 56.5, 12, 1.8], [2.6, 56.5, 12, 1.8]], pal.skinDark);

    // Protruding lower goblin tusks
    for (const side of [-1, 1]) {
      draw.rod(
        [
          [side * 3, 55, 21, 1.1],
          [side * 3.5, 59, 23, 0.7],
        ],
        pal.tusk,
      );
    }
  });

  // 6. EARS (ear_L and ear_R, differentiated by form: 'base' vs 'short_ear')
  for (const side of [-1, 1]) {
    const earName = side < 0 ? 'ear_L' : 'ear_R';
    const px = side * 9;
    const isShort = look.form === 'short_ear';
    const tipX = side * (isShort ? 14 : 22);
    const tipY = isShort ? 66 : 70;
    const tipZ = isShort ? 9 : 4;
    const loX = Math.min(px, tipX) - 2;
    const hiX = Math.max(px, tipX) + 2;

    part(earName, 'head', [px, 63, 12], [loX, 59, tipZ - 2], [hiX, tipY + 2, 16], (draw) => {
      draw.rod(
        [
          [px, 63, 12, 2.2],
          [side * (isShort ? 12 : 16), isShort ? 64 : 66, isShort ? 10 : 8, 1.7],
          [tipX, tipY, tipZ, isShort ? 1.1 : 0.8],
        ],
        pal.skinBase,
      );
      // Inner ear cartilage tint
      draw.rod(
        [
          [px + side * 1, 63, 13, 1.2],
          [side * (isShort ? 12 : 17), isShort ? 64 : 67, isShort ? 11 : 8, 0.8],
        ],
        pal.earInner,
      );
      // Ear cuff / brass ring
      fillBox(draw, side * 12 - 1, 61, 10, side * 12 + 1, 63, 12, look.rank === 'lord' ? pal.bronze : pal.ironEdge);
    });
  }

  // 7. ARMS (arm_L_upper, arm_L_lower, arm_R_upper, arm_R_lower)
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const shX = Math.round(side * (13 * scaleW));
    const elX = Math.round(side * (16 * scaleW));
    const haX = Math.round(side * (15 * scaleW));

    part(
      `arm_${tag}_upper`,
      'torso',
      [shX, 51, 2],
      [Math.min(shX, elX) - 6, 34, -6],
      [Math.max(shX, elX) + 6, 59, 10],
      (draw) => {
        draw.rod(
          [
            [shX, 51, 2, 3.6],
            [Math.round((shX + elX) * 0.5), 44, 2, 3.1],
            [elX, 37, 2, 2.8],
          ],
          pal.skinBase,
        );
        // Layered pauldron on shoulder
        const pRad = look.rank === 'lord' ? 5.2 : look.rank === 'chief' ? 4.4 : 3.6;
        fillEllipsoid(draw, shX + side * 1, 52, 2, pRad, 4.0, 4.8, (x, y, z, dx, dy) => {
          if (dy < -0.35) return null;
          if (look.rank === 'lord' && Math.abs(dy) < 0.2) return pal.bronze;
          return look.specialty === 'mage' || look.regional === 'dust_coat' ? pal.clothPrimary : pal.ironMid;
        });
        if (look.rank !== 'specialist' || look.specialty === 'heavy') {
          draw.rod(
            [
              [shX + side * 3, 54, 2, 1.3],
              [shX + side * 6, 57, 2, 0.7],
            ],
            pal.ironEdge,
          );
        }
      },
    );

    // Lower arm + weapon (R) or shield / bow / focus (L)
    const isRight = side > 0;
    const minX = Math.min(elX, haX) - (isRight ? 7 : 10);
    const maxX = Math.max(elX, haX) + (isRight ? 10 : 7);
    const minY = isRight ? 12 : 16;
    const maxY = isRight ? 62 : 52;
    const minZ = -4;
    const maxZ = isRight ? 34 : 24;

    part(`arm_${tag}_lower`, `arm_${tag}_upper`, [elX, 37, 2], [minX, minY, minZ], [maxX, maxY, maxZ], (draw) => {
      // Forearm & leather/iron bracer
      draw.rod(
        [
          [elX, 37, 2, 2.7],
          [Math.round((elX + haX) * 0.5), 32, 5, 2.5],
          [haX, 27, 8, 2.4],
        ],
        pal.skinBase,
      );
      fillEllipsoid(draw, Math.round((elX + haX) * 0.5), 31, 5, 3.0, 3.6, 3.0, pal.leatherDark);
      // Clawed gauntlet fist
      fillEllipsoid(draw, haX, 26, 9, 2.7, 2.6, 2.9, pal.skinLight);

      if (isRight) {
        if (look.specialty === 'mage' || look.specialty === 'shaman') {
          // Gnarled staff with arcane crystal or shaman totem skull
          draw.rod(
            [
              [haX, 14, 7, 1.4],
              [haX, 34, 10, 1.5],
              [haX, 54, 13, 1.3],
            ],
            pal.woodMid,
          );
          if (look.specialty === 'mage') {
            fillEllipsoid(draw, haX, 57, 13, 2.8, 3.4, 2.8, pal.magicCore);
            fillBox(draw, haX - 3, 52, 11, haX + 3, 54, 15, pal.bronze);
          } else {
            fillEllipsoid(draw, haX, 57, 13, 3.0, 3.2, 3.0, pal.bone);
            fillBox(draw, haX - 1, 57, 15, haX + 1, 58, 16, pal.magicCore);
          }
        } else if (look.specialty === 'archer') {
          // Drawn arrow / short hunting dagger in right hand
          draw.rod(
            [
              [haX, 26, 6, 0.9],
              [haX, 27, 20, 0.8],
            ],
            pal.woodMid,
          );
          fillBox(draw, haX - 1, 26, 20, haX + 1, 28, 23, pal.ironEdge);
        } else {
          // Jagged goblin war-cleaver / lord greatsword
          const bladeLen = look.rank === 'lord' ? 24 : 18;
          draw.rod(
            [
              [haX, 25, 5, 1.4],
              [haX, 27, 12, 1.5],
            ],
            pal.woodDark,
          );
          fillBox(draw, haX - 2, 24, 12, haX + 2, 30, 14, look.rank === 'lord' ? pal.bronze : pal.ironDark);
          fillBox(draw, haX - 1, 26, 14, haX + 1, 32, 14 + bladeLen, (x, y, z) => {
            if (y === 32 && z % 4 === 0) return null;
            if (y >= 31 || z >= 12 + bladeLen) return pal.ironEdge;
            return hash3(x, y, z) > 0.78 ? pal.rust : pal.ironMid;
          });
        }
      } else {
        if (look.specialty === 'archer') {
          // Sinew-backed recurve bow in left hand
          draw.rod(
            [
              [haX, 18, 10, 1.2],
              [haX, 27, 13, 1.5],
              [haX, 38, 13, 1.4],
              [haX, 47, 10, 1.1],
            ],
            pal.woodMid,
          );
          fillBox(draw, haX, 19, 9, haX, 46, 9, pal.bone);
        } else if (look.specialty === 'mage' || look.specialty === 'shaman') {
          // Glowing ritual focus orb / bone rattle
          fillEllipsoid(draw, haX - 1, 28, 12, 2.8, 2.8, 2.8, look.specialty === 'mage' ? pal.magicCore : pal.bone);
        } else {
          // Iron-rimmed notched goblin war shield
          const shR = look.rank === 'lord' || look.specialty === 'heavy' ? 8.5 : 6.8;
          fillEllipsoid(draw, haX - 3, 29, 10, 2.2, shR, shR, (x, y, z, dx, dy, dz) => {
            const r2 = dy * dy + dz * dz;
            if (r2 > 0.72) return look.rank === 'lord' ? pal.bronze : pal.ironEdge;
            if (r2 < 0.16) return pal.ironDark;
            return (y + z) % 3 === 0 ? pal.woodDark : pal.woodMid;
          });
        }
      }
    });
  }

  // 8. LEGS & FEET (leg_L_upper, leg_L_lower, foot_L, leg_R_upper, leg_R_lower, foot_R)
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const hipX = side * 7;

    part(`leg_${tag}_upper`, 'pelvis', [hipX, 30, -2], [hipX - 6, 15, -7], [hipX + 6, 34, 7], (draw) => {
      draw.rod(
        [
          [hipX, 31, -2, 4.4],
          [hipX, 24, 0, 3.8],
          [hipX, 17, 3, 3.2],
        ],
        pal.skinBase,
      );
      // Leather thigh guard / tasset plates
      fillEllipsoid(draw, hipX + side * 1, 25, 0, 4.2, 5.2, 4.4, (x, y, z, dx) => {
        if (dx * side < -0.2) return null;
        return look.rank === 'lord' ? pal.ironMid : pal.leatherMid;
      });
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [hipX, 17, 3], [hipX - 5, 3, -4], [hipX + 5, 20, 8], (draw) => {
      draw.rod(
        [
          [hipX, 17, 3, 3.1],
          [hipX, 11, 1, 2.8],
          [hipX, 4, 0, 2.5],
        ],
        pal.skinDark,
      );
      // Iron/leather shin greave & knee cap
      fillEllipsoid(draw, hipX, 17, 4, 3.2, 2.6, 2.4, pal.ironDark);
      fillBox(draw, hipX - 3, 6, 1, hipX + 3, 15, 4, (x, y) => (y % 3 === 0 ? pal.leatherDark : pal.ironMid));
    });

    part(`foot_${tag}`, `leg_${tag}_lower`, [hipX, 4, 1], [hipX - 5, 0, -4], [hipX + 5, 6, 11], (draw) => {
      // Grounded sole at exact y === 0
      fillBox(draw, hipX - 3, 0, -2, hipX + 3, 3, 7, (x, y, z) => {
        if (y === 0) return pal.leatherDark;
        if (z >= 5) return pal.ironMid;
        return pal.leatherMid;
      });
      // Three clawed toes extending forward at y = 0..2
      for (const tx of [-2, 0, 2]) {
        fillBox(draw, hipX + tx, 0, 7, hipX + tx, 1, 9, pal.claw);
      }
      // Ankle wrap
      fillEllipsoid(draw, hipX, 4, 1, 2.8, 2.2, 2.8, pal.leatherDark);
    }, 'fur');
  }

  const handle = kernel.complete();
  handle.look = Object.freeze({ ...look });
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return wrapGoblinHandle(handle, hasShield, handAction);
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildGoblinEliteRig(ASSET_ID, ctx);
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

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const CREATURE_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '哥布林精英族群体系',
  nameEn: 'Goblin Elite Hierarchy',
  rigCategory: 'biped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % EXPLICIT_LOOKS.length;
    return buildGoblinEliteRig(ASSET_ID, {
      lodLevel: 0,
      look: EXPLICIT_LOOKS[idx],
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '哥布林精英族群体系',
  englishName: 'Goblin Elite Hierarchy',
  category: 'creature',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 128,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['skin_living', 'fur', 'forged_metal', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${ASSET_ID}`,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'goblin_scavenger',
    sockets: CREATURE_SOCKETS,
    eyeProfile,
    intelligenceTier,
    emergentActions,
  }),
  creatureFamily: Object.freeze({
    version: 1,
    id: 'goblin',
    ranks: RANKS,
    forms: FORMS,
    specialties: SPECIALTIES,
    regional: COATS,
    looks: EXPLICIT_LOOKS,
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile,
  intelligenceTier,
  emergentActions,
  polymorphicInstance: CREATURE_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}
