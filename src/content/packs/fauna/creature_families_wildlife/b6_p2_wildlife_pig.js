/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_pig.js
 * S5 Phase 2 (Wave P2F15 / Seat neon02) standalone V3.2 fauna module:
 * `c4_wildlife_pig` (pack_fauna_creature_families_wildlife).
 *
 * Stout pasture pig V3.2 sculpt:
 * - Broad rounded barrel torso with warm pinkish-ochre spotted skin, plump
 *   hindquarters, short thick neck, and tight corkscrew curly tail (`tail_0`).
 * - Broad flat disc snout with distinct twin nostrils, forward-drooping ears
 *   (`ear_L`, `ear_R`), articulated rooting jaw via `oralSculpt`
 *   (`oral: mouth.meta`, supports `base` and `broad_snout` forms), and four
 *   cloven trotters (`hoof_{FL,FR,BL,BR}`) grounded flat at `y = 0`.
 * - Calibrated `motionFit` (`preset: 'heavy'`, four trotter contacts), dual
 *   LOD (`LOD0` / `LOD1`), and full pasture rooting/foraging animations.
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
        -0.128,
        0.016,
        0.112
      ],
      "max": [
        -0.096,
        0.048,
        0.16
      ]
    },
    "center": [
      -0.112,
      0.032,
      0.136
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#b88472",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.112,
        0.016,
        0.112
      ],
      "max": [
        0.144,
        0.048,
        0.16
      ]
    },
    "center": [
      0.128,
      0.032,
      0.136
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#b88472",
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


export const ITEM_ID = 'c4_wildlife_pig';
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE_M = 0.016;

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  attackStyle: 'tusk_gore',
  intelligenceTier: 'Low',
  eyeProfile: Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: false, nightGlow: 0.10, moodTint: Object.freeze([0.32, 0.22, 0.18]) }),
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'graze',
  strideHz: 1.56,
  breathHz: 0.36,
  breath: 0.008,
  sway: 0.056,
  counter: 0.078,
  curiosity: 0.18,
  tailLag: 0.38,
  crestLag: 0.22,
  windup: 0.48,
  strike: 0.20,
  recovery: 0.50,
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
  'attack_bite',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.10,
  moodTint: Object.freeze([0.32, 0.22, 0.18]),
});

export const intelligenceTier = 'Low';

export const emergentActions = Object.freeze([
  'doze',
  'sleep',
  'flee_panic',
]);

const _W7B_LEGACY_eyeSockets = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.128, 0.016, 0.112], max: [-0.096, 0.048, 0.16] }, center: [-0.112, 0.032, 0.136], facing: [-1, 0, 0], voxelSize: 0.016, pupilShape: 'HorizontalRect', irisHex: '#422a22', eyelidHex: '#b88472', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.112, 0.016, 0.112], max: [0.144, 0.048, 0.16] }, center: [0.128, 0.032, 0.136], facing: [1, 0, 0], voxelSize: 0.016, pupilShape: 'HorizontalRect', irisHex: '#422a22', eyelidHex: '#b88472', nocturnal: false },
]);


const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Cloven trotter pivots sit at y = 5 voxels (0.080m); soles rest flat at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const PALETTE = Object.freeze({
  skinPink: 0xdfb2a0,
  skinWarm: 0xd19c88,
  skinLight: 0xebc6b6,
  skinBelly: 0xe3bfb0,
  skinShade: 0xb88472,
  spotOchre: 0xb3744a,
  spotRusset: 0x8f5634,
  snoutDisc: 0xd98f88,
  snoutRim: 0xc27770,
  nostrilDark: 0x4a2626,
  earInner: 0xd99c94,
  eyeDark: 0x1a1412,
  eyeGlint: 0x5c4a42,
  hoofDark: 0x2d2622,
  hoofRim: 0x4a403a,
  mudDust: 0x7d6550,
  gum: 0x2e2420,
  palate: 0xc7777f,
  tongue: 0xde8b92,
});

function skinHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Stout broad pasture pig barrel trunk (-Z plump ham to +Z thick shoulder).
const trunkProfile = axialProfile([
  [-26, 28.0, 5.4, 5.6],
  [-22, 28.6, 11.4, 11.2],
  [-14, 28.6, 14.4, 13.6],
  [-3, 28.4, 15.2, 14.2],
  [8, 28.6, 14.8, 14.0],
  [17, 29.0, 12.8, 12.6],
  [23, 29.0, 10.2, 10.4],
]);

// Short thick pig neck with generous rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [10, 28.8, 10.6, 10.8],
  [16, 28.8, 10.4, 10.6],
  [22, 29.0, 9.8, 10.0],
  [28, 29.2, 9.4, 9.4],
]);

function makeHeadProfile(broadSnout) {
  const bs = broadSnout ? 1.2 : 0;
  return axialProfile([
    [16, 29.0, 9.0, 9.0],
    [22, 29.2, 9.4, 9.2],
    [27, 29.6, 10.2, 9.6],
    [32, 28.6, 8.6 + bs * 0.4, 8.2],
    [37, 27.2, 6.4 + bs * 0.7, 6.2],
    [42, 26.2, 4.8 + bs * 0.9, 4.6],
    [46, 25.8, 4.4 + bs * 1.0, 4.0],
  ]);
}

function shadePigSkin(x, y, z, v, u) {
  const n = skinHash(x + 9, y + 19, z + 31);
  // Subtle dusty mud along very bottom belly
  if (v < -0.78 && n > 0.58) return PALETTE.mudDust;
  if (v < -0.45) return n > 0.52 ? PALETTE.skinBelly : PALETTE.skinWarm;
  // Natural warm ochre-russet pasture pig saddle & rump spots
  const spot1 = (z + 8) * (z + 8) + (x - 5) * (x - 5) * 1.2;
  const spot2 = (z - 11) * (z - 11) + (x + 6) * (x + 6) * 1.1;
  if ((spot1 < 72 || spot2 < 58) && v > -0.15) {
    return n > 0.56 ? PALETTE.spotRusset : PALETTE.spotOchre;
  }
  if (v > 0.52 && Math.abs(u) < 0.50) return PALETTE.skinLight;
  if (v < -0.18) return PALETTE.skinShade;
  return n > 0.62 ? PALETTE.skinLight : PALETTE.skinPink;
}

function shadePigHead(x, y, z, v, u) {
  const n = skinHash(x + 5, y + 13, z + 23);
  // Flat pink disc snout at front tip
  if (z >= 45) return Math.abs(u) > 0.78 || Math.abs(v) > 0.78 ? PALETTE.snoutRim : PALETTE.snoutDisc;
  if (z >= 42) return PALETTE.snoutRim;
  // Small ochre ear-brow patch
  if (z >= 25 && z <= 33 && x > 2 && v > 0.25) {
    return n > 0.50 ? PALETTE.spotOchre : PALETTE.spotRusset;
  }
  if (v < -0.35) return PALETTE.skinWarm;
  return n > 0.58 ? PALETTE.skinLight : PALETTE.skinPink;
}

function sculptClovenTrotter(draw, cx, cz) {
  // Short stout pastern descending from ankle pivot y = 5 to cloven trotter at y = 0
  draw.rod(
    [
      [cx, 6.2, cz, 2.5],
      [cx, 3.6, cz + 0.4, 2.6],
    ],
    PALETTE.skinWarm,
  );
  for (const toeSide of [-1, 1]) {
    for (let y = 0; y <= 2; y++) {
      const xStart = toeSide < 0 ? -3 : 1;
      const xEnd = toeSide < 0 ? -1 : 3;
      const zMin = -2;
      const zMax = y === 0 ? 4 : 3;
      for (let dx = xStart; dx <= xEnd; dx++) {
        for (let dz = zMin; dz <= zMax; dz++) {
          if (Math.abs(dx) === 3 && (dz === zMin || dz === zMax)) continue;
          const c = y === 0 ? PALETTE.hoofDark : PALETTE.hoofRim;
          draw.point(cx + dx, y, cz + dz, c);
        }
      }
    }
  }
  for (let y = 1; y <= 2; y++) {
    draw.point(cx, y, cz - 2, PALETTE.hoofDark);
    draw.point(cx, y, cz - 1, PALETTE.hoofDark);
  }
  // Small rear dewclaws
  for (const s of [-1, 1]) {
    draw.point(cx + s, 3, cz - 2, PALETTE.hoofDark);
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
  const broadSnout = ctx.form === 'broad_snout';
  const headProfile = makeHeadProfile(broadSnout);
  const hinge = [0, 26, 33];
  const mouth = oralSculpt(headProfile, {
    hinge,
    lip: (z) => Math.round(26.4 - Math.max(0, z - 33) * 0.14),
    tip: 44,
    baleen: false,
    skin: shadePigHead,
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

  // 1. Plump Rounded Hindquarters / Pelvis
  part('pelvis', 'root', [0, 28, -13], [-17, 13, -28], [17, 45, 4], (draw) => {
    draw.loft(trunkProfile, -26, 2, shadePigSkin);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 8.5, 27.0, -15.0, 6.2],
          [s * 10.5, 24.0, -15.0, 4.8],
        ],
        PALETTE.skinPink,
      );
    }
  });

  // 2. Stout Broad Barrel Torso
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 28, -2], [-17, 13, -10], [17, 45, 25], (draw) => {
    draw.loft(trunkProfile, -2, 23, shadePigSkin);
    torsoPlug.draw(draw.loft, PALETTE.skinShade);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 8.5, 27.0, 12.0, 6.0],
          [s * 10.2, 24.0, 12.0, 4.6],
        ],
        PALETTE.skinPink,
      );
    }
  });

  // 3. Tight Corkscrew Curly Pig Tail (`tail_0`)
  part('tail_0', 'pelvis', [0, 30, -25], [-4, 26, -32], [4, 36, -24], (draw) => {
    draw.rod(
      [
        [0, 30.2, -25.0, 1.4],
        [0.6, 31.8, -27.4, 1.2],
        [1.4, 33.6, -29.0, 1.1],
        [0.4, 34.4, -27.6, 1.0],
        [-1.0, 32.8, -27.4, 0.95],
        [-0.6, 31.4, -29.2, 0.9],
        [0.8, 31.2, -30.4, 0.8],
      ],
      PALETTE.skinWarm,
    );
  });

  // 4. Short Thick Neck (`neck_0`)
  const neck0Plug = loftSocketPlug(neckProfile, 21, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 29, 21], [-12, 18, 13], [12, 40, 30], (draw) => {
    draw.loft(neckProfile, 19, 28, shadePigSkin);
    neck0Plug.draw(draw.loft, PALETTE.skinShade);
  });

  // 5. Broad Pig Head with Flat Disc Snout, Twin Nostrils, and Dark Eyes
  const headPlug = loftSocketPlug(headProfile, 26, -1, 0.42, 2);
  sculptMatBone(model, 'head', 'neck_0', [0, 29, 26], [-12, 19, 19], [12, 41, 49], (draw) => {
    const isOralPig = (c) => c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue || c === mouth.meta.throat;
    draw.loft(headProfile, 23, 46, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(26.4 - Math.max(0, z - 33) * 0.14);
      if (z >= 40 && z <= 41 && Math.abs(x) <= 2 && Math.abs(u) < 0.55) {
        if (Math.abs(x) <= 1) {
          if (y < lipZ + 3) return null;
          if (y === lipZ + 3) return PALETTE.palate;
        } else {
          if (y < lipZ) return null;
          if (y === lipZ) return shadePigHead(x, y, z, v, u);
        }
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralPig(c) && (Math.abs(u) >= 0.50 || z >= 43)) return shadePigHead(x, y, z, v, u);
      return c;
    });
    headPlug.draw(draw.loft, PALETTE.skinWarm);
    mouth.dentition({ point: draw.point }, true);
    // Flat disc snout rim protruding cleanly at z = 47 with twin dark oval nostrils
    const rx = broadSnout ? 5 : 4;
    const ry = 3;
    for (let dx = -rx; dx <= rx; dx++) {
      for (let dy = -ry; dy <= ry; dy++) {
        const u = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (u > 1.05) continue;
        const isEdge = u > 0.68;
        draw.point(dx, 26 + dy, 47, isEdge ? PALETTE.snoutRim : PALETTE.snoutDisc);
      }
    }
    for (const s of [-1, 1]) {
      // Twin dark nostrils on the flat snout disc
      draw.point(s * 2, 26, 47, PALETTE.nostrilDark);
      draw.point(s * 2, 27, 47, PALETTE.nostrilDark);
      // Option B Living Eyes at exact original coordinates
      for (const dx of [8, 9, 10]) {
        for (let y = 30; y <= 33; y++) {
          for (let z = 33; z <= 35; z++) draw.clear(s * dx, y, z);
        }
      }
      for (let y = 30; y <= 33; y++) {
        for (let z = 33; z <= 35; z++) draw.point(s * 6, y, z, PALETTE.eyeDark);
      }
      for (const dx of [7, 8]) {
        for (let y = 30; y <= 31; y++) {
          for (let z = 33; z <= 35; z++) {
            const col = (y === 31 && z === 35 && dx === 8) ? 0xf5efe6 : (y === 31 && z === 34 ? PALETTE.eyeDark : 0x422a22);
            draw.point(s * dx, y, z, col, 'eye_cornea');
          }
        }
      }
      for (const dx of [7, 8]) {
        for (let y = 32; y <= 33; y++) {
          for (let z = 33; z <= 35; z++) draw.point(s * dx, y, z, PALETTE.skinShade, 'eyelid_skin');
        }
      }
      for (let z = 33; z <= 35; z++) draw.point(s * 9, 34, z, PALETTE.skinShade);
    }
  });

  // 6. Articulated Lower Rooting Jaw with Condyle Plug and Tongue
  part('jaw', 'head', hinge, [-8, 19, 30], [8, 29, 46], (draw) => {
    const isOralPigJaw = (c) => c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue || c === mouth.meta.throat;
    draw.loft(headProfile, 32, 44, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(26.4 - Math.max(0, z - 33) * 0.14);
      if (y < lipZ && (Math.abs(u) >= 0.55 || z >= 43)) return shadePigHead(x, y, z, v, u);
      if (z >= 40 && z <= 41 && Math.abs(x) <= 2 && y < lipZ) {
        if (Math.abs(x) <= 1) {
          if (y > lipZ - 3) return null;
          if (y === lipZ - 3) return PALETTE.tongue;
          return shadePigHead(x, y, z, v, u);
        }
        return shadePigHead(x, y, z, v, u);
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralPigJaw(c) && (Math.abs(u) >= 0.50 || z >= 43)) return shadePigHead(x, y, z, v, u);
      return c;
    });
    for (let z = 40; z <= 41; z++) {
      const lipZ = Math.round(26.4 - Math.max(0, z - 33) * 0.14);
      for (let x = -1; x <= 1; x++) {
        draw.point(x, lipZ - 3, z, PALETTE.tongue);
        draw.point(x, lipZ - 4, z, PALETTE.skinWarm);
      }
      for (const s of [-2, 2]) {
        draw.point(s, lipZ - 1, z, PALETTE.skinWarm);
      }
    }
    mouth.dentition({ point: draw.point }, false);
  });

  // 7 & 8. Wide Forward-Drooping Pig Ears (`ear_L`, `ear_R`)
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -15 : 4;
    const xHi = s < 0 ? -4 : 15;
    part(name, 'head', [s * 7, 37, 29], [xLo, 31, 27], [xHi, 42, 39], (draw) => {
      draw.rod(
        [
          [s * 7.2, 37.2, 29.0, 2.2],
          [s * 10.6, 38.4, 31.8, 2.4],
          [s * 12.2, 36.4, 34.8, 2.1],
          [s * 11.4, 33.8, 37.2, 1.4],
        ],
        PALETTE.skinWarm,
      );
      draw.rod(
        [
          [s * 9.8, 36.8, 32.0, 1.2],
          [s * 11.0, 35.0, 35.0, 1.0],
        ],
        PALETTE.earInner,
      );
    });
  }

  // 9-14. Short Sturdy Forelegs: Upper -> Lower Shin (y >= 6) -> Cloven Trotter (y = 0)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 9;
    const cz = 12;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'torso', [cx, 24, cz], [cx - 6, 13, cz - 6], [cx + 6, 31, cz + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.4, 27.0, cz, 4.8],
          [cx, 20.5, cz + 0.3, 3.8],
          [cx, 15.2, cz, 3.1],
        ],
        PALETTE.skinPink,
      );
    });

    // Lower foreleg stops cleanly above ankle y >= 6 so distal bone never clips ground
    part(lowerName, upperName, [cx, 15, cz], [cx - 4, 6, cz - 4], [cx + 4, 17, cz + 4], (draw) => {
      draw.rod(
        [
          [cx, 16.0, cz, 3.0],
          [cx, 10.5, cz, 2.6],
          [cx, 7.0, cz, 2.5],
        ],
        PALETTE.skinWarm,
      );
    });

    part(hoofName, lowerName, [cx, 5, cz], [cx - 5, 0, cz - 4], [cx + 5, 8, cz + 6], (draw) => {
      sculptClovenTrotter(draw, cx, cz);
    });
  }

  // 15-20. Short Sturdy Hindlegs: Plump Ham -> Hock/Shin (y >= 6) -> Cloven Trotter (y = 0)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 9;
    const hipZ = -15;
    const hockZ = -18;
    const hoofZ = -16;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'pelvis', [cx, 24, hipZ], [cx - 6, 13, hockZ - 5], [cx + 6, 31, hipZ + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.4, 27.2, hipZ, 5.4],
          [cx, 21.0, hipZ - 0.6, 4.2],
          [cx, 15.4, hockZ, 3.2],
        ],
        PALETTE.skinPink,
      );
    });

    // Lower hindleg stops cleanly above fetlock y >= 6 so distal bone never clips ground
    part(lowerName, upperName, [cx, 15, hockZ], [cx - 4, 6, hockZ - 4], [cx + 4, 17, hoofZ + 4], (draw) => {
      draw.rod(
        [
          [cx, 16.0, hockZ + 0.3, 3.0],
          [cx, 10.8, hoofZ - 0.4, 2.6],
          [cx, 7.0, hoofZ, 2.5],
        ],
        PALETTE.skinWarm,
      );
    });

    part(hoofName, lowerName, [cx, 5, hoofZ], [cx - 5, 0, hoofZ - 4], [cx + 5, 8, hoofZ + 6], (draw) => {
      sculptClovenTrotter(draw, cx, hoofZ);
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
  min: Object.freeze({ x: -0.28, y: 0, z: -0.64 }),
  max: Object.freeze({ x: 0.28, y: 0.72, z: 0.64 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.32,
  height: 0.72,
  center: Object.freeze({ x: 0, y: 0.36, z: 0 }),
});

function _w7b_orig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '农舍家猪',
    nameEn: 'Pasture Pig',
    lore: '圆滚敦实的农舍草场家猪，暖粉肤色间缀有赭褐斑块，宽平圆盘拱鼻与前垂大耳相映成趣，小巧卷尾随步轻晃，常低头拱土寻食。',
    icon: `icon_${ITEM_ID}`,
    tags: ['fauna', 'medium_herd_predator', 'terrestrial', 'pig', 'livestock', 'ungulate'],
    rigCategory: 'quadruped',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.24,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.fauna.${ITEM_ID}.name`,
  i18nLoreKey: `pack.fauna.${ITEM_ID}.lore`,
  name: '农舍家猪',
  nameEn: 'Pasture Pig',
  lore: '圆滚敦实的农舍草场家猪，暖粉肤色间缀有赭褐斑块，宽平圆盘拱鼻与前垂大耳相映成趣，小巧卷尾随步轻晃，常低头拱土寻食。',
  category: 'fauna',
  subCategory: 'livestock',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  creatureFamily: Object.freeze({
    version: 1,
    id: 'pig',
    ranks: Object.freeze(['adult']),
    forms: Object.freeze(['base', 'broad_snout']),
  }),
  tags: Object.freeze([
    'fauna',
    'medium_herd_predator',
    'terrestrial',
    'pig',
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
  motionProfile,
  motionFit,
  availableActions,
  eyeProfile,
  eyeSockets,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.24,
    withersHeightM: 0.70,
    shoulderHeightM: 0.70,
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
