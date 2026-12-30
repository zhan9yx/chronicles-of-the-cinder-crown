/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_amberstripe_honey_badger.js
 * Session 5 Phase 3 (Wave P3F20 / Seat neon03) standalone Creature V3.2 module:
 * `c9_pet_amberstripe_honey_badger` (pack_c9_rare_color_morph_companions).
 *
 * Sculpted Amber-Stripe Honey Badger (`琥珀纹蜜獾`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` compact muscular
 *   mustelid body with a bold warm golden-amber dorsal mantle bordered in pale
 *   cream running from brow to tail root, over deep charcoal-black and dark
 *   espresso lower flanks and limbs.
 * - Broad flat-crowned fearless head with thick rounded low-set ears, keen dark
 *   eyes, glossy black nose, and `oralSculpt` carnivore oral cavity with fangs
 *   and tongue (`oral: mouth.meta`).
 * - Muscular plantigrade forelimbs armed with long curved ivory digging claws
 *   and sturdy hind paws grounded flush at y = 0, plus a fluffy upturned short
 *   2-segment tail.
 * - Wired with `JointConstraints` (`jointLimits`) and `MOTION_FIT` (`preset: 'plantigrade'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, createAnatomicalSculptor, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { TameablePetArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "mustelid_otter",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0105,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#46382c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#e8b23c",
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
        -0.05245,
        0.0105,
        0.0525
      ],
      "max": [
        -0.04195,
        0.0315,
        0.084
      ]
    },
    "center": [
      -0.0472,
      0.021,
      0.06825
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0105,
    "pupilShape": "Round",
    "irisHex": "#e8b23c",
    "eyelidHex": "#2a2420",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b23c",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.05255,
        0.0105,
        0.0525
      ],
      "max": [
        0.06305,
        0.0315,
        0.084
      ]
    },
    "center": [
      0.0578,
      0.021,
      0.06825
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0105,
    "pupilShape": "Round",
    "irisHex": "#e8b23c",
    "eyelidHex": "#2a2420",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b23c",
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


export const ASSET_ID = 'c9_pet_amberstripe_honey_badger';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.0105;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'roar',
  'graze',
  'sleep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.18,
  moodTint: Object.freeze([0.60, 0.36, 0.09]),
});


function sculptHeadWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  const origin = pivot.map((v, i) => v - lo[i]);
  rigHandle.bone(name, parent, pivot, dims, origin, (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const sweep = (pts, colFn, opts) => {
      const localPts = pts.map((p) => ({
        x: p.x - a,
        y: p.y - b,
        z: p.z - c,
        rx: p.rx ?? p.r ?? 1.5,
        ryTop: p.ryTop ?? p.r ?? 1.5,
        ryBot: p.ryBot ?? p.r ?? 1.5,
      }));
      sweepTransportTube(
        (lx, ly, lz, col) => point(Math.round(lx + a), Math.round(ly + b), Math.round(lz + c), col),
        localPts,
        (lx, ly, lz) => (typeof colFn === 'function' ? colFn(lx + a, ly + b, lz + c) : colFn),
        opts ?? { stepsPerSeg: 24 },
      );
    };
    function loft(profile, start, end, shade) {
      for (let z = start; z <= end; z++) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x++) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
            const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
            if (color != null) point(x, y, z, color);
          }
        }
      }
    }
    draw({ point, clear, sweep, loft, g });
  });
}

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.05245, 0.0105, 0.0525], max: [-0.04195, 0.0315, 0.084] }, center: [-0.0472, 0.021, 0.06825], facing: [-1, 0, 0], voxelSize: 0.0105, pupilShape: 'Round', irisHex: '#9a5b18', eyelidHex: '#2a2420', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.05255, 0.0105, 0.0525], max: [0.06305, 0.0315, 0.084] }, center: [0.0578, 0.021, 0.06825], facing: [1, 0, 0], voxelSize: 0.0105, pupilShape: 'Round', irisHex: '#9a5b18', eyelidHex: '#2a2420', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  hearing: 'hound',
  strideHz: 1.92,
  breathHz: 0.76,
  breath: 0.020,
  sway: 0.044,
  lateral: 0.028,
  counter: 0.026,
  tailLag: 0.36,
  crestLag: 0.22,
  curiosity: 0.44,
  windup: 0.24,
  strike: 0.15,
  recovery: 0.28,
  anatomicalPreset: 'plantigrade',
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_foot']),
      at: Object.freeze([0, -2.5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -2.5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -2.5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -2.5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -0.5 * VOXEL_SIZE, 13.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_1',
      at: Object.freeze([0, 2.5 * VOXEL_SIZE, -5.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const BADGER_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.24, 0.30], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck', true, { rx: [-0.46, 0.88], ry: [-0.48, 0.48], rz: [-0.26, 0.26] }),
  head: jointLimits('head', true, { rx: [-0.42, 0.72], ry: [-0.52, 0.52], rz: [-0.28, 0.28] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.46], ry: [-0.04, 0.04], rz: [-0.03, 0.03] }),
  ear_L: jointLimits('ear', true, { rx: [-0.20, 0.20], ry: [-0.20, 0.20], rz: [-0.20, 0.20] }),
  ear_R: jointLimits('ear', true, { rx: [-0.20, 0.20], ry: [-0.20, 0.20], rz: [-0.20, 0.20] }),
  tail_0: jointLimits('tail', true, { rx: [-0.42, 0.48], ry: [-0.48, 0.48], rz: [-0.26, 0.26] }),
  tail_1: jointLimits('tail', true, { rx: [-0.42, 0.48], ry: [-0.52, 0.52], rz: [-0.28, 0.28] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.78, 0.75], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.78, 0.75], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [0, 0.82], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [0, 0.82], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_FL_foot: jointLimits('ankle', true, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_FR_foot: jointLimits('ankle', true, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.72, 0.72], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.72, 0.72], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [-0.65, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [-0.65, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_foot: jointLimits('ankle', true, { rx: [-0.40, 0.40], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_foot: jointLimits('ankle', true, { rx: [-0.40, 0.40], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

const PAL = Object.freeze({
  amberMantle: 0xf59e0b,
  amberGold: 0xfbbf24,
  honeyDeep: 0xd97706,
  creamBorder: 0xfef08a,
  charcoalBlack: 0x1e1d20,
  espressoDark: 0x2d231e,
  espressoMid: 0x3f3028,
  noseBlack: 0x151416,
  noseShine: 0x353438,
  eyeDark: 0x161210,
  eyeAmber: 0xe8b23c,
  eyeGlint: 0xffffff,
  ivoryClaw: 0xf4f0e4,
  clawShade: 0xd4cab4,
  pawPad: 0x282422,
  gum: 0x2e2420,
  palate: 0xb66062,
  tongue: 0xe38c8e,
});

function furHash(x, y, z) {
  return ((Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0) % 21;
}

// Compact stocky low-slung honey badger torso profile (z = -20..16)
const TORSO_PROFILE = axialProfile([
  [-20, 14.5, 5.2, 5.0],
  [-15, 16.4, 9.6, 8.8],
  [-8, 17.2, 10.8, 9.4],
  [0, 17.4, 11.0, 9.6],
  [8, 17.6, 10.8, 9.4],
  [14, 17.4, 9.2, 8.4],
  [16, 17.2, 7.2, 7.0],
]);

// Thick muscular neck & broad flat-crowned honey badger head profile (z = 12..34)
const HEAD_PROFILE = axialProfile([
  [12, 17.6, 8.0, 7.4],
  [17, 19.0, 7.6, 7.0],
  [21, 20.4, 7.8, 6.6],
  [25, 20.2, 7.4, 6.2],
  [29, 19.2, 5.2, 4.6],
  [32, 18.6, 3.8, 3.5],
  [34, 18.4, 2.6, 2.5],
]);

function badgerTorsoShade(x, y, z, v = 0) {
  const h = furHash(x, y, z);
  // Signature wide warm golden-amber dorsal mantle with cream border
  if (v > 0.24) {
    if (v < 0.36) return PAL.creamBorder;
    if (h < 5) return PAL.honeyDeep;
    if (h < 13) return PAL.amberMantle;
    return PAL.amberGold;
  }
  // Deep charcoal-black & dark espresso lower flanks and belly
  if (v < -0.45) return h < 8 ? PAL.charcoalBlack : PAL.espressoDark;
  return h < 9 ? PAL.charcoalBlack : h < 16 ? PAL.espressoDark : PAL.espressoMid;
}

function badgerHeadShade(x, y, z, v = 0) {
  const h = furHash(x, y, z);
  // Flat-top golden-amber brow crown extending cleanly from forehead back to neck
  if (v > 0.34 && z <= 28) {
    if (v < 0.46 || z >= 27) return PAL.creamBorder;
    return h < 6 ? PAL.honeyDeep : h < 14 ? PAL.amberMantle : PAL.amberGold;
  }
  return h < 10 ? PAL.charcoalBlack : PAL.espressoDark;
}

function fillBox(draw, x0, y0, z0, x1, y1, z1, shadeFn) {
  const ix0 = Math.floor(Math.min(x0, x1));
  const ix1 = Math.ceil(Math.max(x0, x1));
  const iy0 = Math.floor(Math.min(y0, y1));
  const iy1 = Math.ceil(Math.max(y0, y1));
  const iz0 = Math.floor(Math.min(z0, z1));
  const iz1 = Math.ceil(Math.max(z0, z1));
  for (let z = iz0; z <= iz1; z++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const col = typeof shadeFn === 'function' ? shadeFn(x, y, z) : shadeFn;
        if (col) draw.point(x, y, z, col);
      }
    }
  }
}

export function buildAmberstripeHoneyBadgerRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const rigCtx = { ...ctx, lodLevel };

  // Full fearless carnivore oral cavity with fangs & tongue via OralSculpt
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 17.0, 25],
    lip: (z) => 17.4 - 0.08 * (z - 25),
    tip: 33,
    skin: (x, y, z, ny) => badgerHeadShade(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Seamless socket plug between neck_0 and head
  const plugHead = loftSocketPlug(HEAD_PROFILE, 20, -1, 0.36, 4);

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 27, tip: 34 },
    limits: BADGER_JOINT_LIMITS,
    eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'torso') n.rotation.x += 0.16;
        else if (n.name === 'neck_0') n.rotation.x += 0.56;
        else if (n.name === 'head') {
          n.rotation.x += 0.40 + 0.06 * Math.sin(4.4 * t);
          n.rotation.y += 0.12 * Math.sin(3.0 * t);
        } else if (n.name === 'leg_FL_upper') {
          n.rotation.x -= 0.18 * Math.max(0, Math.sin(5.2 * t));
        } else if (n.name === 'leg_FR_upper') {
          n.rotation.x -= 0.18 * Math.max(0, Math.sin(5.2 * t + Math.PI));
        }
      } else if (clip === 'attack_claw_l' && (n.name === 'leg_FL_upper' || n.name === 'leg_FL_lower')) {
        n.rotation.x -= 0.46 * Math.abs(Math.sin(5.8 * t));
      } else if (clip === 'attack_claw_r' && (n.name === 'leg_FR_upper' || n.name === 'leg_FR_lower')) {
        n.rotation.x -= 0.46 * Math.abs(Math.sin(5.8 * t));
      } else if (clip === 'roar') {
        if (n.name === 'head') n.rotation.x -= 0.20;
        else if (n.name === 'tail_0' || n.name === 'tail_1') n.rotation.x -= 0.25;
      }
    },
  });


  // I6-W14: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w14OrigBone = kernel.bone;
  const _w14EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
const _w14ResolveMat_LUT = [
  [245, 158, 11, 'fur', null],
  [251, 191, 36, 'fur', null],
  [217, 119, 6, 'fur', null],
  [254, 240, 138, 'fur', null],
  [30, 29, 32, 'fur', null],
  [45, 35, 30, 'fur', null],
  [63, 48, 40, 'fur', null],
  [21, 20, 22, 'skin_living', null],
  [53, 52, 56, 'skin_living', null],
  [40, 36, 34, 'skin_living', null],
  [46, 36, 32, 'skin_living', null],
  [182, 96, 98, 'skin_living', null],
  [227, 140, 142, 'skin_living', null],
  [244, 240, 228, 'plaster', null],
  [212, 202, 180, 'plaster', null],
];
function _w14ResolveMat(bn, r, g, b, fallback) {
  let bestD = 1e9, bestM = fallback;
  for (let i = 0; i < _w14ResolveMat_LUT.length; i++) {
    const e = _w14ResolveMat_LUT[i];
    if (e[4] && !e[4].test(bn)) continue;
    const dr = r - e[0], dg = g - e[1], db = b - e[2];
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; bestM = e[3]; if (d === 0) break; }
  }
  return bestM;
}
  kernel.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w14OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = 'fur';
    return _w14OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const curKey = slot > 0 ? g.materialKeys[slot - 1] : null;
        if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        const nextKey = _w14ResolveMat(name, r, gr, b, primaryMat);
        if (nextKey !== curKey) {
          cells[i] = ((_w14EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = createAnatomicalSculptor(kernel);

  // 1. TORSO: Stocky muscular body with wide golden-amber dorsal mantle
  part('torso', 'root', [0, 16, 0], [-14, 6, -22], [14, 29, 18], (draw) => {
    draw.loft(TORSO_PROFILE, -20, 16, badgerTorsoShade);
    // W16B anatomical detail: smooth rounded amber dorsal mantle seated flush on torso (no dark side grooves)
    draw.sweep(
      [
        { x: 0, y: 22.0, z: -18.5, rx: 5.0, ryTop: 2.2, ryBot: 1.8 },
        { x: 0, y: 23.8, z: -8.0, rx: 6.8, ryTop: 2.8, ryBot: 2.2 },
        { x: 0, y: 24.4, z: 3.0, rx: 7.2, ryTop: 3.0, ryBot: 2.2 },
        { x: 0, y: 23.8, z: 13.5, rx: 6.2, ryTop: 2.6, ryBot: 2.0 },
      ],
      (x, y, zz) => {
        const ax = Math.abs(x);
        const h = furHash(x, y, zz);
        if (ax >= 5.0) return h < 10 ? PAL.creamBorder : PAL.amberMantle;
        if (ax >= 3.2) return h < 7 ? PAL.honeyDeep : PAL.amberMantle;
        return h < 5 ? PAL.amberMantle : PAL.amberGold;
      },
    );
  });

  // 2. NECK_0: Thick muscular flat-topped neck continuing the golden-amber dorsal stripe
  part('neck_0', 'torso', [0, 18, 14], [-10, 9, 11], [10, 28, 26], (draw) => {
    draw.loft(HEAD_PROFILE, 12, 23, badgerTorsoShade);
  });

  // 3. HEAD: Broad fearless honey badger head with flat amber brow, keen dark eyes & oralSculpt
  sculptHeadWithMat(kernel, 'head', 'neck_0', [0, 20, 20], [-9, 13, 15], [9, 28, 36], (draw) => {
    plugHead.draw(draw.loft, PAL.charcoalBlack);
    fillBox(draw, -4, 15, 16, 4, 24, 20, PAL.charcoalBlack);
    draw.loft(HEAD_PROFILE, 20, 34, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === PAL.palate || col === PAL.gum) {
        return badgerHeadShade(x, y, z, v);
      }
      return col;
    });
    mouth.dentition(draw, true);
    for (let z = 25; z <= 26; z++) {
      for (let x = -3; x <= 3; x++) draw.point(x, 14, z, PAL.charcoalBlack);
      for (let y = 15; y <= 19; y++) {
        for (const sx of [-3, 3]) draw.point(sx, y, z, PAL.charcoalBlack);
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 29; z <= 31; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 20 : 18;
        for (let y = 13; y < yRoof; y++) draw.clear(x, y, z);
        if (ax === 2) {
          for (let y = 18; y <= 20; y++) draw.point(x, y, z, PAL.charcoalBlack);
        } else {
          draw.point(x, 20, z, ax === 0 ? PAL.palate : PAL.charcoalBlack);
          draw.point(x, 21, z, badgerHeadShade(x, 21, z, 0.7));
        }
      }
    }

    // Glossy black blunt nose pad at snout tip
    fillBox(draw, -2, 18, 33, 2, 20, 35, (x, y, z) => (
      y === 20 && z === 35 && Math.abs(x) <= 1 ? PAL.noseShine : PAL.noseBlack
    ));

    // Option B micro-recessed keen fearless dark eyes under bold brow ridge
    for (const s of [-1, 1]) {
      for (let ey = 21; ey <= 24; ey++) {
        for (let ez = 25; ez <= 28; ez++) {
          draw.clear(s * 7, ey, ez);
          draw.clear(s * 6, ey, ez);
          draw.point(s * 4, ey, ez, 0x100c0a);
        }
      }
      for (let ez = 25; ez <= 28; ez++) {
        draw.point(s * 6, 25, ez, PAL.charcoalBlack);
        draw.point(s * 5, 25, ez, PAL.charcoalBlack);
        draw.point(s * 6, 23, ez, 0x2a2420, 'eyelid_skin');
        draw.point(s * 6, 24, ez, 0x2a2420, 'eyelid_skin');
        draw.point(s * 5, 23, ez, 0x2a2420, 'eyelid_skin');
        draw.point(s * 5, 24, ez, 0x2a2420, 'eyelid_skin');
      }
      for (let ey = 21; ey <= 22; ey++) {
        for (let ez = 25; ez <= 27; ez++) {
          const isGlint = ez === 27 && ey === 22;
          const col = isGlint ? PAL.eyeGlint : ey === 21 ? PAL.eyeAmber : PAL.eyeDark;
          draw.point(s * 5, ey, ez, col, 'eye_cornea');
        }
      }
    }
  });

  // 4. JAW: Powerful articulated carnivore lower jaw carved by oralSculpt
  sculptHeadWithMat(kernel, 'jaw', 'head', [0, 17, 25], [-5, 13, 23], [5, 19, 34], (draw) => {
    draw.loft(HEAD_PROFILE, 24, 33, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === PAL.tongue || col === PAL.gum) {
        return PAL.charcoalBlack;
      }
      return col;
    });
    for (let z = 29; z <= 31; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 17 : 15;
        for (let y = yTop + 1; y <= 19; y++) draw.clear(x, y, z);
        if (ax === 2) {
          for (let y = 14; y <= 17; y++) draw.point(x, y, z, PAL.charcoalBlack);
        } else {
          draw.point(x, 14, z, PAL.charcoalBlack);
          draw.point(x, 15, z, ax === 0 ? PAL.tongue : PAL.charcoalBlack);
        }
      }
    }
    for (let z = 32; z <= 33; z++) {
      for (let x = -1; x <= 1; x++) draw.point(x, 15, z, PAL.charcoalBlack);
    }
  });

  // 5. THICK ROUNDED LOW-SET BADGER EARS (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    part(`ear_${tag}`, 'head', [s * 6.5, 22.5, 21.5], [s < 0 ? -10 : 5, 20, 19], [s < 0 ? -5 : 10, 26, 24], (draw) => {
      // Compact thick rounded ear nub flush with the flat-top silhouette
      draw.sweep([
          { x: s * 6.5, y: 22.5, z: 21.5, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
          { x: s * 7.8, y: 23.2, z: 21.4, rx: 1.8, ryTop: 1.8, ryBot: 1.8 },
        ], (x, y) => (y >= 24 ? PAL.creamBorder : PAL.charcoalBlack));
    });
  }

  // 6. FLUFFY UPTURNED SHORT TAIL (2 bones: tail_0, tail_1)
  part('tail_0', 'torso', [0, 16, -19], [-5, 12, -27], [5, 24, -18], (draw) => {
    draw.sweep([
        { x: 0, y: 16.0, z: -19.2, rx: 3.6, ryTop: 3.5, ryBot: 3.5 },
        { x: 0, y: 19.2, z: -23.0, rx: 3.3, ryTop: 3.2, ryBot: 3.2 },
      ], (x, y) => (y >= 17.5 ? PAL.amberMantle : PAL.charcoalBlack));
  });

  part('tail_1', 'tail_0', [0, 19.2, -23.0], [-5, 16, -29], [5, 28, -21], (draw) => {
    draw.sweep([
        { x: 0, y: 19.2, z: -23.0, rx: 3.2, ryTop: 3.1, ryBot: 3.1 },
        { x: 0, y: 22.8, z: -25.4, rx: 2.8, ryTop: 2.7, ryBot: 2.7 },
        { x: 0, y: 25.4, z: -26.2, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
      ], (x, y) => (y >= 23.5 ? PAL.charcoalBlack : PAL.honeyDeep));
  });

  // 7. FOUR MUSCULAR PLANTIGRADE LEGS WITH LONG CURVED IVORY DIGGING FORECLAWS FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 7.2;
      const lz = front ? 10.5 : -12.5;
      const kneeZ = front ? lz - 0.8 : lz - 1.6;

      const uLo = [Math.floor(Math.min(lx - 5, s * 2)), 5, Math.floor(lz - 5)];
      const uHi = [Math.ceil(Math.max(lx + 5, s * 2)), 18, Math.ceil(lz + 5)];
      part(`leg_${tag}_upper`, 'torso', [lx, 12.5, lz], uLo, uHi, (draw) => {
        draw.sweep([
            { x: s * 3.0, y: 14.5, z: lz, rx: 4.2, ryTop: 4.2, ryBot: 4.2 },
            { x: lx, y: 13.8, z: lz, rx: front ? 4.0 : 4.2, ryTop: front ? 4.0 : 4.2, ryBot: front ? 4.0 : 4.2 },
            { x: lx, y: 10.0, z: kneeZ, rx: front ? 3.4 : 3.5, ryTop: front ? 3.4 : 3.5, ryBot: front ? 3.4 : 3.5 },
            { x: lx, y: 7.2, z: kneeZ, rx: 2.9, ryTop: 2.9, ryBot: 2.9 },
          ], (x, y) => (y > 12 ? PAL.espressoDark : PAL.charcoalBlack));
      });

      part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 7.0, kneeZ], [Math.floor(lx - 4), 2, Math.floor(lz - 4)], [Math.ceil(lx + 4), 10, Math.ceil(lz + 4)], (draw) => {
        draw.sweep([
            { x: lx, y: 7.2, z: kneeZ, rx: 2.8, ryTop: 2.8, ryBot: 2.8 },
            { x: lx, y: 4.5, z: lz, rx: 2.5, ryTop: 2.5, ryBot: 2.5 },
            { x: lx, y: 2.5, z: lz + 0.6, rx: 2.4, ryTop: 2.4, ryBot: 2.4 },
          ], () => (PAL.charcoalBlack));
      });

      part(`leg_${tag}_foot`, `leg_${tag}_lower`, [lx, 2.5, lz + 0.6], [Math.floor(lx - 5), 0, Math.floor(lz - 3)], [Math.ceil(lx + 5), 4, Math.ceil(lz + 8)], (draw) => {
        // Broad muscular plantigrade paw resting flat at y = 0
        fillBox(draw, lx - 2, 1, lz - 1, lx + 2, 2, lz + 3, PAL.charcoalBlack);
        fillBox(draw, lx - 2, 0, lz - 1, lx + 2, 0, lz + 3, PAL.pawPad);

        if (front) {
          // Signature long curved ivory digging foreclaws (4 stout claws per forepaw)
          for (const toe of [-2, -0.7, 0.7, 2]) {
            const tx = Math.round(lx + toe);
            draw.point(tx, 1, Math.round(lz + 4), PAL.ivoryClaw);
            draw.point(tx, 1, Math.round(lz + 5), PAL.ivoryClaw);
            draw.point(tx, 0, Math.round(lz + 5), PAL.clawShade);
            draw.point(tx, 0, Math.round(lz + 6), PAL.ivoryClaw);
          }
        } else {
          // Shorter sturdy hind claws flush at y = 0
          for (const toe of [-2, 0, 2]) {
            const tx = Math.round(lx + toe);
            draw.point(tx, 0, Math.round(lz + 4), PAL.clawShade);
            draw.point(tx, 1, Math.round(lz + 4), PAL.ivoryClaw);
          }
        }
      });
    }
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildAmberstripeHoneyBadgerRig(ASSET_ID, ctx);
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

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const BADGER_ARCHETYPE_INSTANCE = new TameablePetArchetypeBase({
  id: ASSET_ID,
  name: '琥珀纹蜜獾',
  nameEn: 'Amber-Stripe Honey Badger',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildAmberstripeHoneyBadgerRig(ASSET_ID, {
      lodLevel: 0,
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '琥珀纹蜜獾',
  nameEn: 'Amber-Stripe Honey Badger',
  lore: '砾石灌丛极为少见的金琥珀背披异色蜜獾，自额顶至尾根覆着亮暖金琥珀色宽背带毛，前足生有弯曲挖掘长爪，胆大护主寸步不退。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'commonwealth_copperanvil',
  tags: Object.freeze(['pet', 'companion', 'rare_morph', 'honey_badger', 'amber_stripe', 'digging']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 62,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['fur', 'skin_living', 'plaster', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.64,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'amberstripe_honey_badger',
    animateStates: AVAILABLE_ACTIONS,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: BADGER_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
