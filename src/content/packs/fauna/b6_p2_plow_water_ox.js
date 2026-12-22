/**
 * @file src/content/packs/fauna/b6_p2_plow_water_ox.js
 * S5 Phase 2 (Wave P2F09 / Seat neon02) standalone V3.2 fauna module:
 * `c2_fauna_plow_water_ox` (pack_c2_fauna_natural_wildlife).
 *
 * Heavy agricultural cloven-hoofed water buffalo / plow ox V3.2 sculpt:
 * - Deep charcoal-slate leathery hide with wet light-brown paddy-mud gradient
 *   across lower legs, fetlocks, and underbelly.
 * - Broad raised muscular shoulder hump, pendulous neck dewlap, wide flaring
 *   bovine ears (`ear_L`, `ear_R`), sweeping ringed crescent horns (`horn_L`,
 *   `horn_R`), broad ruminant muzzle (`oralSculpt`, `oral: mouth.meta`),
 *   heavy cloven hooves (`hoof_{FL,FR,BL,BR}`), and two-segment tufted tail.
 * - Calibrated `motionFit` (`preset: 'ungulate'`, four hoof contacts) and full
 *   action support including `idle / walk / run / graze / attack / charge / special`.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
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
      eyelidHex: "#544438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#e8b654",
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
        -0.18,
        0.04,
        0.16
      ],
      "max": [
        -0.14,
        0.14,
        0.24
      ]
    },
    "center": [
      -0.16,
      0.08,
      0.2
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#2c2b2e",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.16,
        0.04,
        0.16
      ],
      "max": [
        0.2,
        0.14,
        0.24
      ]
    },
    "center": [
      0.18,
      0.08,
      0.2
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#2c2b2e",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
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


export const ITEM_ID = 'c2_fauna_plow_water_ox';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE_M = 0.02;

function createEyeSculptor(r) {
  let eyeG = null;
  let eyeLo = null;
  const origBone = r.bone.bind(r);
  const bone = (name, parent, pivot, dims, pivotInGrid, fn) => {
    if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
    return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head' || name === 'eye_L' || name === 'eye_R') {
        eyeG = g;
        eyeLo = [pivot[0] - pivotInGrid[0], pivot[1] - pivotInGrid[1], pivot[2] - pivotInGrid[2]];
      }
      fn(g);
      eyeG = prevG;
      eyeLo = prevLo;
    });
  };
  const part = sculptor({ bone });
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
      if (c != null) {
        eyeG.clear(lx, ly, lz);
        eyeG.set(lx, ly, lz, 0x161414, 1);
        eyeG.set(lx, ly, lz, c, mat);
      }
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
  return { part, eyeSet, eyeBox };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.35,
  nightGlow: 0.12,
  moodTint: 'warm_amber',
});
export const eyeProfile = EYE_PROFILE;

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.18, 0.04, 0.16]),
      max: Object.freeze([-0.14, 0.14, 0.24]),
    }),
    center: Object.freeze([-0.16, 0.08, 0.2]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'HorizontalRect',
    irisHex: '#382418',
    eyelidHex: '#2c2b2e',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.16, 0.04, 0.16]),
      max: Object.freeze([0.2, 0.14, 0.24]),
    }),
    center: Object.freeze([0.18, 0.08, 0.2]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'HorizontalRect',
    irisHex: '#382418',
    eyelidHex: '#2c2b2e',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.06,
  breathHz: 0.26,
  breath: 0.011,
  sway: 0.052,
  counter: 0.078,
  curiosity: 0.09,
  tailLag: 0.56,
  crestLag: 0.22,
  windup: 0.60,
  strike: 0.24,
  recovery: 0.62,
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'horn_butt',
  emergentActions: Object.freeze(['ruminate_cud', 'hoof_paw_ground', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
});

// Actions validated by CreatureActions.actionNames; `charge` is exposed via wrapper -> `attack_charge`.
const RIG_DECLARED_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'attack_bite',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'attack',
  'charge',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'attack_bite',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Heavy cloven hoof pivots sit at y = 6 voxels (0.120m); broad soles rest flat at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const PALETTE = Object.freeze({
  hideSlate: 0x3b4046,
  hideLight: 0x4f565f,
  hideDorsal: 0x5c646e,
  hideDeep: 0x2b2f35,
  hideCrease: 0x22252a,
  dewlapDark: 0x32373d,
  mudWet: 0x6b563e,
  mudLight: 0x856d50,
  mudDark: 0x524231,
  muzzleWet: 0x202327,
  muzzleSlate: 0x343940,
  eyeDark: 0x121010,
  eyeWarm: 0xf2c248,
  eyeAmberRim: 0xe6b23a,
  eyeGlint: 0xf5f7fa,
  earInner: 0x6b6462,
  hornBase: 0x35312e,
  hornRidge: 0x59524a,
  hornBody: 0x433e39,
  hornTip: 0x1d1b19,
  hoofDark: 0x1c1e21,
  hoofEdge: 0x303338,
  tailTuft: 0x1b1d20,
  gum: 0x7c464e,
  palate: 0x8e525b,
  tongue: 0xa8616a,
});

function hideHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Heavy plow-ox trunk: broad hindquarters, deep barrel belly, wide raised shoulder hump.
const trunkProfile = axialProfile([
  [-37, 43.2, 5.4, 5.4],
  [-32, 44.6, 11.4, 10.8],
  [-24, 45.6, 15.8, 14.4],
  [-12, 45.2, 16.8, 15.6],
  [0, 45.6, 17.6, 16.4],
  [12, 47.6, 18.2, 17.4],
  [21, 49.4, 17.8, 18.0],
  [29, 48.0, 15.4, 16.2],
  [35, 46.4, 12.0, 13.4],
  [39, 45.4, 9.6, 11.2],
]);

// Thick muscular ox neck with generous rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [18, 46.0, 11.8, 13.0],
  [26, 46.2, 11.4, 12.8],
  [33, 46.4, 10.8, 12.6],
  [40, 46.8, 10.0, 11.8],
  [47, 47.4, 9.4, 10.8],
  [54, 48.0, 9.0, 10.0],
]);

// Broad heavy water-buffalo skull and wide flat ruminant muzzle (+Z).
const headProfile = axialProfile([
  [36, 47.6, 8.8, 9.4],
  [44, 48.0, 9.2, 9.6],
  [50, 48.8, 10.8, 10.4],
  [56, 47.8, 10.2, 9.8],
  [62, 46.0, 8.2, 8.2],
  [68, 44.6, 7.2, 7.2],
  [73, 43.8, 6.6, 6.2],
  [76, 43.4, 5.2, 4.8],
]);

function shadeOxHide(x, y, z, v, u) {
  const n = hideHash(x + 13, y + 29, z + 41);
  // Wet paddy-mud gradient along the lower belly and flanks
  if (v < -0.58) {
    if (v < -0.78 || n > 0.42) return n > 0.72 ? PALETTE.mudLight : PALETTE.mudWet;
    return PALETTE.mudDark;
  }
  if (v < -0.38 && n > 0.66) return PALETTE.mudDark;
  // Subtle sunlit charcoal-slate highlights along the spine and shoulder hump
  if (v > 0.56 && Math.abs(u) < 0.52) {
    return n > 0.52 ? PALETTE.hideDorsal : PALETTE.hideLight;
  }
  if (v < -0.22) return PALETTE.hideDeep;
  if (n > 0.74) return PALETTE.hideLight;
  if (n < 0.20) return PALETTE.hideDeep;
  return PALETTE.hideSlate;
}

function shadeOxHead(x, y, z, v, u) {
  const n = hideHash(x + 5, y + 17, z + 23);
  // Broad wet dark muzzle pad at the tip
  if (z >= 72) return PALETTE.muzzleWet;
  if (z >= 65) return v > 0.15 ? PALETTE.muzzleSlate : PALETTE.muzzleWet;
  if (v > 0.55 && Math.abs(u) < 0.45 && n > 0.45) return PALETTE.hideLight;
  if (v < -0.40) return PALETTE.hideDeep;
  return n > 0.65 ? PALETTE.hideLight : PALETTE.hideSlate;
}

function shadeMudLeg(x, y, z) {
  const n = hideHash(x + 3, y + 11, z + 19);
  if (y <= 14) return n > 0.56 ? PALETTE.mudLight : PALETTE.mudWet;
  if (y <= 21) return n > 0.45 ? PALETTE.mudWet : PALETTE.mudDark;
  if (y <= 27 && n > 0.52) return PALETTE.mudDark;
  return n > 0.70 ? PALETTE.hideDeep : PALETTE.hideSlate;
}

function sculptLowerOxLeg(draw, x0, y0, z0, x1, y1, z1, r0, r1) {
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r);
    for (let dx = -ir; dx <= ir; dx++) {
      for (let dz = -ir; dz <= ir; dz++) {
        if (dx * dx + dz * dz <= r * r) {
          const px = Math.round(cx + dx);
          const py = Math.round(cy);
          const pz = Math.round(cz + dz);
          draw.point(px, py, pz, shadeMudLeg(px, py, pz));
        }
      }
    }
  }
}

function sculptClovenHoof(draw, cx, cz) {
  // Mud-splattered pastern descending from ankle pivot y = 6 into wide cloven hoof
  sculptLowerOxLeg(draw, cx, 7.5, cz, cx, 4.0, cz + 0.6, 3.6, 3.8);

  // Twin splayed cloven hoof toes resting flat at y = 0..3 with distinct central cleft
  for (const toeSide of [-1, 1]) {
    for (let y = 0; y <= 3; y++) {
      const xStart = toeSide < 0 ? -4 : 1;
      const xEnd = toeSide < 0 ? -1 : 4;
      const zMin = y === 0 ? -3 : -2;
      const zMax = y <= 1 ? 5 : 4;
      for (let dx = xStart; dx <= xEnd; dx++) {
        for (let dz = zMin; dz <= zMax; dz++) {
          if (Math.abs(dx) === 4 && (dz === zMin || dz === zMax)) continue;
          const isRim = y === 3;
          const c = isRim ? PALETTE.mudDark : y === 0 ? PALETTE.hoofDark : PALETTE.hoofEdge;
          draw.point(cx + dx, y, cz + dz, c);
        }
      }
    }
  }
  // Solid rear heel bridge at y = 1..3 behind the cleft
  for (let y = 1; y <= 3; y++) {
    for (let dz = -3; dz <= -1; dz++) {
      draw.point(cx, y, cz + dz, PALETTE.hoofDark);
    }
  }
  // Small rear dewclaws above the heel (y = 4..5)
  for (const s of [-2, 2]) {
    draw.point(cx + s, 4, cz - 3, PALETTE.hoofDark);
    draw.point(cx + s, 5, cz - 3, PALETTE.hoofEdge);
  }
}

function sculptCrescentHorn(draw, s) {
  // Authentic water-buffalo crescent horn sweeping outward, backward, then curving up-inward
  const pts = [
    [s * 8.5, 54.8, 51.0, 3.1],
    [s * 14.0, 54.4, 49.0, 2.8],
    [s * 20.5, 54.2, 45.2, 2.5],
    [s * 26.8, 55.2, 40.2, 2.2],
    [s * 31.4, 57.6, 35.0, 1.85],
    [s * 32.8, 60.8, 31.8, 1.45],
    [s * 30.2, 63.6, 31.4, 1.1],
    [s * 26.4, 65.2, 33.2, 0.75],
  ];
  const segsPerSpan = 7;
  let ringIdx = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    for (let k = 0; k < segsPerSpan; k++) {
      const t = k / segsPerSpan;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const baseR = a[3] + (b[3] - a[3]) * t;
      // Distinct annular growth ridges along the proximal 75% of the horn
      const isRidge = i < 5 && ringIdx % 3 === 0;
      const r = baseR + (isRidge ? 0.32 : 0);
      let color = PALETTE.hornBody;
      if (i >= 6) color = PALETTE.hornTip;
      else if (i === 0) color = PALETTE.hornBase;
      else if (isRidge) color = PALETTE.hornRidge;
      const ir = Math.ceil(r);
      for (let dx = -ir; dx <= ir; dx++) {
        for (let dy = -ir; dy <= ir; dy++) {
          for (let dz = -ir; dz <= ir; dz++) {
            if (dx * dx + dy * dy + dz * dz <= r * r) {
              draw.point(Math.round(x + dx), Math.round(y + dy), Math.round(z + dz), color);
            }
          }
        }
      }
      ringIdx++;
    }
  }
}

function wrapOxHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);

  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;
  handle.animate = function animatePlowWaterOx(t, clip = 'idle', params) {
    const resolved = clip === 'charge' ? 'attack_charge' : clip;
    return baseAnimate(t, resolved, params);
  };
  handle.bindMotion = function bindPlowWaterOxMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updatePlowWaterOx(t, clip = 'idle', params) {
      const resolved = clip === 'charge' ? 'attack_charge' : clip;
      return baseUpdate(t, resolved, params);
    };
    return driver;
  };
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 44, 56];
  const mouth = oralSculpt(headProfile, {
    hinge,
    lip: (z) => Math.round(45.2 - Math.max(0, z - 56) * 0.09),
    tip: 75,
    baleen: false,
    skin: shadeOxHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: mouth.meta,
    lodStep: 2,
    motionProfile,
    motionFit,
    availableActions: RIG_DECLARED_ACTIONS,
  });
  const { part, eyeBox } = createEyeSculptor(model);

  // 1. Broad Heavy Hindquarters / Pelvis
  part('pelvis', 'root', [0, 44, -18], [-19, 26, -39], [19, 64, 4], (draw) => {
    draw.loft(trunkProfile, -37, 2, shadeOxHide);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 10.0, 44.0, -21.0, 7.2],
          [s * 13.0, 41.0, -21.0, 5.8],
        ],
        PALETTE.hideSlate,
      );
    }
  });

  // 2. Massive Barrel Torso with Raised Muscular Shoulder Hump and Brisket
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 45, -2], [-20, 24, -14], [20, 71, 41], (draw) => {
    draw.loft(trunkProfile, -2, 39, shadeOxHide);
    torsoPlug.draw(draw.loft, PALETTE.hideDeep);
    // Broad raised muscular plow-ox withers / shoulder hump
    draw.rod(
      [
        [0, 59.5, 11.0, 7.2],
        [0, 62.6, 19.5, 7.6],
        [0, 60.2, 27.5, 6.4],
      ],
      PALETTE.hideLight,
    );
    draw.rod(
      [
        [0, 65.2, 16.0, 3.8],
        [0, 66.2, 20.5, 4.0],
        [0, 64.4, 25.0, 3.4],
      ],
      PALETTE.hideDorsal,
    );
    // Lower brisket dewlap origin with wet mud underside
    draw.rod(
      [
        [0, 32.0, 24.0, 4.4],
        [0, 30.2, 32.0, 4.2],
        [0, 31.5, 38.0, 3.6],
      ],
      PALETTE.dewlapDark,
    );
    draw.rod(
      [
        [0, 29.2, 14.0, 3.8],
        [0, 28.6, 25.0, 3.6],
      ],
      PALETTE.mudWet,
    );
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 10.5, 44.5, 19.0, 7.2],
          [s * 13.5, 41.5, 19.0, 5.8],
        ],
        PALETTE.hideSlate,
      );
    }
  });

  // 3 & 4. Two-Segment Hanging Bovine Tail with Bristly Switch Tuft
  part('tail_0', 'pelvis', [0, 44, -36], [-5, 27, -43], [5, 48, -33], (draw) => {
    draw.rod(
      [
        [0, 45.2, -35.5, 2.8],
        [0, 40.0, -38.4, 2.2],
        [0, 34.0, -39.6, 1.8],
        [0, 28.5, -40.0, 1.6],
      ],
      PALETTE.hideDeep,
    );
  });

  part('tail_1', 'tail_0', [0, 29, -40], [-5, 13, -44], [5, 31, -36], (draw) => {
    draw.rod(
      [
        [0, 29.5, -40.0, 1.6],
        [0, 23.0, -40.2, 1.5],
        [0, 19.0, -40.2, 2.4],
        [0, 16.2, -40.2, 2.6],
        [0, 14.0, -40.2, 1.4],
      ],
      PALETTE.tailTuft,
    );
  });

  // 5. Lower Neck (`neck_0`) with Pendulous Fleshy Dewlap
  const neck0Plug = loftSocketPlug(neckProfile, 33, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 46, 33], [-14, 28, 24], [14, 61, 46], (draw) => {
    draw.loft(neckProfile, 32, 44, shadeOxHide);
    neck0Plug.draw(draw.loft, PALETTE.hideDeep);
    // Hanging fleshy dewlap fold beneath the throat/brisket
    draw.rod(
      [
        [0, 34.5, 33.0, 3.6],
        [0, 31.4, 38.5, 3.2],
        [0, 33.2, 43.5, 2.8],
      ],
      PALETTE.dewlapDark,
    );
  });

  // 6. Upper Neck (`neck_1`)
  const neck1Plug = loftSocketPlug(neckProfile, 43, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 47, 43], [-13, 32, 34], [13, 61, 55], (draw) => {
    draw.loft(neckProfile, 42, 53, shadeOxHide);
    neck1Plug.draw(draw.loft, PALETTE.hideDeep);
    draw.rod(
      [
        [0, 35.8, 43.0, 2.8],
        [0, 37.6, 49.5, 2.4],
      ],
      PALETTE.dewlapDark,
    );
  });

  // 7. Broad Water-Buffalo Head with Ruminant Muzzle, Forehead Boss, and Dark Eyes
  const headPlug = loftSocketPlug(headProfile, 50, -1, 0.42, 2);
  part('head', 'neck_1', [0, 48, 50], [-36, 34, 29], [36, 68, 78], (draw) => {
    const isOral = (c) => c === mouth.meta.gum || c === mouth.meta.palate || c === mouth.meta.tongue || c === mouth.meta.throat;
    draw.loft(headProfile, 47, 76, (x, y, z, v, u, d) => {
      const c = mouth.upper(x, y, z, v, u, d);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.52 || z >= 73)) return (shadeOxHead)(x, y, z, v, u);
      return c;
    });
    headPlug.draw(draw.loft, PALETTE.hideDeep);
    mouth.dentition({ point: draw.point }, true);
    // Broad horned frontal boss ridge across the crown
    draw.rod([[-8.5, 54.5, 51.0, 3.2], [8.5, 54.5, 51.0, 3.2]], PALETTE.hideDeep);
    // Wide nostrils on the wet dark nose pad + rigid sweeping crescent horns
    for (const s of [-1, 1]) {
      sculptCrescentHorn(draw, s);
      draw.point(s * 3, 44, 75, PALETTE.hideCrease);
      draw.point(s * 3, 45, 75, PALETTE.hideCrease);
      // Luminous Option B amber bovine eyes (`eye_cornea`) with heavy brow lids (`eyelid_skin`)
      eyeBox(s * 8, 53, 58, s * 9, 54, 61, PALETTE.hideDeep, 'eyelid_skin');
      eyeBox(s * 8, 50, 58, s * 9, 50, 61, PALETTE.hideDeep, 'eyelid_skin');
      eyeBox(s * 8, 51, 58, s * 9, 52, 60, (x, y, z) => {
        if (y === 52 && z === 60) return PALETTE.eyeGlint;
        if (y === 51 && z === 59) return PALETTE.eyeDark;
        return y === 52 ? PALETTE.eyeWarm : PALETTE.eyeAmberRim;
      }, 'eye_cornea');
    }
  });

  // 8. Articulated Lower Ruminant Jaw with Condyle Plug and Tongue
  part('jaw', 'head', hinge, [-10, 34, 52], [10, 49, 76], (draw) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    draw.rod([[-3.529, 44, 56, 4], [3.529, 44, 56, 4]], mouth.meta.gum);
    const isOral = (c) => c === mouth.meta.gum || c === mouth.meta.palate || c === mouth.meta.tongue || c === mouth.meta.throat;
    draw.loft(headProfile, 55, 75, (x, y, z, v, u, d) => {
      const c = mouth.lower(x, y, z, v, u, d);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.52 || z >= 73)) return (shadeOxHead)(x, y, z, v, u);
      return c;
    });
    mouth.dentition({ point: draw.point }, false);
  });

  // 11 & 12. Wide Flaring Bovine Ears (`ear_L`, `ear_R`) below the Horn Bases
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -21 : 6;
    const xHi = s < 0 ? -6 : 21;
    part(name, 'head', [s * 9, 51, 50], [xLo, 45, 46], [xHi, 55, 54], (draw) => {
      draw.rod(
        [
          [s * 8.5, 51.0, 50.0, 2.4],
          [s * 13.5, 50.2, 49.4, 2.8],
          [s * 17.8, 48.8, 49.0, 2.2],
          [s * 19.6, 48.0, 48.8, 1.3],
        ],
        PALETTE.hideSlate,
      );
      draw.rod(
        [
          [s * 11.5, 50.4, 50.8, 1.5],
          [s * 16.0, 49.4, 50.4, 1.3],
        ],
        PALETTE.earInner,
      );
    });
  }

  // 13-18. Sturdy Forelegs: Muscular Shoulder -> Mud-Coated Shin (y >= 7) -> Cloven Hoof (y = 0)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 13;
    const cz = 19;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'torso', [cx, 44, cz], [cx - 8, 21, cz - 8], [cx + 8, 53, cz + 8], (draw) => {
      draw.rod(
        [
          [cx - s * 2.0, 47.0, cz, 6.6],
          [cx, 38.0, cz + 0.5, 5.6],
          [cx + s * 0.6, 30.0, cz - 0.3, 4.8],
          [cx + s * 0.6, 23.4, cz, 4.3],
        ],
        PALETTE.hideSlate,
      );
    });

    // Lower foreleg ends cleanly above wrist y >= 7 so distal bone never clips ground
    part(lowerName, upperName, [cx + s * 1, 24, cz], [cx - 6, 7, cz - 6], [cx + 6, 27, cz + 6], (draw) => {
      sculptLowerOxLeg(draw, cx + s * 0.8, 25.0, cz, cx + s * 0.8, 8.0, cz, 4.2, 3.6);
    });

    part(hoofName, lowerName, [cx + s * 1, 6, cz], [cx - 6, 0, cz - 5], [cx + 6, 9, cz + 7], (draw) => {
      sculptClovenHoof(draw, cx + s * 1, cz);
    });
  }

  // 19-24. Sturdy Hindlegs: Broad Haunch -> Mud-Coated Hock/Shin (y >= 7) -> Cloven Hoof (y = 0)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 13;
    const hipZ = -21;
    const hockZ = -25;
    const hoofZ = -22;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'pelvis', [cx, 44, hipZ], [cx - 8, 22, hockZ - 7], [cx + 8, 53, hipZ + 8], (draw) => {
      draw.rod(
        [
          [cx - s * 2.0, 47.2, hipZ, 7.2],
          [cx, 38.5, hipZ + 0.5, 6.2],
          [cx + s * 0.6, 31.0, hipZ - 1.6, 5.2],
          [cx + s * 0.6, 24.4, hockZ, 4.4],
        ],
        PALETTE.hideSlate,
      );
    });

    // Lower hindleg stops cleanly above fetlock y >= 7 so distal bone never clips ground
    part(lowerName, upperName, [cx + s * 1, 25, hockZ], [cx - 6, 7, hockZ - 6], [cx + 6, 28, hoofZ + 6], (draw) => {
      sculptLowerOxLeg(draw, cx + s * 0.8, 26.0, hockZ + 0.4, cx + s * 0.8, 8.0, hoofZ, 4.3, 3.6);
    });

    part(hoofName, lowerName, [cx + s * 1, 6, hoofZ], [cx - 6, 0, hoofZ - 5], [cx + 6, 9, hoofZ + 7], (draw) => {
      sculptClovenHoof(draw, cx + s * 1, hoofZ);
    });
  }

  const handle = model.complete();
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return wrapOxHandle(handle);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.72, y: 0, z: -1.24 }),
  max: Object.freeze({ x: 0.72, y: 1.42, z: 1.24 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.54,
  height: 1.40,
  center: Object.freeze({ x: 0, y: 0.70, z: 0 }),
});

function _w8aOrig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '耕田水牛',
    nameEn: 'Plow Water Ox',
    lore: '踏行水田与泥岸的雄壮耕田水牛，深炭石板灰厚皮在腹底与四肢沾染湿润泥浆，宽阔肩峰与垂肉沉稳有力，一对环棱新月长角向后外方大幅弯展，步履厚重而耐力惊人。',
    icon: `icon_${ITEM_ID}`,
    tags: ['fauna', 'large_beast', 'terrestrial', 'water_ox', 'buffalo', 'livestock', 'ungulate'],
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.44,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.fauna.${ITEM_ID}.name`,
  i18nLoreKey: `pack.fauna.${ITEM_ID}.lore`,
  name: '耕田水牛',
  nameEn: 'Plow Water Ox',
  lore: '踏行水田与泥岸的雄壮耕田水牛，深炭石板灰厚皮在腹底与四肢沾染湿润泥浆，宽阔肩峰与垂肉沉稳有力，一对环棱新月长角向后外方大幅弯展，步履厚重而耐力惊人。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'large_beast',
    'terrestrial',
    'water_ox',
    'buffalo',
    'livestock',
    'ungulate',
    'heavy',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.44,
    withersHeightM: 1.40,
    shoulderHeightM: 1.40,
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
