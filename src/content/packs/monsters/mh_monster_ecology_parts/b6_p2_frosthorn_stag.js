/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_frosthorn_stag.js
 * S5_PHASE2 Wave P2F27 Seat neon04:
 * `c6_mhe_frosthorn_stag` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 霜角古鹿 / Frosthorn Elder Stag.
 *
 * Creature V3.2 upgrades:
 * - Regal boreal Monster-Hunter-tier elder stag lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) from frost-white tufted tail (`tail_0`) through strong ungulate pelvis,
 *   broad hoarfrost-maned chest (`torso`), proud 2-segment neck (`neck_0 -> neck_1`), and
 *   sculpted cervine skull (`head`).
 * - Majestic multi-branched crystalline ice-blue frost antlers (`antler_L`, `antler_R`) with
 *   brow, bez, trez, and sweeping crown tines; glowing ice-blue eyes; alert pointed ears
 *   (`ear_L`, `ear_R`); and articulated jaw via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`,
 *   `mouth.lower`, `mouth.condyle`) with sealed cranial throat wall.
 * - Four tall articulated ungulate legs (`leg_{FL,FR,BL,BR}_upper -> lower -> hoof_{FL,FR,BL,BR}`)
 *   with cloven hooves strictly flush at `y = 0` on both LOD0 and LOD1, paired with
 *   `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'ungulate'`, FL/FR/BL/BR
 *   contacts + `muzzle` anchor).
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
  clade: "deer_cervid",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "ApexRegal",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#5c4a3a",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.45,
      eyeGlowHex: "#8ce8ff",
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
        -0.12,
        0.024,
        0.144
      ],
      "max": [
        -0.072,
        0.144,
        0.24
      ]
    },
    "center": [
      -0.096,
      0.084,
      0.192
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "HorizontalRect",
    "irisHex": "#8ce8ff",
    "eyelidHex": 5003366,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#8ce8ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.096,
        0.024,
        0.144
      ],
      "max": [
        0.144,
        0.144,
        0.24
      ]
    },
    "center": [
      0.12,
      0.084,
      0.192
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "HorizontalRect",
    "irisHex": "#8ce8ff",
    "eyelidHex": 5003366,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#8ce8ff",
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


export const ASSET_ID = 'c6_mhe_frosthorn_stag';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
const VOXEL_SIZE_M = 0.024; // 2.4cm per voxel (~1.4m shoulder, ~2.2m antler crown)

const evenLo = (v) => Math.floor(v / 2) * 2;

/* ============================================================================
 * 1. Boreal Frosthorn Stag Palette (Hoarfrost Mane, Slate Fur, Ice Antlers)
 * ========================================================================== */

const PAL = Object.freeze({
  coatSlate: paint('fur', 0x6c8299),
  coatFrost: paint('fur', 0x98afc4),
  coatDeep: paint('fur', 0x3d4f64),
  maneSnow: paint('fur', 0xeaf3fa),
  maneIceTint: paint('fur', 0xc6ddf0),
  bellyPale: paint('fur', 0xd8e5f0),
  underCore: paint('fur', 0x5c7086),
  earInner: paint('fur', 0xa6bccf),
  iceBaseBone: paint('ashlar', 0xb6cbd8),
  iceCore: paint('glaze', 0x7dd3fc),
  iceBright: paint('glaze', 0xdcf7ff),
  iceDeep: paint('glaze', 0x38bdf8),
  noseDark: 0x1b2430,
  eyeIceGlow: 0x67e8f9,
  eyeCore: 0x0c4a6e,
  eyeGlint: 0xf0f9ff,
  throat: 0x462030,
  gum: 0x2e2420,
  palate: 0xa65f6f,
  tongue: 0xc47484,
  legSlate: paint('fur', 0x526478),
  fetlockFrost: paint('fur', 0xd6e6f2),
  hoofObsidian: paint('ashlar', 0x1d232b),
  hoofRim: paint('ashlar', 0x394654),
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Ungulate Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: 0.35, nightGlow: 0.12, moodTint: 'warm_amber' });

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.12, 0.024, 0.144]),
      max: Object.freeze([-0.072, 0.144, 0.24]),
    }),
    center: Object.freeze([-0.096, 0.084, 0.192]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.024,
    pupilShape: 'HorizontalRect',
    irisHex: 0xd49b38,
    eyelidHex: 0x4c5866,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.096, 0.024, 0.144]),
      max: Object.freeze([0.144, 0.144, 0.24]),
    }),
    center: Object.freeze([0.12, 0.084, 0.192]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.024,
    pupilShape: 'HorizontalRect',
    irisHex: 0xd49b38,
    eyelidHex: 0x4c5866,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const FROSTHORN_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.78,
  sway: 0.044,
  lateral: 0.014,
  counter: 0.048,
  tailLag: 0.65,
  crestLag: 0.18,
  curiosity: 0.28,
  breathHz: 0.56,
  breath: 0.012,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.42,
  intelligenceTier: 'Low',
  attackStyle: 'antler_gore',
  emergentActions: Object.freeze(['antler_display', 'ruminate_cud', 'hoof_paw_ground', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
});

export const FROSTHORN_AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'graze',
  'roar',
  'attack_charge',
  'attack_bite',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const FROSTHORN_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.24], ry: [-0.2, 0.2], rz: [-0.14, 0.14] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.62], ry: [-0.45, 0.45], rz: [-0.24, 0.24] }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.42, 0.58], ry: [-0.48, 0.48], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.45, 0.55], ry: [-0.55, 0.55], rz: [-0.25, 0.25] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.38, 0.45], ry: [-0.32, 0.32], rz: [-0.18, 0.18] }),
});

// Regal boreal elder stag axial profile [z, centreY, rx, ry] from frost tail (-33) to muzzle (+48)
const STAG_SECTIONS = axialProfile([
  [-33, 35.0, 1.8, 1.8],
  [-28, 35.5, 3.2, 3.0],
  [-23, 36.0, 6.2, 5.8],
  [-17, 36.2, 8.8, 8.2],
  [-9, 36.6, 8.4, 8.0],
  [0, 37.8, 9.8, 9.6],
  [9, 39.4, 10.6, 10.6],
  [15, 42.2, 8.4, 8.8],
  [21, 47.6, 6.6, 7.0],
  [26, 53.8, 5.4, 5.8],
  [30, 58.0, 5.6, 5.6],
  [35, 58.6, 5.2, 5.0],
  [40, 58.0, 4.0, 4.0],
  [44, 57.5, 3.0, 3.1],
  [47, 57.2, 2.2, 2.3],
  [48, 57.0, 1.8, 1.9],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const FROSTHORN_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.42]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Boreal Hoarfrost Coat & Facial Shaders
 * ========================================================================== */

function shadeStagBody(x, y, z, v) {
  // Thick silver-white hoarfrost chest & neck mane
  if (z >= 4 && z <= 25) {
    if (v < 0.25) return (Math.abs(x + y) % 4 === 0) ? PAL.maneIceTint : PAL.maneSnow;
    if (z >= 10 && v >= 0.4) return PAL.maneSnow;
  }
  // Pale frost-white rump patch around tail base
  if (z <= -19 && v <= 0.25) return PAL.maneSnow;
  // Cool slate-blue dorsal ridge
  if (v >= 0.42) {
    return (Math.abs(x + z) % 4 === 0) ? PAL.coatDeep : PAL.coatSlate;
  }
  // Frost-pale underbelly
  if (v <= -0.35) return PAL.bellyPale;
  // Silver-frost dappled flanks
  return (Math.abs(x * 3 + y * 5 + z * 7) % 5 === 0) ? PAL.coatFrost : PAL.coatSlate;
}

function shadeStagHead(x, y, z) {
  const ax = Math.abs(x);
  if (z >= 46 && ax <= 1 && y >= 57 && y <= 59) return PAL.noseDark;
  if (z >= 41 && y <= 57) return PAL.maneSnow;
  if (y >= 61 && ax <= 3 && z <= 40) return PAL.coatDeep;
  if (y <= 55) return PAL.maneIceTint;
  return (Math.abs(x + z) % 4 === 0) ? PAL.coatFrost : PAL.coatSlate;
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
  min: Object.freeze({ x: -0.68, y: 0.0, z: -0.82 }),
  max: Object.freeze({ x: 0.68, y: 2.26, z: 1.18 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'capsule',
    name: 'frosthorn_stag_body',
    center: Object.freeze({ x: 0, y: 0.92, z: 0.0 }),
    radius: 0.36,
    height: 1.55,
  }),
]);

const BUDGET = Object.freeze({
  maxVertices: 56000,
  maxTriangles: 32000,
  maxDrawCalls: 4,
  lodLevels: 2,
});

const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  category: 'creature',
  palette: Object.freeze(['#6c8299', '#eaf3fa', '#7dd3fc', '#38bdf8']),
  silhouette: 'quadruped_frosthorn_stag',
});

const CREATURE_META = Object.freeze({
  monsterSlug: 'frosthorn_stag',
  threatRank: 'B',
  sizeTier: 'large_beast',
  rigCategory: 'quadruped',
  habitatBiome: 'boreal_frost_pinewood',
  breakableParts: Object.freeze(['crystalline_frost_antlers', 'hoarfrost_chest_mane']),
  weaknessDamageType: 'fire_bludgeoning',
  dietCategory: 'herbivore',
  trophicTier: 3,
  circadianHabit: 'crepuscular',
});

/* ============================================================================
 * 5. Primary Voxel V3.2 Builder (`buildVisual` & `build`)
 * ========================================================================== */

function _w8aOrig_buildVisual(ctx = {}) {
  const jawHinge = [0, 56, 30];
  const mouth = oralSculpt(STAG_SECTIONS, {
    hinge: jawHinge,
    lip: () => 57,
    tip: 47,
    baleen: false,
    skin: shadeStagHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: { ...mouth.meta, back: 33, tip: 41 },
    limits: FROSTHORN_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? FROSTHORN_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? FROSTHORN_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? FROSTHORN_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isCharge = clip === 'attack' || clip === 'attack_charge';
      const isRoar = clip === 'special' || clip === 'roar';

      // Dramatic antler-gore charge lowering frost antlers forward
      if (isCharge && n.name === 'neck_0') {
        n.rotation.x = 0.42 + 0.08 * Math.sin(t * 7.0);
      }
      if (isCharge && n.name === 'neck_1') {
        n.rotation.x = 0.36 + 0.06 * Math.sin(t * 7.0);
      }
      if (isCharge && n.name === 'head') {
        n.rotation.x = 0.25;
      }

      // Boreal frost-breath roar rearing head high
      if (isRoar && n.name === 'neck_0') {
        n.rotation.x = -0.24 + 0.06 * Math.sin(t * 4.5);
      }
      if (isRoar && n.name === 'head') {
        n.rotation.x = -0.22 + 0.08 * Math.sin(t * 4.5);
      }
      if (isRoar && n.name === 'jaw') {
        n.rotation.x = 0.36 * Math.max(0, Math.sin(t * 4.5));
      }

      // Alert ear & frost-white tail motion
      if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name === 'ear_L' ? -1 : 1;
        n.rotation.z = s * (isCharge ? -0.25 : 0.08 * Math.sin(t * 3.0 + s));
      }
      if (n.name === 'tail_0') {
        n.rotation.x = clip === 'run' || isCharge ? 0.35 : 0.08 * Math.sin(t * 2.5);
      }
    },
  });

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
          if (!c) g.clear(ix, iy, iz);
          else g.set(ix, iy, iz, c, mat);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat));
    });

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY CHAIN: tail_0 <- pelvis -> torso -> neck_0 -> neck_1
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', pivot: -16, from: -24, to: -7, plugDir: 0 },
    { name: 'tail_0', parent: 'pelvis', pivot: -24, from: -33, to: -24, plugDir: 1, isTail: true },
    { name: 'torso', parent: 'pelvis', pivot: -7, from: -7, to: 14, plugDir: -1 },
    { name: 'neck_0', parent: 'torso', pivot: 14, from: 14, to: 22, plugDir: -1 },
    { name: 'neck_1', parent: 'neck_0', pivot: 22, from: 22, to: 29, plugDir: -1 },
  ];

  for (const { name, parent, pivot, from, to, plugDir, isTail } of axialSpecs) {
    const plug = plugDir !== 0 ? loftSocketPlug(STAG_SECTIONS, pivot, plugDir, 0.36, 2) : null;
    const zLo = evenLo(Math.min(from, plug ? plug.from : from) - 2);
    const zHi = Math.max(to, plug ? plug.to : to) + 2;
    const [py] = STAG_SECTIONS(pivot);

    part(
      name,
      parent,
      [0, Math.round(py), pivot],
      [evenLo(-14), evenLo(24), zLo],
      [14, 66, zHi],
      ({ loft, rod }) => {
        plug?.draw(loft, isTail ? PAL.maneSnow : PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = STAG_SECTIONS(pivot);
          const hubR = Math.max(2.0, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-33, Math.min(48, pivot + dir * 3));
          const [pCy] = STAG_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            isTail ? PAL.maneSnow : PAL.underCore
          );
        }

        loft(STAG_SECTIONS, from, to, (x, y, z, v) => {
          if (isTail) {
            // Frost-white tufted short boreal stag tail with dark dorsal streak
            return v >= 0.45 && Math.abs(x) <= 1 ? PAL.coatDeep : PAL.maneSnow;
          }
          return shadeStagBody(x, y, z, v);
        });

        // Thick sculpted hoarfrost chest & shoulder mane tufts on torso
        if (name === 'torso') {
          for (const mx of [-6, -3, 0, 3, 6]) {
            rod(
              [
                [mx, 34.0, 12.0, 3.0],
                [mx * 0.85, 29.0, 14.5, 2.4],
                [mx * 0.7, 26.5, 13.0, 1.8],
              ],
              (x, y) => (y <= 29 ? PAL.maneIceTint : PAL.maneSnow)
            );
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Boreal Elder Stag Skull, Glowing Ice Eyes & Upper Muzzle
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(STAG_SECTIONS, 29, -1, 0.36, 2);
  partEye(
    'head',
    'neck_1',
    [0, 57, 29],
    [evenLo(-12), evenLo(48), evenLo(Math.min(24, headPlug.from))],
    [12, 72, 50],
    ({ point, loft, rod }, setMat) => {
      const isOral = (c) => c === mouth.meta.throat || c === PAL.throat || c === PAL.gum || c === PAL.palate || c === PAL.tongue;
      headPlug.draw(loft, PAL.coatSlate);

      loft(STAG_SECTIONS, 29, 48, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 47) {
          const c = mouth.upper(x, y, z, v, u, depth);
          if (c == null) return null;
          return isOral(c) ? shadeStagHead(x, y, z) : c;
        }
        return shadeStagHead(x, y, z);
      });

      mouth.dentition({ point }, true);

      // Interior-only throat bulkhead at z = 30 enclosed strictly inside slate skull/neck (zero maroon collar)
      for (let x = -2; x <= 2; x++) {
        for (let y = 54; y <= 58; y++) point(x, y, 30, mouth.meta.throat);
        point(x, 53, 30, PAL.coatSlate);
      }
      for (const s of [-1, 1]) {
        for (let y = 53; y <= 58; y++) point(s * 3, y, 30, PAL.coatSlate);
      }
      // Vaulted interior palate (z = 35..38) enclosed inside thicker stag muzzle cheeks
      for (let z = 35; z <= 38; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yRoof = ax === 0 ? 59 : ax === 1 ? 57 : 56;
          for (let y = 50; y < yRoof; y++) setMat(x, y, z, 0, 0);
          if (ax === 0) {
            point(0, yRoof, z, PAL.palate);
            point(0, yRoof + 1, z, shadeStagHead(0, yRoof + 1, z));
          } else {
            for (let y = yRoof; y <= 59; y++) point(x, y, z, shadeStagHead(x, y, z));
          }
        }
      }
      for (let z = 39; z <= 41; z++) {
        point(0, 59, z, shadeStagHead(0, 59, z));
      }

      // Alert pointed ears folded onto head (keeps drawCalls <= 24)
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 4.2, 63.0, 30.0, 1.8],
            [s * 7.8, 66.5, 28.5, 1.5],
            [s * 10.2, 69.5, 27.5, 0.9],
          ],
          (x, y, z) => (z >= 29 && y >= 65 ? PAL.earInner : PAL.coatSlate)
        );
      }

      // Luminous ice-blue boreal stag eyes recessed behind orbital eyelid rim (Option B)
      for (const s of [-1, 1]) {
        for (let y = 58; y <= 62; y++) {
          for (let z = 35; z <= 38; z++) {
            const isCore = y >= 59 && y <= 61 && z >= 36 && z <= 37;
            if (isCore) {
              setMat(s * 5, y, z, 0, 0);
              const col = (y === 61 && z === 36) ? PAL.eyeGlint
                : (y === 60 && z === 37 ? PAL.eyeCore : PAL.eyeIceGlow);
              setMat(s * 4, y, z, col, 'eye_cornea');
            } else if (y === 62 || y === 58 || z === 35 || z === 38) {
              setMat(s * 4, y, z, PAL.coatSlate, 'eyelid_skin');
              setMat(s * 5, y, z, PAL.coatSlate, 'eyelid_skin');
            }
          }
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Articulated Lower Jaw (`oralSculpt.lower` + condyle)
  // --------------------------------------------------------------------------
  partEye(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-8), evenLo(50), evenLo(26)],
    [8, 60, 49],
    ({ point, loft, rod }, setMat) => {
      const isOral = (c) => c === mouth.meta.throat || c === PAL.throat || c === PAL.gum || c === PAL.palate || c === PAL.tongue;
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-1.491, 56, 30, 2.25], [1.491, 56, 30, 2.25]], PAL.coatSlate);
      loft(STAG_SECTIONS, jawHinge[2], 47, (x, y, z, v, u, depth) => {
        const c = mouth.lower(x, y, z, v, u, depth);
        if (c == null) return null;
        return isOral(c) ? shadeStagHead(x, y, z) : c;
      });
      mouth.dentition({ point }, false);
      // Interior-only cupped tongue trough (z = 35..38) strictly enclosed by stag chin & lower jaw walls
      for (let z = 35; z <= 38; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yTop = ax === 0 ? 54 : ax === 1 ? 55 : 57;
          for (let y = yTop + 1; y <= 60; y++) setMat(x, y, z, 0, 0);
          point(x, 53, z, PAL.coatSlate);
          if (ax === 0) {
            point(0, yTop, z, PAL.tongue);
          } else {
            for (let y = 54; y <= yTop; y++) point(x, y, z, shadeStagHead(x, y, z));
          }
        }
      }
      for (let z = 39; z <= 41; z++) {
        point(0, 54, z, PAL.coatSlate);
      }
    }
  );

  // 4. Alert pointed ears are sculpted onto `head` above to keep draw calls <= 24.

  // --------------------------------------------------------------------------
  // 5. MAJESTIC MULTI-BRANCHED CRYSTALLINE FROST ANTLERS (`antler_L`, `antler_R`)
  // --------------------------------------------------------------------------
  const shadeCrystalAntler = (x, y, z) => {
    if (y <= 67) return PAL.iceBaseBone;
    if (y >= 86 || Math.abs(x) >= 22) return PAL.iceBright;
    return (Math.abs(x + y + z) % 3 === 0) ? PAL.iceDeep : PAL.iceCore;
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(
      `antler_${side}`,
      'head',
      [s * 3, 64, 33],
      [evenLo(s < 0 ? -30 : 0), evenLo(62), evenLo(16)],
      [s < 0 ? 0 : 30, 96, 48],
      ({ rod }) => {
        // Main sweeping crystalline beam rising outward, back, and high into a regal crown
        rod(
          [
            [s * 3.0, 64.0, 33.0, 2.2],
            [s * 9.5, 70.5, 31.0, 1.9],
            [s * 17.5, 78.5, 27.5, 1.65],
            [s * 24.0, 86.5, 25.0, 1.3],
            [s * 26.5, 92.5, 24.0, 0.9],
          ],
          shadeCrystalAntler
        );
        // Forward-thrusting crystal brow tine (weaponized for antler charge)
        rod(
          [
            [s * 7.5, 68.5, 32.0, 1.5],
            [s * 10.5, 72.0, 38.5, 1.25],
            [s * 11.5, 76.5, 44.0, 0.85],
          ],
          shadeCrystalAntler
        );
        // Mid bez/trez crystal tine sweeping forward-upward
        rod(
          [
            [s * 14.5, 75.5, 29.0, 1.45],
            [s * 17.5, 82.0, 34.5, 1.15],
            [s * 18.5, 88.5, 38.0, 0.85],
          ],
          shadeCrystalAntler
        );
        // Rear upper royal crown fork
        rod(
          [
            [s * 20.5, 82.0, 26.5, 1.35],
            [s * 23.0, 88.0, 21.0, 1.05],
            [s * 22.0, 93.0, 18.5, 0.8],
          ],
          shadeCrystalAntler
        );
        // Inner crown spike
        rod(
          [
            [s * 18.5, 80.0, 27.0, 1.2],
            [s * 14.5, 87.5, 26.5, 0.9],
          ],
          shadeCrystalAntler
        );
      }
    );
  }

  // --------------------------------------------------------------------------
  // 6. FOUR TALL UNGULATE LEGS & CLOVEN OBSIDIAN HOOVES (Flush at y = 0)
  // --------------------------------------------------------------------------
  const LEG_SPECS = [
    { key: 'FL', parent: 'torso', hx: -7, hy: 31, hz: 10, kx: -7, ky: 17, kz: 11, px: -7, py: 5, pz: 11 },
    { key: 'FR', parent: 'torso', hx: 7, hy: 31, hz: 10, kx: 7, ky: 17, kz: 11, px: 7, py: 5, pz: 11 },
    { key: 'BL', parent: 'pelvis', hx: -7, hy: 30, hz: -16, kx: -7, ky: 17, kz: -19, px: -7, py: 5, pz: -17 },
    { key: 'BR', parent: 'pelvis', hx: 7, hy: 30, hz: -16, kx: 7, ky: 17, kz: -19, px: 7, py: 5, pz: -17 },
  ];

  for (const lg of LEG_SPECS) {
    const isFront = lg.key.startsWith('F');

    part(
      `leg_${lg.key}_upper`,
      lg.parent,
      [lg.hx, lg.hy, lg.hz],
      [evenLo(lg.hx - 5), evenLo(lg.ky - 2), evenLo(Math.min(lg.hz, lg.kz) - 5)],
      [lg.hx + 5, lg.hy + 6, Math.max(lg.hz, lg.kz) + 5],
      ({ rod }) => {
        rod(
          [
            [lg.hx, lg.hy + 2.0, lg.hz, isFront ? 3.5 : 4.2],
            [lg.kx, lg.ky, lg.kz, isFront ? 2.3 : 2.5],
          ],
          (x, y) => (y >= 24 ? PAL.coatSlate : PAL.legSlate)
        );
      }
    );

    part(
      `leg_${lg.key}_lower`,
      `leg_${lg.key}_upper`,
      [lg.kx, lg.ky, lg.kz],
      [evenLo(lg.kx - 4), evenLo(3), evenLo(Math.min(lg.kz, lg.pz) - 4)],
      [lg.kx + 4, lg.ky + 3, Math.max(lg.kz, lg.pz) + 4],
      ({ rod }) => {
        rod(
          [
            [lg.kx, lg.ky, lg.kz, 2.2],
            [lg.px, lg.py, lg.pz, 1.85],
          ],
          (x, y) => (y <= 8 ? PAL.fetlockFrost : PAL.legSlate)
        );
      }
    );

    // Cloven obsidian ungulate hoof strictly flush at y = 0..2
    part(
      `hoof_${lg.key}`,
      `leg_${lg.key}_lower`,
      [lg.px, lg.py, lg.pz],
      [evenLo(lg.px - 4), 0, evenLo(lg.pz - 4)],
      [lg.px + 4, 7, lg.pz + 6],
      ({ point, rod }) => {
        rod(
          [
            [lg.px, lg.py, lg.pz, 1.85],
            [lg.px, 2.5, lg.pz + 0.5, 2.0],
          ],
          (x, y) => (y >= 4 ? PAL.fetlockFrost : PAL.hoofRim)
        );
        // Cloven split hoof grounded at y = 0..2
        for (let dz = -1; dz <= 3; dz++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx === 0 && dz >= 2) continue; // cloven front cleft
            const col = dz === 3 ? PAL.hoofObsidian : PAL.hoofRim;
            point(lg.px + dx, 0, lg.pz + dz, PAL.hoofObsidian);
            point(lg.px + dx, 1, lg.pz + dz, col);
            if (Math.abs(dx) <= 1 && dz <= 2) {
              point(lg.px + dx, 2, lg.pz + dz, PAL.hoofRim);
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
  return new IsekaiMonsterEcologyArchetypeBase({
    id: ASSET_ID,
    name: '霜角古鹿',
    nameEn: 'Frosthorn Elder Stag',
    lore: '栖息在针叶雪林冰泉旁，吐息凝结白霜，双角分叉处脆裂怕钝击，折角后寒雾范围大减。',
    icon: ICON_RECIPE.recipeId,
    tags: [
      'monster',
      'ecology',
      'cervine',
      'frosthorn_stag',
      'frost_antler',
      'quadruped',
    ],
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    threatRank: 'B',
    habitatBiome: 'boreal_frost_pinewood',
    breakableParts: ['crystalline_frost_antlers', 'hoarfrost_chest_mane'],
    weaknessDamageType: 'fire_bludgeoning',
    voxelSize: VOXEL_SIZE_M,
    buildRigFn(opts = {}) {
      return build({
        lodLevel: 0,
        motionProfile: FROSTHORN_MOTION_PROFILE,
        availableActions: FROSTHORN_AVAILABLE_ACTIONS,
        motionFit: FROSTHORN_MOTION_FIT,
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '霜角古鹿',
  nameEn: 'Frosthorn Elder Stag',
  lore: '栖息在针叶雪林冰泉旁，吐息凝结白霜，双角分叉处脆裂怕钝击，折角后寒雾范围大减。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'ecology',
    'cervine',
    'frosthorn_stag',
    'frost_antler',
    'quadruped',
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
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: FROSTHORN_MOTION_PROFILE,
  motionFit: FROSTHORN_MOTION_FIT,
  availableActions: FROSTHORN_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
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
