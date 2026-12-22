/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_cattle.js
 * S5 Phase 2 (Wave P2F13 / Seat neon02) standalone V3.2 fauna module:
 * `c4_wildlife_cattle` (pack_fauna_creature_families_wildlife).
 *
 * Heavy ungulate pasture cattle V3.2 sculpt:
 * - Warm ochre-russet and chestnut-patched coat with cream underbelly and pale
 *   forehead blaze, broad barrel torso, strong withers, and pendulous neck dewlap.
 * - Upward-outward curved ivory-to-dark-tip horns (`horn_L`, `horn_R`), wide
 *   drooping lateral ears (`ear_L`, `ear_R`), moist pink-brown articulated
 *   ruminant muzzle and jaw via `oralSculpt` (`oral: mouth.meta`), four cloven
 *   hooves (`hoof_{FL,FR,BL,BR}`) grounded flat at `y = 0`, and two-segment
 *   swishing tufted tail (`tail_0` -> `tail_1`).
 * - Supports `base` and `broad_muzzle` forms, `motionFit` (`preset: 'heavy'`),
 *   dual LOD (`LOD0` / `LOD1`), and full quadruped grazing/herding animations.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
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
      lashHex: "#221b18",
      eyelidHex: "#523e2e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#dea84c",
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
        -0.16,
        0.04,
        0.18
      ],
      "max": [
        -0.12,
        0.08,
        0.24
      ]
    },
    "center": [
      -0.14,
      0.06,
      0.21
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#613418",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.14,
        0.04,
        0.18
      ],
      "max": [
        0.18,
        0.08,
        0.24
      ]
    },
    "center": [
      0.16,
      0.06,
      0.21
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#613418",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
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


export const ITEM_ID = 'c4_wildlife_cattle';
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE_M = 0.02;

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  attackStyle: 'horn_butt',
  intelligenceTier: 'Low',
  eyeProfile: Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: false, nightGlow: 0.12, moodTint: Object.freeze([0.26, 0.18, 0.14]) }),
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'graze',
  strideHz: 1.16,
  breathHz: 0.28,
  breath: 0.010,
  sway: 0.050,
  counter: 0.076,
  curiosity: 0.12,
  tailLag: 0.54,
  crestLag: 0.22,
  windup: 0.56,
  strike: 0.24,
  recovery: 0.58,
});

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.26, 0.18, 0.14]),
});

export const intelligenceTier = 'Low';

export const emergentActions = Object.freeze([
  'doze',
  'sleep',
  'flee_panic',
]);

const _W7B_LEGACY_eyeSockets = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.16, 0.04, 0.18], max: [-0.12, 0.08, 0.24] }, center: [-0.14, 0.06, 0.21], facing: [-1, 0, 0], voxelSize: 0.02, pupilShape: 'HorizontalRect', irisHex: '#5c3c24', eyelidHex: '#613418', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.14, 0.04, 0.18], max: [0.18, 0.08, 0.24] }, center: [0.16, 0.06, 0.21], facing: [1, 0, 0], voxelSize: 0.02, pupilShape: 'HorizontalRect', irisHex: '#5c3c24', eyelidHex: '#613418', nocturnal: false },
]);


const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Cloven hoof pivots sit at y = 6 voxels (0.120m); broad soles rest flat at y = 0.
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
  coatOchre: 0xa46234,
  coatRusset: 0x874c25,
  coatDeep: 0x613418,
  coatLight: 0xbd7c4a,
  coatCream: 0xe3d4b8,
  coatBelly: 0xd1be9e,
  dewlapWarm: 0x93552c,
  muzzlePink: 0xb87f78,
  muzzleWet: 0x9a655e,
  nostrilDark: 0x3a2422,
  eyeDark: 0x171210,
  eyeWarm: 0xdea84c,
  earInner: 0xc99c8c,
  hornIvory: 0xd9ccb2,
  hornMid: 0xa6947a,
  hornTip: 0x2b2520,
  hoofDark: 0x24201d,
  hoofRim: 0x3e3731,
  tailTuft: 0x3b2213,
  gum: 0x2e2420,
  palate: 0xb56b74,
  tongue: 0xcc7b84,
});

function coatHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Heavy pasture cattle trunk: broad hips, deep barrel ribcage, muscular withers.
const trunkProfile = axialProfile([
  [-35, 43.2, 5.2, 5.2],
  [-30, 44.6, 10.8, 10.4],
  [-22, 45.4, 15.0, 14.0],
  [-11, 45.0, 16.2, 15.2],
  [0, 45.4, 17.0, 16.0],
  [11, 47.0, 17.2, 16.6],
  [20, 48.2, 16.6, 16.8],
  [28, 47.2, 14.4, 15.2],
  [34, 46.0, 11.4, 12.8],
  [38, 45.2, 9.2, 10.6],
]);

// Sturdy bovine neck with generous rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [18, 45.8, 11.2, 12.2],
  [25, 46.2, 10.8, 12.0],
  [32, 46.8, 10.2, 11.6],
  [39, 47.6, 9.4, 10.8],
  [46, 48.4, 8.8, 10.0],
  [52, 49.0, 8.4, 9.4],
]);

function makeHeadProfile(broadMuzzle) {
  const bm = broadMuzzle ? 1.1 : 0;
  return axialProfile([
    [34, 48.0, 8.4, 8.8],
    [42, 48.6, 8.8, 9.0],
    [48, 49.4, 10.2 + bm * 0.4, 9.8],
    [54, 48.4, 9.6 + bm * 0.5, 9.2],
    [60, 46.6, 7.8 + bm * 0.7, 7.8],
    [66, 45.2, 6.8 + bm * 0.9, 6.8],
    [71, 44.4, 6.2 + bm * 1.0, 5.8],
    [74, 44.0, 4.8 + bm * 0.8, 4.6],
  ]);
}

function shadeCattleCoat(x, y, z, v, u) {
  const n = coatHash(x + 11, y + 23, z + 37);
  // Warm cream underbelly and lower brisket
  if (v < -0.56) return n > 0.48 ? PALETTE.coatCream : PALETTE.coatBelly;
  if (v < -0.36 && n > 0.62) return PALETTE.coatBelly;
  // Soft sunlit ochre highlights along spine and upper flanks
  if (v > 0.52 && Math.abs(u) < 0.48) {
    return n > 0.50 ? PALETTE.coatLight : PALETTE.coatOchre;
  }
  // Natural russet / deep-chestnut mottling across flanks
  const patch = Math.sin(z * 0.14 + Math.abs(x) * 0.11);
  if (patch > 0.55 && n > 0.35) return PALETTE.coatRusset;
  if (v < -0.18 || n < 0.18) return PALETTE.coatDeep;
  return n > 0.64 ? PALETTE.coatLight : PALETTE.coatOchre;
}

function shadeCattleHead(x, y, z, v, u) {
  const n = coatHash(x + 7, y + 17, z + 29);
  // Moist pinkish-brown bovine muzzle pad
  if (z >= 70) return PALETTE.muzzleWet;
  if (z >= 64) return v > 0.25 ? PALETTE.coatOchre : PALETTE.muzzlePink;
  // Pale cream forehead blaze down the nasal bridge
  if (z >= 49 && z <= 64 && v > 0.36 && Math.abs(u) < 0.34) {
    return PALETTE.coatCream;
  }
  if (v < -0.35) return PALETTE.coatRusset;
  return n > 0.60 ? PALETTE.coatLight : PALETTE.coatOchre;
}

function sculptClovenHoof(draw, cx, cz) {
  // Lower pastern descending from ankle pivot y = 6 into cloven hoof
  draw.rod(
    [
      [cx, 7.4, cz, 3.2],
      [cx, 4.2, cz + 0.5, 3.4],
    ],
    PALETTE.coatRusset,
  );
  // Twin cloven hoof toes resting flat at y = 0..3 with clear central cleft
  for (const toeSide of [-1, 1]) {
    for (let y = 0; y <= 3; y++) {
      const xStart = toeSide < 0 ? -4 : 1;
      const xEnd = toeSide < 0 ? -1 : 4;
      const zMin = y === 0 ? -3 : -2;
      const zMax = y <= 1 ? 5 : 4;
      for (let dx = xStart; dx <= xEnd; dx++) {
        for (let dz = zMin; dz <= zMax; dz++) {
          if (Math.abs(dx) === 4 && (dz === zMin || dz === zMax)) continue;
          const c = y === 3 ? PALETTE.coatDeep : y === 0 ? PALETTE.hoofDark : PALETTE.hoofRim;
          draw.point(cx + dx, y, cz + dz, c);
        }
      }
    }
  }
  // Solid rear heel bridge and dewclaws
  for (let y = 1; y <= 3; y++) {
    for (let dz = -3; dz <= -1; dz++) {
      draw.point(cx, y, cz + dz, PALETTE.hoofDark);
    }
  }
  for (const s of [-2, 2]) {
    draw.point(cx + s, 4, cz - 3, PALETTE.hoofDark);
    draw.point(cx + s, 5, cz - 3, PALETTE.hoofRim);
  }
}

function sculptCattleHorn(draw, s) {
  // Classic pasture cattle curved horn sweeping outward then upward-forward
  const pts = [
    [s * 7.8, 55.6, 50.0, 2.5],
    [s * 12.6, 56.2, 50.2, 2.2],
    [s * 17.4, 58.2, 51.0, 1.85],
    [s * 20.6, 61.6, 52.4, 1.45],
    [s * 21.4, 65.4, 53.8, 1.0],
    [s * 20.4, 68.4, 54.6, 0.65],
  ];
  const segs = 6;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    for (let k = 0; k < segs; k++) {
      const t = k / segs;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const r = a[3] + (b[3] - a[3]) * t;
      const color = i >= 4 ? PALETTE.hornTip : i >= 2 ? PALETTE.hornMid : PALETTE.hornIvory;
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
    }
  }
}

function sculptMatBone(model, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, matKey) => (
      matKey === undefined ? g.set(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c, color) : g.set(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c, color, matKey)
    );
    const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 },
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
    draw({ point, rod, loft, clear, grid: g });
  });
}

function _w7b_orig_buildVisual(ctx = {}) {
  const broadMuzzle = ctx.form === 'broad_muzzle';
  const headProfile = makeHeadProfile(broadMuzzle);
  const hinge = [0, 45, 54];
  const mouth = oralSculpt(headProfile, {
    hinge,
    lip: (z) => Math.round(45.8 - Math.max(0, z - 54) * 0.09),
    tip: 73,
    baleen: false,
    skin: shadeCattleHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: mouth.meta,
    lodStep: 2,
    motionProfile,
    motionFit,
    availableActions,
  });
  const part = sculptor(model);

  // 1. Broad Hindquarters / Pelvis
  part('pelvis', 'root', [0, 44, -17], [-18, 26, -37], [18, 63, 4], (draw) => {
    draw.loft(trunkProfile, -35, 2, shadeCattleCoat);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 9.5, 44.0, -20.0, 6.8],
          [s * 12.2, 40.5, -20.0, 5.4],
        ],
        PALETTE.coatOchre,
      );
    }
  });

  // 2. Broad Barrel Torso with Withers & Brisket Dewlap Base
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 45, -2], [-19, 25, -14], [19, 69, 40], (draw) => {
    draw.loft(trunkProfile, -2, 38, shadeCattleCoat);
    torsoPlug.draw(draw.loft, PALETTE.coatDeep);
    // Muscular pasture-ox withers ridge
    draw.rod(
      [
        [0, 58.0, 10.0, 6.4],
        [0, 60.8, 19.0, 6.8],
        [0, 58.6, 26.5, 5.8],
      ],
      PALETTE.coatRusset,
    );
    // Lower brisket dewlap fold
    draw.rod(
      [
        [0, 31.5, 23.0, 4.2],
        [0, 29.8, 31.0, 4.0],
        [0, 31.2, 37.0, 3.6],
      ],
      PALETTE.dewlapWarm,
    );
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 10.0, 44.5, 18.0, 6.8],
          [s * 12.6, 41.0, 18.0, 5.4],
        ],
        PALETTE.coatOchre,
      );
    }
  });

  // 3 & 4. Two-Segment Swishing Bovine Tail with Dark Brush Tuft
  part('tail_0', 'pelvis', [0, 44, -34], [-5, 27, -41], [5, 48, -31], (draw) => {
    draw.rod(
      [
        [0, 45.0, -33.5, 2.6],
        [0, 39.8, -36.4, 2.0],
        [0, 33.8, -37.6, 1.7],
        [0, 28.5, -38.0, 1.5],
      ],
      PALETTE.coatRusset,
    );
  });

  part('tail_1', 'tail_0', [0, 29, -38], [-5, 13, -42], [5, 31, -34], (draw) => {
    draw.rod(
      [
        [0, 29.5, -38.0, 1.5],
        [0, 23.0, -38.2, 1.4],
        [0, 19.0, -38.2, 2.3],
        [0, 16.0, -38.2, 2.5],
        [0, 14.0, -38.2, 1.3],
      ],
      PALETTE.tailTuft,
    );
  });

  // 5. Lower Neck (`neck_0`) with Full Hanging Dewlap
  const neck0Plug = loftSocketPlug(neckProfile, 32, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 47, 32], [-13, 28, 23], [13, 61, 44], (draw) => {
    draw.loft(neckProfile, 31, 42, shadeCattleCoat);
    neck0Plug.draw(draw.loft, PALETTE.coatDeep);
    draw.rod(
      [
        [0, 34.0, 32.0, 3.6 + (broadMuzzle ? 0.5 : 0)],
        [0, 30.8, 37.5, 3.2 + (broadMuzzle ? 0.5 : 0)],
        [0, 32.8, 42.5, 2.8],
      ],
      PALETTE.dewlapWarm,
    );
  });

  // 6. Upper Neck (`neck_1`)
  const neck1Plug = loftSocketPlug(neckProfile, 41, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 48, 41], [-12, 32, 33], [12, 62, 53], (draw) => {
    draw.loft(neckProfile, 40, 52, shadeCattleCoat);
    neck1Plug.draw(draw.loft, PALETTE.coatRusset);
    draw.rod(
      [
        [0, 35.6, 41.5, 2.8],
        [0, 37.4, 48.0, 2.3],
      ],
      PALETTE.dewlapWarm,
    );
  });

  // 7. Pasture Cattle Head with Forehead Blaze, Moist Muzzle, and Calm Dark Eyes
  const headPlug = loftSocketPlug(headProfile, 48, -1, 0.42, 2);
  sculptMatBone(model, 'head', 'neck_1', [0, 49, 48], [-25, 35, 39], [25, 71, 76], (draw) => {
    const isOralCow = (c) => c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue || c === mouth.meta.throat;
    draw.loft(headProfile, 45, 74, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralCow(c) && (Math.abs(u) >= 0.68 || z >= 72 || depth <= 1.2)) return shadeCattleHead(x, y, z, v, u);
      return c;
    });
    headPlug.draw(draw.loft, PALETTE.coatRusset);
    mouth.dentition({ point: draw.point }, true);
    // Broad horn poll crest across top of brow
    draw.rod([[-7.5, 55.2, 50.0, 2.8], [7.5, 55.2, 50.0, 2.8]], PALETTE.coatCream);
    // Nostrils and calm bovine eyes (eye_cornea) with orbital rims (eyelid_skin)
    for (const s of [-1, 1]) {
      draw.point(s * 3, 44, 73, PALETTE.nostrilDark);
      draw.point(s * 3, 45, 73, PALETTE.nostrilDark);
      for (const dx of [8, 9, 10]) {
        for (let y = 51; y <= 54; y++) {
          for (let z = 57; z <= 59; z++) draw.clear(s * dx, y, z);
        }
      }
      for (let y = 51; y <= 54; y++) {
        for (let z = 57; z <= 59; z++) draw.point(s * 6, y, z, PALETTE.eyeDark);
      }
      for (const dx of [7, 8]) {
        for (let y = 51; y <= 52; y++) {
          for (let z = 57; z <= 59; z++) {
            const col = (y === 52 && z === 59 && dx === 8) ? 0xf5efe6 : (y === 52 && z === 58 ? PALETTE.eyeDark : PALETTE.eyeWarm);
            draw.point(s * dx, y, z, col, 'eye_cornea');
          }
        }
      }
      for (const dx of [7, 8]) {
        for (let y = 53; y <= 54; y++) {
          for (let z = 57; z <= 59; z++) draw.point(s * dx, y, z, PALETTE.coatDeep, 'eyelid_skin');
        }
      }
      for (let z = 57; z <= 59; z++) draw.point(s * 9, 55, z, PALETTE.coatDeep);
    }
    // Curved ivory-to-dark-tip horns fused to skull poll (saves 2 draw calls without altering silhouette)
    sculptCattleHorn(draw, -1);
    sculptCattleHorn(draw, 1);
  });

  // 8. Articulated Lower Ruminant Jaw with Condyle Plug and Recessed Tongue Trough
  sculptMatBone(model, 'jaw', 'head', hinge, [-10, 35, 50], [10, 50, 74], (draw) => {
    const isOralCowJaw = (c) => c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue || c === mouth.meta.throat;
    draw.loft(headProfile, 53, 73, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralCowJaw(c) && (Math.abs(u) >= 0.68 || z >= 72 || depth <= 1.2)) return shadeCattleHead(x, y, z, v, u);
      return c;
    });
    mouth.dentition({ point: draw.point }, false);
    // Strictly interior recessed tongue trough (z=61..70) enclosed by outer muzzle, cheeks & chin
    for (let z = 61; z <= 70; z++) {
      const ly = Math.round(45.8 - Math.max(0, z - 54) * 0.09);
      draw.point(-3, ly, z, PALETTE.muzzleSoft);
      draw.point(3, ly, z, PALETTE.muzzleSoft);
      for (let x = -2; x <= 2; x++) {
        const floorY = x === 0 ? ly - 4 : (Math.abs(x) === 1 ? ly - 3 : ly - 1);
        for (let y = ly + 1; y > floorY; y--) draw.clear(x, y, z);
        draw.point(x, floorY, z, PALETTE.tongue);
        draw.point(x, floorY - 1, z, PALETTE.coatCream);
      }
    }
  });

  // 11 & 12. Wide Drooping Bovine Ears (`ear_L`, `ear_R`)
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -20 : 5;
    const xHi = s < 0 ? -5 : 20;
    part(name, 'head', [s * 8, 52, 49], [xLo, 45, 45], [xHi, 56, 53], (draw) => {
      draw.rod(
        [
          [s * 8.0, 52.0, 49.0, 2.3],
          [s * 12.8, 50.8, 48.6, 2.7],
          [s * 17.0, 49.0, 48.2, 2.1],
          [s * 18.8, 47.8, 48.0, 1.3],
        ],
        PALETTE.coatOchre,
      );
      draw.rod(
        [
          [s * 11.0, 51.0, 50.0, 1.4],
          [s * 15.2, 49.6, 49.6, 1.2],
        ],
        PALETTE.earInner,
      );
    });
  }

  // 13-18. Sturdy Forelegs: Upper -> Lower Shin (y >= 7) -> Cloven Hoof (y = 0)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 12;
    const cz = 18;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'torso', [cx, 44, cz], [cx - 7, 21, cz - 7], [cx + 7, 52, cz + 7], (draw) => {
      draw.rod(
        [
          [cx - s * 1.8, 47.0, cz, 6.2],
          [cx, 38.0, cz + 0.4, 5.2],
          [cx, 30.0, cz - 0.2, 4.4],
          [cx, 23.4, cz, 3.8],
        ],
        PALETTE.coatOchre,
      );
    });

    part(lowerName, upperName, [cx, 24, cz], [cx - 5, 7, cz - 5], [cx + 5, 27, cz + 5], (draw) => {
      draw.rod(
        [
          [cx, 25.0, cz, 3.8],
          [cx, 16.0, cz, 3.4],
          [cx, 8.2, cz, 3.2],
        ],
        PALETTE.coatRusset,
      );
    });

    part(hoofName, lowerName, [cx, 6, cz], [cx - 6, 0, cz - 5], [cx + 6, 9, cz + 7], (draw) => {
      sculptClovenHoof(draw, cx, cz);
    });
  }

  // 19-24. Sturdy Hindlegs: Haunch -> Hock/Shin (y >= 7) -> Cloven Hoof (y = 0)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 12;
    const hipZ = -20;
    const hockZ = -24;
    const hoofZ = -21;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'pelvis', [cx, 44, hipZ], [cx - 7, 22, hockZ - 6], [cx + 7, 52, hipZ + 7], (draw) => {
      draw.rod(
        [
          [cx - s * 1.8, 47.0, hipZ, 6.8],
          [cx, 38.5, hipZ + 0.4, 5.8],
          [cx, 31.0, hipZ - 1.5, 4.8],
          [cx, 24.4, hockZ, 4.0],
        ],
        PALETTE.coatOchre,
      );
    });

    part(lowerName, upperName, [cx, 25, hockZ], [cx - 5, 7, hockZ - 5], [cx + 5, 28, hoofZ + 5], (draw) => {
      draw.rod(
        [
          [cx, 26.0, hockZ + 0.4, 3.9],
          [cx, 16.5, hoofZ - 0.6, 3.5],
          [cx, 8.2, hoofZ, 3.2],
        ],
        PALETTE.coatRusset,
      );
    });

    part(hoofName, lowerName, [cx, 6, hoofZ], [cx - 6, 0, hoofZ - 5], [cx + 6, 9, hoofZ + 7], (draw) => {
      sculptClovenHoof(draw, cx, hoofZ);
    });
  }

  const handle = model.complete();
  handle.motionFit = motionFit;
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;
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

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.48, y: 0, z: -1.18 }),
  max: Object.freeze({ x: 0.48, y: 1.44, z: 1.18 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.52,
  height: 1.38,
  center: Object.freeze({ x: 0, y: 0.69, z: 0 }),
});

function _w7b_orig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '牧场黄牛',
    nameEn: 'Pasture Cattle',
    lore: '漫步于温带草场与农垦谷地的健硕牧场黄牛，暖赭赤褐皮毛配奶油白腹底与额斑，垂肉丰满、双角上弯、偶蹄稳重，常低头反刍啃草并轻甩长毛尾簇。',
    icon: `icon_${ITEM_ID}`,
    tags: ['fauna', 'large_beast', 'terrestrial', 'cattle', 'livestock', 'ungulate', 'pasture'],
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.34,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.fauna.${ITEM_ID}.name`,
  i18nLoreKey: `pack.fauna.${ITEM_ID}.lore`,
  name: '牧场黄牛',
  nameEn: 'Pasture Cattle',
  lore: '漫步于温带草场与农垦谷地的健硕牧场黄牛，暖赭赤褐皮毛配奶油白腹底与额斑，垂肉丰满、双角上弯、偶蹄稳重，常低头反刍啃草并轻甩长毛尾簇。',
  category: 'fauna',
  subCategory: 'livestock',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  creatureFamily: Object.freeze({
    version: 1,
    id: 'cattle',
    ranks: Object.freeze(['adult']),
    forms: Object.freeze(['base', 'broad_muzzle']),
  }),
  tags: Object.freeze([
    'fauna',
    'large_beast',
    'terrestrial',
    'cattle',
    'livestock',
    'ungulate',
    'pasture',
    'heavy',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  motionProfile,
  motionFit,
  availableActions,
  eyeProfile,
  eyeSockets,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.34,
    withersHeightM: 1.36,
    shoulderHeightM: 1.36,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
    eyeProfile,
    intelligenceTier,
    emergentActions,
  }),
  createInstance,
  buildVisual,
  build,
});

export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
