/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_reef_white_seagull.js
 * S5_PHASE2 Wave P2F21 Seat neon04:
 * `c10_amb_reef_white_seagull` (packId: `pack_c10_ambient_wildlife_and_critters`)
 * 礁岸白海鸥 / Rocky Coast White Seagull.
 *
 * Creature V3.2 upgrades:
 * - Unified axial body loft (`axialProfile` + `sculptor` + `loftSocketPlug`) from broad
 *   square white tail (`tail_0`) through streamlined coastal body, upright white neck (`neck_0`),
 *   and crisp snow-white gull head (`head`).
 * - Hooked golden-yellow gull bill with iconic crimson gonys spot on the lower mandible,
 *   articulated via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`).
 * - Mandatory 4-segment folded long-span gull wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   with silver-grey mantle/coverts, crisp white trailing edge, and jet-black primary wingtips
 *   punctuated by bright white primary mirrors.
 * - Golden-yellow webbed feet (`foot_L`, `foot_R`) strictly flush at `y = 0` on both LOD0 and
 *   LOD1, paired with `JointConstraints` (`jointLimits`) and bipedal `motionFit`
 *   (`preset: 'avian'`, L/R contacts + `muzzle` bill anchor).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#5a4e44",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#f0c452",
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
        -0.038,
        0.0285,
        0.0475
      ],
      "max": [
        -0.0285,
        0.0475,
        0.0665
      ]
    },
    "center": [
      -0.03325,
      0.038,
      0.057
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0095,
    "pupilShape": "Round",
    "irisHex": "#101318",
    "eyelidHex": 16053751,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#101318",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0285,
        0.0285,
        0.0475
      ],
      "max": [
        0.038,
        0.0475,
        0.0665
      ]
    },
    "center": [
      0.03325,
      0.038,
      0.057
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0095,
    "pupilShape": "Round",
    "irisHex": "#101318",
    "eyelidHex": 16053751,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#101318",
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


export const ASSET_ID = 'c10_amb_reef_white_seagull';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
const VOXEL_SIZE_M = 0.0095; // 9.5mm per voxel (~0.40m tall coastal gull, ~0.72m wingspan)

const evenLo = (v) => Math.floor(v / 2) * 2;

function resolveColor(c, x, y, z) {
  let out = c;
  while (typeof out === 'function') out = out(x, y, z);
  return out;
}

/* ============================================================================
 * 1. Coastal Gull Palette (Snow White, Silver-Grey Mantle, Black Tips, Gold Bill)
 * ========================================================================== */

const PAL = Object.freeze({
  whiteSnow: paint('feather', 0xf6f9fc),
  whitePearl: paint('feather', 0xe8edf3),
  whiteShade: paint('feather', 0xd2dae3),
  underCore: paint('feather', 0xdbe2ea),
  mantleSilver: paint('feather', 0x8e9cae),
  mantleLight: paint('feather', 0xa2afc0),
  mantleShade: paint('feather', 0x768496),
  wingtipBlack: paint('feather', 0x20252e),
  wingtipSlate: paint('feather', 0x313845),
  billYellow: paint('plaster', 0xf0b530),
  billGold: paint('plaster', 0xdc9c1f),
  billSpotRed: paint('plaster', 0xd92b26),
  eyeIris: 0xf4df7a,
  eyePupil: 0x101318,
  eyeRingRed: 0xc94238,
  throat: 0x59262d,
  gum: 0x2e2420,
  palate: 0xb66570,
  tongue: 0xd17984,
  footYellow: paint('scale', 0xe8a72a),
  footWeb: paint('scale', 0xd4911d),
  footLight: paint('scale', 0xf3bc48),
  clawDark: paint('plaster', 0x2a2724),
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Bipedal Contact Fit & Action Contracts
 * ========================================================================== */

function createEyeSculptor(r) {
  let eyeG = null;
  let eyeLo = null;
  const origBone = r.bone.bind(r);
  const bone = (name, parent, pivot, dims, pivotInGrid, fn) => {
    if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
    return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head') {
        eyeG = g;
        eyeLo = [pivot[0] - pivotInGrid[0], pivot[1] - pivotInGrid[1], pivot[2] - pivotInGrid[2]];
      }
      fn(g);
      eyeG = prevG;
      eyeLo = prevLo;
    });
  };
  const _pbrOrigBone = bone;
const _pbrHexLut = new Map([
  [0xf0b530, 'plaster'], // billYellow
  [0xdc9c1f, 'plaster'], // billGold
  [0xd92b26, 'plaster'], // billSpotRed (gonydeal spot)
  [0x2a2724, 'plaster'], // clawDark
  [0xe8a72a, 'scale'],   // footYellow
  [0xd4911d, 'scale'],   // footWeb
  [0xf3bc48, 'scale'],   // footLight
  [0x20252e, 'feather'], // wingtipBlack
  [0x313845, 'feather'], // wingtipSlate
  [0xc94238, 'skin_living'], // eyeRingRed
  [0x59262d, 'skin_living'], // throat
  [0x2e2420, 'skin_living'], // gum
  [0xb66570, 'skin_living'], // palate
  [0xd17984, 'skin_living'], // tongue
]);
const _pbrClassify = (name, r, g, b) => {
  const rgb = (r << 16) | (g << 8) | b;
  if (_pbrHexLut.has(rgb)) return _pbrHexLut.get(rgb);
  if (name.includes('claw')) return 'plaster';
  if (name.includes('leg') || name.includes('foot') || name.includes('web')) return 'scale';
  return 'feather';
};
const _pbrBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = 'feather';
    grid.materialKeys = [_prim];
    grid._matIndexByKey = new Map([[_prim, 1]]);
    const _out = sculptFn(grid, ...rest);
    if (grid && grid.cells && typeof grid._resolveMatId === 'function') {
      const _cells = grid.cells;
      for (let _i = 0; _i < _cells.length; _i += 1) {
        const _v = _cells[_i];
        if ((_v >>> 24) !== 1) continue;
        const _r = (_v >>> 16) & 255;
        const _g = (_v >>> 8) & 255;
        const _b = _v & 255;
        const _maxC = _r > _g ? (_r > _b ? _r : _b) : (_g > _b ? _g : _b);
        const _minC = _r < _g ? (_r < _b ? _r : _b) : (_g < _b ? _g : _b);
        const _lum = (_r * 299 + _g * 587 + _b * 114) / 1000;
        const _key = _pbrClassify(_nm, _r, _g, _b, _maxC, _minC, _lum);
        if (_key !== _prim) {
          const _slot = grid._resolveMatId(_key);
          _cells[_i] = ((_slot & 255) << 24) | (_v & 0x00ffffff);
        }
      }
    }
    return _out;
  });
};
  const part = sculptor({ bone: _pbrBone });
  const eyeSet = (x, y, z, color, mat) => {
    if (!eyeG || !eyeLo) return;
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    const lx = xi - eyeLo[0];
    const ly = yi - eyeLo[1];
    const lz = zi - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      const c = typeof color === 'function' ? color(xi, yi, zi) : color;
      if (c != null) eyeG.set(lx, ly, lz, c, mat);
    }
  };
  const eyeBox = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
    const za = Math.min(z0, z1), zb = Math.max(z0, z1);
    for (let z = za; z <= zb; z++) {
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const c = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
          if (c != null) eyeSet(x, y, z, c, mat);
        }
      }
    }
  };
  const eyeClear = (x, y, z) => {
    if (!eyeG || !eyeLo) return;
    const lx = Math.round(x) - eyeLo[0];
    const ly = Math.round(y) - eyeLo[1];
    const lz = Math.round(z) - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      eyeG.clear(lx, ly, lz);
    }
  };
  return { part, eyeSet, eyeBox, eyeClear };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
});
export const eyeProfile = EYE_PROFILE;

export const SEAGULL_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'guard',
  strideHz: 1.48,
  sway: 0.085,
  lateral: 0.025,
  counter: 0.08,
  wingLag: 0.58,
  wingAsymmetry: 0.08,
  glideRatio: 0.68,
  tailLag: 0.58,
  crestLag: 0.26,
  curiosity: 0.27,
  breathHz: 0.62,
  breath: 0.008,
  windup: 0.2,
  strike: 0.2,
  recovery: 0.34,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: 'Low',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['preen', 'dust_bathe', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'spread',
});

export const SEAGULL_AVAILABLE_ACTIONS = Object.freeze([
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'backstep',
  'graze',
  'hit_flinch',
  'sleep',
  'death',
]);

export const SEAGULL_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.34, 0.38], ry: [-0.28, 0.28], rz: [-0.2, 0.2], bend: 0.38 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.46, 0.64], ry: [-0.72, 0.72], rz: [-0.3, 0.3], bend: 0.64 }),
  head: jointLimits('head', false, { rx: [-0.45, 0.58], ry: [-0.68, 0.68], rz: [-0.28, 0.28], bend: 0.58 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.3, 0.3], ry: [-0.14, 0.14], rz: [-0.18, 0.56] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.3, 0.3], ry: [-0.14, 0.14], rz: [-0.56, 0.18] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.22, 0.22], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.22, 0.22], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.2, 0.2], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.2, 0.2], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  leg_L_lower: Object.freeze({ rx: Object.freeze([-1.1, 0]), ry: Object.freeze([-0.16, 0.16]), rz: Object.freeze([-0.16, 0.16]) }),
  leg_R_lower: Object.freeze({ rx: Object.freeze([-1.1, 0]), ry: Object.freeze([-0.16, 0.16]), rz: Object.freeze([-0.16, 0.16]) }),
});

// Streamlined coastal seagull axial profile [z, centreY, rx, ry] from square white tail (-26) to hooked bill (+33)
const SEAGULL_SECTIONS = axialProfile([
  [-26, 17.5, 4.4, 1.1],
  [-21, 17.2, 4.8, 1.4],
  [-16, 17.2, 4.6, 2.5],
  [-10, 17.8, 6.2, 5.2],
  [-3, 19.2, 7.6, 6.8],
  [4, 21.0, 7.8, 7.2],
  [10, 24.4, 5.8, 5.6],
  [13, 29.0, 4.5, 4.4],
  [15, 33.8, 5.1, 4.9],
  [19, 35.6, 5.4, 5.1],
  [22, 35.4, 4.3, 4.1],
  [25, 35.2, 2.9, 3.1],
  [29, 35.0, 2.0, 2.3],
  [32, 35.0, 1.3, 1.5],
  [33, 35.0, 1.0, 1.1],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const SEAGULL_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.015]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.015]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.16]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Coastal Gull Plumage & Bill Shaders
 * ========================================================================== */

function shadeSeagullBody(x, y, z, v) {
  // Crisp snow-white chest, belly, neck, and lower flanks
  if (z >= 9 || v < 0.05) {
    return (Math.abs(x + y) % 5 === 0) ? PAL.whitePearl : PAL.whiteSnow;
  }
  // Smooth silver-grey gull mantle over back and upper scapulars
  if (z >= -13 && z <= 8 && v >= 0.22) {
    if (Math.abs(x + z) % 5 === 0) return PAL.mantleLight;
    if (v >= 0.65) return PAL.mantleSilver;
    return PAL.mantleShade;
  }
  return v >= 0.05 ? PAL.whitePearl : PAL.whiteSnow;
}

function shadeSeagullHead(x, y, z) {
  // Golden-yellow hooked gull bill with crimson gonys spot on lower bill tip
  if (z >= 23) {
    if (y <= 35 && z >= 28 && z <= 31) return PAL.billSpotRed;
    if (z >= 31) return PAL.billGold;
    return y >= 36 ? PAL.billYellow : PAL.billGold;
  }
  // Crisp snow-white head & crown
  return (Math.abs(x + y + z) % 6 === 0) ? PAL.whitePearl : PAL.whiteSnow;
}

function fillEllipsoid(point, cx, cy, cz, rx, ry, rz, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = fn(x, y, z);
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

/* ============================================================================
 * 4. Metadata, Bounds, Colliders, Budget & Icon Recipe
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.14, y: 0.0, z: -0.27 }),
  max: Object.freeze({ x: 0.14, y: 0.42, z: 0.34 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'capsule',
    name: 'seagull_body',
    center: Object.freeze({ x: 0, y: 0.2, z: 0.03 }),
    radius: 0.11,
    height: 0.36,
  }),
]);

const BUDGET = Object.freeze({
  maxVertices: 52000,
  maxTriangles: 30000,
  maxDrawCalls: 4,
  lodLevels: 2,
});

const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  category: 'fauna',
  palette: Object.freeze(['#f6f9fc', '#8e9cae', '#20252e', '#f0b530']),
  silhouette: 'avian_coastal_seagull',
});

const CREATURE_META = Object.freeze({
  ecologicalGroup: 'plaza_coast_wetland',
  polityId: 'kingdom_greyharbor_south',
  sizeTier: 'small_fauna',
  bodySizeM: 0.52,
  rigCategory: 'avian',
  habitatMedium: 'arboreal_avian',
  dietType: 'predator',
  familyId: 'fam_c10_coastal_seabird',
  biomeTags: Object.freeze(['rocky_coast', 'harbor_wharf']),
  climateTags: Object.freeze(['maritime', 'windy']),
});

/* ============================================================================
 * 5. Primary Voxel V3.2 Builder (`buildVisual` & `build`)
 * ========================================================================== */

function _w8aOrig_buildVisual(ctx = {}) {
  const jawHinge = [0, 34, 19];

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: { back: 20, tip: 25, palate: 0xd4847e, tongue: 0xe29892, throat: 0x4a1f26 },
    limits: SEAGULL_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? SEAGULL_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? SEAGULL_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? SEAGULL_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isGlide = clip === 'fly_glide';
      const isStrike = clip === 'attack_bite' || clip === 'attack';
      const isWalk = clip === 'walk' || clip === 'run';

      if (isWalk) {
        const bob = Math.sin(t * 14.0);
        if (n.name === 'neck_0') n.rotation.x += 0.2 * bob;
        if (n.name === 'head') n.rotation.x -= 0.14 * bob;
      } else if (isStrike) {
        // Bold coastal gull forward snatching lunge & wide bill snap
        if (n.name === 'torso') n.rotation.x += 0.24;
        if (n.name === 'neck_0') n.rotation.x += 0.46;
        if (n.name === 'head') n.rotation.x += 0.26;
      } else if (clip === 'special') {
        if (n.name === 'neck_0') n.rotation.x = -0.26 + 0.1 * Math.sin(t * 6.0);
        if (n.name === 'head') n.rotation.x = -0.22 + 0.12 * Math.sin(t * 6.0);
        if (n.name === 'jaw') n.rotation.x = 0.32 * Math.max(0, Math.sin(t * 6.0));
      }
      if (n.name === 'tail_0') {
        n.rotation.x = isGlide ? 0.06 : isWalk ? -0.1 * Math.sin(t * 14.0) : isStrike ? -0.28 : 0.04 * Math.sin(t * 2.2);
      }
    },
  });

  const { part: rawPart, eyeBox, eyeClear, eyeSet } = createEyeSculptor(rigHandle);
  const part = (name, parent, pivot, lo, hi, drawFn) =>
    rawPart(name, parent, pivot, lo, hi, ({ point, rod, loft }) => {
      const [ox, oy, oz] = lo;
      const safePoint = (x, y, z, color) => {
        const hex = resolveColor(color, x, y, z);
        if (hex != null) point(x, y, z, hex);
      };
      const safeRod = (nodes, color) =>
        rod(
          nodes,
          typeof color === 'function'
            ? (lx, ly, lz) => resolveColor(color, lx + ox, ly + oy, lz + oz)
            : color
        );
      const safeLoft = (profile, start, end, shade) =>
        loft(profile, start, end, (x, y, z, v, u, depth) => {
          const out = typeof shade === 'function' ? shade(x, y, z, v, u, depth) : shade;
          return resolveColor(out, x, y, z);
        });
      drawFn({ point: safePoint, rod: safeRod, loft: safeLoft });
    });

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY CHAIN: tail_0 <- pelvis -> torso -> neck_0
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', pivot: -9, from: -16, to: -3, plugDir: 0 },
    { name: 'tail_0', parent: 'pelvis', pivot: -16, from: -26, to: -16, plugDir: 1, isTail: true },
    { name: 'torso', parent: 'pelvis', pivot: -3, from: -3, to: 10, plugDir: -1 },
    { name: 'neck_0', parent: 'torso', pivot: 10, from: 10, to: 15, plugDir: -1 },
  ];

  for (const { name, parent, pivot, from, to, plugDir, isTail } of axialSpecs) {
    const plug = plugDir !== 0 ? loftSocketPlug(SEAGULL_SECTIONS, pivot, plugDir, 0.36, 2) : null;
    const zLo = evenLo(Math.min(from, plug ? plug.from : from) - 2);
    const zHi = Math.max(to, plug ? plug.to : to) + (name === 'pelvis' ? 6 : 2);
    const [py] = SEAGULL_SECTIONS(pivot);

    part(
      name,
      parent,
      [0, Math.round(py), pivot],
      [evenLo(-12), evenLo(10), zLo],
      [12, 40, zHi],
      ({ loft, rod }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = SEAGULL_SECTIONS(pivot);
          const hubR = Math.max(2.0, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-26, Math.min(33, pivot + dir * 3));
          const [pCy] = SEAGULL_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(SEAGULL_SECTIONS, from, to, (x, y, z, v) => {
          if (isTail) {
            // Broad crisp square snow-white gull tail
            return v < -0.15 ? PAL.whitePearl : PAL.whiteSnow;
          }
          return shadeSeagullBody(x, y, z, v);
        });
        if (name === 'pelvis') {
          const [cy0, rx0, ry0] = SEAGULL_SECTIONS(to);
          const capLen = 4;
          loft((z) => {
            const t = Math.max(0, Math.min(1, (z - to) / capLen));
            const k = Math.sqrt(Math.max(0, 1 - t * t)) * 0.94;
            return [cy0, rx0 * k, ry0 * k];
          }, to + 1, to + capLen, shadeSeagullBody);
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD & CLEAN HOOKED GOLDEN-YELLOW GULL BILL (pure snow-white head, no vulture throat)
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(SEAGULL_SECTIONS, 15, -1, 0.36, 2);
  part(
    'head',
    'neck_0',
    [0, 34, 15],
    [evenLo(-8), evenLo(28), evenLo(Math.min(10, headPlug.from))],
    [8, 42, 35],
    ({ point, loft }) => {
      const roofAt = (x) => (x === 0 ? 36 : Math.abs(x) === 1 ? 34 : 33);
      const safeHeadPt = (x, y, z, c) => {
        if (z === 22 && Math.abs(x) <= 2 && y < roofAt(x)) return;
        point(x, y, z, c);
      };
      headPlug.draw(loft, PAL.whitePearl);
      // Clean rounded snow-white coastal seagull head (z = 13..23)
      fillEllipsoid(safeHeadPt, 0, 35.6, 18.0, 5.2, 5.0, 5.4, (x, y, z) =>
        shadeSeagullHead(x, y, Math.min(z, 22))
      );

      // Sleek golden-yellow upper gull bill with slight downward-hooked tip (z = 23..34)
      for (let z = 23; z <= 34; z++) {
        const t = (z - 23) / 11;
        const halfW = t < 0.3 ? 2 : t < 0.72 ? 1 : 0;
        const yBot = z === 34 ? 34 : 35;
        const yTop = Math.round(37.2 - t * 1.4 - t * t * 1.2);
        for (let x = -halfW; x <= halfW; x++) {
          if (halfW === 2 && Math.abs(x) === 2 && yTop > 35) continue;
          for (let y = yBot; y <= Math.max(yBot, yTop); y++) {
            const col = z >= 32 ? PAL.billGold : y === yTop ? PAL.billYellow : PAL.billGold;
            safeHeadPt(x, y, z, col);
          }
        }
      }
      point(0, 33, 34, PAL.billGold);

      // Exact lodStep: 2 aligned high-contrast obsidian eyes (lo=[-8,28,even]):
      // L: x=[-4,-3] (bin 2), R: x=[4,5] (bin 6), y=[36,37] (bin 4), z=[20,21].
      // Clear white cheek voxels in front (z=22..23) so BOTH dark eyes stay crisp & unoccluded in +Z.
      for (const [x0, x1] of [[-4, -3], [4, 5]]) {
        const s = x0 < 0 ? -1 : 1;
        for (let y = 34; y <= 38; y++) {
          for (let z = 19; z <= 23; z++) {
            eyeClear(s * 3, y, z);
            eyeClear(s * 4, y, z);
            eyeClear(s * 5, y, z);
          }
        }
        for (let x = x0; x <= x1; x++) {
          for (let y = 36; y <= 37; y++) {
            for (let z = 20; z <= 21; z++) {
              eyeSet(x, y, z, PAL.eyePupil, 'eye_cornea');
            }
          }
        }
        // Dark backing behind eye only (z=19)
        for (let y = 36; y <= 37; y++) {
          eyeSet(s * 3, y, 19, PAL.whiteSnow, 1);
          eyeSet(s * 4, y, 19, PAL.whiteSnow, 1);
        }
      }

      // Interior-only throat bulkhead at z = 19 (enclosed in white skull) + vaulted interior palate at z = 22
      for (let x = -2; x <= 2; x++) {
        for (let y = 32; y <= 36; y++) point(x, y, 19, 0x4a1f26);
        point(x, 31, 19, PAL.whiteSnow);
        const ax = Math.abs(x);
        const ry = roofAt(x);
        if (ax === 0) {
          point(0, ry, 22, 0xd4847e);
          point(0, ry + 1, 22, PAL.whiteSnow);
        } else {
          for (let y = ry; y <= 36; y++) point(x, y, 22, PAL.whiteSnow);
        }
      }
      point(0, 36, 23, PAL.billGold);
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Hinged lower yellow gull bill with iconic small crimson gonys spot
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-3), evenLo(30), evenLo(19)],
    [3, 35, 34],
    ({ point }) => {
      for (let z = 19; z <= 21; z++) {
        for (let x = -1; x <= 1; x++) {
          for (let y = 33; y <= 35; y++) point(x, y, z, PAL.whiteSnow);
        }
      }
      // Interior-only cupped tongue trough at z = 22 enclosed by white throat feathers (no hanging chin tab)
      for (const s of [-1, 1]) {
        for (let y = 33; y <= 34; y++) point(s, y, 22, PAL.whiteSnow);
      }
      point(0, 33, 22, PAL.whiteSnow);
      // Clean untouched lower yellow gull bill (z = 23..32)
      for (let z = 23; z <= 32; z++) {
        const t = (z - 21) / 11;
        const halfW = t < 0.6 ? 1 : 0;
        const yBot = z <= 29 ? 33 : 34;
        for (let x = -halfW; x <= halfW; x++) {
          for (let y = yBot; y <= 34; y++) {
            const isGonysSpot = z >= 29 && z <= 31 && y === 33;
            const col = isGonysSpot ? PAL.billSpotRed : PAL.billGold;
            point(x, y, z, col);
          }
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 4. MANDATORY 4-SEGMENT SOLID FOLDED GULL WINGS (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
  //    Silver-grey mantle coverts, crisp white trailing edge, black wingtips with white mirrors.
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xPad = (a, b) => (s < 0 ? [evenLo(-b), -a] : [evenLo(a), b]);

    const [sx0, sx1] = xPad(5, 12);
    part(`wing_${side}_shoulder`, 'torso', [s * 8, 22, 4], [sx0, 17, -3], [sx1, 28, 9], ({ point }) => {
      for (let z = -2; z <= 7; z++) {
        const t = (7 - z) / 9;
        const [cy, rx] = SEAGULL_SECTIONS(z);
        const yBot = Math.round(cy - 2.2 - t * 1.0);
        const yTop = Math.round(cy + 4.4 - t * 0.4);
        for (let y = yBot; y <= yTop; y++) {
          const bulge = Math.max(0, 1.3 - Math.abs(y - (yBot + yTop) * 0.5) * 0.28);
          const xOut = Math.round(rx + 0.5 + bulge);
          for (let d = 0; d <= 2; d++) {
            const col = y === yBot ? PAL.whiteSnow : d === 0 ? PAL.mantleSilver : PAL.mantleShade;
            point(s * (xOut - d), y, z, col);
          }
        }
      }
    });

    const [ix0, ix1] = xPad(5, 12);
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 8, 21, -1], [ix0, 15, -10], [ix1, 26, 1], ({ point }) => {
      for (let z = -9; z <= 0; z++) {
        const t = (0 - z) / 9;
        const [cy, rx] = SEAGULL_SECTIONS(z);
        const yBot = Math.round(cy - 2.4 + t * 0.4);
        const yTop = Math.round(cy + 4.0 - t * 0.8);
        for (let y = yBot; y <= yTop; y++) {
          const bulge = Math.max(0, 1.3 - Math.abs(y - (yBot + yTop) * 0.5) * 0.28);
          const xOut = Math.round(rx + 0.6 + bulge);
          for (let d = 0; d <= 2; d++) {
            const col = y === yBot ? PAL.whiteSnow : y >= yTop - 1 ? PAL.mantleLight : PAL.mantleSilver;
            point(s * (xOut - d), y, z, d === 2 ? PAL.mantleShade : col);
          }
        }
      }
    });

    const [wx0, wx1] = xPad(3, 11);
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 7, 19, -8], [wx0, 14, -18], [wx1, 24, -6], ({ point }) => {
      for (let z = -17; z <= -7; z++) {
        const t = (-7 - z) / 10;
        const [cy, rx] = SEAGULL_SECTIONS(z);
        const yBot = Math.round(cy - 1.8 + t * 0.8);
        const yTop = Math.round(cy + 3.4 - t * 1.2);
        const xOut = Math.round(rx + 0.9 - t * 0.4);
        for (let y = yBot; y <= yTop; y++) {
          const isTertialCrescent = z === -13 || z === -14;
          const col = y === yBot || isTertialCrescent
            ? PAL.whiteSnow
            : z <= -15
              ? PAL.wingtipBlack
              : PAL.mantleSilver;
          for (let d = 0; d <= 2; d++) {
            point(s * (xOut - d), y, z, d === 0 ? col : PAL.wingtipSlate);
          }
        }
      }
    });

    const [tx0, tx1] = xPad(1, 9);
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 5, 18, -16], [tx0, 15, -28], [tx1, 22, -14], ({ rod }) => {
      rod(
        [
          [s * 5.2, 18.2, -15.4, 1.9],
          [s * 3.8, 17.9, -21.2, 1.4],
          [s * 2.2, 17.6, -26.8, 0.9],
        ],
        (x, y, z) => (z <= -22 && z >= -24 ? PAL.whiteSnow : PAL.wingtipBlack)
      );
    });
  }

  // --------------------------------------------------------------------------
  // 5. BIPEDAL COASTAL LEGS & GOLDEN-YELLOW WEBBED FEET (Flush at y = 0)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 5;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 15, -1],
      [evenLo(lx - 4), evenLo(7), evenLo(-6)],
      [lx + 4, 18, 4],
      ({ rod }) => {
        rod(
          [
            [lx, 15.5, -1.0, 2.3],
            [lx, 8.5, -2.5, 1.4],
          ],
          (x, y) => (y >= 11 ? PAL.whiteSnow : PAL.footYellow)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 8, -2],
      [evenLo(lx - 3), evenLo(3), evenLo(-6)],
      [lx + 3, 10, 2],
      ({ rod }) => {
        rod(
          [
            [lx, 8.5, -2.5, 1.35],
            [lx, 4.0, -1.0, 1.25],
          ],
          PAL.footYellow
        );
      }
    );

    // Golden-yellow webbed gull foot (3 splayed forward webbed toes + rear hallux) at y = 0..1
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 4, -1],
      [evenLo(lx - 4), 0, evenLo(-5)],
      [lx + 4, 6, 7],
      ({ point, rod }) => {
        rod(
          [
            [lx, 4.0, -1.0, 1.25],
            [lx, 1.0, -1.0, 1.25],
          ],
          PAL.footYellow
        );
        // Rear hallux spur
        point(lx, 0, -2, PAL.footYellow);
        point(lx, 1, -2, PAL.footLight);
        point(lx, 0, -3, PAL.clawDark);

        // Splayed golden-yellow webbed paddle extending forward (z = -1..4, y = 0..1)
        for (let dz = 0; dz <= 5; dz++) {
          const halfW = dz <= 1 ? 1 : dz <= 3 ? 2 : 3;
          for (let dx = -halfW; dx <= halfW; dx++) {
            const isToe = dx === 0 || Math.abs(dx) === halfW;
            const isTip = dz === 5 && isToe;
            const col0 = isTip ? PAL.clawDark : isToe ? PAL.footYellow : PAL.footWeb;
            const col1 = isTip ? PAL.clawDark : isToe ? PAL.footLight : PAL.footYellow;
            point(lx + dx, 0, -1 + dz, col0);
            if (isToe || dz <= 3) {
              point(lx + dx, 1, -1 + dz, col1);
            }
          }
        }
      }
    );
  }

  const handle = rigHandle.complete();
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

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '礁岸白海鸥',
    nameEn: 'Rocky Coast White Seagull',
    lore: '迎着海风立在潮湿礁石与码头缆桩上的灰背白鸥，退潮时成群掠过浪花浅滩，啄食搁浅小鱼与贝肉。',
    icon: ICON_RECIPE.recipeId,
    tags: [
      'fauna',
      'c10_ambient_wildlife',
      'plaza_coast_wetland',
      'seagull',
      'avian',
      'coastal',
    ],
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE_M,
    buildRigFn(opts = {}) {
      return build({
        lodLevel: 0,
        motionProfile: SEAGULL_MOTION_PROFILE,
        availableActions: SEAGULL_AVAILABLE_ACTIONS,
        motionFit: SEAGULL_MOTION_FIT,
        ...opts,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.038, 0.019, 0.038]),
      max: Object.freeze([-0.019, 0.057, 0.076]),
    }),
    center: Object.freeze([-0.0285, 0.038, 0.057]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.0095,
    pupilShape: 'Round',
    irisHex: 0xe2c43a,
    eyelidHex: 0xf4f5f7,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.0285, 0.019, 0.038]),
      max: Object.freeze([0.0475, 0.057, 0.076]),
    }),
    center: Object.freeze([0.038, 0.038, 0.057]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.0095,
    pupilShape: 'Round',
    irisHex: 0xe2c43a,
    eyelidHex: 0xf4f5f7,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '礁岸白海鸥',
  nameEn: 'Rocky Coast White Seagull',
  lore: '迎着海风立在潮湿礁石与码头缆桩上的灰背白鸥，退潮时成群掠过浪花浅滩，啄食搁浅小鱼与贝肉。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'c10_ambient_wildlife',
    'plaza_coast_wetland',
    'seagull',
    'avian',
    'coastal',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: CREATURE_META,
  motionProfile: SEAGULL_MOTION_PROFILE,
  motionFit: SEAGULL_MOTION_FIT,
  availableActions: SEAGULL_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
  eyeSockets: EYE_SOCKETS,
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
