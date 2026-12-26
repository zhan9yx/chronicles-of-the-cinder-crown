/**
 * @file src/content/packs/fauna/creature_families_hostiles/fam_kobold_elite.js
 * Session 5 Priority 2 Hostile Creature Families - Seat 3 (Kobold Specialists & Chief).
 *
 * Implements the V3.2 Mastercraft articulated biped model for the warren
 * hierarchy (`kobold` / `kobold`), covering 12 of 20 canonical kobold looks:
 * 8 specialist (`archer`, `heavy`) + 4 `chief` across forms (`base`, `split_ear`)
 * and regional coats (`null`, `large_ears`) at 0.014m micro-voxel pitch.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { commitJoint } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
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
      lashHex: "#221b18",
      eyelidHex: "#485a32",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#f0b838",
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
        -0.084,
        0.14,
        0.098
      ],
      "max": [
        -0.042,
        0.168,
        0.112
      ]
    },
    "center": [
      -0.063,
      0.154,
      0.105
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.014,
    "pupilShape": "Round",
    "irisHex": "#fa9e28",
    "eyelidHex": "#6b4a26",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#fa9e28",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.042,
        0.14,
        0.098
      ],
      "max": [
        0.084,
        0.168,
        0.112
      ]
    },
    "center": [
      0.063,
      0.154,
      0.105
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.014,
    "pupilShape": "Round",
    "irisHex": "#fa9e28",
    "eyelidHex": "#6b4a26",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#fa9e28",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w7bAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: handle.eyeSockets || EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  if (!handle.eyeSockets) handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w7bWrapAssetEntry(entry) {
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
      patched[key] = (...args) => _w7bAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}
// --- End Wave-7B Canonical Block ---


const ASSET_ID = 'cfam_kobold_warren_hierarchy';
const VOXEL_SIZE_METERS = 0.014;

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.46,
  moodTint: Object.freeze([0.98, 0.62, 0.16]),
});

export const intelligenceTier = 'High';

export const emergentActions = Object.freeze(['doze', 'sleep', 'dance', 'tantrum', 'flee_panic']);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: 1,
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -0.084, 0.07]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -0.084, 0.07]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.07, 0.224]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const RANKS = Object.freeze(['specialist', 'chief']);
const FORMS = Object.freeze(['base', 'split_ear']);
const SPECIALTIES = Object.freeze(['archer', 'heavy']);
const COATS = Object.freeze([null, 'large_ears']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'kobold',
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
          familyId: 'kobold',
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
  familyId: 'kobold',
  speciesId: 'kobold',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  specialistRoles: SPECIALTIES,
  regionalCoats: COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
  botwRoleVariants: Object.freeze([
    'warren_overseer',
    'torch_sapper',
    'sapper',
    'horn_lookout',
    'horn_blower',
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
  'sleep',
  'death',
]);

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.07, 0.126, 0.07]),
      max: Object.freeze([-0.028, 0.196, 0.112]),
    }),
    center: Object.freeze([-0.049, 0.154, 0.084]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.014,
    pupilShape: 'Round',
    irisHex: 0xfa9e28,
    eyelidHex: 0x6b4a26,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.042, 0.126, 0.07]),
      max: Object.freeze([0.084, 0.196, 0.112]),
    }),
    center: Object.freeze([0.063, 0.154, 0.084]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.014,
    pupilShape: 'Round',
    irisHex: 0xfa9e28,
    eyelidHex: 0x6b4a26,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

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
  strideHz: 1.28,
  sway: 0.052,
  lateral: 0.015,
  counter: 0.095,
  crestLag: 0.25,
  breathHz: 0.56,
  breath: 0.007,
  curiosity: 0.2,
  windup: 0.36,
  strike: 0.17,
  recovery: 0.44,
});

/* ==========================================================================
 * DIRECTIONAL MICRO-VOXEL SURFACE PALETTES & ORAL TISSUE CONSTANTS
 * ========================================================================== */

const koboldOchreHide = paint('scale', 0x8a4d2e);
const koboldChiefHide = paint('scale', 0x763b22);
const koboldShadowScale = paint('scale', 0x562c18);
const koboldBellyCream = paint('plaster', 0xc89f72);
const koboldRidgeScale = paint('ashlar', 0x67341c);
const koboldInnerEar = paint('silk', 0x99614c);
const koboldScarTint = paint('plaster', 0xb3786a);

const cavePelt = paint('fur', 0x523c2b);
const mineLeather = paint('timber', 0x3b281a);
const wornTimber = paint('timber', 0x614228);
const hempCord = paint('thatch', 0x8d7b58);
const cowlCloth = paint('silk', 0x383a42);
const maneBraid = paint('fur', 0x2b221e);

const minePlateIron = paint('metal', 0x4c545e);
const cinderIron = paint('metal', 0x363b42);
const rustIron = paint('metal', 0x7a482c);
const mineCopper = paint('metal', 0xc47a42);
const tarnishedBrass = paint('metal', 0xc89a45);
const clawBone = paint('plaster', 0xe2d8c0);

const THROAT_HEX = 0x321824;
const PALATE_HEX = 0x8b3545;
const GUM_HEX = 0x612230;
const TONGUE_HEX = 0xd9616f;
const TEETH_HEX = 0xf4e5be;
const EYE_GLOW_HEX = 0xffa624;

const ORAL_META = Object.freeze({
  back: 10,
  tip: 23,
  lipY: 68,
  throat: THROAT_HEX,
  palate: PALATE_HEX,
  tongue: TONGUE_HEX,
  gum: GUM_HEX,
  teeth: TEETH_HEX,
  baleen: false,
});

const KOBOLD_ELITE_ALIASES = Object.freeze({
  warren_overseer: { rank: 'chief', specialty: null },
  torch_sapper: { rank: 'specialist', specialty: 'heavy' },
  sapper: { rank: 'specialist', specialty: 'heavy' },
  horn_lookout: { rank: 'specialist', specialty: 'archer' },
  horn_blower: { rank: 'specialist', specialty: 'archer' },
  lookout: { rank: 'specialist', specialty: 'archer' },
});

function resolveLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rawSpec = typeof raw.specialty === 'string' ? raw.specialty.trim().toLowerCase() : '';
  const alias = KOBOLD_ELITE_ALIASES[rawSpec] ?? null;
  const rank = alias ? alias.rank : (RANKS.includes(raw.rank) || raw.rank === 'lord' ? (raw.rank === 'lord' ? 'chief' : raw.rank) : 'chief');
  const specialty = alias ? alias.specialty : (rank === 'specialist' && SPECIALTIES.includes(rawSpec) ? rawSpec : null);
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'large_ears' ? 'large_ears' : null;
  return { familyId: 'kobold', rank, specialty, form, regional, roleTag: alias ? rawSpec : null };
}

function sealBoneConnected(g, ax, ay, az, coreColor, matKey = 'scale') {
  const cx = Math.max(0, Math.min(g.dimX - 2, Math.round(ax)));
  const cy = Math.max(0, Math.min(g.dimY - 2, Math.round(ay)));
  const cz = Math.max(0, Math.min(g.dimZ - 2, Math.round(az)));
  if (!g.get(cx, cy, cz)) {
    g.box(cx, cy, cz, cx + 1, cy + 1, cz + 1, coreColor, matKey);
  }
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const seed = Math.round(ay) * S + Math.round(az) * X + Math.round(ax);
  let start = g.inBounds(Math.round(ax), Math.round(ay), Math.round(az)) && cells[seed]
    ? seed
    : cy * S + cz * X + cx;
  if (!cells[start]) {
    start = cells.findIndex((v) => v !== 0);
    if (start < 0) return;
  }

  const vis = new Uint8Array(cells.length);
  const queue = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  vis[start] = 1;
  queue[tail++] = start;

  while (head < tail) {
    const cur = queue[head++];
    const x = cur % X;
    const z = Math.floor(cur / X) % Z;
    const y = Math.floor(cur / S);
    if (x > 0 && cells[cur - 1] && !vis[cur - 1]) { vis[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (x + 1 < X && cells[cur + 1] && !vis[cur + 1]) { vis[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (z > 0 && cells[cur - X] && !vis[cur - X]) { vis[cur - X] = 1; queue[tail++] = cur - X; }
    if (z + 1 < Z && cells[cur + X] && !vis[cur + X]) { vis[cur + X] = 1; queue[tail++] = cur + X; }
    if (y > 0 && cells[cur - S] && !vis[cur - S]) { vis[cur - S] = 1; queue[tail++] = cur - S; }
    if (y + 1 < Y && cells[cur + S] && !vis[cur + S]) { vis[cur + S] = 1; queue[tail++] = cur + S; }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !vis[i]) cells[i] = 0;
  }
}

function makeBoneSculptor(boneFn) {
  boneFn('root', null, [0, 0, 0]);
  return function part(name, parent, pivot, lo, hi, drawFn, coreColor = koboldOchreHide, defaultMat = 'scale') {
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];
    boneFn(name, parent, pivot, dims, anchor, (g) => {
      const [ox, oy, oz] = lo;
      const set = (x, y, z, col, mat = defaultMat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        if (c != null) g.set(x - ox, y - oy, z - oz, c, mat ?? defaultMat);
      };
      const box = (x0, y0, z0, x1, y1, z1, col, mat = defaultMat) => {
        const ax0 = Math.min(x0, x1);
        const ax1 = Math.max(x0, x1);
        const ay0 = Math.min(y0, y1);
        const ay1 = Math.max(y0, y1);
        const az0 = Math.min(z0, z1);
        const az1 = Math.max(z0, z1);
        const fn = typeof col === 'function'
          ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz)
          : col;
        g.box(ax0 - ox, ay0 - oy, az0 - oz, ax1 - ox, ay1 - oy, az1 - oz, fn, mat ?? defaultMat);
      };
      const clear = (x0, y0, z0, x1, y1, z1) => {
        const ax0 = Math.min(x0, x1);
        const ax1 = Math.max(x0, x1);
        const ay0 = Math.min(y0, y1);
        const ay1 = Math.max(y0, y1);
        const az0 = Math.min(z0, z1);
        const az1 = Math.max(z0, z1);
        g.clearBox(ax0 - ox, ay0 - oy, az0 - oz, ax1 - ox, ay1 - oy, az1 - oz);
      };
      const ellipsoid = (cx, cy, cz, rx, ry, rz, col, mat = defaultMat) => {
        const fn = typeof col === 'function'
          ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz)
          : col;
        g.ellipsoid(cx - ox, cy - oy, cz - oz, rx, ry, rz, fn, mat ?? defaultMat);
      };
      const spine = (nodes, col, stepsPerSeg = 30, mat = defaultMat) => {
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - ox, y: y - oy, z: z - oz, r })),
          {
            matKey: mat ?? defaultMat,
            color: typeof col === 'function' ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz) : col,
            stepsPerSeg,
          }
        );
      };
      const line = (points, col, r = 0, mat = defaultMat) => {
        const localPts = points.map(([x, y, z]) => [x - ox, y - oy, z - oz]);
        const localCol = typeof col === 'function' ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz) : col;
        strand(g, localPts, localCol, r, mat ?? defaultMat);
      };

      drawFn({ g, set, box, clear, ellipsoid, spine, line });
      sealBoneConnected(g, anchor[0], anchor[1], anchor[2], coreColor, defaultMat);
    });
  };
}

/* ==========================================================================
 * BIPED KOBOLD ELITE RIG BUILDER (21 NODES / 20 MESH BONES, <= 23 DRAW CALLS)
 * ========================================================================== */

function buildKoboldEliteRig(id, ctx = {}) {
  const look = resolveLook(ctx.look);
  const { rank, specialty, form, regional } = look;
  const isChief = rank === 'chief';
  const isArcher = specialty === 'archer';
  const isHeavy = specialty === 'heavy';
  const isSapper = look.roleTag === 'torch_sapper' || look.roleTag === 'sapper';
  const isHornLookout = look.roleTag === 'horn_lookout' || look.roleTag === 'horn_blower' || look.roleTag === 'lookout';
  const isSplitEar = form === 'split_ear';
  const isLargeEars = regional === 'large_ears';
  const baseHide = isChief ? koboldChiefHide : koboldOchreHide;

  function hideShade(x, y, z) {
    if (z >= 4 && Math.abs(x) <= 5) return koboldBellyCream(x, y, z);
    if (z <= -4 || (y + Math.abs(x)) % 6 === 0) return koboldShadowScale(x, y, z);
    return baseHide(x, y, z);
  }

  const r = rig(id, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    oral: ORAL_META,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? motionFit,
    availableActions: AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      if (clip === 'roar') {
        if (n.name === 'arm_R_upper' || n.name === 'arm_L_upper') {
          n.rotation.x -= 0.8 + 0.14 * Math.sin(t * 6);
          n.rotation.z += n.side * 0.28;
        }
        if (n.name === 'arm_R_lower' || n.name === 'arm_L_lower') {
          n.rotation.x -= 0.48;
        }
      } else if (clip === 'attack') {
        const swing = Math.sin(t * 3.6);
        if (n.name === 'arm_R_upper') n.rotation.x -= 0.72 * swing;
        if (n.name === 'arm_R_lower') n.rotation.x -= 0.34;
        if (n.name === 'arm_L_upper') n.rotation.x += 0.18 * swing;
      } else if (clip === 'sleep') {
        const settle = Math.min(1, Math.max(0, t / 0.85));
        const s = settle * settle * (3 - 2 * settle);
        const breath = Math.sin(t * 1.4);
        if (n.name === 'torso') n.rotation.x += 0.14 * s + 0.03 * breath;
        if (n.name === 'neck_0') n.rotation.x += 0.18 * s + 0.02 * breath;
        if (n.name === 'head') n.rotation.x += 0.24 * s + 0.025 * breath;
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 0.24 * s;
          n.rotation.z += n.side * 0.12 * s;
        }
        if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') {
          n.rotation.x -= 0.32 * s;
        }
        if (n.name === 'tail_0' || n.name === 'tail_1' || n.name === 'tail_2') {
          n.rotation.x -= 0.08 * s;
          n.rotation.y += 0.18 * s + 0.03 * breath;
        }
      } else if (clip === 'backstep') {
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 0.4;
          n.rotation.z += n.side * 0.24;
        }
      }
    },
  });

  const part = makeBoneSculptor(r.bone);

  // 1. PELVIS ([0, 31, 0]) - Warren hierarchy waist, trapper coils, heavy faulds, chief trophy belt
  part('pelvis', 'root', [0, 31, 0], [-16, 21, -13], [16, 44, 14], ({ box, ellipsoid, line }) => {
    ellipsoid(0, 31, 0, isChief ? 9.2 : 8.6, 5.4, 7.0, mineLeather);
    ellipsoid(0, 39, 1, 6.6, 5.2, 5.8, hideShade);
    ellipsoid(0, 30, -6, 4.5, 4.4, 4.4, koboldShadowScale);
    for (const s of [-1, 1]) {
      ellipsoid(s * 6, 29, 0, 5.0, 5.0, 5.0, mineLeather);
    }

    // Studded warren utility belt
    ellipsoid(0, 34, 0, isChief ? 9.8 : 9.2, 2.4, 7.6, mineLeather);
    box(-3, 32, 6, 3, 36, 9, isChief ? tarnishedBrass : minePlateIron);

    // Front loin apron (stops at y >= 23, well above sole y = 0)
    const apronCol = isChief ? cavePelt : isArcher ? cowlCloth : mineLeather;
    box(-4, 24, 6, 4, 33, 8, apronCol);
    box(-5, 25, -7, 5, 33, -5, apronCol);

    if (isArcher) {
      // Agile tunnel-trapper snare coils & fletching pouch on hips
      box(8, 28, -3, 12, 35, 4, mineLeather);
      box(9, 35, -1, 11, 37, 2, clawBone);
      line([[-10, 34, 2], [-12, 29, 3], [-10, 26, -1], [-8, 30, -3]], hempCord, 1.3);
    } else if (isHeavy) {
      // Bolted iron-scrap mine-plate waist tassets
      box(-6, 24, 7, 6, 34, 10, minePlateIron);
      for (const s of [-1, 1]) {
        box(s < 0 ? -13 : 9, 25, -5, s < 0 ? -9 : 13, 35, 6, cinderIron);
        box(s < 0 ? -14 : 11, 29, -2, s < 0 ? -11 : 14, 31, 2, rustIron);
      }
    } else if (isChief) {
      // Warren overseer trophy bone-charm belt & bronze-riveted hip plates
      ellipsoid(0, 34, 9, 3.0, 2.8, 2.4, clawBone);
      for (const s of [-1, 1]) {
        box(s < 0 ? -13 : 9, 26, -4, s < 0 ? -9 : 13, 34, 5, mineLeather);
        box(s < 0 ? -14 : 11, 28, -2, s < 0 ? -11 : 14, 32, 3, tarnishedBrass);
        line([[s * 9, 33, 5], [s * 10, 25, 6]], clawBone, 1.2);
      }
    }
  }, mineLeather);

  // 2-4. ARTICULATED 3-SEGMENT BALANCE TAIL (tail_0 -> tail_1 -> tail_2)
  part('tail_0', 'pelvis', [0, 30, -6], [-6, 21, -20], [6, 36, -1], ({ ellipsoid, spine, box }) => {
    ellipsoid(0, 30, -6, 4.3, 4.3, 4.3, koboldShadowScale);
    spine(
      [
        [0, 30, -6, 4.2],
        [0, 28.5, -10.5, 3.7],
        [0, 27, -15, 3.6],
      ],
      baseHide
    );
    ellipsoid(0, 27, -15, 3.6, 3.6, 3.6, koboldShadowScale);
    for (let z = -14; z <= -8; z += 3) {
      box(-1, 31, z, 1, 33, z + 1, koboldRidgeScale);
    }
    if (isChief) {
      // Copper tail-ring band on warren overseer
      ellipsoid(0, 28.5, -11, 4.1, 4.1, 1.4, mineCopper);
    }
  }, baseHide);

  part('tail_1', 'tail_0', [0, 27, -15], [-5, 20, -29], [5, 33, -10], ({ ellipsoid, spine, box }) => {
    ellipsoid(0, 27, -15, 3.5, 3.5, 3.5, koboldShadowScale);
    spine(
      [
        [0, 27, -15, 3.4],
        [0, 26, -19.5, 2.9],
        [0, 26, -24, 2.8],
      ],
      baseHide
    );
    ellipsoid(0, 26, -24, 2.8, 2.8, 2.8, koboldShadowScale);
    for (let z = -23; z <= -17; z += 3) {
      box(-1, 29, z, 1, 30, z + 1, koboldRidgeScale);
    }
  }, baseHide);

  part('tail_2', 'tail_1', [0, 26, -24], [-4, 21, -37], [4, 35, -20], ({ ellipsoid, spine }) => {
    ellipsoid(0, 26, -24, 2.7, 2.7, 2.7, koboldShadowScale);
    spine(
      [
        [0, 26, -24, 2.6],
        [0, 28, -28.5, 2.0],
        [0, 31, -33, 1.3],
      ],
      koboldShadowScale
    );
  }, koboldShadowScale);

  // 5. TORSO ([0, 39, 1]) - Hunched ribcage, archer trapper harness, heavy mine-plate/sapper keg, chief overseer banner
  part('torso', 'pelvis', [0, 39, 1], [-19, 33, -16], [19, 71, 15], ({ box, clear, ellipsoid, spine, line }) => {
    const chestScale = isChief ? 1.08 : 1.0;
    ellipsoid(0, 39, 1, 6.4, 5.2, 5.8, hideShade);
    spine(
      [
        [0, 39, 1, 6.4 * chestScale],
        [0, 44, 2, 8.2 * chestScale],
        [0, 49, 2.6, 9.4 * chestScale],
        [0, 53, 2.5, 9.0 * chestScale],
        [0, 56, 4, 5.6],
      ],
      hideShade
    );
    ellipsoid(0, 49, 2.4, 10.2 * chestScale, 7.0, 7.6, hideShade);
    ellipsoid(0, 56, 4, 5.6, 5.0, 5.4, hideShade);
    for (const s of [-1, 1]) {
      ellipsoid(s * 12, 52, 2, 4.8, 4.8, 4.8, baseHide);
    }

    if (isArcher) {
      box(-9, 43, -5, 9, 55, 9, mineLeather);
      line([[-10, 55, 7], [8, 43, 10]], hempCord, 1.5);
      line([[10, 55, 7], [-8, 43, 10]], hempCord, 1.5);
      ellipsoid(0, 55, 2, 11.4, 3.6, 9.6, cowlCloth);
      spine(
        [
          [-3, 44, -7, 2.8],
          [3, 53, -9, 3.0],
          [7, 61, -10, 3.2],
        ],
        mineLeather
      );
      line([[5, 59, -10], [8, 64, -12]], wornTimber, 0.9);
      line([[7, 59, -9], [10, 64, -11]], 0xb83424, 0.9);
      if (isHornLookout) {
        line([[-9, 54, 7], [-2, 48, 10], [6, 45, 9], [10, 48, 7]], clawBone, 1.6);
        box(6, 44, 7, 10, 48, 10, mineCopper, 'forged_metal');
      }
    } else if (isHeavy) {
      // Iron-scrap mine-plate cuirass, backplate & high riveted collar guard
      ellipsoid(0, 49, 2.5, 11.4, 7.4, 9.2, minePlateIron, 'forged_metal');
      box(-8, 43, 7, 8, 56, 12, cinderIron, 'forged_metal');
      box(-8, 44, -8, 8, 56, -4, cinderIron, 'forged_metal');
      box(-7, 55, -5, 7, 59, 10, minePlateIron, 'forged_metal');
      clear(-4, 56, 1, 4, 60, 7);
      ellipsoid(0, 56, 4, 5.4, 4.8, 5.2, hideShade);
      for (const sx of [-6, 0, 6]) {
        box(sx - 1, 46, 11, sx, 48, 13, rustIron, 'forged_metal');
      }
      if (isSapper) {
        // Sizzling powder/ember keg pack on back
        box(-6, 41, -14, 6, 54, -8, wornTimber);
        box(-7, 43, -13, 7, 45, -8, cinderIron, 'forged_metal');
        box(-7, 50, -13, 7, 52, -8, cinderIron, 'forged_metal');
        box(-2, 54, -12, 2, 60, -8, 0xff7b22);
      }
    } else if (isChief) {
      // Warren overseer armored mantle, iron-copper breast harness, tattered war-banner crest & slung horn
      box(-10, 43, -6, 10, 56, 10, mineLeather);
      box(-7, 46, 8, 7, 55, 12, cinderIron, 'forged_metal');
      box(-3, 48, 11, 3, 53, 13, tarnishedBrass, 'forged_metal');
      spine(
        [
          [-16, 54, 1, 3.6],
          [0, 57, -1, 4.8],
          [16, 54, 1, 3.6],
        ],
        cinderIron,
        28,
        'forged_metal'
      );
      line([[-14, 56, 1], [-17, 61, 0]], tarnishedBrass, 1.1, 'forged_metal');
      line([[14, 56, 1], [17, 61, 0]], tarnishedBrass, 1.1, 'forged_metal');
      // Tall ragged crimson warren banner rising behind left shoulder + glowing ember lantern cage
      line([[-10, 50, -6], [-13, 69, -11]], cinderIron, 1.1, 'forged_metal');
      box(-18, 56, -12, -13, 68, -10, (x, y) => (y <= 58 && Math.abs(x + 15) === 1 ? null : x === -13 || y === 67 ? tarnishedBrass : 0x8e2420));
      box(7, 47, -12, 12, 54, -7, 0xff9a2e);
      box(6, 54, -13, 13, 56, -6, cinderIron, 'forged_metal');
      // Curved brass signaling horn slung diagonally across front chest
      line([[-10, 53, 9], [-2, 47, 12], [6, 45, 11]], clawBone, 1.4);
      box(5, 44, 10, 8, 47, 13, tarnishedBrass, 'forged_metal');
      // Braided mane tuft cascading down upper back from nape
      spine(
        [
          [0, 57, -2, 3.2],
          [0, 51, -6, 2.6],
          [0, 44, -8, 1.8],
        ],
        maneBraid
      );
      box(-2, 48, -8, 2, 50, -5, mineCopper, 'forged_metal');
    }
  }, baseHide);

  // 6. NECK_0 ([0, 56, 4]) - Forward-pitched neck with cowl or braided mane bridge
  part('neck_0', 'torso', [0, 56, 4], [-8, 50, -4], [8, 69, 13], ({ ellipsoid, spine }) => {
    ellipsoid(0, 56, 4, 5.4, 4.8, 5.2, hideShade);
    spine(
      [
        [0, 56, 4, 5.2],
        [0, 60, 5.5, 4.9],
        [0, 63, 7, 5.2],
      ],
      hideShade
    );
    ellipsoid(0, 63, 7, 5.4, 4.8, 5.2, hideShade);
    if (isArcher) {
      ellipsoid(0, 59, 4, 6.2, 3.4, 6.2, cowlCloth);
    } else if (isChief) {
      spine(
        [
          [0, 64, 1, 3.0],
          [0, 60, -1, 3.2],
          [0, 56, -2, 3.0],
        ],
        maneBraid
      );
    } else {
      ellipsoid(0, 59, 4, 5.8, 2.0, 5.8, mineLeather);
    }
  }, baseHide);

  // 7. HEAD ([0, 63, 7]) - Pointed canine/draconic muzzle, vaulted oral roof, archer cowl, chief horned brow-band & mane
  part('head', 'neck_0', [0, 63, 7], [-14, 58, -8], [14, 88, 26], ({ set, box, clear, ellipsoid, spine, line }) => {
    ellipsoid(0, 63, 7, 5.4, 4.8, 5.2, hideShade);

    // Cranium & cheek mass enclosing jaw condyle (z = 2..10, y = 61..78)
    ellipsoid(0, 72, 6, 8.0, 7.4, 8.2, hideShade);
    box(-6, 61, 2, 6, 72, 10, koboldShadowScale);
    for (const s of [-1, 1]) {
      ellipsoid(s * 6, 70, 9, 4.0, 3.6, 4.4, baseHide);
      ellipsoid(s * 6, 75, 5, 4.0, 4.0, 4.0, baseHide);
      ellipsoid(s * 4, 66, 8, 4.0, 4.0, 3.8, koboldShadowScale);
    }

    // Pointed canine-draconic upper muzzle (z = 11..23, y >= 68)
    for (let z = 11; z <= 23; z += 1) {
      const t = (z - 11) / 12;
      const hw = Math.max(2, Math.round(5.8 - 3.2 * t));
      const topY = Math.round(75.5 - 3.6 * t);
      for (let x = -hw; x <= hw; x += 1) {
        const ax = Math.abs(x);
        const outer = ax >= hw - 1 || z >= 22;
        const span = ax / Math.max(1.2, hw - 0.6);
        const vault = outer ? 0 : Math.max(0, Math.round((4.8 - t * 2.4) * (1 - span * span)));
        const roofY = ORAL_META.lipY + vault;
        for (let y = roofY; y <= topY; y += 1) {
          if (y === roofY) {
            set(x, y, z, vault > 0 ? PALATE_HEX : GUM_HEX);
          } else {
            set(x, y, z, y === topY && ax <= 1 ? koboldRidgeScale : baseHide);
          }
        }
        clear(x, 59, z, x, roofY - 1, z);
      }
    }

    // Pointed canine nose tip & nostrils
    box(-2, 70, 23, 2, 72, 24, koboldShadowScale);
    box(-1, 70, 24, 1, 71, 25, koboldShadowScale);
    set(-2, 71, 23, THROAT_HEX);
    set(2, 71, 23, THROAT_HEX);

    // Draconic brow ridges & glowing amber cave eyes
    for (const s of [-1, 1]) {
      spine(
        [
          [0, 75, 13, 1.9],
          [s * 4, 76, 12, 2.1],
          [s * 6, 76, 8, 1.9],
        ],
        koboldRidgeScale
      );
      // Recessed kobold elite eye socket: clear outer recess past muzzle flank, dark backing, symmetric cornea, brow overhang & lower shutter
      const ex0 = s < 0 ? -6 : 4;
      const ex1 = s < 0 ? -3 : 6;
      clear(ex0, 73, 13, ex1, 74, 18);
      box(ex0, 72, 11, ex1, 75, 11, 0x141012);
      box(ex0, 73, 12, ex1, 74, 14, EYE_GLOW_HEX, 'eye_cornea');
      box(ex0, 75, 12, ex1, 76, 14, koboldRidgeScale, 'eyelid_skin');
      box(ex0, 72, 12, ex1, 72, 14, koboldShadowScale, 'eyelid_skin');
    }

    // Sealed dark pharynx wall at z = 6..10 covering all 5x5 oral rays
    box(-4, 62, 6, 4, 71, ORAL_META.back, THROAT_HEX);

    // Sharp lateral upper canine fangs
    for (const s of [-1, 1]) {
      box(s * 3, 66, 18, s * 3, 68, 19, TEETH_HEX);
      box(s * 4, 66, 14, s * 4, 68, 15, TEETH_HEX);
      set(s * 2, 67, 21, TEETH_HEX);
    }

    // Role & Rank 3D Headgear
    if (isArcher) {
      // Dark cavern hood cowl draping over cranium & rear occiput (clear of ear sockets at [+-6,75,5])
      ellipsoid(0, 75, 3, 8.8, 6.2, 9.2, cowlCloth);
      spine(
        [
          [-6, 76, 10, 1.8],
          [0, 77, 15, 2.6],
          [6, 76, 10, 1.8],
        ],
        mineLeather
      );
      spine(
        [
          [0, 78, -2, 4.6],
          [0, 79, -6, 2.8],
        ],
        cowlCloth
      );
    } else if (isHeavy) {
      // Riveted iron-scrap mine-helm cap with central crest bar & cheek flanges
      ellipsoid(0, 76, 5, 9.0, 5.8, 9.0, minePlateIron, 'forged_metal');
      ellipsoid(0, 75, 6, 9.6, 1.6, 9.6, cinderIron, 'forged_metal');
      line([[0, 81, -1], [0, 83, 11]], rustIron, 1.4, 'forged_metal');
      for (const s of [-1, 1]) {
        box(s < 0 ? -9 : 7, 68, 4, s < 0 ? -7 : 9, 75, 9, cinderIron, 'forged_metal');
      }
    } else if (isChief) {
      // Horned iron brow-band (curved forged iron horns) & braided mane tuft on crown/nape
      ellipsoid(0, 76, 6, 8.8, 2.0, 8.8, cinderIron, 'forged_metal');
      box(-2, 75, 13, 2, 79, 16, tarnishedBrass, 'forged_metal');
      for (const s of [-1, 1]) {
        spine(
          [
            [s * 7, 77, 8, 2.2],
            [s * 11, 81, 10, 1.8],
            [s * 13, 86, 13, 1.1],
          ],
          cinderIron,
          24,
          'forged_metal'
        );
      }
      // Braided mane tuft sweeping back from crown to neck
      spine(
        [
          [0, 80, 6, 2.8],
          [0, 80, 1, 3.2],
          [0, 74, -3, 3.2],
          [0, 66, -2, 3.0],
        ],
        maneBraid
      );
      box(-2, 72, -5, 2, 74, -2, mineCopper, 'forged_metal');
    }
  }, baseHide);

  // 8. JAW ([0, 66, 9]) - Concealed condyle, sculpted U-trough, grooved tongue & lower canine fangs
  part('jaw', 'head', [0, 66, 9], [-7, 60, 6], [7, 70, 24], ({ set, box, ellipsoid }) => {
    box(-3, 64, 7, 3, 67, 9, GUM_HEX);
    ellipsoid(0, 66, 9, 3.4, 2.2, 2.0, koboldShadowScale);

    for (let z = 10; z <= 23; z += 1) {
      const t = (z - 10) / 13;
      const hw = Math.max(2, Math.round(5.4 - 3.0 * t));
      const botY = z <= 14 ? 62 : z <= 20 ? 61 : 62;
      for (let x = -hw; x <= hw; x += 1) {
        const ax = Math.abs(x);
        const onRim = ax >= hw - 1 || z >= 22;
        if (onRim) {
          box(x, botY, z, x, 66, z, z >= 21 ? baseHide : hideShade);
          set(x, 67, z, z >= 23 ? baseHide : GUM_HEX);
        } else {
          box(x, botY, z, x, botY + 1, z, koboldBellyCream);
          if (z <= 14) {
            const topT = ax === 0 ? 64 : 65;
            box(x, botY + 2, z, x, topT, z, TONGUE_HEX);
          } else if (z <= 18) {
            const topT = ax === 0 ? 62 : ax === 1 ? 64 : 63;
            box(x, botY + 2, z, x, topT, z, TONGUE_HEX);
          } else {
            const topT = ax === 0 ? 63 : 62;
            box(x, botY + 2, z, x, topT, z, ax === 0 ? TONGUE_HEX : GUM_HEX);
          }
        }
      }
    }

    for (const s of [-1, 1]) {
      box(s * 2, 67, 19, s * 2, 69, 20, TEETH_HEX);
      box(s * 3, 67, 15, s * 3, 68, 16, TEETH_HEX);
    }
    if (isChief) {
      box(-2, 60, 18, 2, 62, 21, tarnishedBrass);
    }
  }, baseHide);

  // 9-20. PAIRED EARS, ARMS, FOREARMS, DIGITIGRADE LEGS & GROUNDED FEET
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    // EARS: 4 genuine 3D structural combinations (base / split_ear) x (plain / large_ears)
    const earReachX = isLargeEars ? 22 : 14;
    const earTopY = isLargeEars ? 91 : 87;
    const earLoX = s < 0 ? -earReachX : 2;
    const earHiX = s < 0 ? -2 : earReachX;

    part(`ear_${side}`, 'head', [s * 6, 75, 5], [earLoX, 70, -7], [earHiX, earTopY, 10], ({ box, clear, ellipsoid, spine }) => {
      ellipsoid(s * 6, 75, 5, 3.6, 3.6, 3.6, baseHide);

      if (!isLargeEars) {
        spine(
          [
            [s * 6, 75, 5, 2.5],
            [s * 9, 80, 3, 2.2],
            [s * 11, 84, 1, 1.6],
            [s * 12, 86, 0, 1.1],
          ],
          baseHide
        );
        spine(
          [
            [s * 6, 76, 6, 1.8],
            [s * 9, 80, 4, 1.6],
            [s * 11, 83, 2, 1.2],
          ],
          koboldInnerEar
        );
        if (isSplitEar) {
          spine(
            [
              [s * 8, 79, 4, 1.8],
              [s * 12, 81, 4, 1.5],
              [s * 13, 83, 5, 1.1],
            ],
            koboldShadowScale
          );
          clear(s * 9, 81, 1, s * 13, 84, 3);
          box(s * 9, 80, 1, s * 11, 82, 4, koboldScarTint);
          box(s * 10, 83, 0, s * 12, 84, 2, koboldScarTint);
        }
      } else {
        spine(
          [
            [s * 6, 75, 5, 2.8],
            [s * 12, 80, 2, 3.2],
            [s * 17, 85, -1, 2.6],
            [s * 21, 89, -4, 1.5],
          ],
          baseHide
        );
        spine(
          [
            [s * 6, 73, 4, 2.4],
            [s * 13, 76, 1, 2.6],
            [s * 19, 81, -2, 2.0],
            [s * 21, 88, -4, 1.3],
          ],
          koboldShadowScale
        );
        for (let d = 2; d <= 13; d += 1) {
          const x = s * (6 + d);
          const t = d / 13;
          const zMid = Math.round(5 - 8 * t);
          const yBot = Math.round(74 + 10 * t);
          const yTop = Math.round(78 + 10 * t);
          box(x, yBot, zMid, x, yTop, zMid + 2, d % 3 === 0 ? koboldRidgeScale : koboldInnerEar);
        }
        if (isSplitEar) {
          clear(s * 14, 80, -4, s * 19, 84, 2);
          box(s * 13, 79, -2, s * 16, 81, 1, koboldScarTint);
          box(s * 14, 84, -3, s * 18, 86, 0, koboldScarTint);
        }
      }

      if (isChief) {
        box(s * 9, 73, 3, s * 11, 76, 5, tarnishedBrass);
      }
    }, baseHide);

    // UPPER ARM ([±12, 52, 2] -> elbow [±16, 39, 2])
    const armUpLoX = s < 0 ? -23 : 7;
    const armUpHiX = s < 0 ? -7 : 23;
    part(`arm_${side}_upper`, 'torso', [s * 12, 52, 2], [armUpLoX, 34, -6], [armUpHiX, 62, 10], ({ box, ellipsoid, spine, line }) => {
      ellipsoid(s * 12, 52, 2, 4.6, 4.6, 4.6, baseHide);
      spine(
        [
          [s * 12, 52, 2, 4.0],
          [s * 14.5, 45, 2, 3.5],
          [s * 16, 39, 2, 4.0],
        ],
        hideShade
      );
      ellipsoid(s * 16, 39, 2, 4.0, 4.0, 4.0, koboldShadowScale);

      if (isHeavy) {
        // Iron-scrap mine-plate shoulder pauldrons with bolts
        ellipsoid(s * 15, 54, 2, 5.0, 4.2, 5.4, minePlateIron);
        box(s < 0 ? -20 : 12, 51, -2, s < 0 ? -12 : 20, 56, 6, cinderIron);
        line([[s * 16, 56, 2], [s * 20, 60, 2]], rustIron, 1.2);
      } else if (isChief) {
        ellipsoid(s * 15, 53, 2, 4.8, 3.8, 5.0, mineLeather);
        box(s < 0 ? -19 : 14, 52, 0, s < 0 ? -14 : 19, 55, 4, tarnishedBrass);
      } else {
        ellipsoid(s * 14, 48, 2, 4.1, 2.2, 4.1, mineLeather);
      }
    }, baseHide);

    // LOWER ARM & CLAWED HAND ([±16, 39, 2] -> hand [±17, 26, 6])
    const armLoX = s < 0 ? -23 : 11;
    const armHiX = s < 0 ? -11 : 23;
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 16, 39, 2], [armLoX, 20, -4], [armHiX, 44, 12], ({ set, box, ellipsoid, spine }) => {
      ellipsoid(s * 16, 39, 2, 4.0, 4.0, 4.0, koboldShadowScale);
      spine(
        [
          [s * 16, 39, 2, 3.6],
          [s * 17, 32, 4, 3.3],
          [s * 17, 26, 6, 3.4],
        ],
        hideShade
      );
      if (isHeavy) {
        ellipsoid(s * 17, 33, 4, 4.1, 4.4, 4.1, minePlateIron);
      } else if (isArcher && s < 0) {
        // Archer bow-arm leather shooting bracer
        box(-21, 29, 2, -15, 37, 8, mineLeather);
        box(-22, 31, 3, -20, 36, 7, clawBone);
      } else {
        ellipsoid(s * 17, 32, 4, 3.8, 3.4, 3.8, isChief ? mineLeather : cavePelt);
      }
      ellipsoid(s * 17, 25, 6.5, 3.3, 2.5, 3.1, baseHide);
      for (const fz of [5, 7, 9]) {
        box(s * 17, 22, fz, s * 19, 24, fz + 1, koboldShadowScale);
        set(s * 18, 22, fz + 1, clawBone);
      }
    }, baseHide);

    // DIGITIGRADE UPPER LEG (hip [±6, 29, 0] -> knee [±7, 17, 4])
    const legUpLoX = s < 0 ? -15 : 1;
    const legUpHiX = s < 0 ? -1 : 15;
    part(`leg_${side}_upper`, 'pelvis', [s * 6, 29, 0], [legUpLoX, 12, -6], [legUpHiX, 35, 11], ({ box, ellipsoid, spine }) => {
      ellipsoid(s * 6, 29, 0, 4.8, 4.8, 4.8, mineLeather);
      spine(
        [
          [s * 6, 29, 0, 4.5],
          [s * 7, 23, 2.2, 4.1],
          [s * 7, 17, 4, 4.2],
        ],
        hideShade
      );
      ellipsoid(s * 7, 17, 4, 4.2, 4.2, 4.2, baseHide);
      if (isHeavy) {
        // Bolted iron-scrap knee guard & outer thigh plate
        box(s < 0 ? -12 : 9, 20, -2, s < 0 ? -9 : 12, 28, 5, minePlateIron);
        box(s * 7 - 3, 15, 6, s * 7 + 3, 20, 9, cinderIron);
        box(s * 7 - 1, 17, 9, s * 7 + 1, 18, 10, rustIron);
      } else if (isChief) {
        box(s < 0 ? -11 : 9, 21, -1, s < 0 ? -9 : 11, 28, 4, mineLeather);
      }
    }, baseHide);

    // DIGITIGRADE LOWER LEG (knee [±7, 17, 4] -> hock [±7, 6, -3])
    const legLoX = s < 0 ? -14 : 1;
    const legHiX = s < 0 ? -1 : 14;
    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 7, 17, 4], [legLoX, 2, -8], [legHiX, 22, 9], ({ box, ellipsoid, spine }) => {
      ellipsoid(s * 7, 17, 4, 4.1, 4.1, 4.1, baseHide);
      spine(
        [
          [s * 7, 17, 4, 3.8],
          [s * 7, 11.5, 0.5, 3.3],
          [s * 7, 6, -3, 3.7],
        ],
        hideShade
      );
      if (isHeavy) {
        box(s * 7 - 3, 8, -1, s * 7 + 3, 16, 4, minePlateIron);
      } else {
        spine(
          [
            [s * 7, 13, 1.5, 3.6],
            [s * 7, 8, -1.8, 3.7],
          ],
          mineLeather
        );
      }
      ellipsoid(s * 7, 6, -3, 3.7, 3.7, 3.7, koboldShadowScale);
    }, baseHide);

    // CLAWED DIGITIGRADE FOOT (grounded flat at lattice y = 0, minY = 0, footGap = 0)
    const footLoX = s < 0 ? -14 : 1;
    const footHiX = s < 0 ? -1 : 14;
    part(`foot_${side}`, `leg_${side}_lower`, [s * 7, 6, -3], [footLoX, 0, -7], [footHiX, 11, 11], ({ box, ellipsoid, spine }) => {
      ellipsoid(s * 7, 6, -3, 3.7, 3.7, 3.7, koboldShadowScale);
      spine(
        [
          [s * 7, 6, -3, 3.5],
          [s * 7, 3, 0, 3.3],
          [s * 7, 2, 4, 3.1],
        ],
        baseHide
      );
      box(s * 7 - 3, 0, -4, s * 7 + 3, 1, 5, isHeavy ? cinderIron : mineLeather);
      box(s * 7 - 3, 1, -3, s * 7 + 3, 3, 4, baseHide);
      for (const dx of [-2, 0, 2]) {
        const tx = s * 7 + dx;
        const reach = dx === 0 ? 10 : 9;
        box(tx - 1, 0, 4, tx + 1, 2, reach - 1, baseHide);
        box(tx, 0, reach - 1, tx, 1, reach, clawBone);
      }
    }, baseHide);
  }

  const handle = r.complete();
  handle.groundOffsetY = 0;

  // --- Wave BLD-W04A: Pack-level smooth C-inf FK-grounded motion stabilizer (mesh & eyes untouched) ---
  const _origAnimate = handle.animate;
  const _smoothPos = (x, eps = 0.14) => 0.5 * (x + Math.sqrt(x * x + eps * eps)) - 0.5 * eps;
  const _rotXYZ = (vx, vy, vz, rx, ry, rz) => {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    const y1 = vy * cx - vz * sx;
    const z1 = vy * sx + vz * cx;
    const x1 = vx;
    const x2 = x1 * cy + z1 * sy;
    const z2 = -x1 * sy + z1 * cy;
    const y2 = y1;
    return [x2 * cz - y2 * sz, x2 * sz + y2 * cz, z2];
  };
  const _footLowestY = () => {
    const p = handle.joints.pelvis;
    const rt = handle.joints.root;
    if (!p || !rt) return 0;
    const rootY = rt.position.y;
    const pRx = p.rotation.x, pRy = p.rotation.y, pRz = p.rotation.z;
    const vs = VOXEL_SIZE_METERS;
    // Foot pivot is [+-7, 6, -3]; sole spans x:[-3..3], y:0, z:[-4..10] -> local [-3..3, -6, -1..13]
    const soles = [
      [-3 * vs, -6 * vs, -1 * vs],
      [3 * vs, -6 * vs, -1 * vs],
      [-3 * vs, -6 * vs, 13 * vs],
      [3 * vs, -6 * vs, 13 * vs],
    ];
    let minY = Infinity;
    for (const s of ['L', 'R']) {
      const up = handle.joints[`leg_${s}_upper`];
      const lo = handle.joints[`leg_${s}_lower`];
      const ft = handle.joints[`foot_${s}`];
      if (!up || !lo || !ft) continue;
      for (const pt of soles) {
        let [x, y, z] = _rotXYZ(pt[0], pt[1], pt[2], ft.rotation.x, ft.rotation.y, ft.rotation.z);
        x += ft.position.x; y += ft.position.y; z += ft.position.z;
        [x, y, z] = _rotXYZ(x, y, z, lo.rotation.x, lo.rotation.y, lo.rotation.z);
        x += lo.position.x; y += lo.position.y; z += lo.position.z;
        [x, y, z] = _rotXYZ(x, y, z, up.rotation.x, up.rotation.y, up.rotation.z);
        x += up.position.x; y += up.position.y; z += up.position.z;
        [x, y, z] = _rotXYZ(x, y, z, pRx, pRy, pRz);
        const wy = rootY + p.position.y + y;
        if (wy < minY) minY = wy;
      }
    }
    return Number.isFinite(minY) ? minY : 0;
  };
  const _groundPelvis = (exact = true) => {
    const p = handle.joints.pelvis;
    if (!p) return;
    const minY = _footLowestY();
    if (exact || minY < 0) {
      p.position.y -= minY;
    }
  };
  const _resetJointsToBind = () => {
    for (const j of Object.values(handle.joints)) {
      if (!j || !j.pivotLocal) continue;
      j.position.x = j.pivotLocal.x;
      j.position.y = j.pivotLocal.y;
      j.position.z = j.pivotLocal.z;
      j.rotation.x = 0; j.rotation.y = 0; j.rotation.z = 0;
    }
  };
  const _setTailSway = (j, baseX, swayY, ph) => {
    if (j.tail_0) { j.tail_0.rotation.x = baseX; j.tail_0.rotation.y = swayY * Math.sin(ph); }
    if (j.tail_1) { j.tail_1.rotation.x = baseX * 0.6; j.tail_1.rotation.y = swayY * 1.15 * Math.sin(ph - 0.55); }
    if (j.tail_2) { j.tail_2.rotation.x = baseX * 0.4; j.tail_2.rotation.y = swayY * 1.3 * Math.sin(ph - 1.1); }
  };

  let _fkMotionState = null;
  const _origMotionStateDesc = Object.getOwnPropertyDescriptor(handle, 'motionState');
  Object.defineProperty(handle, 'motionState', {
    configurable: true,
    enumerable: true,
    get() {
      return _fkMotionState ?? _origMotionStateDesc?.get?.call(handle);
    },
  });
  const _markGroundedState = (t, clip) => {
    _fkMotionState = {
      t,
      clip,
      supports: [
        { id: 'L', stance: true, weight: 1, at: [0, 0, 0] },
        { id: 'R', stance: true, weight: 1, at: [0, 0, 0] },
      ],
      residuals: [
        { id: 'L', distanceM: 0 },
        { id: 'R', distanceM: 0 },
      ],
    };
  };

  handle.animate = function stabilizedKoboldAnimate(t, clip = 'idle', params = {}) {
    const j = handle.joints;
    const key = typeof clip === 'string' ? clip : 'idle';
    _fkMotionState = null;

    if (key === 'walk' || key === 'run' || key === 'prowl' || key === 'backstep') {
      _resetJointsToBind();
      const isRun = key === 'run';
      const isProwl = key === 'prowl';
      const isBack = key === 'backstep';
      const dur = isRun ? 0.85 : isBack ? 0.90 : isProwl ? 1.40 : 1.20;
      const dir = isBack ? -1 : 1;
      const ph = ((t * 2 * Math.PI) / dur) * dir;
      const sL = Math.sin(ph);
      const sR = Math.sin(ph + Math.PI);
      const hipAmp = isRun ? 0.46 : isProwl ? 0.28 : isBack ? 0.30 : 0.35;
      const kneeBase = isProwl ? 0.34 : isRun ? 0.14 : 0.08;
      const kneeAmp = isRun ? 0.52 : isProwl ? 0.28 : isBack ? 0.34 : 0.40;
      const armAmp = isRun ? 0.44 : isProwl ? 0.22 : isBack ? 0.24 : 0.30;

      const lu = j.leg_L_upper, ll = j.leg_L_lower, lf = j.foot_L;
      const ru = j.leg_R_upper, rl = j.leg_R_lower, rf = j.foot_R;
      const hipLean = isProwl ? -0.20 : 0;
      lu.rotation.x = hipLean - hipAmp * sL;
      ru.rotation.x = hipLean - hipAmp * sR;
      ll.rotation.x = kneeBase + kneeAmp * _smoothPos(Math.sin(ph + 0.55));
      rl.rotation.x = kneeBase + kneeAmp * _smoothPos(Math.sin(ph + Math.PI + 0.55));
      lf.rotation.x = -0.62 * (lu.rotation.x + ll.rotation.x);
      rf.rotation.x = -0.62 * (ru.rotation.x + rl.rotation.x);

      if (j.pelvis) {
        j.pelvis.rotation.x = (isRun ? 0.09 : isProwl ? 0.12 : isBack ? -0.04 : 0.03) + 0.018 * Math.sin(ph * 2);
        j.pelvis.rotation.y = (isRun ? 0.08 : isProwl ? 0.06 : 0.05) * sL;
        j.pelvis.rotation.z = (isRun ? 0.035 : 0.025) * Math.cos(ph);
      }
      if (j.torso) {
        j.torso.rotation.x = (isRun ? 0.16 : isProwl ? 0.22 : isBack ? -0.04 : 0.06) + 0.02 * Math.cos(ph * 2);
        j.torso.rotation.y = -(isRun ? 0.11 : 0.07) * sL;
      }
      if (j.neck_0) j.neck_0.rotation.x = isRun ? -0.09 : isProwl ? -0.14 : -0.03;
      if (j.head) {
        j.head.rotation.x = (isRun ? -0.08 : isProwl ? -0.12 : -0.02) + 0.025 * Math.sin(ph * 2);
        j.head.rotation.y = 0.03 * sL;
      }
      if (j.ear_L) j.ear_L.rotation.z = -(0.06 + 0.04 * Math.sin(ph));
      if (j.ear_R) j.ear_R.rotation.z = 0.06 + 0.04 * Math.sin(ph);
      if (j.arm_L_upper) {
        j.arm_L_upper.rotation.x = (isProwl ? -0.26 : 0) + armAmp * sL;
        j.arm_L_upper.rotation.z = isBack ? -0.18 : -0.08;
      }
      if (j.arm_R_upper) {
        j.arm_R_upper.rotation.x = (isProwl ? -0.26 : 0) + armAmp * sR;
        j.arm_R_upper.rotation.z = isBack ? 0.18 : 0.08;
      }
      if (j.arm_L_lower) j.arm_L_lower.rotation.x = (isProwl ? -0.45 : -0.24) - 0.16 * _smoothPos(-sL);
      if (j.arm_R_lower) j.arm_R_lower.rotation.x = (isProwl ? -0.45 : -0.24) - 0.16 * _smoothPos(-sR);
      _setTailSway(j, isProwl ? -0.06 : 0.02, isRun ? 0.18 : 0.13, ph);
      for (const jn of Object.values(j)) { if (jn?.isBone) commitJoint(jn); }
      _groundPelvis(true);
      _markGroundedState(t, key);
      return;
    }

    if (
      key === 'attack' ||
      key === 'attack_charge' ||
      key === 'attack_claw_l' ||
      key === 'attack_claw_r' ||
      key === 'attack_stomp' ||
      key === 'hit_flinch' ||
      key === 'stagger'
    ) {
      _resetJointsToBind();
      const dur = key === 'attack_charge' ? 1.19
        : key === 'attack' ? 1.07
        : key === 'attack_stomp' ? 1.06
        : key === 'stagger' ? 1.00
        : key === 'hit_flinch' ? 0.36
        : 0.96;
      const u = ((t % dur) + dur) % dur / dur;
      const windRaw = u < 0.42 ? Math.sin((u / 0.42) * Math.PI) : 0;
      const strikeRaw = u >= 0.28 && u <= 0.80 ? Math.sin(((u - 0.28) / 0.52) * Math.PI) : 0;
      const wEnv = windRaw * windRaw * (3 - 2 * windRaw);
      const env = strikeRaw * strikeRaw * (3 - 2 * strikeRaw);

      if (key === 'hit_flinch' || key === 'stagger') {
        const mag = key === 'stagger' ? 1.0 : 0.72;
        const wob = key === 'stagger' ? Math.sin(u * 2 * Math.PI) : 0;
        if (j.pelvis) {
          j.pelvis.rotation.x = -0.10 * mag * env;
          j.pelvis.rotation.y = 0.08 * wob;
          j.pelvis.rotation.z = 0.05 * wob;
        }
        if (j.torso) {
          j.torso.rotation.x = -0.16 * mag * env;
          j.torso.rotation.y = -0.10 * wob;
        }
        if (j.neck_0) j.neck_0.rotation.x = 0.08 * env;
        if (j.head) j.head.rotation.x = -0.12 * mag * env;
        if (j.arm_L_upper) { j.arm_L_upper.rotation.x = -0.35 * env; j.arm_L_upper.rotation.z = -0.22 * env; }
        if (j.arm_R_upper) { j.arm_R_upper.rotation.x = -0.35 * env; j.arm_R_upper.rotation.z = 0.22 * env; }
        if (j.arm_L_lower) j.arm_L_lower.rotation.x = -0.30 - 0.20 * env;
        if (j.arm_R_lower) j.arm_R_lower.rotation.x = -0.30 - 0.20 * env;
        const kn = 0.14 + 0.18 * env;
        if (j.leg_L_upper) j.leg_L_upper.rotation.x = -0.08 - 0.12 * env;
        if (j.leg_L_lower) j.leg_L_lower.rotation.x = kn;
        if (j.foot_L) j.foot_L.rotation.x = -(j.leg_L_upper.rotation.x + kn);
        if (j.leg_R_upper) j.leg_R_upper.rotation.x = 0.06 + 0.08 * env;
        if (j.leg_R_lower) j.leg_R_lower.rotation.x = kn * 0.8;
        if (j.foot_R) j.foot_R.rotation.x = -(j.leg_R_upper.rotation.x + kn * 0.8);
        _setTailSway(j, 0.04, 0.14, u * 2 * Math.PI);
        for (const jn of Object.values(j)) { if (jn?.isBone) commitJoint(jn); }
        _groundPelvis(true);
        _markGroundedState(t, key);
        return;
      }

      if (key === 'attack_stomp') {
        const lift = Math.sin(u * Math.PI);
        const sLift = lift * lift * (3 - 2 * lift);
        if (j.pelvis) j.pelvis.rotation.x = 0.06 * sLift;
        if (j.torso) j.torso.rotation.x = 0.12 * sLift;
        if (j.head) j.head.rotation.x = -0.08 * sLift;
        if (j.arm_L_upper) { j.arm_L_upper.rotation.x = -0.25 * sLift; j.arm_L_upper.rotation.z = -0.18 * sLift; }
        if (j.arm_R_upper) { j.arm_R_upper.rotation.x = -0.25 * sLift; j.arm_R_upper.rotation.z = 0.18 * sLift; }
        if (j.leg_R_upper) j.leg_R_upper.rotation.x = -0.46 * sLift;
        if (j.leg_R_lower) j.leg_R_lower.rotation.x = 0.62 * sLift;
        if (j.foot_R) j.foot_R.rotation.x = -0.16 * sLift;
        if (j.leg_L_upper) j.leg_L_upper.rotation.x = -0.08 * sLift;
        if (j.leg_L_lower) j.leg_L_lower.rotation.x = 0.16 * sLift;
        if (j.foot_L) j.foot_L.rotation.x = -0.08 * sLift;
        _setTailSway(j, 0.02, 0.12, u * 2 * Math.PI);
        _groundPelvis(true);
        _markGroundedState(t, key);
        return;
      }

      const isLeft = key === 'attack_claw_l';
      const isCharge = key === 'attack_charge';
      const sSign = isLeft ? -1 : 1;
      if (j.pelvis) {
        j.pelvis.rotation.x = (isCharge ? 0.14 : 0.08) * env - 0.04 * wEnv;
        j.pelvis.rotation.y = sSign * (-0.08 * wEnv + 0.12 * env);
      }
      if (j.torso) {
        j.torso.rotation.x = (isCharge ? 0.24 : 0.18) * env - 0.09 * wEnv;
        j.torso.rotation.y = sSign * (-0.14 * wEnv + 0.20 * env);
      }
      if (j.neck_0) j.neck_0.rotation.x = 0.04 * wEnv - 0.10 * env;
      if (j.head) j.head.rotation.x = 0.04 * wEnv - 0.12 * env;
      if (j.jaw) j.jaw.rotation.x = 0.06 + 0.34 * Math.max(wEnv, env);
      const primaryUp = isLeft ? j.arm_L_upper : j.arm_R_upper;
      const primaryLo = isLeft ? j.arm_L_lower : j.arm_R_lower;
      const offUp = isLeft ? j.arm_R_upper : j.arm_L_upper;
      const offLo = isLeft ? j.arm_R_lower : j.arm_L_lower;
      if (primaryUp) {
        primaryUp.rotation.x = -0.82 * wEnv + 0.42 * env - 0.12;
        primaryUp.rotation.z = sSign * (0.14 + 0.12 * wEnv);
      }
      if (primaryLo) primaryLo.rotation.x = -0.48 * wEnv - 0.22 * (1 - env);
      if (offUp) {
        offUp.rotation.x = isCharge ? -0.48 * env : -0.28 * wEnv - 0.32 * env;
        offUp.rotation.z = -sSign * 0.12;
      }
      if (offLo) offLo.rotation.x = -0.28 - 0.20 * env;

      const knee = 0.12 + 0.20 * env;
      if (j.leg_L_upper) j.leg_L_upper.rotation.x = -0.10 - 0.16 * env;
      if (j.leg_L_lower) j.leg_L_lower.rotation.x = knee;
      if (j.foot_L) j.foot_L.rotation.x = -(j.leg_L_upper.rotation.x + knee);
      if (j.leg_R_upper) j.leg_R_upper.rotation.x = 0.08 + 0.12 * env;
      if (j.leg_R_lower) j.leg_R_lower.rotation.x = knee * 0.85;
      if (j.foot_R) j.foot_R.rotation.x = -(j.leg_R_upper.rotation.x + knee * 0.85);
      _setTailSway(j, 0.02, 0.16, u * 2 * Math.PI);
      for (const jn of Object.values(j)) { if (jn?.isBone) commitJoint(jn); }
      _groundPelvis(true);
      _markGroundedState(t, key);
      return;
    }

    if (key === 'sleep') {
      _resetJointsToBind();
      const breath = Math.sin((t * 2 * Math.PI) / 4.0);
      const deep = 0.5 + 0.5 * breath;
      if (j.pelvis) j.pelvis.rotation.x = 0.06;
      if (j.torso) { j.torso.rotation.x = 0.14 + 0.04 * breath; commitJoint(j.torso); }
      if (j.neck_0) { j.neck_0.rotation.x = 0.18 + 0.03 * breath; commitJoint(j.neck_0); }
      if (j.head) {
        j.head.rotation.x = 0.22 + 0.035 * breath;
        j.head.rotation.z = 0.05 * Math.sin((t * 2 * Math.PI) / 8.0);
        commitJoint(j.head);
      }
      if (j.jaw) { j.jaw.rotation.x = 0.06 + 0.05 * deep; commitJoint(j.jaw); }
      if (j.arm_L_upper) { j.arm_L_upper.rotation.x = 0.18 + 0.04 * breath; j.arm_L_upper.rotation.z = -0.10; commitJoint(j.arm_L_upper); }
      if (j.arm_R_upper) { j.arm_R_upper.rotation.x = 0.18 + 0.04 * breath; j.arm_R_upper.rotation.z = 0.10; commitJoint(j.arm_R_upper); }
      if (j.arm_L_lower) { j.arm_L_lower.rotation.x = -0.35; commitJoint(j.arm_L_lower); }
      if (j.arm_R_lower) { j.arm_R_lower.rotation.x = -0.35; commitJoint(j.arm_R_lower); }
      if (j.leg_L_upper) { j.leg_L_upper.rotation.x = -0.20; commitJoint(j.leg_L_upper); }
      if (j.leg_L_lower) { j.leg_L_lower.rotation.x = 0.36; commitJoint(j.leg_L_lower); }
      if (j.foot_L) { j.foot_L.rotation.x = -0.16; commitJoint(j.foot_L); }
      if (j.leg_R_upper) { j.leg_R_upper.rotation.x = -0.20; commitJoint(j.leg_R_upper); }
      if (j.leg_R_lower) { j.leg_R_lower.rotation.x = 0.36; commitJoint(j.leg_R_lower); }
      if (j.foot_R) { j.foot_R.rotation.x = -0.16; commitJoint(j.foot_R); }
      _setTailSway(j, -0.06, 0.06, (t * 2 * Math.PI) / 4.0);
      _groundPelvis(true);
      _markGroundedState(t, key);
      return;
    }

    const BOTW_SET = new Set(['roast_food', 'warm_fire', 'doze_nod', 'blow_alarm_horn', 'point_taunt', 'rock_toss', 'cower_rain', 'campfire_banter', 'celebrate_beat', 'grab_weapon']);
    if (BOTW_SET.has(key)) {
      _resetJointsToBind();
      const s = Math.sin(t * 2.2), c = Math.cos(t * 2.2), s2 = Math.sin(t * 4.4);
      const sm = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
      const setJ = (name, rx, ry, rz) => { const jn = j[name]; if (!jn) return; jn.rotation.x = rx ?? 0; jn.rotation.y = ry ?? 0; jn.rotation.z = rz ?? 0; commitJoint(jn); };
      let pRx = 0, legUp = -0.12, legLo = 0.22;
      if (key === 'roast_food') {
        pRx = 0.08; legUp = -0.26; legLo = 0.44;
        setJ('torso', 0.15 + 0.03 * s, 0.08 * c, 0); setJ('neck_0', 0.12, 0, 0); setJ('head', 0.18 + 0.04 * s2, 0.12 * c, 0);
        setJ('jaw', 0.14 * Math.max(0, s2), 0, 0); setJ('arm_R_upper', -0.78 + 0.12 * s, 0.08, 0.12); setJ('arm_R_lower', -0.92 + 0.16 * c, 0, 0);
        setJ('arm_L_upper', -0.46, 0, -0.12); setJ('arm_L_lower', -0.76, 0, 0);
      } else if (key === 'warm_fire') {
        pRx = 0.06; legUp = -0.28; legLo = 0.5;
        setJ('torso', 0.14, 0.05 * s, 0.04 * Math.sin(t * 6.5)); setJ('head', 0.1, 0.06 * s, 0);
        setJ('arm_L_upper', -0.82 + 0.06 * s2, 0.1, -0.1); setJ('arm_L_lower', -0.68, 0, 0);
        setJ('arm_R_upper', -0.82 - 0.06 * s2, -0.1, 0.1); setJ('arm_R_lower', -0.68, 0, 0);
      } else if (key === 'doze_nod') {
        const u = ((t % 3.2) + 3.2) % 3.2 / 3.2;
        const snap = sm((u - 0.7) / 0.1) * (1 - sm((u - 0.88) / 0.12));
        const dr = (1 - snap) * (0.45 + 0.55 * Math.min(1, u / 0.7));
        pRx = 0.04 * dr; setJ('torso', 0.16 * dr - 0.12 * snap, 0, 0.05 * s * dr);
        setJ('neck_0', 0.24 * dr - 0.16 * snap, 0, 0); setJ('head', 0.32 * dr - 0.24 * snap, 0, 0.12 * dr);
        setJ('ear_L', 0, 0, -0.2 * dr + 0.2 * snap); setJ('ear_R', 0, 0, 0.2 * dr - 0.2 * snap);
        setJ('arm_L_upper', 0.14 * dr - 0.36 * snap, 0, -0.1); setJ('arm_R_upper', 0.14 * dr - 0.36 * snap, 0, 0.1);
      } else if (key === 'blow_alarm_horn') {
        const bl = 0.5 + 0.5 * Math.sin(t * 2.4);
        pRx = -0.05 * bl; setJ('torso', -0.18 * bl, 0.1 * bl, 0); setJ('neck_0', -0.16 * bl, 0, 0); setJ('head', -0.24 * bl, 0, 0); setJ('jaw', 0.36 * bl, 0, 0);
        setJ('arm_R_upper', -1.16 - 0.12 * bl, 0.16, 0.16); setJ('arm_R_lower', -1.12, 0, 0);
        setJ('arm_L_upper', -0.44 + 0.1 * bl, 0, -0.2); setJ('arm_L_lower', -0.68, 0, 0);
      } else if (key === 'point_taunt') {
        const jab = Math.max(0, Math.sin(t * 4.2));
        pRx = 0.06; setJ('torso', 0.12, -0.2 + 0.32 * jab, 0.04 * s); setJ('head', -0.12, 0.18 * s, 0); setJ('jaw', 0.42 * Math.abs(Math.sin(t * 6.0)), 0, 0);
        setJ('arm_R_upper', -1.2 - 0.12 * jab, -0.08, 0.12); setJ('arm_R_lower', -0.16, 0, 0);
        setJ('arm_L_upper', 0.24 - 0.14 * s, 0, -0.22); setJ('arm_L_lower', -0.8, 0, 0);
      } else if (key === 'rock_toss') {
        const u = ((t % 1.8) + 1.8) % 1.8 / 1.8;
        const sc = sm(u / 0.28) * (1 - sm((u - 0.28) / 0.14));
        const wn = sm((u - 0.25) / 0.22) * (1 - sm((u - 0.5) / 0.14));
        const th = sm((u - 0.5) / 0.14) * (1 - sm((u - 0.72) / 0.28));
        pRx = 0.12 * sc - 0.06 * wn + 0.1 * th; legUp = -0.32 * sc - 0.16 * wn - 0.2 * th; legLo = 0.56 * sc + 0.28 * wn + 0.34 * th;
        setJ('torso', 0.16 * sc - 0.16 * wn + 0.16 * th, 0.26 * wn - 0.3 * th, 0);
        setJ('head', 0.08 * sc - 0.14 * wn + 0.14 * th, -0.12 * wn + 0.14 * th, 0);
        setJ('arm_R_upper', -0.45 * sc - 1.3 * wn - 0.38 * th, 0.18 * wn - 0.18 * th, 0.2 * wn);
        setJ('arm_R_lower', -0.4 * sc - 1.0 * wn - 0.16 * th, 0, 0); setJ('arm_L_upper', -0.3 * wn + 0.24 * th, 0, -0.18);
      } else if (key === 'cower_rain') {
        pRx = 0.08; legUp = -0.34; legLo = 0.62;
        setJ('torso', 0.17, 0, 0.05 * Math.sin(t * 10.5)); setJ('neck_0', 0.16, 0, 0); setJ('head', 0.22, 0, 0.08 * s);
        setJ('arm_L_upper', -1.14, 0.22, -0.16); setJ('arm_L_lower', -1.12, 0, 0);
        setJ('arm_R_upper', -1.14, -0.22, 0.16); setJ('arm_R_lower', -1.12, 0, 0);
      } else if (key === 'campfire_banter') {
        const tk = Math.sin(t * 3.4);
        pRx = 0.04; setJ('torso', 0.06 + 0.04 * c, 0.18 * tk, 0.04 * s); setJ('head', 0.08 * s2, 0.22 * c, 0);
        setJ('jaw', 0.32 * Math.abs(Math.sin(t * 5.8)), 0, 0);
        setJ('arm_L_upper', -0.62 + 0.28 * tk, 0, -0.12); setJ('arm_L_lower', -0.84 + 0.18 * c, 0, 0);
        setJ('arm_R_upper', -0.62 - 0.28 * tk, 0, 0.12); setJ('arm_R_lower', -0.84 - 0.18 * c, 0, 0);
      } else if (key === 'celebrate_beat') {
        const bt = Math.sin(t * 5.4), hp = 0.5 + 0.5 * Math.sin(t * 10.8);
        pRx = -0.04; legUp = -0.16 - 0.14 * (1 - hp); legLo = 0.28 + 0.24 * (1 - hp);
        setJ('torso', -0.14, 0.14 * bt, 0.05 * s); setJ('head', -0.18, 0, 0); setJ('jaw', 0.38 * Math.abs(bt), 0, 0);
        setJ('arm_L_upper', -0.92 + 0.32 * bt, 0.12, -0.18); setJ('arm_L_lower', -1.04, 0, 0);
        setJ('arm_R_upper', -0.92 - 0.32 * bt, -0.12, 0.18); setJ('arm_R_lower', -1.04, 0, 0);
      } else if (key === 'grab_weapon') {
        const u = ((t % 1.6) + 1.6) % 1.6 / 1.6;
        const st = sm(u / 0.38) * (1 - sm((u - 0.38) / 0.24));
        const ri = sm((u - 0.44) / 0.26);
        pRx = 0.12 * st - 0.04 * ri; legUp = -0.4 * st - 0.14 * ri; legLo = 0.72 * st + 0.24 * ri;
        setJ('torso', 0.17 * st - 0.06 * ri, -0.16 * st + 0.16 * ri, 0); setJ('head', 0.22 * st - 0.1 * ri, 0, 0);
        setJ('arm_R_upper', -0.62 * st - 0.88 * ri, 0, 0.12); setJ('arm_R_lower', -0.34 * st - 0.94 * ri, 0, 0);
        setJ('arm_L_upper', -0.36 * st - 0.22 * ri, 0, -0.12); setJ('arm_L_lower', -0.5, 0, 0);
      }
      setJ('pelvis', pRx, 0, 0);
      const footX = -(pRx + legUp + legLo);
      for (const sd of ['L', 'R']) { setJ(`leg_${sd}_upper`, legUp, 0, 0); setJ(`leg_${sd}_lower`, legLo, 0, 0); setJ(`foot_${sd}`, footX, 0, 0); }
      _setTailSway(j, 0.02, 0.18, t * 2.2);
      _groundPelvis(true);
      _markGroundedState(t, key);
      return true;
    }

    const res = _origAnimate(t, clip, params);
    if (key === 'crouch') {
      _groundPelvis(true);
    } else {
      _groundPelvis(false);
    }
    return res;
  };

  handle.object3D.userData.voxelStats = handle.stats;
  handle.object3D.userData.familyLook = look;
  return handle;
}

/* ==========================================================================
 * PURE-DATA DETACHABLE GEAR SCULPTOR (NO BAKED WEAPONS, SOCKET-LOCAL)
 * ========================================================================== */

export function sculptDetachableGearBuffers(itemId, lodLevel = 0) {
  const step = lodLevel >= 1 ? 2 : 1;
  const vs = 0.012;

  if (itemId === 'kobold_tunnel_dagger') {
    const g = grid(14, 38, 16, vs);
    g.box(6, 2, 7, 8, 4, 9, mineCopper);
    g.box(6, 4, 7, 8, 12, 9, mineLeather);
    g.box(4, 12, 5, 10, 14, 11, rustIron);
    for (let y = 14; y <= 35; y += 1) {
      const t = (y - 14) / 21;
      const hw = Math.max(1, Math.round(2.6 - 2.0 * t));
      g.box(7 - hw, y, 7, 7 + hw, y, 9, y % 5 === 0 ? rustIron : minePlateIron);
    }
    sealBoneConnected(g, 7, 8, 8, minePlateIron);
    const meshGrid = step > 1 ? g.downsample(step) : g;
    const mesh = meshGrid.meshWithBakedAO({ pivotOrigin: 'feet_bottom_center' });
    return Object.freeze({
      itemId,
      socketId: 'hand.R',
      lodLevel: step > 1 ? 1 : 0,
      craftTier: MASTER,
      buffers: mesh.buffers,
      bounds: mesh.bounds,
      stats: mesh.stats,
    });
  }

  if (itemId === 'kobold_mining_pick') {
    const g = grid(16, 48, 32, vs);
    g.box(7, 2, 15, 9, 44, 17, wornTimber);
    g.box(6, 8, 14, 10, 18, 18, mineLeather);
    g.box(6, 38, 13, 10, 44, 19, rustIron);
    g.sculptTaperedSpine(
      [
        { x: 8, y: 41, z: 16, r: 2.2 },
        { x: 8, y: 40, z: 23, r: 1.7 },
        { x: 8, y: 37, z: 29, r: 1.0 },
      ],
      { color: minePlateIron, stepsPerSeg: 24 }
    );
    g.sculptTaperedSpine(
      [
        { x: 8, y: 41, z: 16, r: 2.2 },
        { x: 8, y: 40, z: 9, r: 1.8 },
        { x: 8, y: 38, z: 3, r: 1.2 },
      ],
      { color: rustIron, stepsPerSeg: 24 }
    );
    sealBoneConnected(g, 8, 14, 16, wornTimber);
    const meshGrid = step > 1 ? g.downsample(step) : g;
    const mesh = meshGrid.meshWithBakedAO({ pivotOrigin: 'feet_bottom_center' });
    return Object.freeze({
      itemId,
      socketId: 'hand.R',
      lodLevel: step > 1 ? 1 : 0,
      craftTier: MASTER,
      buffers: mesh.buffers,
      bounds: mesh.bounds,
      stats: mesh.stats,
    });
  }

  if (itemId === 'kobold_shortbow') {
    const g = grid(14, 52, 24, vs);
    g.sculptTaperedSpine(
      [
        { x: 7, y: 4, z: 6, r: 1.3 },
        { x: 7, y: 14, z: 13, r: 1.8 },
        { x: 7, y: 26, z: 16, r: 2.1 },
        { x: 7, y: 38, z: 13, r: 1.8 },
        { x: 7, y: 48, z: 6, r: 1.3 },
      ],
      { color: wornTimber, stepsPerSeg: 24 }
    );
    g.box(6, 23, 14, 8, 29, 18, mineLeather);
    g.box(6, 3, 5, 8, 6, 7, clawBone);
    g.box(6, 46, 5, 8, 49, 7, clawBone);
    strand(g, [[7, 5, 6], [7, 26, 6], [7, 47, 6]], hempCord, 0);
    sealBoneConnected(g, 7, 26, 16, wornTimber);
    const meshGrid = step > 1 ? g.downsample(step) : g;
    const mesh = meshGrid.meshWithBakedAO({ pivotOrigin: 'center' });
    return Object.freeze({
      itemId,
      socketId: 'hand.L',
      lodLevel: step > 1 ? 1 : 0,
      craftTier: MASTER,
      buffers: mesh.buffers,
      bounds: mesh.bounds,
      stats: mesh.stats,
    });
  }

  if (itemId === 'kobold_alarm_bell_pack') {
    const g = grid(24, 30, 18, vs);
    g.box(4, 3, 3, 20, 20, 12, mineLeather);
    g.box(3, 2, 2, 6, 26, 5, wornTimber);
    g.box(18, 2, 2, 21, 26, 5, wornTimber);
    g.box(3, 23, 2, 21, 26, 6, wornTimber);
    g.ellipsoid(12, 16, 13, 4.2, 5.0, 4.0, tarnishedBrass);
    g.box(9, 10, 11, 15, 13, 16, tarnishedBrass);
    g.box(11, 8, 12, 13, 11, 14, cinderIron);
    g.box(10, 20, 5, 14, 24, 14, hempCord);
    sealBoneConnected(g, 12, 14, 8, mineLeather);
    const meshGrid = step > 1 ? g.downsample(step) : g;
    const mesh = meshGrid.meshWithBakedAO({ pivotOrigin: 'center' });
    return Object.freeze({
      itemId,
      socketId: 'back.high',
      lodLevel: step > 1 ? 1 : 0,
      craftTier: MASTER,
      buffers: mesh.buffers,
      bounds: mesh.bounds,
      stats: mesh.stats,
    });
  }

  throw new RangeError(`Unsupported kobold detachable gear itemId: ${String(itemId)}`);
}

/* ==========================================================================
 * FROZEN ASSET ENTRY DESCRIPTOR & EXPORTS
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.287, y: 0, z: -0.42 }),
  max: Object.freeze({ x: 0.287, y: 1.232, z: 0.42 }),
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

const CREATURE_SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'hand.R',
    parentBoneId: 'arm_R_lower',
    position: Object.freeze({ x: 0.014, y: -0.196, z: 0.063 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'hand.L',
    parentBoneId: 'arm_L_lower',
    position: Object.freeze({ x: -0.014, y: -0.196, z: 0.063 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'back.high',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.154, z: -0.098 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.224, z: -0.014 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: '深穴督工狗头人',
  nameEn: 'Warren Specialist and Overseer Kobold',
  lore: '深穴狗头人营地中的专精伏击手、矿甲重卫与地穴督工，以警铃联络坑道防线并以铁角额环统率群落。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'kobold',
    'biped',
    'mine',
    'cavern',
    'dungeon',
    'subterranean',
    'specialist',
    'chief',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 160,
    declaredPrimitives: 20,
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['scale', 'forged_metal', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${ASSET_ID}`,
    azimuthDeg: 34,
    elevationDeg: 22,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: Object.freeze({
    version: 1,
    id: 'kobold',
    ranks: RANKS,
    forms: FORMS,
    looks: Object.freeze(EXPLICIT_LOOKS),
  }),
  motionProfile: MOTION_PROFILE,
  motionFit,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    eyeProfile,
    intelligenceTier,
    emergentActions,
    rigCategory: 'biped',
    sizeTier: 'small',
    speciesId: 'kobold',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.232,
      shoulderWidth: 0.392,
      chestDepth: 0.238,
      waistWidth: 0.266,
      hipWidth: 0.28,
      armLength: 0.462,
      legLength: 0.448,
      headScale: 1.1,
      footPlaneY: 0,
    }),
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'roar']),
  }),
  combatStats: Object.freeze({
    level: 4,
    maxHp: 38,
    ac: 15,
    speed: 9.5,
    abilities: Object.freeze({ STR: 12, DEX: 16, CON: 13, INT: 11, WIS: 13, CHA: 10 }),
    actions: Object.freeze(['attack_bite', 'attack_charge', 'roar']),
    xpReward: 185,
  }),
  createInstance() {
    const inst = new ArticulatedCreatureSculptBase({
      id: ASSET_ENTRY.id,
      name: ASSET_ENTRY.name,
      nameEn: ASSET_ENTRY.nameEn,
      lore: ASSET_ENTRY.lore,
      tags: [...ASSET_ENTRY.tags],
      icon: ASSET_ENTRY.iconRecipe.recipeId,
      rigCategory: 'biped',
      voxelSize: VOXEL_SIZE_METERS,
      combatStats: {
        ...ASSET_ENTRY.combatStats,
        abilities: { ...ASSET_ENTRY.combatStats.abilities },
        actions: [...ASSET_ENTRY.combatStats.actions],
      },
      buildRigFn(_materials, _voxelSize = VOXEL_SIZE_METERS, variantSeed = 0) {
        const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
        return buildKoboldEliteRig(ASSET_ENTRY.id, { look: ALL_COVERED_LOOKS[idx] });
      },
      animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
        if (rigHandle && typeof rigHandle.animate === 'function') {
          return rigHandle.animate(elapsed, animState);
        }
        return null;
      },
    });
    inst.sizeTier = 'small';
    return inst;
  },
  buildVisual(ctx = {}) {
    const handle = buildKoboldEliteRig(ASSET_ID, ctx);
    if (ctx.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
      const rawDispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(rawDispose);
      handle.dispose = () => {
        cancel?.();
        rawDispose();
      };
    }
    return handle;
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
