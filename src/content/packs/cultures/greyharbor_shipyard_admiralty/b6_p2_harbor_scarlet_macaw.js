/**
 * @file src/content/packs/cultures/greyharbor_shipyard_admiralty/b6_p2_harbor_scarlet_macaw.js
 * S5_PHASE2 Wave P2F53 (Final Wave) Seat neon04:
 * `c4_gh_pet_harbor_scarlet_macaw` (packId: `pack_c4_culture_greyharbor_shipyard_admiralty`)
 * 红羽金刚鹦鹉 / Scarlet Macaw (Greyharbor Shipyard Admiralty Companion Pet).
 *
 * Creature V3.2 upgrades:
 * - Vibrant Scarlet Macaw lofted continuously (`axialProfile` + `sculptor` + `loftSocketPlug`)
 *   from a long scarlet-and-cobalt sword tail (`tail_0 -> tail_1`) through an azure-rumped
 *   pelvis (`pelvis`), vivid scarlet chest and mantle (`torso -> neck_0`), and crested parrot
 *   skull (`head`).
 * - Iconic bare ivory-white facial cheek patches, bright yellow-ringed eyes, strongly hooked
 *   ivory upper beak, and contrasting matte-black articulated lower beak via `oralSculpt`
 *   (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`, `mouth.dentition`)
 *   with sealed cranial throat housing.
 * - Mandatory 4-segment folded avian wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`)
 *   transitioning cleanly from scarlet coverts -> golden-yellow median coverts -> royal
 *   cobalt-blue primary flight feathers.
 * - Zygodactyl grey macaw gripping claws (2 toes forward, 2 toes backward) grounded strictly
 *   flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints` (`jointLimits`) and
 *   `motionFit` (`preset: 'avian'`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Medium",
  dignityTier: "MischievousSocial",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.011,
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
        -0.077,
        0.022,
        0.088
      ],
      "max": [
        -0.066,
        0.044,
        0.11
      ]
    },
    "center": [
      -0.0715,
      0.033,
      0.099
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.011,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": 16117988,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.077,
        0.022,
        0.088
      ],
      "max": [
        0.088,
        0.044,
        0.11
      ]
    },
    "center": [
      0.0825,
      0.033,
      0.099
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.011,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": 16117988,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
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


export const ASSET_ID = 'c4_gh_pet_harbor_scarlet_macaw';
export const PACK_ID = 'pack_c4_culture_greyharbor_shipyard_admiralty';
const VOXEL_SIZE_M = 0.011; // 1.1cm per voxel (~0.64m tall, ~1.25m wingspan harbor scarlet macaw)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: True Scarlet Macaw Plumage (Scarlet -> Gold -> Cobalt), Ivory & Black Beak
 * ========================================================================== */

const PAL = Object.freeze({
  scarletBright: 0xef4444,
  scarletBase: 0xdc2626,
  scarletDeep: 0xb91c1c,
  scarletShadow: 0x991b1b,
  goldYellow: 0xfacc15,
  goldBright: 0xfde047,
  emeraldEdge: 0x16a34a,
  cobaltMid: 0x1d4ed8,
  cobaltDeep: 0x1e40af,
  azureRump: 0x38bdf8,
  cheekWhite: 0xfffbeb,
  cheekIvory: 0xfef9c3,
  beakIvory: 0xf5f0dc,
  beakBlack: 0x18181b,
  eyeIris: 0xfef08a,
  eyePupil: 0x0f172a,
  eyeGlint: 0xffffff,
  clawGrey: 0x475569,
  clawDark: 0x334155,
  talonTip: 0x1e293b,
  underCore: 0x5c1111,
  throat: 0x4a1620,
  palate: 0x802b3a,
  gum: 0x2e2420,
  tongue: 0x26262b,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Avian Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber' });

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.088, 0.011, 0.077]),
      max: Object.freeze([-0.066, 0.055, 0.121]),
    }),
    center: Object.freeze([-0.077, 0.033, 0.099]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.011,
    pupilShape: 'Round',
    irisHex: 0xf0c832,
    eyelidHex: 0xf5f0e4,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.077, 0.011, 0.077]),
      max: Object.freeze([0.099, 0.055, 0.121]),
    }),
    center: Object.freeze([0.088, 0.033, 0.099]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.011,
    pupilShape: 'Round',
    irisHex: 0xf0c832,
    eyelidHex: 0xf5f0e4,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MACAW_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.85,
  sway: 0.048,
  lateral: 0.03,
  counter: 0.05,
  tailLag: 0.45,
  crestLag: 0.24,
  breathHz: 0.58,
  breath: 0.012,
  curiosity: 0.52,
  windup: 0.22,
  strike: 0.11,
  recovery: 0.26,
  intelligenceTier: 'Low',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['preen', 'dust_bathe', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
  eyeProfile: EYE_PROFILE,
});

export const MACAW_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MACAW_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.24, 0.24], rz: [-0.14, 0.14] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.32, 0.38], ry: [-0.55, 0.55], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.42], ry: [-0.68, 0.68], rz: [-0.26, 0.26] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.28], ry: [-0.26, 0.26], rz: [-0.14, 0.14] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.22, 0.26], ry: [-0.24, 0.24], rz: [-0.14, 0.14] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.4, 0.4], ry: [-0.48, 0.48], rz: [-1.1, 0.92] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.4, 0.4], ry: [-0.48, 0.48], rz: [-0.92, 1.1] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.34, 0.34], ry: [-0.42, 0.42], rz: [-0.88, 0.88] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.34, 0.34], ry: [-0.42, 0.42], rz: [-0.88, 0.88] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.3, 0.3], ry: [-0.38, 0.38], rz: [-0.8, 0.8] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.3, 0.3], ry: [-0.38, 0.38], rz: [-0.8, 0.8] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.26, 0.26], ry: [-0.32, 0.32], rz: [-0.7, 0.7] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.26, 0.26], ry: [-0.32, 0.32], rz: [-0.7, 0.7] }),
});

// Sleek perched Scarlet Macaw axial profile [z, centreY, rx, ry] from long sword tail (-42) to hooked ivory beak (+30)
const MACAW_SECTIONS = axialProfile([
  [-42, 13.5, 2.0, 1.4],
  [-28, 17.5, 3.6, 2.4],
  [-16, 22.0, 6.2, 5.2],
  [-6, 27.5, 9.6, 9.0],
  [4, 35.0, 10.2, 9.6],
  [10, 42.5, 8.6, 8.4],
  [14, 48.0, 8.8, 8.6],
  [20, 48.5, 8.4, 8.4],
  [25, 47.8, 6.4, 6.6],
  [30, 46.8, 4.0, 4.2],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const MACAW_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.011]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.011]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.01, 0.22]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Scarlet Plumage, Azure Rump & Ivory/Black Macaw Beak Shading
 * ========================================================================== */

function shadeMacawBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Bright sky-azure lower back & rump above tail base (-18..-6)
  if (v > 0.2 && z <= -6 && z >= -18) {
    return n > 0.5 ? PAL.azureRump : PAL.cobaltMid;
  }
  // Long sword tail transition: scarlet center & cobalt-blue outer plumes
  if (z < -18) {
    if (Math.abs(u) > 0.52 || z <= -36) return n > 0.5 ? PAL.cobaltMid : PAL.cobaltDeep;
    return n > 0.5 ? PAL.scarletBright : PAL.scarletBase;
  }
  // Vivid scarlet chest, belly & upper mantle with subtle feather sheen
  if (v < -0.25) return n > 0.55 ? PAL.scarletBright : PAL.scarletBase;
  if (v > 0.35) return n > 0.5 ? PAL.scarletBase : PAL.scarletDeep;
  return n > 0.5 ? PAL.scarletBright : PAL.scarletBase;
}

function shadeMacawHead(x, y, z) {
  const n = hash3(x, y, z);
  // Upper hooked ivory beak (y >= 46, z >= 24) vs matte-black lower beak (y < 46, z >= 24)
  if (z >= 24) {
    return y >= 46 ? PAL.beakIvory : PAL.beakBlack;
  }
  // Vivid scarlet crown & nape
  return n > 0.5 ? PAL.scarletBright : PAL.scarletBase;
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
 * 4. Creature V3.2 Visual Builder
 * ========================================================================== */

function _w8aOrig_buildVisual(ctx = {}) {
  const jawHinge = [0, 45, 13];
  const mouth = oralSculpt(MACAW_SECTIONS, {
    hinge: jawHinge,
    lip: () => 46,
    tip: 30,
    baleen: false,
    skin: shadeMacawHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: MACAW_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MACAW_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MACAW_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? MACAW_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isFly = clip === 'fly_flap' || clip === 'takeoff';
      const isGlide = clip === 'fly_glide';
      const isSquawk = clip === 'attack' || clip === 'roar' || clip === 'special';

      if (n.name === 'head' && !isFly) {
        n.rotation.z += 0.12 * Math.sin(t * 1.8);
      }

      if (n.name.startsWith('wing_')) {
        const isL = n.name.startsWith('wing_L_');
        const side = isL ? 1 : -1;
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z = isFly
            ? side * (0.14 + 0.56 * Math.sin(t * 7.8))
            : isGlide
              ? side * 0.08
              : isSquawk
                ? side * (0.34 + 0.24 * Math.sin(t * 6.0))
                : side * (-0.44 + 0.04 * Math.sin(t * 2.0));
          n.rotation.y = isFly ? side * -0.1 : isGlide ? 0 : side * 0.28;
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z = isFly
            ? side * (0.34 * Math.sin(t * 7.8 - 0.45))
            : isGlide
              ? side * -0.05
              : side * (0.3 + 0.04 * Math.sin(t * 2.0));
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z = isFly
            ? side * (0.28 * Math.sin(t * 7.8 - 0.85))
            : isGlide
              ? side * -0.06
              : side * -0.36;
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z = isFly
            ? side * (0.24 * Math.sin(t * 7.8 - 1.2))
            : isGlide
              ? side * 0.1
              : side * -0.2;
        }
      }
    },
  });

  const _lutOrigBone = rigHandle.bone.bind(rigHandle);
const _lutPrimary = (name) => {
  return 'feather';
};
const _lutHex = Object.freeze({
  0xef4444: 'feather',
  0xdc2626: 'feather',
  0xb91c1c: 'feather',
  0x991b1b: 'feather',
  0xfacc15: 'feather',
  0xfde047: 'feather',
  0x16a34a: 'feather',
  0x1d4ed8: 'feather',
  0x1e40af: 'feather',
  0x38bdf8: 'feather',
  0x5c1111: 'feather',
  0xfffbeb: 'skin_living',
  0xfef9c3: 'skin_living',
  0x4a1620: 'skin_living',
  0x802b3a: 'skin_living',
  0x2e2420: 'skin_living',
  0x26262b: 'skin_living',
  0xf5f0dc: 'plaster',
  0x18181b: 'plaster',
  0x1e293b: 'plaster',
  0x475569: 'scale',
  0x334155: 'scale',
});
const _lutResolve = (name, rgb, p) => {
  if ((name.includes('leg_') && name.includes('_upper')) && (rgb === 0xef4444 || rgb === 0xdc2626 || rgb === 0xb91c1c || rgb === 0x991b1b)) return 'feather';
  if ((name.startsWith('foot_') || name.includes('talon') || name.includes('claw')) && rgb === 0x1e293b) return 'plaster';
  if (name === 'jaw' && (rgb === 0x18181b || rgb === 0xf5f0dc)) return 'plaster';
  return _lutHex[rgb] || p;
};
const _lutBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _lutOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _lutOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = _lutPrimary(_nm);
    grid.materialKeys = [_prim];
    grid._matIndexByKey = new Map([[_prim, 1]]);
    const _out = sculptFn(grid, ...rest);
    if (grid && grid.cells && typeof grid._resolveMatId === 'function') {
      const _cells = grid.cells;
      for (let _i = 0; _i < _cells.length; _i += 1) {
        const _v = _cells[_i];
        if (!_v) continue;
        const _curSlot = _v >>> 24;
        if (!_curSlot) continue;
        const _curKey = grid.materialKeys[_curSlot - 1];
        if (_curKey === 'eye_cornea' || _curKey === 'eyelid_skin') continue;
        const _rgb = _v & 0x00ffffff;
        const _key = _lutResolve(_nm, _rgb, _curKey || _prim);
        if (_key && _key !== _curKey) {
          const _slot = grid._resolveMatId(_key);
          _cells[_i] = ((_slot & 255) << 24) | _rgb;
        }
      }
    }
    return _out;
  });
};
rigHandle.bone = _lutBone;
  const part = sculptor(rigHandle);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    rigHandle.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          if (c) g.set(ix, iy, iz, c, mat);
          else g.clear(ix, iy, iz);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat));
    });

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Azure-Rumped Pelvis, Scarlet Torso, Neck & Long Sword Tail
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -16, to: -3, pivot: -9, bend: 0.18 },
    { name: 'torso', parent: 'pelvis', from: -3, to: 10, pivot: -3, bend: 0.24 },
    { name: 'neck_0', parent: 'torso', from: 10, to: 14, pivot: 10, bend: 0.34 },
    { name: 'tail_0', parent: 'pelvis', from: -28, to: -15, pivot: -16, bend: 0.34 },
    { name: 'tail_1', parent: 'tail_0', from: -42, to: -27, pivot: -28, bend: 0.32 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(MACAW_SECTIONS, pivot, isTail ? 1 : -1, bend, isTail ? 5 : 4);
    const [pivotCy] = MACAW_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - (name === 'tail_1' ? 14 : 4), plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = MACAW_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = MACAW_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + 5;
    const yLo = evenLo(Math.max(2, Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4));
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 5;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ loft, point }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(MACAW_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeMacawBody(x, y, z, v, u, depth)
        );
        if (name === 'pelvis') {
          const [pCy, pRx, pRy] = MACAW_SECTIONS(to);
          for (const [dz, sc] of [[1, 0.86], [2, 0.66], [3, 0.42]]) {
            loft(() => [pCy, pRx * sc, pRy * sc], to + dz, to + dz, (x, y, z, v, u, depth) =>
              shadeMacawBody(x, y, z, v, u, depth)
            );
          }
        }

        // Long tapered scarlet-and-cobalt macaw sword tail streamer on tail_1 (kept y >= 5 above ground)
        if (name === 'tail_1') {
          for (let i = 0; i <= 16; i++) {
            const t = i / 16;
            const z = Math.round(-38 - t * 14);
            const halfW = Math.max(1, Math.round(3.2 * (1 - 0.65 * t)));
            const y = Math.round(13.5 - t * 5.0);
            for (let x = -halfW; x <= halfW; x++) {
              const isEdge = Math.abs(x) === halfW || i >= 13;
              const col = isEdge ? PAL.cobaltMid : PAL.scarletBright;
              point(x, y, z, col);
              point(x, y - 1, z, PAL.cobaltDeep);
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Bare Ivory Cheek Patches, Yellow-Ringed Eyes & Hooked Ivory Upper Beak
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(MACAW_SECTIONS, 14, -1, 0.34, 4);
  partEye(
    'head',
    'neck_0',
    [0, 48, 14],
    [evenLo(-11), evenLo(38), evenLo(6)],
    [11, 59, 34],
    ({ loft, point }, setMat) => {
      headPlug.draw(loft, PAL.underCore);
      // Generous solid cranial throat housing behind jaw hinge (exterior scarlet-wrapped so throat never bleeds out)
      fillEllipsoid(point, 0, 45.5, 12.0, 9.2, 8.8, 7.6, (x, y, z) =>
        z <= jawHinge[2] + 1
          ? (y >= 43 && y <= 47 && Math.abs(x) <= 3 && z >= jawHinge[2] ? mouth.meta.throat : PAL.scarletBase)
          : null
      );

      loft(MACAW_SECTIONS, 14, 30, (x, y, z, v, u, depth) => {
        const c = mouth.upper(x, y, z, v, u, depth);
        if (c === mouth.meta.throat && (y < 43 || Math.abs(x) > 3)) return shadeMacawHead(x, y, z);
        return c;
      });

      // Prominent strongly hooked ivory upper macaw beak curving sharply down at z = 28..33
      fillEllipsoid(point, 0, 48.2, 29.5, 3.0, 3.0, 3.2, () => PAL.beakIvory);
      for (let x = -1; x <= 1; x++) {
        point(x, 47, 32, PAL.beakIvory);
        point(x, 46, 32, PAL.beakIvory);
        point(x, 45, 33, PAL.beakIvory);
        point(x, 44, 33, PAL.beakIvory);
        point(x, 43, 32, PAL.beakBlack);
      }

      // Iconic bare ivory-white macaw cheek patches & bright yellow-ringed eyes
      for (const s of [-1, 1]) {
        fillEllipsoid(point, s * 6.8, 49.0, 22.0, 1.8, 3.2, 3.8, (x, y, z) =>
          y >= 51 ? PAL.cheekWhite : PAL.cheekIvory
        );
        // Option B recessed bright yellow-ringed parrot eye inside bare ivory cheek patch (recess >= 1.0 vox)
        for (let y = 49; y <= 52; y++) {
          for (let z = 21; z <= 24; z++) {
            const isCore = y >= 50 && y <= 51 && z >= 22 && z <= 23;
            if (isCore) {
              setMat(s * 6, y, z, 0x111014, 1);
              const col = (y === 51 && z === 23) ? PAL.eyeGlint
                : (y === 50 && z === 23 ? PAL.eyePupil : PAL.eyeIris);
              setMat(s * 7, y, z, col, 'eye_cornea');
              setMat(s * 8, y, z, 0, 0);
            } else if (y === 52 || y === 49 || z === 21 || z === 24) {
              setMat(s * 7, y, z, PAL.cheekWhite, 'eyelid_skin');
              setMat(s * 8, y, z, PAL.cheekWhite, 'eyelid_skin');
            }
          }
        }
      }

      mouth.dentition({ point }, true);
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Articulated Matte-Black Lower Macaw Beak
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-10), evenLo(38), evenLo(10)],
    [10, 51, 32],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-2.662, 45, 13, 4], [2.662, 45, 13, 4]], mouth.meta.gum);
      loft(MACAW_SECTIONS, jawHinge[2], 30, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. MANDATORY 4-SEGMENT FOLDED MACAW WINGS:
  //    wing_{L,R}_shoulder (Scarlet) -> wing_{L,R}_inner (Golden Yellow)
  //    -> wing_{L,R}_wrist (Cobalt Blue) -> wing_{L,R}_tip (Deep Cobalt Primaries)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 9;
    const x1 = s * 21;
    const x2 = s * 34;
    const x3 = s * 46;
    const x4 = s * 56;

    // Segment 1: wing shoulder (vivid scarlet lesser coverts)
    part(
      `wing_${side}_shoulder`,
      'torso',
      [x0, 36, 3],
      [evenLo(Math.min(x0, x1) - 4), evenLo(31), evenLo(-9)],
      [Math.max(x0, x1) + 4, 41, 10],
      ({ point, rod }) => {
        rod(
          [
            [x0, 36, 3, 3.2],
            [x1, 37, 2, 2.7],
          ],
          (x, y) => (y >= 37 ? PAL.scarletBright : PAL.scarletDeep)
        );
        for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
          for (let z = -6; z <= 6; z++) {
            const col = z <= -4 ? PAL.goldYellow : z >= 3 ? PAL.scarletDeep : PAL.scarletBright;
            point(x, 35, z, PAL.scarletDeep);
            point(x, 36, z, col);
          }
        }
      }
    );

    // Segment 2: wing inner (brilliant golden-yellow median coverts with green-cobalt trailing transition)
    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [x1, 37, 2],
      [evenLo(Math.min(x1, x2) - 4), evenLo(32), evenLo(-14)],
      [Math.max(x1, x2) + 4, 41, 9],
      ({ point, rod }) => {
        rod(
          [
            [x1, 37, 2, 2.6],
            [x2, 38, 1, 2.2],
          ],
          PAL.scarletBase
        );
        for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
          for (let z = -11; z <= 5; z++) {
            let col = PAL.goldYellow;
            if (z <= -9) col = PAL.cobaltMid;
            else if (z <= -7) col = PAL.emeraldEdge;
            else if (z <= -2) col = PAL.goldBright;
            else if (z >= 3) col = PAL.scarletBright;
            point(x, 36, z, PAL.goldYellow);
            point(x, 37, z, col);
          }
        }
      }
    );

    // Segment 3: wing wrist (vibrant royal cobalt-blue primary flight feathers)
    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [x2, 38, 1],
      [evenLo(Math.min(x2, x3) - 4), evenLo(33), evenLo(-15)],
      [Math.max(x2, x3) + 4, 41, 7],
      ({ point, rod }) => {
        rod(
          [
            [x2, 38, 1, 2.1],
            [x3, 38, -1, 1.7],
          ],
          PAL.cobaltMid
        );
        for (let x = Math.min(x2, x3); x <= Math.max(x2, x3); x++) {
          const t = Math.abs(x - x2) / Math.max(1, Math.abs(x3 - x2));
          const notch = Math.abs(x) % 3 === 0 ? -1 : 0;
          const zMin = Math.round(-12 + t * 3) + notch;
          for (let z = zMin; z <= 3; z++) {
            const col =
              z <= zMin + 2
                ? PAL.cobaltDeep
                : z >= 1
                  ? PAL.goldYellow
                  : PAL.cobaltMid;
            point(x, 37, z, PAL.cobaltDeep);
            point(x, 38, z, col);
          }
        }
      }
    );

    // Segment 4: wing tip (sleek deep cobalt-blue primary pinions)
    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [x3, 38, -1],
      [evenLo(Math.min(x3, x4) - 3), evenLo(34), evenLo(-11)],
      [Math.max(x3, x4) + 3, 41, 4],
      ({ point, rod }) => {
        rod(
          [
            [x3, 38, -1, 1.6],
            [x4, 39, -4, 0.9],
          ],
          PAL.cobaltDeep
        );
        for (let x = Math.min(x3, x4); x <= Math.max(x3, x4); x++) {
          const t = Math.abs(x - x3) / Math.max(1, Math.abs(x4 - x3));
          const zMin = Math.round(-8 + t * 4);
          const zMax = Math.round(1 - t * 4);
          for (let z = zMin; z <= zMax; z++) {
            const col = z <= zMin + 2 || t > 0.65 ? PAL.cobaltDeep : PAL.cobaltMid;
            point(x, 37, z, PAL.cobaltDeep);
            point(x, 38, z, col);
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. ZYGODACTYL GREY MACAW LEGS & GRIPPING CLAWS (2 forward, 2 backward)
  //    Strictly flush at y = 0 on both LOD0 and LOD1
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 6;
    const zHip = -5;
    const zKnee = -6;
    const zFoot = -4;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 21, zHip],
      [evenLo(lx - 5), evenLo(11), evenLo(zKnee - 5)],
      [lx + 5, 25, zHip + 5],
      ({ rod }) => {
        rod(
          [
            [lx, 22, zHip, 3.6],
            [lx, 16, zKnee, 2.8],
            [lx, 12, zKnee, 2.3],
          ],
          (x, y) => (y >= 15 ? PAL.scarletBase : PAL.clawGrey)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 12, zKnee],
      [evenLo(lx - 4), evenLo(3), evenLo(zKnee - 4)],
      [lx + 4, 15, zFoot + 4],
      ({ rod }) => {
        rod(
          [
            [lx, 12, zKnee, 2.2],
            [lx, 8, Math.round((zKnee + zFoot) * 0.5), 1.9],
            [lx, 5, zFoot, 1.8],
          ],
          PAL.clawGrey
        );
      }
    );

    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 5, zFoot],
      [evenLo(lx - 5), 0, evenLo(zFoot - 7)],
      [lx + 5, 7, zFoot + 7],
      ({ point, rod }) => {
        rod(
          [
            [lx, 5, zFoot, 1.9],
            [lx, 2, zFoot, 2.0],
          ],
          PAL.clawGrey
        );
        // Zygodactyl macaw toes: 2 gripping toes forward, 2 gripping toes backward, flush at y = 0..1
        const toes = [
          { dx: -2, dz: 6 },
          { dx: 2, dz: 6 },
          { dx: -2, dz: -5 },
          { dx: 2, dz: -5 },
        ];
        for (const toe of toes) {
          const steps = 5;
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const px = Math.round(lx + toe.dx * t);
            const pz = Math.round(zFoot + toe.dz * t);
            const col = t > 0.7 ? PAL.talonTip : PAL.clawGrey;
            point(px, 0, pz, col);
            point(px, 1, pz, col);
          }
        }
        // Solid central pad at y = 0..1 for LOD1 stability
        for (let dx = -2; dx <= 2; dx++) {
          for (let dz = -2; dz <= 2; dz++) {
            point(lx + dx, 0, zFoot + dz, PAL.clawDark);
            point(lx + dx, 1, zFoot + dz, PAL.clawGrey);
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Module Exports
 * ========================================================================== */

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '红羽金刚鹦鹉',
  nameEn: 'Scarlet Macaw',
  lore: '常见于南洋灰港船长肩头与海事商馆檐廊的聪慧攀禽，通体披覆鲜红背羽，翼中横贯金黄与钴蓝飞羽，喜食甜巴旦木仁与蜜晒果干，能凭敏锐视力在夜营与船头高鸣示警。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  archetypeClass: IsekaiMonsterEcologyArchetypeBase,
  rigCategory: 'avian',
  sizeTier: 'small_fauna',
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['pet', 'companion', 'greyharbor', 'scarlet_macaw', 'small_fauna']),
  contractVersion: CONTRACT_VERSION,
  canonicalUnits: CANONICAL_UNITS,
  canonicalCoordinates: CANONICAL_COORDINATES,
  surfaceMaster: MASTER,
  surfacePaint: paint,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MACAW_MOTION_PROFILE,
  motionFit: MACAW_MOTION_FIT,
  availableActions: MACAW_AVAILABLE_ACTIONS,
  buildVisual,
  createInstance(ctx = {}) {
    return buildVisual(ctx);
  },
  build(ctx = {}) {
    return buildVisual(ctx);
  },
}));

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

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
