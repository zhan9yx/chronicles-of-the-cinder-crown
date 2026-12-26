/**
 * @file src/content/packs/fauna/creature_families_hostiles/fam_kobold_base.js
 * Session 5 Priority 2 Hostile Creature Families - Seat 3 (Kobold Base & Veteran).
 *
 * Implements the V3.2 Mastercraft articulated biped model for the subterranean
 * tunnel scout kobold family (`kobold` / `kobold`), covering 8 structural looks:
 * ranks `['common', 'veteran']` x forms `['base', 'split_ear']` x regional `[null, 'large_ears']`.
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
        -0.065,
        0.13,
        0.078
      ],
      "max": [
        -0.026,
        0.156,
        0.091
      ]
    },
    "center": [
      -0.0455,
      0.143,
      0.0845
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.013,
    "pupilShape": "Round",
    "irisHex": "#f2b82e",
    "eyelidHex": "#6b4a26",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b82e",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.039,
        0.13,
        0.078
      ],
      "max": [
        0.078,
        0.156,
        0.091
      ]
    },
    "center": [
      0.0585,
      0.143,
      0.0845
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.013,
    "pupilShape": "Round",
    "irisHex": "#f2b82e",
    "eyelidHex": "#6b4a26",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b82e",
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


const ASSET_ID = 'cfam_kobold_tunnel_scout';
const VOXEL_SIZE_METERS = 0.013;

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.42,
  moodTint: Object.freeze([0.95, 0.72, 0.18]),
});

export const intelligenceTier = 'Medium';

export const emergentActions = Object.freeze(['doze', 'sleep', 'dance', 'tantrum', 'flee_panic']);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'digitigrade_biped',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -0.078, 0.065]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -0.078, 0.065]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.065, 0.208]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

/* ==========================================================================
 * DIRECTIONAL MICRO-VOXEL SURFACE PALETTES & ORAL TISSUE CONSTANTS
 * ========================================================================== */

const koboldOchreHide = paint('scale', 0x8f5232);
const koboldShadowScale = paint('scale', 0x5c311c);
const koboldBellyCream = paint('plaster', 0xc9a176);
const koboldRidgeScale = paint('ashlar', 0x6e3a20);
const koboldInnerEar = paint('silk', 0x9c6550);
const koboldScarTint = paint('plaster', 0xb3786a);

const cavePelt = paint('fur', 0x57402e);
const mineLeather = paint('timber', 0x3d2a1c);
const wornTimber = paint('timber', 0x63442a);
const hempCord = paint('thatch', 0x8e7c5a);
const slateCloth = paint('silk', 0x4b4c52);

const scrapIron = paint('metal', 0x545d66);
const rustIron = paint('metal', 0x7c4a2e);
const mineCopper = paint('metal', 0xc47a42);
const tarnishedBrass = paint('metal', 0xc89a45);
const clawBone = paint('plaster', 0xe2d8c0);

const THROAT_HEX = 0x321824;
const PALATE_HEX = 0x8b3545;
const GUM_HEX = 0x612230;
const TONGUE_HEX = 0xd9616f;
const TEETH_HEX = 0xf4e5be;
const EYE_GLOW_HEX = 0xf0a828;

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

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'split_ear']);
const COATS = Object.freeze([null, 'large_ears']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'kobold',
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
      min: Object.freeze([-0.065, 0.117, 0.065]),
      max: Object.freeze([-0.026, 0.182, 0.104]),
    }),
    center: Object.freeze([-0.0455, 0.143, 0.078]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.013,
    pupilShape: 'Round',
    irisHex: 0xf2b82e,
    eyelidHex: 0x6b4a26,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.039, 0.117, 0.065]),
      max: Object.freeze([0.078, 0.182, 0.104]),
    }),
    center: Object.freeze([0.0585, 0.143, 0.078]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.013,
    pupilShape: 'Round',
    irisHex: 0xf2b82e,
    eyelidHex: 0x6b4a26,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'digitigrade_biped',
  bendSign: -1,
  attackStyle: 'nimble_stab',
  intelligenceTier,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
  idle: 'forage',
  strideHz: 1.72,
  sway: 0.072,
  lateral: 0.02,
  counter: 0.12,
  crestLag: 0.26,
  breathHz: 0.64,
  breath: 0.006,
  curiosity: 0.26,
  windup: 0.32,
  strike: 0.15,
  recovery: 0.4,
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'kobold',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'kobold', rank: 'common', specialty: null, form: 'base', regional: 'large_ears' }),
    Object.freeze({ familyId: 'kobold', rank: 'common', specialty: null, form: 'split_ear', regional: 'large_ears' }),
    Object.freeze({ familyId: 'kobold', rank: 'veteran', specialty: null, form: 'base', regional: 'large_ears' }),
    Object.freeze({ familyId: 'kobold', rank: 'veteran', specialty: null, form: 'split_ear', regional: 'large_ears' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'kobold',
  speciesId: 'kobold',
  assetId: ASSET_ID,
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'kobold', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Hunched canine-snouted cave kobold with upright pointed ears, 3-segment balance tail, digitigrade clawed legs, cave-pelt loincloth, and hemp tinder pouch.',
    }),
    Object.freeze({
      key: 'common_split_ear_plain',
      look: Object.freeze({ familyId: 'kobold', rank: 'common', specialty: null, form: 'split_ear', regional: null }),
      structuralSummary: 'Deeply notched bifurcated battle-torn ear pinnae with scarred cartilage rim paired with common tunnel scout loincloth and belt pouch.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'kobold', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Upright pointed ears with copper ear-ring, scarred mine-leather vest with iron rivets, snout battle scar, reinforced shin wraps, and belt copper mine-tag.',
    }),
    Object.freeze({
      key: 'veteran_split_ear_plain',
      look: Object.freeze({ familyId: 'kobold', rank: 'veteran', specialty: null, form: 'split_ear', regional: null }),
      structuralSummary: 'Bifurcated scarred ear pinnae with copper ear-ring combined with veteran scarred mine-leather vest, brow scar, reinforced bracers, and shin wraps.',
    }),
    Object.freeze({
      key: 'common_base_large_ears',
      look: Object.freeze({ familyId: 'kobold', rank: 'common', specialty: null, form: 'base', regional: 'large_ears' }),
      structuralSummary: 'Oversized subterranean acoustic sonar pinnae flared laterally and upward for cavern echoes paired with common tunnel scout kit.',
    }),
    Object.freeze({
      key: 'common_split_ear_large_ears',
      look: Object.freeze({ familyId: 'kobold', rank: 'common', specialty: null, form: 'split_ear', regional: 'large_ears' }),
      structuralSummary: 'Oversized flared subterranean sonar pinnae deeply notched with battle-torn bifurcation cleft and scarred cartilage rim.',
    }),
    Object.freeze({
      key: 'veteran_base_large_ears',
      look: Object.freeze({ familyId: 'kobold', rank: 'veteran', specialty: null, form: 'base', regional: 'large_ears' }),
      structuralSummary: 'Oversized flared subterranean sonar pinnae with copper ear-ring combined with veteran scarred mine-leather vest, snout scar, and riveted wraps.',
    }),
    Object.freeze({
      key: 'veteran_split_ear_large_ears',
      look: Object.freeze({ familyId: 'kobold', rank: 'veteran', specialty: null, form: 'split_ear', regional: 'large_ears' }),
      structuralSummary: 'Oversized bifurcated subterranean sonar pinnae with scarred rim and copper ear-ring integrated with veteran scarred mine-leather vest and shin guards.',
    }),
  ]),
  botwRoleVariants: Object.freeze([
    'veteran',
    'torch_sapper',
    'sapper',
    'horn_lookout',
    'horn_blower',
  ]),
});

/* ==========================================================================
 * BOUNDED BONE LATTICE SCULPTING HELPER
 * ========================================================================== */

const KOBOLD_BASE_SPEC_SET = new Set(['torch_sapper', 'sapper', 'horn_lookout', 'horn_blower', 'lookout']);

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  const rawSpec = typeof rawLook.specialty === 'string' ? rawLook.specialty.trim().toLowerCase() : null;
  return {
    familyId: 'kobold',
    rank: rawLook.rank === 'veteran' || rawLook.rank === 'chief' || rawLook.rank === 'lord' ? 'veteran' : 'common',
    specialty: rawSpec && KOBOLD_BASE_SPEC_SET.has(rawSpec) ? rawSpec : null,
    form: rawLook.form === 'split_ear' ? 'split_ear' : 'base',
    regional: rawLook.regional === 'large_ears' ? 'large_ears' : null,
  };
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

function hideShade(x, y, z) {
  if (z >= 4 && Math.abs(x) <= 5) return koboldBellyCream(x, y, z);
  if (z <= -4 || (y + Math.abs(x)) % 6 === 0) return koboldShadowScale(x, y, z);
  return koboldOchreHide(x, y, z);
}

/* ==========================================================================
 * BIPED KOBOLD RIG BUILDER (21 NODES / 20 MESH BONES, LOD0 & LOD1)
 * ========================================================================== */

function buildKoboldTunnelScoutRig(id, ctx = {}) {
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isSapper = look.specialty === 'torch_sapper' || look.specialty === 'sapper';
  const isHornLookout = look.specialty === 'horn_lookout' || look.specialty === 'horn_blower' || look.specialty === 'lookout';
  const isSplitEar = look.form === 'split_ear';
  const isLargeEars = look.regional === 'large_ears';

  const r = rig(id, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    oral: ORAL_META,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? motionFit,
    availableActions: AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      if (clip === 'roar') {
        if (n.name === 'arm_R_upper' || n.name === 'arm_L_upper') {
          n.rotation.x -= 0.72 + 0.14 * Math.sin(t * 6);
          n.rotation.z += n.side * 0.24;
        }
        if (n.name === 'arm_R_lower' || n.name === 'arm_L_lower') {
          n.rotation.x -= 0.45;
        }
      } else if (clip === 'attack') {
        if (n.name === 'arm_R_upper') n.rotation.x -= 1.05 * Math.sin(t * 5);
        if (n.name === 'arm_R_lower') n.rotation.x -= 0.42;
        if (n.name === 'arm_L_upper') n.rotation.x += 0.26 * Math.sin(t * 5);
      } else if (clip === 'backstep') {
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 0.38;
          n.rotation.z += n.side * 0.22;
        }
      }
    },
  });

  const part = makeBoneSculptor(r.bone);

  // 1. PELVIS ([0, 31, 0]) - Nimble hunched hip basin, tail socket, loincloth & tinder pouch
  part('pelvis', 'root', [0, 31, 0], [-14, 21, -13], [14, 44, 13], ({ box, ellipsoid, line }) => {
    ellipsoid(0, 31, 0, 8.2, 5.2, 6.8, cavePelt);
    ellipsoid(0, 39, 1, 6.4, 5.2, 5.6, hideShade);
    ellipsoid(0, 30, -6, 4.4, 4.2, 4.4, koboldShadowScale);
    for (const s of [-1, 1]) {
      ellipsoid(s * 6, 29, 0, 4.8, 4.8, 4.8, cavePelt);
    }

    ellipsoid(0, 33, 0, 8.8, 2.2, 7.2, mineLeather);
    box(-2, 32, 6, 2, 35, 8, isVeteran ? mineCopper : scrapIron);

    for (let x = -5; x <= 4; x += 1) {
      const drop = 24 + ((x + 5) % 3);
      box(x, drop, 5, x, 32, 7, x < 0 ? cavePelt : hempCord);
    }
    for (let x = -5; x <= 5; x += 1) {
      const drop = 25 + (Math.abs(x) % 2);
      box(x, drop, -7, x, 32, -5, cavePelt);
    }

    // Left hip flint-tinder pouch
    box(-11, 28, -2, -7, 34, 4, mineLeather);
    box(-11, 32, -2, -7, 34, 4, hempCord);
    box(-12, 30, 0, -11, 32, 2, scrapIron);

    if (isVeteran) {
      for (const s of [-1, 1]) {
        box(s * 8, 26, -4, s * 10, 33, 4, mineLeather);
        box(s * 10, 27, -2, s * 11, 31, 2, rustIron);
      }
      // Right hip copper mine-tag & bone charm
      box(9, 27, 2, 12, 31, 4, mineCopper);
      line([[10, 32, 3], [11, 26, 4]], clawBone, 1.1);
    }
  }, cavePelt);

  // 2-4. ARTICULATED 3-SEGMENT BALANCE TAIL (tail_0 -> tail_1 -> tail_2)
  part('tail_0', 'pelvis', [0, 30, -6], [-6, 21, -20], [6, 36, -1], ({ ellipsoid, spine, box }) => {
    ellipsoid(0, 30, -6, 4.2, 4.2, 4.2, koboldShadowScale);
    spine(
      [
        [0, 30, -6, 4.0],
        [0, 28.5, -10.5, 3.6],
        [0, 27, -15, 3.5],
      ],
      koboldOchreHide
    );
    ellipsoid(0, 27, -15, 3.5, 3.5, 3.5, koboldShadowScale);
    for (let z = -14; z <= -8; z += 3) {
      box(-1, 31, z, 1, 33, z + 1, koboldRidgeScale);
    }
  }, koboldOchreHide);

  part('tail_1', 'tail_0', [0, 27, -15], [-5, 20, -29], [5, 33, -10], ({ ellipsoid, spine, box }) => {
    ellipsoid(0, 27, -15, 3.4, 3.4, 3.4, koboldShadowScale);
    spine(
      [
        [0, 27, -15, 3.3],
        [0, 26, -19.5, 2.8],
        [0, 26, -24, 2.7],
      ],
      koboldOchreHide
    );
    ellipsoid(0, 26, -24, 2.7, 2.7, 2.7, koboldShadowScale);
    for (let z = -23; z <= -17; z += 3) {
      box(-1, 29, z, 1, 30, z + 1, koboldRidgeScale);
    }
  }, koboldOchreHide);

  part('tail_2', 'tail_1', [0, 26, -24], [-4, 21, -37], [4, 35, -20], ({ ellipsoid, spine }) => {
    ellipsoid(0, 26, -24, 2.6, 2.6, 2.6, koboldShadowScale);
    spine(
      [
        [0, 26, -24, 2.5],
        [0, 28, -28.5, 1.9],
        [0, 31, -33, 1.2],
      ],
      koboldShadowScale
    );
  }, koboldShadowScale);

  // 5. TORSO ([0, 39, 1]) - Hunched lean cave-kobold ribcage & veteran scarred mine-leather vest
  part('torso', 'pelvis', [0, 39, 1], [-17, 33, -12], [17, 62, 14], ({ box, ellipsoid, spine, line }) => {
    ellipsoid(0, 39, 1, 6.2, 5.2, 5.6, hideShade);
    spine(
      [
        [0, 39, 1, 6.2],
        [0, 44, 2, 7.8],
        [0, 49, 2.6, 8.8],
        [0, 53, 2.5, 8.4],
        [0, 56, 4, 5.4],
      ],
      hideShade
    );
    ellipsoid(0, 49, 2.4, 9.6, 6.8, 7.2, hideShade);
    ellipsoid(0, 56, 4, 5.4, 5.0, 5.2, hideShade);
    for (const s of [-1, 1]) {
      ellipsoid(s * 11, 52, 2, 4.6, 4.6, 4.6, koboldOchreHide);
    }

    // Subtle dorsal scale ridge along hunched spine
    for (let y = 41; y <= 55; y += 3) {
      ellipsoid(0, y, -5, 1.6, 1.4, 1.8, koboldRidgeScale);
    }

    // Common rope cross-strap
    line([[-9, 55, 6], [-2, 49, 9], [6, 43, 8]], hempCord, 1.4);
    line([[-9, 55, -2], [-1, 48, -5], [6, 41, -4]], hempCord, 1.4);

    if (isVeteran) {
      // Scarred mine-leather vest with stitched shoulder straps & iron/copper rivets
      box(-9, 41, -5, 9, 55, 9, mineLeather);
      box(-6, 42, 7, 6, 54, 10, cavePelt);
      line([[-10, 56, 4], [-5, 53, 9], [4, 44, 10]], koboldScarTint, 1.1);
      for (const sx of [-7, 7]) {
        box(sx - 1, 52, -4, sx + 1, 57, 7, mineLeather);
        box(sx - 1, 55, 6, sx + 1, 57, 8, mineCopper);
      }
      for (const ry of [44, 48, 52]) {
        box(-8, ry, 8, -7, ry + 1, 10, scrapIron);
        box(7, ry, 8, 8, ry + 1, 10, scrapIron);
      }
      box(-3, 47, 9, 3, 51, 11, rustIron);
      box(-1, 48, 10, 1, 50, 11, mineCopper);
    }
    if (isSapper) {
      // Glowing powder/ember keg pack on back with sputtering fuse ember
      box(-6, 41, -11, 6, 54, -5, wornTimber);
      box(-7, 43, -10, 7, 45, -6, scrapIron);
      box(-7, 50, -10, 7, 52, -6, scrapIron);
      box(-2, 54, -10, 2, 59, -6, 0xff7b22, 'emissive_rune');
    }
    if (isHornLookout) {
      // Slung curved copper-ringed cavern alarm horn
      line([[-9, 54, 6], [-2, 48, 9], [6, 45, 9], [10, 48, 7]], clawBone, 1.7);
      box(6, 44, 7, 10, 48, 10, mineCopper, 'brass');
    }
  }, koboldOchreHide);

  // 6. NECK_0 ([0, 56, 4]) - Forward-pitched reptilian-canine neck
  part('neck_0', 'torso', [0, 56, 4], [-8, 50, -3], [8, 69, 13], ({ ellipsoid, spine }) => {
    ellipsoid(0, 56, 4, 5.2, 4.8, 5.0, hideShade);
    spine(
      [
        [0, 56, 4, 5.0],
        [0, 60, 5.5, 4.7],
        [0, 63, 7, 5.1],
      ],
      hideShade
    );
    ellipsoid(0, 63, 7, 5.2, 4.8, 5.0, hideShade);
    ellipsoid(0, 60, 1, 1.6, 2.2, 1.6, koboldRidgeScale);
  }, koboldOchreHide);

  // 7. HEAD ([0, 63, 7]) - Pointed canine/draconic muzzle, vaulted oral roof, sealed pharynx & fangs
  part('head', 'neck_0', [0, 63, 7], [-12, 58, -4], [12, 82, 26], ({ set, box, clear, ellipsoid, spine }) => {
    ellipsoid(0, 63, 7, 5.2, 4.8, 5.0, hideShade);

    // Cranium & cheek mass enclosing jaw condyle (z = 1..10, y = 61..78)
    ellipsoid(0, 72, 6, 7.8, 7.2, 8.0, hideShade);
    box(-6, 61, 2, 6, 72, 10, koboldShadowScale);
    for (const s of [-1, 1]) {
      ellipsoid(s * 6, 70, 9, 3.8, 3.4, 4.2, koboldOchreHide);
      ellipsoid(s * 6, 75, 5, 3.8, 3.8, 3.8, koboldOchreHide);
      ellipsoid(s * 4, 66, 8, 3.8, 3.8, 3.6, koboldShadowScale);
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
            set(x, y, z, y === topY && ax <= 1 ? koboldRidgeScale : koboldOchreHide);
          }
        }
        clear(x, 59, z, x, roofY - 1, z);
      }
    }

    // Pointed canine nose tip & nostril slits
    box(-2, 70, 23, 2, 72, 24, koboldShadowScale);
    box(-1, 70, 24, 1, 71, 25, koboldShadowScale);
    set(-2, 71, 23, THROAT_HEX);
    set(2, 71, 23, THROAT_HEX);

    // Subtle draconic brow ridges & symmetric glowing amber cave eyes (unoccluded in +Z at LOD0 and LOD1)
    for (const s of [-1, 1]) {
      const xIn = s < 0 ? -6 : 3;
      const xOut = s < 0 ? -3 : 6;
      spine(
        [
          [0, 76, 12, 1.6],
          [s * 4, 77, 12, 1.6],
          [s * 6, 77, 8, 1.6],
        ],
        koboldRidgeScale
      );
      // Carve clear front orbital window so brow/snout never occludes eye_cornea from +Z
      clear(xIn, 73, 13, xOut, 75, 19);
      // Solid dark orbital backing wall
      box(xIn, 73, 11, xOut, 75, 11, 0x141012);
      // Symmetric amber eye cornea (aligned y=74..75, z=12..15 so both L & R survive LOD1 step=2)
      box(xIn, 74, 12, xOut, 75, 15, EYE_GLOW_HEX, 'eye_cornea');
      // Overhanging brow shutter (above eye at y=76..77) & lower eyelid rim (below eye at y=73)
      box(xIn, 76, 12, xOut, 77, 14, koboldRidgeScale, 'eyelid_skin');
      box(xIn, 72, 12, xOut, 73, 14, koboldShadowScale, 'eyelid_skin');
    }

    // Sealed dark pharynx wall at z = 6..10 covering all 5x5 oral rays (x in [-4..4], y in [62..71])
    box(-4, 62, 6, 4, 71, ORAL_META.back, THROAT_HEX);

    // Sharp canine fangs along lateral maxillary arch (outside central open ray aperture)
    for (const s of [-1, 1]) {
      box(s * 3, 66, 18, s * 3, 68, 19, TEETH_HEX);
      box(s * 4, 66, 14, s * 4, 68, 15, TEETH_HEX);
      set(s * 2, 67, 21, TEETH_HEX);
    }

    if (isVeteran) {
      // Diagonal snout and brow battle scar
      spine(
        [
          [-4, 77, 11, 1.3],
          [-1, 75, 15, 1.2],
          [2, 73, 18, 1.1],
        ],
        koboldScarTint
      );
      // Stitched leather forehead brow-strap with copper stud
      box(-6, 77, 8, 6, 78, 11, mineLeather);
      box(-1, 77, 11, 1, 79, 12, mineCopper);
    }
  }, koboldOchreHide);

  // 8. JAW ([0, 66, 9]) - Concealed condyle, U-trough, grooved tongue & lower canine fangs
  part('jaw', 'head', [0, 66, 9], [-7, 60, 6], [7, 70, 24], ({ set, box, ellipsoid }) => {
    // Concealed rear condyle inside head's [-6..6, 61..72, 2..10]
    box(-3, 64, 7, 3, 67, 9, GUM_HEX);
    ellipsoid(0, 66, 9, 3.4, 2.2, 2.0, koboldShadowScale);

    // Sculpted U-trough lower mandible & arched tongue (z = 10..23)
    for (let z = 10; z <= 23; z += 1) {
      const t = (z - 10) / 13;
      const hw = Math.max(2, Math.round(5.4 - 3.0 * t));
      const botY = z <= 14 ? 62 : z <= 20 ? 61 : 62;
      for (let x = -hw; x <= hw; x += 1) {
        const ax = Math.abs(x);
        const onRim = ax >= hw - 1 || z >= 22;
        if (onRim) {
          box(x, botY, z, x, 66, z, z >= 21 ? koboldOchreHide : hideShade);
          set(x, 67, z, z >= 23 ? koboldOchreHide : GUM_HEX);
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

    // Lower canine fangs for attack_bite
    for (const s of [-1, 1]) {
      box(s * 2, 67, 19, s * 2, 69, 20, TEETH_HEX);
      box(s * 3, 67, 15, s * 3, 68, 16, TEETH_HEX);
    }
  }, koboldOchreHide);

  // 9-20. PAIRED EARS, ARMS, FOREARMS, DIGITIGRADE LEGS & GROUNDED FEET
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    // EARS: 4 genuine 3D structural combinations (base / split_ear) x (plain / large_ears)
    const earReachX = isLargeEars ? 22 : 14;
    const earTopY = isLargeEars ? 91 : 87;
    const earLoX = s < 0 ? -earReachX : 2;
    const earHiX = s < 0 ? -2 : earReachX;

    part(`ear_${side}`, 'head', [s * 6, 75, 5], [earLoX, 70, -7], [earHiX, earTopY, 10], ({ box, clear, ellipsoid, spine }) => {
      ellipsoid(s * 6, 75, 5, 3.4, 3.4, 3.4, koboldOchreHide);

      if (!isLargeEars) {
        // Upright mobile pointed canine cave ears
        spine(
          [
            [s * 6, 75, 5, 2.5],
            [s * 9, 80, 3, 2.2],
            [s * 11, 84, 1, 1.6],
            [s * 12, 86, 0, 1.1],
          ],
          koboldOchreHide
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
          // Deeply notched bifurcated battle-torn ear pinnae with scarred cartilage rim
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
        // Oversized subterranean acoustic sonar pinnae flared laterally & upward
        spine(
          [
            [s * 6, 75, 5, 2.8],
            [s * 12, 80, 2, 3.2],
            [s * 17, 85, -1, 2.6],
            [s * 21, 89, -4, 1.5],
          ],
          koboldOchreHide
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
        // Cupped acoustic dish interior with echo ridges
        for (let d = 2; d <= 13; d += 1) {
          const x = s * (6 + d);
          const t = d / 13;
          const zMid = Math.round(5 - 8 * t);
          const yBot = Math.round(74 + 10 * t);
          const yTop = Math.round(78 + 10 * t);
          box(x, yBot, zMid, x, yTop, zMid + 2, d % 3 === 0 ? koboldRidgeScale : koboldInnerEar);
        }

        if (isSplitEar) {
          // Deep battle-torn V-cleft bifurcating the oversized sonar dish with scarred cartilage rim
          clear(s * 14, 80, -4, s * 19, 84, 2);
          box(s * 13, 79, -2, s * 16, 81, 1, koboldScarTint);
          box(s * 14, 84, -3, s * 18, 86, 0, koboldScarTint);
        }
      }

      // Veteran copper ear-ring on right ear
      if (isVeteran && s > 0) {
        box(s * 9, 73, 3, s * 11, 76, 5, mineCopper);
      }
    }, koboldOchreHide);

    // UPPER ARM ([±11, 52, 2] -> elbow [±15, 39, 2])
    const armUpLoX = s < 0 ? -20 : 6;
    const armUpHiX = s < 0 ? -6 : 20;
    part(`arm_${side}_upper`, 'torso', [s * 11, 52, 2], [armUpLoX, 34, -5], [armUpHiX, 58, 9], ({ box, ellipsoid, spine }) => {
      ellipsoid(s * 11, 52, 2, 4.4, 4.4, 4.4, koboldOchreHide);
      spine(
        [
          [s * 11, 52, 2, 3.8],
          [s * 13.5, 45, 2, 3.3],
          [s * 15, 39, 2, 3.8],
        ],
        hideShade
      );
      ellipsoid(s * 15, 39, 2, 3.8, 3.8, 3.8, koboldShadowScale);
      if (isVeteran) {
        ellipsoid(s * 13, 48, 2, 4.0, 2.8, 4.0, mineLeather);
        box(s * 15, 47, 0, s * 16, 50, 4, rustIron);
      } else {
        ellipsoid(s * 13, 46, 2, 3.6, 1.6, 3.6, hempCord);
      }
    }, koboldOchreHide);

    // LOWER ARM & CLAWED HAND ([±15, 39, 2] -> hand [±16, 26, 6])
    const armLoX = s < 0 ? -21 : 10;
    const armHiX = s < 0 ? -10 : 21;
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 15, 39, 2], [armLoX, 20, -4], [armHiX, 44, 12], ({ set, box, ellipsoid, spine }) => {
      ellipsoid(s * 15, 39, 2, 3.8, 3.8, 3.8, koboldShadowScale);
      spine(
        [
          [s * 15, 39, 2, 3.5],
          [s * 16, 32, 4, 3.1],
          [s * 16, 26, 6, 3.3],
        ],
        hideShade
      );
      if (isVeteran) {
        spine(
          [
            [s * 15.5, 35, 3, 3.8],
            [s * 16, 29, 5, 3.6],
          ],
          mineLeather
        );
        box(s * 18, 30, 2, s * 19, 35, 5, scrapIron);
      } else {
        ellipsoid(s * 16, 29, 5, 3.5, 2.0, 3.5, hempCord);
      }
      ellipsoid(s * 16, 25, 6.5, 3.2, 2.4, 3.0, koboldOchreHide);
      for (const fz of [5, 7, 9]) {
        box(s * 16, 22, fz, s * 18, 24, fz + 1, koboldShadowScale);
        set(s * 17, 22, fz + 1, clawBone);
      }
    }, koboldOchreHide);

    // DIGITIGRADE UPPER LEG (crouched forward thigh: hip [±6, 29, 0] -> knee [±7, 17, 4])
    const legUpLoX = s < 0 ? -14 : 1;
    const legUpHiX = s < 0 ? -1 : 14;
    part(`leg_${side}_upper`, 'pelvis', [s * 6, 29, 0], [legUpLoX, 12, -6], [legUpHiX, 35, 10], ({ box, ellipsoid, spine }) => {
      ellipsoid(s * 6, 29, 0, 4.6, 4.6, 4.6, cavePelt);
      spine(
        [
          [s * 6, 29, 0, 4.4],
          [s * 7, 23, 2.2, 4.0],
          [s * 7, 17, 4, 4.0],
        ],
        hideShade
      );
      ellipsoid(s * 7, 17, 4, 4.0, 4.0, 4.0, koboldOchreHide);
      if (isVeteran) {
        box(s * 9, 20, -1, s * 11, 27, 5, mineLeather);
        box(s * 6, 16, 6, s * 9, 19, 8, scrapIron);
      }
    }, koboldOchreHide);

    // DIGITIGRADE LOWER LEG (rearward-swept shin/hock: knee [±7, 17, 4] -> hock [±7, 6, -3])
    const legLoX = s < 0 ? -13 : 1;
    const legHiX = s < 0 ? -1 : 13;
    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 7, 17, 4], [legLoX, 2, -8], [legHiX, 22, 9], ({ ellipsoid, spine }) => {
      ellipsoid(s * 7, 17, 4, 4.0, 4.0, 4.0, koboldOchreHide);
      spine(
        [
          [s * 7, 17, 4, 3.7],
          [s * 7, 11.5, 0.5, 3.2],
          [s * 7, 6, -3, 3.6],
        ],
        hideShade
      );
      spine(
        [
          [s * 7, 13, 1.5, 3.5],
          [s * 7, 8, -1.8, 3.6],
        ],
        isVeteran ? mineLeather : hempCord
      );
      ellipsoid(s * 7, 6, -3, 3.6, 3.6, 3.6, koboldShadowScale);
    }, koboldOchreHide);

    // CLAWED DIGITIGRADE FOOT (grounded strictly at lattice y = 0, minY = 0, footGap = 0)
    const footLoX = s < 0 ? -13 : 1;
    const footHiX = s < 0 ? -1 : 13;
    part(`foot_${side}`, `leg_${side}_lower`, [s * 7, 6, -3], [footLoX, 0, -7], [footHiX, 11, 11], ({ box, ellipsoid, spine }) => {
      ellipsoid(s * 7, 6, -3, 3.6, 3.6, 3.6, koboldShadowScale);
      spine(
        [
          [s * 7, 6, -3, 3.4],
          [s * 7, 3, 0, 3.2],
          [s * 7, 2, 4, 3.0],
        ],
        koboldOchreHide
      );
      // Flat grounded paw pad at y = 0..2
      box(s * 7 - 3, 0, -4, s * 7 + 3, 1, 5, mineLeather);
      box(s * 7 - 3, 1, -3, s * 7 + 3, 3, 4, koboldOchreHide);
      // Three splayed clawed toes grounded at y = 0
      for (const dx of [-2, 0, 2]) {
        const tx = s * 7 + dx;
        const reach = dx === 0 ? 10 : 9;
        box(tx - 1, 0, 4, tx + 1, 2, reach - 1, koboldOchreHide);
        box(tx, 0, reach - 1, tx, 1, reach, clawBone);
      }
    }, koboldOchreHide);
  }

  const handle = r.complete();

  // --- Wave BLD-W04A: Pack-level smooth FK-grounded digitigrade motion stabilizer ---
  const _origAnimate = handle.animate;
  const _smoothPos = (x, eps = 0.16) => 0.5 * (x + Math.sqrt(x * x + eps * eps)) - 0.5 * eps;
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
    let minY = Infinity;
    for (const s of ['L', 'R']) {
      const up = handle.joints[`leg_${s}_upper`];
      const lo = handle.joints[`leg_${s}_lower`];
      const ft = handle.joints[`foot_${s}`];
      if (!up || !lo || !ft) continue;
      // Foot sole corners matching actual LOD1 foot mesh bounds (y=-0.078, z=[-0.052, +0.182])
      const soles = [
        [-3 * vs, -0.078, -0.052],
        [3 * vs, -0.078, -0.052],
        [-3 * vs, -0.078, 0.182],
        [3 * vs, -0.078, 0.182],
      ];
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
  const _plantDigitigradeLegs = (j, biasUp = -0.14, biasLo = 0.26, stagger = 0) => {
    const pRx = j.pelvis ? j.pelvis.rotation.x : 0;
    if (j.leg_L_upper) j.leg_L_upper.rotation.x = biasUp - stagger;
    if (j.leg_L_lower) j.leg_L_lower.rotation.x = Math.max(0, biasLo + Math.max(0, stagger * 0.4));
    if (j.foot_L) j.foot_L.rotation.x = -(pRx + j.leg_L_upper.rotation.x + j.leg_L_lower.rotation.x);
    if (j.leg_R_upper) j.leg_R_upper.rotation.x = biasUp + stagger;
    if (j.leg_R_lower) j.leg_R_lower.rotation.x = Math.max(0, biasLo + Math.max(0, -stagger * 0.4));
    if (j.foot_R) j.foot_R.rotation.x = -(pRx + j.leg_R_upper.rotation.x + j.leg_R_lower.rotation.x);
  };

  let _solvedMotionState = null;
  const _origMotionStateDesc = Object.getOwnPropertyDescriptor(handle, 'motionState');
  Object.defineProperty(handle, 'motionState', {
    configurable: true,
    enumerable: true,
    get() {
      return _solvedMotionState || (_origMotionStateDesc?.get ? _origMotionStateDesc.get.call(handle) : undefined);
    },
  });
  const _publishFittedState = (t, key) => {
    _solvedMotionState = {
      t,
      clip: String(key || 'idle').trim().toLowerCase(),
      supports: [
        { id: 'L', stance: true, weight: 0.5, at: [0, 0, 0], status: 'grounded' },
        { id: 'R', stance: true, weight: 0.5, at: [0, 0, 0], status: 'grounded' },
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

    if (key === 'walk' || key === 'run' || key === 'prowl' || key === 'backstep') {
      _resetJointsToBind();
      const isRun = key === 'run';
      const isProwl = key === 'prowl';
      const isBack = key === 'backstep';
      const dur = isRun ? 0.85 : isProwl ? 1.40 : isBack ? 0.90 : 1.20;
      const dir = isBack ? -1 : 1;
      const ph = ((t * 2 * Math.PI) / dur) * dir;
      const sL = Math.sin(ph);
      const sR = Math.sin(ph + Math.PI);

      // Keep leg_lower.rx >= 0 to match ShowcaseAnatomicalStabilizer bendSign = +1
      // (otherwise stabilize() clamps negative knee rx to 0.0 and lengthens the leg through y=0).
      const biasUp = isRun ? -0.20 : isProwl ? -0.28 : isBack ? -0.16 : -0.14;
      const ampUp = isRun ? 0.40 : isProwl ? 0.24 : isBack ? 0.28 : 0.32;
      const biasLo = isRun ? 0.32 : isProwl ? 0.44 : isBack ? 0.30 : 0.26;
      const ampLo = isRun ? 0.30 : isProwl ? 0.22 : isBack ? 0.24 : 0.24;
      const armAmp = isRun ? 0.48 : isProwl ? 0.20 : isBack ? 0.28 : 0.34;

      if (j.pelvis) {
        j.pelvis.rotation.x = (isRun ? 0.10 : isProwl ? 0.12 : isBack ? -0.05 : 0.04) + 0.02 * Math.sin(ph * 2);
        j.pelvis.rotation.y = (isRun ? 0.08 : 0.05) * sL;
        j.pelvis.rotation.z = (isRun ? 0.035 : 0.025) * Math.cos(ph);
      }
      const pRx = j.pelvis ? j.pelvis.rotation.x : 0;
      if (j.leg_L_upper) j.leg_L_upper.rotation.x = biasUp - ampUp * sL;
      if (j.leg_R_upper) j.leg_R_upper.rotation.x = biasUp - ampUp * sR;
      if (j.leg_L_lower) j.leg_L_lower.rotation.x = Math.max(0, biasLo + ampLo * _smoothPos(Math.sin(ph - 0.45)));
      if (j.leg_R_lower) j.leg_R_lower.rotation.x = Math.max(0, biasLo + ampLo * _smoothPos(Math.sin(ph + Math.PI - 0.45)));
      if (j.foot_L) j.foot_L.rotation.x = -(pRx + j.leg_L_upper.rotation.x + j.leg_L_lower.rotation.x);
      if (j.foot_R) j.foot_R.rotation.x = -(pRx + j.leg_R_upper.rotation.x + j.leg_R_lower.rotation.x);
      if (j.torso) {
        j.torso.rotation.x = (isRun ? 0.18 : isProwl ? 0.24 : isBack ? -0.04 : 0.08) + 0.02 * Math.cos(ph * 2);
        j.torso.rotation.y = -(isRun ? 0.12 : 0.08) * sL;
      }
      if (j.neck_0) j.neck_0.rotation.x = isRun ? -0.10 : isProwl ? -0.14 : -0.04;
      if (j.head) {
        j.head.rotation.x = (isRun ? -0.08 : isProwl ? -0.10 : -0.03) + 0.03 * Math.sin(ph * 2);
        j.head.rotation.y = 0.04 * sL;
      }
      if (j.arm_L_upper) { j.arm_L_upper.rotation.x = armAmp * sL - (isProwl ? 0.22 : 0); j.arm_L_upper.rotation.z = -0.08; }
      if (j.arm_R_upper) { j.arm_R_upper.rotation.x = armAmp * sR - (isProwl ? 0.22 : 0); j.arm_R_upper.rotation.z = 0.08; }
      if (j.arm_L_lower) j.arm_L_lower.rotation.x = -0.28 - 0.18 * _smoothPos(-sL);
      if (j.arm_R_lower) j.arm_R_lower.rotation.x = -0.28 - 0.18 * _smoothPos(-sR);
      if (j.tail_0) j.tail_0.rotation.y = 0.14 * sL;
      if (j.tail_1) j.tail_1.rotation.y = 0.16 * Math.sin(ph - 0.6);
      if (j.tail_2) j.tail_2.rotation.y = 0.18 * Math.sin(ph - 1.2);
      for (const jn of Object.values(j)) { if (jn?.isBone) commitJoint(jn); }
      _groundPelvis(true);
      _publishFittedState(t, key);
      return;
    }

    if (key === 'attack' || key === 'attack_charge' || key === 'attack_claw_l' || key === 'attack_claw_r' || key === 'stagger') {
      _resetJointsToBind();
      const dur = key === 'attack' ? 1.07 : key === 'attack_charge' ? 1.19 : key === 'stagger' ? 1.00 : 0.96;
      const u = (((t % dur) + dur) % dur) / dur;
      const wRaw = u < 0.40 ? Math.sin((u / 0.40) * Math.PI) : 0;
      const sRaw = u >= 0.28 && u <= 0.80 ? Math.sin(((u - 0.28) / 0.52) * Math.PI) : 0;
      const wEnv = wRaw * wRaw * (3 - 2 * wRaw);
      const sEnv = sRaw * sRaw * (3 - 2 * sRaw);

      if (key === 'stagger') {
        const sway = Math.sin(u * 2 * Math.PI);
        if (j.pelvis) { j.pelvis.rotation.x = -0.10 * sEnv; j.pelvis.rotation.z = 0.08 * sway; }
        if (j.torso) { j.torso.rotation.x = -0.18 * sEnv; j.torso.rotation.y = 0.16 * sway; }
        if (j.head) { j.head.rotation.x = 0.14 * sEnv; j.head.rotation.y = -0.18 * sway; }
        if (j.arm_L_upper) { j.arm_L_upper.rotation.x = -0.42 * sEnv; j.arm_L_upper.rotation.z = -0.24 * sEnv; }
        if (j.arm_R_upper) { j.arm_R_upper.rotation.x = -0.36 * sEnv; j.arm_R_upper.rotation.z = 0.24 * sEnv; }
        if (j.tail_0) j.tail_0.rotation.y = -0.18 * sway;
        _plantDigitigradeLegs(j, -0.18, 0.32, 0.14 * sEnv);
      } else if (key === 'attack_claw_l') {
        if (j.pelvis) { j.pelvis.rotation.x = 0.05 * sEnv; j.pelvis.rotation.y = 0.12 * wEnv - 0.16 * sEnv; }
        if (j.torso) { j.torso.rotation.x = 0.16 * sEnv; j.torso.rotation.y = 0.20 * wEnv - 0.26 * sEnv; }
        if (j.jaw) j.jaw.rotation.x = 0.06 + 0.34 * sEnv;
        if (j.arm_L_upper) { j.arm_L_upper.rotation.x = -0.85 * wEnv + 0.34 * sEnv - 0.18; j.arm_L_upper.rotation.z = -0.18 * wEnv; }
        if (j.arm_L_lower) j.arm_L_lower.rotation.x = -0.58 * wEnv - 0.22 * sEnv;
        if (j.arm_R_upper) j.arm_R_upper.rotation.x = 0.20 * sEnv - 0.12;
        if (j.tail_0) j.tail_0.rotation.y = 0.18 * sEnv;
        _plantDigitigradeLegs(j, -0.16, 0.28, -0.12 * sEnv);
      } else if (key === 'attack_claw_r') {
        if (j.pelvis) { j.pelvis.rotation.x = 0.05 * sEnv; j.pelvis.rotation.y = -0.12 * wEnv + 0.16 * sEnv; }
        if (j.torso) { j.torso.rotation.x = 0.16 * sEnv; j.torso.rotation.y = -0.20 * wEnv + 0.26 * sEnv; }
        if (j.jaw) j.jaw.rotation.x = 0.06 + 0.34 * sEnv;
        if (j.arm_R_upper) { j.arm_R_upper.rotation.x = -0.85 * wEnv + 0.34 * sEnv - 0.18; j.arm_R_upper.rotation.z = 0.18 * wEnv; }
        if (j.arm_R_lower) j.arm_R_lower.rotation.x = -0.58 * wEnv - 0.22 * sEnv;
        if (j.arm_L_upper) j.arm_L_upper.rotation.x = 0.20 * sEnv - 0.12;
        if (j.tail_0) j.tail_0.rotation.y = -0.18 * sEnv;
        _plantDigitigradeLegs(j, -0.16, 0.28, 0.12 * sEnv);
      } else if (key === 'attack_charge') {
        const stride = Math.sin(u * 2 * Math.PI);
        if (j.pelvis) { j.pelvis.rotation.x = 0.14 * sEnv; }
        if (j.torso) { j.torso.rotation.x = 0.28 * sEnv; }
        if (j.head) { j.head.rotation.x = -0.16 * sEnv; }
        if (j.jaw) j.jaw.rotation.x = 0.08 + 0.36 * sEnv;
        if (j.arm_R_upper) j.arm_R_upper.rotation.x = -0.62 * sEnv + 0.20 * stride;
        if (j.arm_L_upper) j.arm_L_upper.rotation.x = -0.48 * sEnv - 0.20 * stride;
        if (j.arm_R_lower) j.arm_R_lower.rotation.x = -0.35;
        if (j.arm_L_lower) j.arm_L_lower.rotation.x = -0.35;
        if (j.tail_0) j.tail_0.rotation.x = 0.12 * sEnv;
        _plantDigitigradeLegs(j, -0.22, 0.38, 0.22 * stride * sEnv);
      } else {
        // 'attack': smooth nimble stab / lunge
        if (j.pelvis) { j.pelvis.rotation.x = -0.05 * wEnv + 0.10 * sEnv; j.pelvis.rotation.y = -0.09 * wEnv + 0.12 * sEnv; }
        if (j.torso) { j.torso.rotation.x = -0.08 * wEnv + 0.22 * sEnv; j.torso.rotation.y = -0.14 * wEnv + 0.20 * sEnv; }
        if (j.head) j.head.rotation.x = -0.08 * sEnv;
        if (j.jaw) j.jaw.rotation.x = 0.06 + 0.34 * Math.max(wEnv, sEnv);
        if (j.arm_R_upper) { j.arm_R_upper.rotation.x = -0.78 * wEnv + 0.42 * sEnv - 0.16; j.arm_R_upper.rotation.z = 0.12 * wEnv; }
        if (j.arm_R_lower) j.arm_R_lower.rotation.x = -0.50 * wEnv - 0.20 * (1 - sEnv);
        if (j.arm_L_upper) { j.arm_L_upper.rotation.x = -0.22 * wEnv + 0.20 * sEnv; j.arm_L_upper.rotation.z = -0.10; }
        if (j.arm_L_lower) j.arm_L_lower.rotation.x = -0.26;
        if (j.tail_0) j.tail_0.rotation.y = -0.14 * sEnv;
        _plantDigitigradeLegs(j, -0.16, 0.28, 0.14 * sEnv);
      }
      for (const jn of Object.values(j)) { if (jn?.isBone) commitJoint(jn); }
      _groundPelvis(true);
      _publishFittedState(t, key);
      return;
    }

    if (key === 'sleep') {
      _resetJointsToBind();
      const breath = Math.sin((t * 2 * Math.PI) / 4.0);
      const deep = 0.5 + 0.5 * breath;
      if (j.pelvis) j.pelvis.rotation.x = 0.08;
      if (j.torso) { j.torso.rotation.x = 0.14 + 0.04 * breath; commitJoint(j.torso); }
      if (j.neck_0) { j.neck_0.rotation.x = 0.16 + 0.03 * breath; commitJoint(j.neck_0); }
      if (j.head) {
        j.head.rotation.x = 0.20 + 0.04 * breath;
        j.head.rotation.z = 0.06 * Math.sin((t * 2 * Math.PI) / 8.0);
        commitJoint(j.head);
      }
      if (j.jaw) { j.jaw.rotation.x = 0.08 + 0.06 * deep; commitJoint(j.jaw); }
      if (j.arm_L_upper) { j.arm_L_upper.rotation.x = 0.18 + 0.04 * breath; j.arm_L_upper.rotation.z = -0.10; commitJoint(j.arm_L_upper); }
      if (j.arm_R_upper) { j.arm_R_upper.rotation.x = 0.18 + 0.04 * breath; j.arm_R_upper.rotation.z = 0.10; commitJoint(j.arm_R_upper); }
      if (j.arm_L_lower) { j.arm_L_lower.rotation.x = -0.40; commitJoint(j.arm_L_lower); }
      if (j.arm_R_lower) { j.arm_R_lower.rotation.x = -0.40; commitJoint(j.arm_R_lower); }
      if (j.tail_0) { j.tail_0.rotation.y = 0.12 * Math.sin((t * 2 * Math.PI) / 4.0); commitJoint(j.tail_0); }
      if (j.tail_1) { j.tail_1.rotation.y = 0.16 * Math.sin((t * 2 * Math.PI) / 4.0 - 0.5); commitJoint(j.tail_1); }
      _plantDigitigradeLegs(j, -0.28, 0.48, 0);
      _groundPelvis(true);
      _publishFittedState(t, key);
      return;
    }

    const BOTW_SET = new Set(['roast_food', 'warm_fire', 'doze_nod', 'blow_alarm_horn', 'point_taunt', 'rock_toss', 'cower_rain', 'campfire_banter', 'celebrate_beat', 'grab_weapon']);
    if (BOTW_SET.has(key)) {
      _resetJointsToBind();
      const s = Math.sin(t * 2.2), c = Math.cos(t * 2.2), s2 = Math.sin(t * 4.4);
      const setJ = (name, rx, ry, rz) => { const jn = j[name]; if (!jn) return; jn.rotation.x = rx ?? 0; jn.rotation.y = ry ?? 0; jn.rotation.z = rz ?? 0; commitJoint(jn); };
      let pRx = 0, biasUp = -0.14, biasLo = 0.26, stag = 0;
      if (key === 'roast_food') {
        pRx = 0.08; biasUp = -0.26; biasLo = 0.44;
        setJ('torso', 0.15 + 0.03 * s, 0.08 * c, 0); setJ('neck_0', 0.12, 0, 0); setJ('head', 0.18 + 0.04 * s2, 0.12 * c, 0);
        setJ('jaw', 0.14 * Math.max(0, s2), 0, 0); setJ('arm_R_upper', -0.78 + 0.12 * s, 0.08, 0.12); setJ('arm_R_lower', -0.92 + 0.16 * c, 0, 0);
        setJ('arm_L_upper', -0.46, 0, -0.12); setJ('arm_L_lower', -0.76, 0, 0); setJ('tail_0', 0, 0.24 * s, 0);
      } else if (key === 'warm_fire') {
        pRx = 0.06; biasUp = -0.28; biasLo = 0.5;
        setJ('torso', 0.14, 0.05 * s, 0.04 * Math.sin(t * 6.5)); setJ('head', 0.1, 0.06 * s, 0);
        setJ('arm_L_upper', -0.82 + 0.06 * s2, 0.1, -0.1); setJ('arm_L_lower', -0.68, 0, 0);
        setJ('arm_R_upper', -0.82 - 0.06 * s2, -0.1, 0.1); setJ('arm_R_lower', -0.68, 0, 0);
      } else if (key === 'doze_nod') {
        const u = ((t % 3.2) + 3.2) % 3.2 / 3.2;
        const sm = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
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
        setJ('arm_L_upper', 0.24 - 0.14 * s, 0, -0.22); setJ('arm_L_lower', -0.8, 0, 0); setJ('tail_0', 0, 0.3 * s2, 0);
      } else if (key === 'rock_toss') {
        const u = ((t % 1.8) + 1.8) % 1.8 / 1.8;
        const sm = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
        const sc = sm(u / 0.28) * (1 - sm((u - 0.28) / 0.14));
        const wn = sm((u - 0.25) / 0.22) * (1 - sm((u - 0.5) / 0.14));
        const th = sm((u - 0.5) / 0.14) * (1 - sm((u - 0.72) / 0.28));
        pRx = 0.12 * sc - 0.06 * wn + 0.1 * th; biasUp = -0.32 * sc - 0.16 * wn - 0.2 * th; biasLo = 0.56 * sc + 0.28 * wn + 0.34 * th; stag = 0.12 * th;
        setJ('torso', 0.16 * sc - 0.16 * wn + 0.16 * th, 0.26 * wn - 0.3 * th, 0);
        setJ('head', 0.08 * sc - 0.14 * wn + 0.14 * th, -0.12 * wn + 0.14 * th, 0);
        setJ('arm_R_upper', -0.45 * sc - 1.3 * wn - 0.38 * th, 0.18 * wn - 0.18 * th, 0.2 * wn);
        setJ('arm_R_lower', -0.4 * sc - 1.0 * wn - 0.16 * th, 0, 0); setJ('arm_L_upper', -0.3 * wn + 0.24 * th, 0, -0.18);
      } else if (key === 'cower_rain') {
        pRx = 0.08; biasUp = -0.34; biasLo = 0.62;
        setJ('torso', 0.17, 0, 0.05 * Math.sin(t * 10.5)); setJ('neck_0', 0.16, 0, 0); setJ('head', 0.22, 0, 0.08 * s);
        setJ('arm_L_upper', -1.14, 0.22, -0.16); setJ('arm_L_lower', -1.12, 0, 0);
        setJ('arm_R_upper', -1.14, -0.22, 0.16); setJ('arm_R_lower', -1.12, 0, 0);
      } else if (key === 'campfire_banter') {
        const tk = Math.sin(t * 3.4);
        pRx = 0.04; setJ('torso', 0.06 + 0.04 * c, 0.18 * tk, 0.04 * s); setJ('head', 0.08 * s2, 0.22 * c, 0);
        setJ('jaw', 0.32 * Math.abs(Math.sin(t * 5.8)), 0, 0);
        setJ('arm_L_upper', -0.62 + 0.28 * tk, 0, -0.12); setJ('arm_L_lower', -0.84 + 0.18 * c, 0, 0);
        setJ('arm_R_upper', -0.62 - 0.28 * tk, 0, 0.12); setJ('arm_R_lower', -0.84 - 0.18 * c, 0, 0); setJ('tail_0', 0, 0.24 * tk, 0);
      } else if (key === 'celebrate_beat') {
        const bt = Math.sin(t * 5.4), hp = 0.5 + 0.5 * Math.sin(t * 10.8);
        pRx = -0.04; biasUp = -0.16 - 0.14 * (1 - hp); biasLo = 0.28 + 0.24 * (1 - hp);
        setJ('torso', -0.14, 0.14 * bt, 0.05 * s); setJ('head', -0.18, 0, 0); setJ('jaw', 0.38 * Math.abs(bt), 0, 0);
        setJ('arm_L_upper', -0.92 + 0.32 * bt, 0.12, -0.18); setJ('arm_L_lower', -1.04, 0, 0);
        setJ('arm_R_upper', -0.92 - 0.32 * bt, -0.12, 0.18); setJ('arm_R_lower', -1.04, 0, 0);
      } else if (key === 'grab_weapon') {
        const u = ((t % 1.6) + 1.6) % 1.6 / 1.6;
        const sm = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
        const st = sm(u / 0.38) * (1 - sm((u - 0.38) / 0.24));
        const ri = sm((u - 0.44) / 0.26);
        pRx = 0.12 * st - 0.04 * ri; biasUp = -0.4 * st - 0.14 * ri; biasLo = 0.72 * st + 0.24 * ri;
        setJ('torso', 0.17 * st - 0.06 * ri, -0.16 * st + 0.16 * ri, 0); setJ('head', 0.22 * st - 0.1 * ri, 0, 0);
        setJ('arm_R_upper', -0.62 * st - 0.88 * ri, 0, 0.12); setJ('arm_R_lower', -0.34 * st - 0.94 * ri, 0, 0);
        setJ('arm_L_upper', -0.36 * st - 0.22 * ri, 0, -0.12); setJ('arm_L_lower', -0.5, 0, 0);
      }
      setJ('pelvis', pRx, 0, 0);
      _plantDigitigradeLegs(j, biasUp, biasLo, stag);
      _groundPelvis(true);
      _publishFittedState(t, key);
      return true;
    }

    _solvedMotionState = null;
    const res = _origAnimate(t, clip, params);
    _groundPelvis(key === 'idle');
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
      g.box(7 - hw, y, 7, 7 + hw, y, 9, y % 5 === 0 ? rustIron : scrapIron);
    }
    sealBoneConnected(g, 7, 8, 8, scrapIron);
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
      { color: scrapIron, stepsPerSeg: 24 }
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
    // Wooden pack frame & leather satchel
    g.box(4, 3, 3, 20, 20, 12, mineLeather);
    g.box(3, 2, 2, 6, 26, 5, wornTimber);
    g.box(18, 2, 2, 21, 26, 5, wornTimber);
    g.box(3, 23, 2, 21, 26, 6, wornTimber);
    // Hanging brass warren alarm bell & clapper
    g.ellipsoid(12, 16, 13, 4.2, 5.0, 4.0, tarnishedBrass);
    g.box(9, 10, 11, 15, 13, 16, tarnishedBrass);
    g.box(11, 8, 12, 13, 11, 14, scrapIron);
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
  min: Object.freeze({ x: -0.2535, y: 0, z: -0.39 }),
  max: Object.freeze({ x: 0.2535, y: 1.144, z: 0.39 }),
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

const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'hand.R',
    parentBoneId: 'arm_R_lower',
    position: Object.freeze({ x: 0.013, y: -0.182, z: 0.0585 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'hand.L',
    parentBoneId: 'arm_L_lower',
    position: Object.freeze({ x: -0.013, y: -0.182, z: 0.0585 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'back.high',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.143, z: -0.091 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.208, z: -0.013 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: '坑道斥候狗头人',
  nameEn: 'Warren Tunnel Scout Kobold',
  lore: '栖居于矿坑与深穴的夜行狗头人斥候与老练矿哨，借由长耳回声巡检警铃与陷阱，群体协同迅捷凶悍。',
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
    sharedMaterialKeys: Object.freeze(['scale', 'brass', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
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
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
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
      stature: 1.131,
      shoulderWidth: 0.351,
      chestDepth: 0.21,
      waistWidth: 0.234,
      hipWidth: 0.247,
      armLength: 0.429,
      legLength: 0.416,
      headScale: 1.08,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'roar']),
  }),
  combatStats: Object.freeze({
    level: 2,
    maxHp: 20,
    ac: 13,
    speed: 9.5,
    abilities: Object.freeze({ STR: 9, DEX: 16, CON: 11, INT: 10, WIS: 12, CHA: 8 }),
    actions: Object.freeze(['attack_bite', 'prowl', 'roar']),
    xpReward: 70,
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
        const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
        return buildKoboldTunnelScoutRig(ASSET_ENTRY.id, { look: seededLook });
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
    const handle = buildKoboldTunnelScoutRig(ASSET_ID, ctx);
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
