/**
 * @file src/content/packs/fauna/creature_families_core/b6_p2_slime_mire_gel.js
 * S5 Phase 2 (Wave P2F03 / Seat neon02) standalone V3.2 creature family module:
 * `cfam_slime_mire_gel` (pack_fauna_creature_families_core).
 *
 * Batch 2 P1 / Turn 16 remediation:
 * - Grounded gel squash-and-stretch with zero floor penetration: `torso` pivot
 *   at exact base `y = 0`, `motionFit: { preset: 'gel', contacts: [{ id: 'base',
 *   chain: ['torso'], at: [0, 0, 0], up: [0, 1, 0], forward: [0, 0, 1] }] }`.
 * - Fully enclosed internal `core` (deep marsh mineral crystal and suspended
 *   bubbles with generous membrane clearance so the core never pokes through
 *   the outer dome) plus sculpted top wave-crown `crest`.
 * - Continuous `axialProfile` + `loft` outer gel membrane with flat rippled
 *   basal skirt, emerald-jade translucent color banding, surface dew droplets,
 *   moss filaments, and rising bubbles.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "amorphous_slime_elemental",
  archetype: "amorphous_slime",
  intelligenceTier: "Instinct",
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
      eyelidHex: "#3a6644",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.45,
      eyeGlowHex: "#7ef0a8",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "torso",
    "bounds": {
      "min": [
        -0.105,
        0.21,
        0.255
      ],
      "max": [
        -0.06,
        0.255,
        0.285
      ]
    },
    "center": [
      -0.0825,
      0.2325,
      0.285
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.015,
    "pupilShape": "GlowingCore",
    "irisHex": "#7ef0a8",
    "eyelidHex": "#3a6644",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ef0a8",
      "catchlightHex": "#f5f7fa",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "torso",
    "bounds": {
      "min": [
        0.075,
        0.21,
        0.255
      ],
      "max": [
        0.12,
        0.255,
        0.285
      ]
    },
    "center": [
      0.0975,
      0.2325,
      0.285
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.015,
    "pupilShape": "GlowingCore",
    "irisHex": "#7ef0a8",
    "eyelidHex": "#3a6644",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ef0a8",
      "catchlightHex": "#f5f7fa",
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


export const ITEM_ID = 'cfam_slime_mire_gel';
export const PACK_ID = 'pack_fauna_creature_families_core';
export const VOXEL_SIZE_M = 0.015;

export const eyeProfile = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: false,
  nightGlow: 0.78,
  moodTint: Object.freeze([0.40, 0.94, 0.42]),
});

export const intelligenceTier = 'Instinct';

export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const creatureFamily = Object.freeze({
  version: 1,
  id: 'slime',
  ranks: Object.freeze(['common', 'veteran']),
  forms: Object.freeze(['base', 'dense_core']),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'torso',
    bounds: Object.freeze({
      min: Object.freeze([-0.105, 0.21, 0.24]),
      max: Object.freeze([-0.075, 0.27, 0.27]),
    }),
    center: Object.freeze([-0.09, 0.2325, 0.255]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.015,
    pupilShape: 'GlowingCore',
    irisHex: 0x66e85a,
    eyelidHex: 0x2d6e36,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'torso',
    bounds: Object.freeze({
      min: Object.freeze([0.09, 0.21, 0.24]),
      max: Object.freeze([0.12, 0.27, 0.27]),
    }),
    center: Object.freeze([0.105, 0.2325, 0.255]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.015,
    pupilShape: 'GlowingCore',
    irisHex: 0x66e85a,
    eyelidHex: 0x2d6e36,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

// Turn 25 sidecars forwarded by phase2Wire (the base entry keeps its own floating_ethereal motionProfile).
export const anatomicalPreset = 'gel';
export const bendSign = 1;
export const attackStyle = 'slime_body_slam';

export const motionProfile = Object.freeze({
  archetype: 'slime_elemental',
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
  idle: 'coil',
  strideHz: 0.82,
  breathHz: 0.54,
  breath: 0.012,
  sway: 0.062,
  lateral: 0.022,
  counter: 0.042,
  tailLag: 0.52,
  crestLag: 0.26,
  curiosity: 0.10,
  windup: 0.36,
  strike: 0.19,
  recovery: 0.44,
});

// Actions validated by CreatureActions.actionNames; `special` maps to `pulse`
// for `slime_elemental`, and `pulse` is exposed on the handle and entry.
const RIG_DECLARED_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'attack_charge',
  'graze',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'pulse',
  'attack_charge',
  'graze',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// `torso` pivot sits at exact ground plane y = 0 so gel squash/stretch stays planted.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['torso']),
      at: Object.freeze([0, 0, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

function makePalette(isVeteran, isDenseCore) {
  return Object.freeze({
    gelDeep: isVeteran ? 0x1e5c46 : 0x246b4f,
    gelMid: isVeteran ? 0x2f8564 : 0x38966f,
    gelBright: isVeteran ? 0x4fb388 : 0x5cc496,
    gelRim: isVeteran ? 0x7fd8ae : 0x8de3b8,
    gelSheen: 0xbef5d9,
    skirtDark: 0x184838,
    mossStrand: 0x3b6e35,
    mossTip: 0x629648,
    bubbleLight: 0xdafbe9,
    bubbleMid: 0x8fdcc0,
    dewDrop: 0xcff7e4,
    coreOuter: isDenseCore ? 0x16403a : 0x1b4e43,
    coreHeart: isDenseCore ? 0xd9a838 : 0x7ae582,
    coreFacet: isDenseCore ? 0xf5d76e : 0xbef7a8,
    coreShard: isDenseCore ? 0x8c5a2b : 0x3f7856,
    eyeDark: 0x102820,
    eyeIris: 0x7ef0a8,
    eyeIrisBright: 0x9cf7be,
    eyeGlow: 0xf5f7fa,
  });
}

function gelHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Continuous loft profile for the饱满 mire gel dome along Z (flat grounded base y >= 0).
const domeProfile = axialProfile([
  [-21, 5.2, 4.5, 4.8],
  [-18, 9.8, 12.2, 9.4],
  [-14, 14.0, 17.8, 13.6],
  [-9, 16.4, 21.4, 16.0],
  [-3, 17.2, 22.8, 16.8],
  [3, 17.2, 22.6, 16.8],
  [9, 16.2, 21.0, 15.8],
  [14, 13.8, 17.4, 13.4],
  [18, 9.8, 12.0, 9.4],
  [21, 5.4, 5.0, 5.0],
]);

// Continuous loft profile for the internal mineral/gel core (strictly inside dome cavity).
const coreProfile = axialProfile([
  [-8, 15.0, 2.8, 2.8],
  [-5, 15.6, 6.2, 5.8],
  [0, 16.0, 7.6, 6.8],
  [5, 15.6, 6.2, 5.8],
  [8, 15.0, 2.8, 2.8],
]);

// Continuous loft profile for the sculpted crown wave-crest on top of the dome.
const crestProfile = axialProfile([
  [-8, 33.4, 2.6, 1.8],
  [-4, 34.8, 5.8, 3.0],
  [0, 35.6, 6.6, 3.8],
  [4, 34.6, 5.4, 2.8],
  [8, 33.2, 2.4, 1.6],
]);

function shadeDome(pal) {
  return (x, y, z, v, u) => {
    // Grounded basal skirt shadow
    if (y <= 2) return pal.skirtDark;
    if (y <= 5) return Math.abs(u) > 0.72 ? pal.gelDeep : pal.skirtDark;
    // Translucent emerald-jade vertical banding with bright crown sheen
    const n = gelHash(x + 7, y + 19, z + 31);
    if (v > 0.78 && n > 0.42) return pal.gelSheen;
    if (v > 0.56) return n > 0.55 ? pal.gelRim : pal.gelBright;
    if (v > 0.10) {
      // Embedded surface bubbles and moss filaments
      if (n > 0.94 && y >= 10) return pal.bubbleLight;
      if (n < 0.06 && y <= 20) return pal.mossStrand;
      return n > 0.52 ? pal.gelBright : pal.gelMid;
    }
    if (n < 0.08) return pal.mossStrand;
    return n > 0.60 ? pal.gelMid : pal.gelDeep;
  };
}

function shadeCore(pal, isDenseCore) {
  return (x, y, z, v, u) => {
    const r = Math.hypot(x, y - 16, z);
    const n = gelHash(x + 3, y + 11, z + 23);
    if (isDenseCore && n > 0.68 && Math.abs(u) > 0.35) return pal.coreFacet;
    if (r < 4.5 || v > 0.55) return n > 0.45 ? pal.coreHeart : pal.coreFacet;
    return n > 0.55 ? pal.coreShard : pal.coreOuter;
  };
}

function shadeCrest(pal) {
  return (x, y, z, v) => {
    const n = gelHash(x + 13, y + 5, z + 17);
    if (v > 0.65 || y >= 38) return pal.gelSheen;
    if (v > 0.20) return n > 0.50 ? pal.gelRim : pal.gelBright;
    return pal.gelMid;
  };
}

function sculptBasalSkirt(draw, pal) {
  // Continuous flat rippled gel skirt resting cleanly on y = 0..4
  for (let z = -23; z <= 23; z++) {
    for (let x = -24; x <= 24; x++) {
      const angle = Math.atan2(z, x);
      const ripple = 1.6 * Math.sin(angle * 7.0) + 0.8 * Math.cos(angle * 4.0 + 0.7);
      const radius = 21.8 + ripple;
      const dist = Math.hypot(x * 0.96, z * 1.02);
      if (dist > radius) continue;
      // Leave hollow core pocket above y >= 5 while keeping solid flat base y = 0..3
      const skirtH = dist > radius - 3.6 ? Math.max(1, Math.round((radius - dist) * 1.15)) : 4;
      for (let y = 0; y <= skirtH; y++) {
        const edge = dist > radius - 2.2;
        const c = y === 0
          ? pal.skirtDark
          : edge
            ? (y >= skirtH ? pal.gelRim : pal.gelMid)
            : (y <= 2 ? pal.gelDeep : pal.gelMid);
        draw.point(x, y, z, c);
      }
    }
  }
}

function sculptSurfaceDetails(draw, pal) {
  // Subtle suspended moss strands draping down the lower gel flank
  for (const [sx, sz, h] of [[-18, 8, 12], [17, -10, 11], [-12, -16, 10], [19, 6, 13]]) {
    draw.rod(
      [
        [sx, h, sz, 1.1],
        [sx * 1.04, h * 0.55, sz * 1.03, 0.95],
        [sx * 1.08, 2.5, sz * 1.06, 0.85],
      ],
      pal.mossStrand,
    );
    draw.point(Math.round(sx), Math.round(h), Math.round(sz), pal.mossTip);
  }
  // Translucent surface dew droplets and rising gel blisters
  for (const [bx, by, bz] of [
    [-15, 22, 11],
    [14, 24, 12],
    [16, 18, -12],
    [-16, 19, -11],
    [6, 29, 13],
    [-8, 28, -12],
  ]) {
    draw.rod([[bx, by, bz, 1.35], [bx, by + 1.0, bz, 0.95]], pal.dewDrop);
  }
  // Option B bioluminescent eyespots flush within the curved front (+Z) gel dome: clear outer recess at z=19..20, dark backing at z=16, 3x3x2 luminous emerald-mint iris ring (#7ef0a8) at z=17..18, crisp center pupil & catchlight, overhanging gel brow rims
  for (const s of [-1, 1]) {
    for (const dx of [5, 6, 7]) {
      for (const dy of [14, 15, 16]) {
        if (typeof draw.clear === 'function') {
          draw.clear(s * dx, dy, 19);
          draw.clear(s * dx, dy, 20);
        }
        draw.point(s * dx, dy, 16, 0x101812);
        const isPupil = dx === 6 && dy === 15;
        const isCatchlight = dx === 5 && dy === 16;
        const eyeCol = isCatchlight
          ? pal.eyeGlow
          : isPupil
            ? pal.eyeDark
            : (dy === 16 ? pal.eyeIrisBright : pal.eyeIris);
        draw.point(s * dx, dy, 17, eyeCol, 'eye_cornea');
        draw.point(s * dx, dy, 18, eyeCol, 'eye_cornea');
      }
      // Overhanging upper brow rim following the curved dome contour (z=17..18 at y=18, z=17..19 at y=17)
      draw.point(s * dx, 18, 17, pal.gelRim, 'eyelid_skin');
      draw.point(s * dx, 18, 18, pal.gelRim, 'eyelid_skin');
      draw.point(s * dx, 17, 17, pal.gelRim, 'eyelid_skin');
      draw.point(s * dx, 17, 18, pal.gelRim, 'eyelid_skin');
      draw.point(s * dx, 17, 19, pal.gelRim, 'eyelid_skin');
      // Flush lower orbital rim at y=13, z=17..18
      draw.point(s * dx, 13, 17, pal.gelRim, 'eyelid_skin');
      draw.point(s * dx, 13, 18, pal.gelRim, 'eyelid_skin');
    }
  }
}

function applyMireGelMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();
  const key = n.name;
  const r = n.rotation;
  const p = n.position;
  if (a === 'graze') {
    const wave = Math.sin(t * 3.2);
    if (key === 'torso' || n.main) {
      p.z += 0.018 + 0.010 * wave;
      r.x += 0.10 + 0.04 * wave;
      r.z += 0.04 * Math.cos(t * 2.4);
    } else if (key === 'core') {
      r.x += 0.08 * wave;
      r.y += 0.14 * Math.sin(t * 2.0);
    } else if (key === 'crest') {
      r.x += 0.18 + 0.07 * Math.sin(t * 3.2 - 0.5);
      r.z += 0.06 * Math.cos(t * 2.4 - 0.4);
    }
  } else if (a === 'walk') {
    const w = Math.sin(t * 5.2);
    const hop = Math.max(0, w);
    if (key === 'torso' || n.main) {
      p.y += 0.018 * hop;
      r.x += 0.09 * w;
      r.z += 0.045 * Math.cos(t * 2.6);
    } else if (key === 'core') {
      p.y += 0.008 * Math.sin(t * 5.2 - 0.6);
      r.y += 0.18 * Math.sin(t * 2.6);
    } else if (key === 'crest') {
      r.x -= 0.14 * w;
      r.z += 0.08 * Math.cos(t * 2.6 - 0.4);
    }
  } else if (a === 'pulse' || a === 'special') {
    const w = Math.sin(t * 6.4);
    if (key === 'torso' || n.main) {
      p.y += 0.012 * (0.5 + 0.5 * w);
      r.x += 0.06 * w;
      r.y += 0.08 * Math.cos(t * 3.2);
    } else if (key === 'core') {
      p.y += 0.014 * w;
      r.y += 0.32 * Math.sin(t * 3.2);
      r.x += 0.12 * Math.cos(t * 6.4);
    } else if (key === 'crest') {
      p.y += 0.010 * w;
      r.x += 0.16 * w;
      r.z += 0.10 * Math.sin(t * 3.2);
    }
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const look = ctx.look ?? {};
  const isVeteran = look.rank === 'veteran';
  const isDenseCore = look.form === 'dense_core';
  const pal = makePalette(isVeteran, isDenseCore);

  const rawProfile = ctx.motionProfile ?? motionProfile;
  const kernelMotionProfile = Object.freeze({
    ...rawProfile,
    archetype: rawProfile.archetype === 'slime_elemental' ? 'floating_ethereal' : rawProfile.archetype,
  });

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'slime_elemental', ctx, {
    motionProfile: kernelMotionProfile,
    motionFit,
    availableActions: RIG_DECLARED_ACTIONS,
    solve: applyMireGelMotion,
  });
  const part = sculptor(model);

  // 1. Main Gel Membrane (`torso`, pivot at exact ground y = 0 for gel squash/stretch)
  sculptBoneWithMat(model, 'torso', 'root', [0, 0, 0], [-25, 0, -24], [25, 36, 24], (draw) => {
    sculptBasalSkirt(draw, pal);
    draw.loft(domeProfile, -21, 21, shadeDome(pal));
    sculptSurfaceDetails(draw, pal);
  });

  // 2. Enclosed Marsh Mineral & Gel Core (`core`, child of `torso`, never pokes out of dome)
  part('core', 'torso', [0, 16, 0], [-10, 7, -10], [10, 25, 10], (draw) => {
    draw.loft(coreProfile, -8, 8, shadeCore(pal, isDenseCore));
    // Suspended inner micro-bubbles orbiting the nucleus well inside the gel cavity
    for (const [bx, by, bz] of [[-6, 20, 4], [6, 19, -4], [4, 12, 6], [-5, 13, -5]]) {
      draw.point(bx, by, bz, pal.bubbleLight);
      draw.point(bx, by + 1, bz, pal.bubbleMid);
    }
    if (isDenseCore) {
      draw.rod([[0, 12.5, 0, 2.2], [0, 20.5, 0, 1.4]], pal.coreFacet);
    }
  });

  // 3. Sculpted Gel Wave-Crown (`crest`, child of `torso`, sitting cleanly on dome apex)
  part('crest', 'torso', [0, 33, 0], [-9, 31, -10], [9, 43, 10], (draw) => {
    draw.loft(crestProfile, -8, 8, shadeCrest(pal));
    // Twin sweeping gel wave tendril tips on the crown
    draw.rod(
      [
        [-2.0, 37.0, -1.0, 1.8],
        [-3.2, 39.8, -2.5, 1.2],
        [-3.8, 41.5, -3.5, 0.7],
      ],
      pal.gelRim,
    );
    draw.rod(
      [
        [2.2, 36.8, 1.5, 1.6],
        [3.4, 39.4, 0.2, 1.1],
        [3.8, 40.8, -0.8, 0.7],
      ],
      pal.gelSheen,
    );
  });

  const handle = model.complete();
  handle.availableActions = availableActions;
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

function sculptBoneWithMat(model, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, matKey = 1) => g.set(x - a, y - b, z - c, color, matKey);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const rod = (nodes, color, matKey = 1) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44, matKey },
    );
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
    draw({ point, clear, rod, loft });
  });
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.37, y: 0, z: -0.36 }),
  max: Object.freeze({ x: 0.37, y: 0.64, z: 0.36 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'sphere',
  radius: 0.35,
  center: Object.freeze({ x: 0, y: 0.32, z: 0 }),
});

function _w8aOrig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ITEM_ID,
    name: '泥沼凝胶史莱姆',
    nameEn: 'Mire Translucent Gel Slime',
    lore: '栖息于湿洼沼泽的半透明胶体魔物，饱满翠绿外膜下包裹着悬浮矿晶内核与气泡，弹跳落地的瞬间外膜扁平回弹而内核稳居腔中。',
    icon: `icon_${ITEM_ID}`,
    tags: ['creature', 'slime', 'mire_slime', 'translucent_gel', 'slime_elemental', 'creature_family'],
    rigCategory: 'slime_elemental',
    voxelSize: VOXEL_SIZE_M,
    buildRigFn() {
      return buildVisual({ lodLevel: 0 });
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
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.fauna.creature_families_core.${ITEM_ID}.name`,
  i18nLoreKey: `pack.fauna.creature_families_core.${ITEM_ID}.lore`,
  name: '泥沼凝胶史莱姆',
  nameEn: 'Mire Translucent Gel Slime',
  lore: '栖息于湿洼沼泽的半透明胶体魔物，饱满翠绿外膜下包裹着悬浮矿晶内核与气泡，弹跳落地的瞬间外膜扁平回弹而内核稳居腔中。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'creature',
    'slime',
    'mire_slime',
    'translucent_gel',
    'slime_elemental',
    'creature_family',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  creatureFamily,
  motionProfile,
  motionFit,
  availableActions,
  eyeProfile,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    eyeProfile,
    intelligenceTier,
    emergentActions,
    rigCategory: 'slime_elemental',
    sizeTier: 'small_colony_ooze',
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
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
