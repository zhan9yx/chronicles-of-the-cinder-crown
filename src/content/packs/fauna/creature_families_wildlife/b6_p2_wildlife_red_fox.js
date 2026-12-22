/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_red_fox.js
 * Session 5 Phase 2 - Wave P2F15 Seat neon03:
 * `c4_wildlife_red_fox` (packId: `pack_fauna_creature_families_wildlife`)
 * 林缘赤狐 / Red Fox.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Sleek, agile canid red fox lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` from the lush 2-segment white-tipped brush tail
 *   (`tail_1 -> tail_2`) through the lithe waist, deep narrow chest with cream-white
 *   ruff, alert neck, triangular white-cheeked head, and sharp tapering muzzle.
 * - Authentic red fox markings: rich russet-orange and burnt-sienna dorsal coat,
 *   crisp white cheeks, throat bib, belly, and brush tail tip, pointed jet-black-backed
 *   ears (`ear_L`, `ear_R`), golden-amber slit-pupil eyes, and signature dark charcoal
 *   lower leg stockings.
 * - Sharp biting canid mouth carved via `oralSculpt` with articulated `jaw` hinge
 *   and slender canines (`oral: mouth.meta`).
 * - Four slender 3-segment canid legs (`leg_{FL,FR,BL,BR}_upper -> lower -> paw_{FL,FR,BL,BR}`)
 *   strictly grounded at `y = 0` (`groundOffsetY = 0`) with calibrated `motionFit`
 *   (`preset: 'canid'`, `contacts: FL/FR/BL/BR`).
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
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.011,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4a3a2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f2b434",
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
        -0.055,
        0,
        0.044
      ],
      "max": [
        -0.022,
        0.066,
        0.077
      ]
    },
    "center": [
      -0.0385,
      0.033,
      0.0605
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.011,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e49d28",
    "eyelidHex": "#9e4820",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e49d28",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.033,
        0,
        0.044
      ],
      "max": [
        0.066,
        0.066,
        0.077
      ]
    },
    "center": [
      0.0495,
      0.033,
      0.0605
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.011,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e49d28",
    "eyelidHex": "#9e4820",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e49d28",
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


export const ASSET_ID = 'c4_wildlife_red_fox';
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
const VOXEL_SIZE = 0.011; // 1.1cm per voxel (~0.57m tall at ear tips, ~1.06m nose-to-tail)

/* ============================================================================
 * 1. Coherent Red Fox Coat & Anatomy Palettes
 * ========================================================================== */

const FUR_RUSSET = paint('fur', 0xc45624);
const FUR_SIENNA = paint('fur', 0x9e3d18);
const FUR_BRIGHT = paint('fur', 0xd96e32);
const FUR_WHITE = paint('fur', 0xf2ece0);
const FUR_CREAM = paint('fur', 0xe6dac4);
const FUR_SOCK_BLACK = paint('fur', 0x1e1d20);
const FUR_SOCK_DARK = paint('fur', 0x332d2b);
const CLAW_DARK = paint('ashlar', 0x181618);
const NOSE_BLACK = 0x151417;
const EYE_AMBER = 0xe8a428;
const EYE_PUPIL = 0x18130e;
const FANG_WHITE = 0xf6f3ea;

const ORAL_GUM = 0xa8525e;
const ORAL_PALATE = 0xbe6470;
const ORAL_TONGUE = 0xd47480;

/* ============================================================================
 * 2. Canid Motion Profile, Contact Fit & Action Repertoire
 * ========================================================================== */

export const eyeProfile = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.48,
  moodTint: Object.freeze([0.92, 0.64, 0.16]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.055, 0, 0.044]),
      max: Object.freeze([-0.022, 0.066, 0.077]),
    }),
    center: Object.freeze([-0.0385, 0.033, 0.0605]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.011,
    pupilShape: 'VerticalSlit',
    irisHex: 0xe49d28,
    eyelidHex: 0x9e4820,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.033, 0, 0.044]),
      max: Object.freeze([0.066, 0.066, 0.077]),
    }),
    center: Object.freeze([0.0495, 0.033, 0.0605]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.011,
    pupilShape: 'VerticalSlit',
    irisHex: 0xe49d28,
    eyelidHex: 0x9e4820,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;
export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze([
  'doze',
  'sleep',
  'flee_panic',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'prowl',
  hearing: 'hound',
  strideHz: 2.05,
  sway: 0.042,
  lateral: 0.018,
  counter: 0.072,
  tailLag: 0.62,
  crestLag: 0.24,
  breathHz: 0.64,
  breath: 0.014,
  curiosity: 0.34,
  anatomicalPreset: 'canid',
  bendSign: 1,
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Low',
  windup: 0.26,
  strike: 0.15,
  recovery: 0.32,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'graze',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'attack_charge',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// All four canid paw pivots sit at y = 4 voxels, soles strictly at y = 0 (-4 * 0.011 = -0.044m)
const SOLE_Y_M = Number((-4 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((2 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-2.0 * VOXEL_SIZE).toFixed(5)), Number((15 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Sleek Red Fox Axial Profile (Rump -> Chest Ruff -> Sharp Snout)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-24, 24.5, 3.6, 3.8],
  [-17, 26.8, 7.6, 7.4],
  [-6, 26.0, 7.2, 6.8],
  [6, 25.8, 8.0, 8.2],
  [14, 27.8, 6.4, 6.8],
  [19, 32.8, 4.8, 5.0],
  [24, 35.8, 6.2, 5.8],
  [30, 34.4, 3.4, 3.4],
  [37, 33.4, 1.8, 1.9],
]);

const MOUTH_LIP = (z) => 32.6 - Math.max(0, (z - 26) * 0.04);

function shadeFoxCoat(x, y, z, v, u) {
  // Crisp white cheeks, upper lip sides, throat ruff, chest bib, and ventral belly
  if (z >= 21 && v < -0.05) return FUR_WHITE(x, y, z);
  if (z >= 4 && z < 21 && v < -0.22) return FUR_WHITE(x, y, z);
  if (v < -0.35) return FUR_CREAM(x, y, z);

  // Subtle dark tear-stripe / whisker line along the muzzle bridge
  if (z >= 28 && z <= 34 && Math.abs(u) > 0.65 && v >= -0.05 && v < 0.2) {
    return FUR_SOCK_DARK(x, y, z);
  }
  // Rich russet dorsal saddle with burnt-sienna spine shading and bright orange flanks
  const grain = Math.sin(x * 0.72 + z * 0.45);
  if (v > 0.35 && Math.abs(u) < 0.45) {
    return grain > 0.2 ? FUR_SIENNA(x, y, z) : FUR_RUSSET(x, y, z);
  }
  if (Math.abs(u) > 0.55) {
    return grain < -0.2 ? FUR_BRIGHT(x, y, z) : FUR_RUSSET(x, y, z);
  }
  return FUR_RUSSET(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Slender Fox Legs, Pointed Ears, Bushy Brush Tail)
 * ========================================================================== */

function fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.6));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= r * r) {
            const px = Math.round(cx + dx);
            const py = Math.round(cy + dy);
            const pz = Math.round(cz + dz);
            const col = shadeFn(px, py, pz, t);
            if (col != null) point(px, py, pz, col);
          }
        }
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Red Fox Rig Builder (Lazy)
 * ========================================================================== */


/* Option B in-place recessed eye socket sculptor (LOD0 + LOD1 resilient) */
function carveOptionBEyeSocket(draw, cfg) {
  const { s, ex, ey, ez, irisHex, pupilHex, glintHex, eyelidHex } = cfg;
  const backHex = 0x161214;
  const xOuter = s * ex;
  const xInner = s * Math.max(1, ex - 1);
  const xBack = s * Math.max(0, ex - 2);
  // 1. Clear outer eye recess 1 voxel inward
  if (typeof draw.clear === 'function') {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        draw.clear(xOuter, ey + dy, ez + dz);
      }
    }
  }
  // 2. Solid dark socket backing behind cornea
  for (let dy = -1; dy <= 2; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      draw.point(xBack, ey + dy, ez + dz, backHex);
    }
  }
  // 3. Layered eye_cornea (ID 30) 2x2x3 block for crisp LOD0 & LOD1 survival
  for (let dy = 0; dy <= 1; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const col = (dy === 1 && dz === 1) ? glintHex : (dy === 0 && dz === 0) ? pupilHex : irisHex;
      draw.point(xInner, ey + dy, ez + dz, col, 'eye_cornea');
      draw.point(xOuter, ey + dy, ez + dz, col, 'eye_cornea');
    }
  }
  // 4. Sculpted brow overhang + lower shutter rim (eyelid_skin ID 31, 2x2+ for LOD1 survival)
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let by = 2; by <= 3; by += 1) {
      draw.point(xOuter, ey + by, ez + dz, eyelidHex, 'eyelid_skin');
      draw.point(xInner, ey + by, ez + dz, eyelidHex, 'eyelid_skin');
    }
    draw.point(xOuter, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xInner, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
  }
}

function sculptMatBone(model, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
    const point = (x, y, z, color, matKey) => (
      matKey === undefined ? g.set(x - a, y - b, z - c, color) : g.set(x - a, y - b, z - c, color, matKey)
    );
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
    draw({ point, clear, rod, loft, grid: g });
  });
}

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 32.4, 26],
    lip: MOUTH_LIP,
    tip: 36,
    skin: shadeFoxCoat,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 15, 1, 0.26, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 15, -1, 0.26, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 22, 1, 0.26, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 22, -1, 0.26, 2);
  const tail1ToTorsoPlug = loftSocketPlug(BODY_PROFILE, -21, 1, 0.26, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      const isPounce = clip === 'attack_pounce' || clip === 'special';
      const isBite = clip === 'attack_bite' || clip === 'roar';

      if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name === 'ear_R' ? 1 : -1;
        n.rotation.y += s * 0.16 * Math.sin(t * 2.2 + (s > 0 ? 0 : 1.1));
        if (isPounce) n.rotation.x += 0.18;
      } else if (n.name === 'tail_1') {
        n.rotation.y += (isPounce ? 0.22 : 0.14) * Math.sin(t * 3.1);
      } else if (n.name === 'tail_2') {
        n.rotation.y += (isPounce ? 0.3 : 0.18) * Math.sin(t * 3.1 - 0.8);
      } else if (n.name === 'jaw' && isBite) {
        n.rotation.x += 0.42 * Math.max(0, Math.sin(t * 7.0));
      }
    },
  });

  const add = sculptor(builder);

  // 1. Torso: Sleek Russet Fox Body with Fluffy White Chest Ruff
  add('torso', 'root', [0, 26, -3], [-10, 15, -25], [10, 36, 20], ({ loft }) => {
    loft(BODY_PROFILE, -22, 15, shadeFoxCoat);
    torsoToNeckPlug.draw(loft, FUR_RUSSET);
  });

  // 2. Neck: Lithe Alert Fox Neck with Crisp White Throat Bib
  add('neck', 'torso', [0, 29, 15], [-8, 21, 10], [8, 41, 27], ({ loft }) => {
    loft(BODY_PROFILE, 15, 22, shadeFoxCoat);
    neckToTorsoPlug.draw(loft, FUR_RUSSET);
    neckToHeadPlug.draw(loft, FUR_RUSSET);
  });

  // 3. Head: Triangular White-Cheeked Fox Skull, Golden Eyes & Sharp Upper Muzzle
  sculptMatBone(builder, 'head', 'neck', [0, 35, 22], [-8, 29, 17], [8, 43, 39], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 22, 37, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === ORAL_PALATE || col === ORAL_GUM) {
        return shadeFoxCoat(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, FUR_RUSSET);

    // Sharp amber fox eyes (eye_cornea) with vertical slit pupils & orbital rims (eyelid_skin)
    for (const sx of [-1, 1]) {
      const ex = sx * 4;
      point(ex, 38, 27, FUR_SIENNA(ex, 38, 27), 'eyelid_skin');
      point(ex, 38, 28, FUR_SIENNA(ex, 38, 28), 'eyelid_skin');
      point(ex + sx, 38, 27, FUR_SIENNA(ex + sx, 38, 27), 'eyelid_skin');
      point(ex, 35, 28, FUR_WHITE(ex, 35, 28), 'eyelid_skin');
      point(ex + sx, 36, 27, FUR_WHITE(ex + sx, 36, 27), 'eyelid_skin');
      point(ex, 37, 27, EYE_AMBER, 'eye_cornea');
      point(ex + sx, 37, 27, EYE_AMBER, 'eye_cornea');
      point(ex, 37, 28, EYE_PUPIL, 'eye_cornea');
      point(ex, 36, 28, EYE_PUPIL, 'eye_cornea');
    }

    // Glossy black pointed fox nose & slender upper canines
    for (let dx = -1; dx <= 1; dx += 1) {
      point(dx, 34, 37, NOSE_BLACK);
    }
    point(0, 33, 38, NOSE_BLACK);
    point(-2, 32, 34, FANG_WHITE);
    point(2, 32, 34, FANG_WHITE);
  
    for (const s of [-1, 1]) {
      carveOptionBEyeSocket({ point, clear }, {
        s, ex: 4, ey: 37, ez: 27,
        irisHex: 0xe49d28, pupilHex: 0x141014,
        glintHex: 0xf8fbff, eyelidHex: 0x9e4820,
      });
    }
    // Interior-only throat bulkhead (z = 26..27) wrapped in exterior white/russet cheek & chin fur
    for (let z = 26; z <= 27; z += 1) {
      for (let x = -3; x <= 3; x += 1) point(x, 29, z, FUR_WHITE(x, 29, z));
      for (let y = 30; y <= 34; y += 1) {
        for (const sx of [-3, 3]) point(sx, y, z, FUR_WHITE(sx, y, z));
        for (let x = -2; x <= 2; x += 1) point(x, y, z, mouth.meta.throat);
      }
    }
    // Interior-only vaulted canid palate roof (z = 32..33) flanked by russet/white muzzle walls
    for (let z = 32; z <= 33; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 35 : 33;
        for (let y = 29; y < yRoof; y += 1) clear(x, y, z);
        if (ax === 2) {
          for (let y = 33; y <= 35; y += 1) point(x, y, z, FUR_RUSSET(x, y, z));
        } else {
          point(x, 35, z, ax === 0 ? ORAL_PALATE : FUR_RUSSET(x, 35, z));
          point(x, 36, z, FUR_RUSSET(x, 36, z));
        }
      }
    }
  });

  // 4. Jaw: Articulated Biting Lower Fox Jaw
  sculptMatBone(builder, 'jaw', 'head', [0, 32, 26], [-5, 28, 25], [5, 34, 36], ({ point, clear, rod, loft }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    rod([[-1.473, 32.4, 26, 1], [1.473, 32.4, 26, 1]], FUR_WHITE);
    loft(BODY_PROFILE, 26, 36, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === ORAL_TONGUE || col === ORAL_GUM) {
        return shadeFoxCoat(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition({ point }, false);
    point(-2, 33, 33, FANG_WHITE);
    point(2, 33, 33, FANG_WHITE);
    // Interior-only cupped lower canid tongue trough (z = 32..33) with solid white chin & closed front lower lip
    for (let z = 32; z <= 33; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 32 : 30;
        for (let y = yTop + 1; y <= 34; y += 1) clear(x, y, z);
        if (ax === 2) {
          for (let y = 29; y <= 32; y += 1) point(x, y, z, FUR_WHITE(x, y, z));
        } else {
          point(x, 29, z, FUR_WHITE(x, 29, z));
          point(x, 30, z, ax === 0 ? ORAL_TONGUE : FUR_WHITE(x, 30, z));
        }
      }
    }
    for (let z = 34; z <= 35; z += 1) {
      for (let x = -1; x <= 1; x += 1) {
        point(x, 30, z, FUR_WHITE(x, 30, z));
        point(x, 31, z, FUR_WHITE(x, 31, z));
      }
    }
  });

  // 5. Pointed Black-Backed Fox Ears (`ear_L`, `ear_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const bx = sx * 4;
    add(
      `ear_${sideName}`,
      'head',
      [bx, 40, 24],
      [bx - 4, 39, 20],
      [bx + 4, 53, 27],
      ({ point }) => {
        const steps = 14;
        for (let i = 0; i <= steps; i += 1) {
          const t = i / steps;
          const cy = 40 + t * 11.5;
          const cx = bx + sx * (t * 1.4);
          const cz = 24 - t * 1.5;
          const halfW = 2.6 * (1 - t * 0.78);
          const depthZ = 1.6 * (1 - t * 0.62);
          for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
            for (let dz = -Math.ceil(depthZ); dz <= Math.ceil(depthZ); dz += 1) {
              const nx = dx / Math.max(0.5, halfW);
              const nz = dz / Math.max(0.5, depthZ);
              if (nx * nx + nz * nz > 1.05) continue;
              const px = Math.round(cx + dx);
              const py = Math.round(cy);
              const pz = Math.round(cz + dz);
              // Iconic jet-black outer/rear ear backs, white inner ear tufts
              let col;
              if (t > 0.72 || dz < 0) {
                col = FUR_SOCK_BLACK(px, py, pz);
              } else if (dz > 0 && Math.abs(nx) < 0.65 && t < 0.68) {
                col = FUR_WHITE(px, py, pz);
              } else {
                col = FUR_RUSSET(px, py, pz);
              }
              point(px, py, pz, col);
            }
          }
        }
      },
    );
  }

  // 6. Bushy 2-Segment White-Tipped Brush Tail (`tail_1 -> tail_2`)
  add('tail_1', 'torso', [0, 25, -21], [-7, 15, -42], [7, 32, -16], ({ point, loft }) => {
    tail1ToTorsoPlug.draw(loft, FUR_RUSSET);
    fillTaperedLimb(point, 0, 25, -21, 0, 21, -40, 3.6, 5.2, (x, y, z) =>
      y < 20 ? FUR_BRIGHT(x, y, z) : FUR_RUSSET(x, y, z),
    );
  });

  add('tail_2', 'tail_1', [0, 21, -40], [-7, 12, -60], [7, 27, -37], ({ point }) => {
    fillTaperedLimb(point, 0, 21, -40, 0, 17, -58, 5.0, 1.8, (x, y, z, t) => {
      // Crisp snow-white brush tail tip
      if (t >= 0.48) return FUR_WHITE(x, y, z);
      if (t >= 0.36) return FUR_SIENNA(x, y, z);
      return FUR_RUSSET(x, y, z);
    });
  });

  // 7. Four Slender 3-Segment Canid Legs with Signature Black Stockings (`leg_* -> paw_*`)
  const legSpecs = [
    ['FL', -1, 10, 21, 10, 12, 9, 4, 11],
    ['FR', 1, 10, 21, 10, 12, 9, 4, 11],
    ['BL', -1, -15, 22, -15, 13, -18, 4, -15],
    ['BR', 1, -15, 22, -15, 13, -18, 4, -15],
  ];

  for (const [sideName, sx, hipZ, hipY, kneeZ, kneeY, ankZ, ankY, pawZ] of legSpecs) {
    const isFront = sideName.startsWith('F');
    const lx = sx * (isFront ? 6 : 7);

    add(
      `leg_${sideName}_upper`,
      'torso',
      [lx, hipY, hipZ],
      [lx - 4, kneeY - 2, Math.min(hipZ, kneeZ) - 5],
      [lx + 4, hipY + 5, Math.max(hipZ, kneeZ) + 5],
      ({ point }) => {
        fillTaperedLimb(
          point,
          lx,
          hipY + 1,
          hipZ,
          lx,
          kneeY,
          isFront ? hipZ - 1 : hipZ - 3,
          isFront ? 2.7 : 3.6,
          2.0,
          (x, y, z, t) => (t > 0.78 ? FUR_SOCK_DARK(x, y, z) : FUR_RUSSET(x, y, z)),
        );
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, kneeY, isFront ? hipZ - 1 : hipZ - 3],
      [lx - 3, ankY - 2, Math.min(ankZ, pawZ) - 4],
      [lx + 3, kneeY + 2, Math.max(ankZ, pawZ) + 4],
      ({ point }) => {
        // Signature jet-black lower fox stocking
        fillTaperedLimb(
          point,
          lx,
          kneeY,
          isFront ? hipZ - 1 : hipZ - 3,
          lx,
          ankY,
          pawZ,
          1.9,
          1.4,
          (x, y, z) => FUR_SOCK_BLACK(x, y, z),
        );
      },
    );

    add(
      `paw_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, ankY, pawZ],
      [lx - 3, 0, pawZ - 2],
      [lx + 3, ankY + 3, pawZ + 6],
      ({ point }) => {
        // Neat dark-furred canid paw pad resting strictly on y = 0 + ankle overlap sleeve for LOD1
        for (let y = 0; y <= 3; y += 1) {
          for (let z = pawZ - 1; z <= pawZ + 4; z += 1) {
            for (let dx = -2; dx <= 2; dx += 1) {
              if (Math.abs(dx) === 2 && (y >= 2 || z === pawZ + 4)) continue;
              const col =
                z === pawZ + 4 && y <= 1
                  ? CLAW_DARK(lx + dx, y, z)
                  : FUR_SOCK_BLACK(lx + dx, y, z);
              point(lx + dx, y, z, col);
            }
          }
        }
        for (let y = 3; y <= ankY + 2; y += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            for (let dz = -1; dz <= 1; dz += 1) {
              point(lx + dx, y, pawZ + dz, FUR_SOCK_BLACK(lx + dx, y, pawZ + dz));
            }
          }
        }
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy Pack Entry & Standard Polymorphic Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.14, y: 0, z: -0.66 }),
  max: Object.freeze({ x: 0.14, y: 0.58, z: 0.43 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.13, y: 0, z: -0.34 }),
      max: Object.freeze({ x: 0.13, y: 0.54, z: 0.4 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-2.0 * VOXEL_SIZE).toFixed(5)), Number((15 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail_tip: Object.freeze({ bone: 'tail_2', offset: Object.freeze([0, -0.044, -0.198]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 95000,
  maxDrawCalls: 24,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c4_wildlife_red_fox',
  kind: 'creature_portrait',
  coatHex: 0xc45624,
  eyeHex: 0xe8a428,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'quadruped',
  sizeTier: 'small_predator',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  animateStates: AVAILABLE_ACTIONS,
  eyeProfile,
  intelligenceTier,
  emergentActions,
});

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = build({
    ...ctx,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
  });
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

function _w7b_orig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '林缘赤狐',
    nameEn: 'Red Fox',
    lore: '机敏轻捷的林缘犬科赤狐，赤橙亮毛配雪白颊胸与蓬松白尖双段大尾，黑背尖耳与墨黑纤细四袜轻踏林地伺机扑猎。',
    icon: ICON_RECIPE.recipeId,
    tags: ['fauna', 'wildlife', 'fox', 'canid', 'predator', 'quadruped'],
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE,
    buildRigFn() {
      return build({
        lodLevel: 0,
        motionProfile: MOTION_PROFILE,
        availableActions: AVAILABLE_ACTIONS,
        motionFit: MOTION_FIT,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '林缘赤狐',
  nameEn: 'Red Fox',
  lore: '机敏轻捷的林缘犬科赤狐，赤橙亮毛配雪白颊胸与蓬松白尖双段大尾，黑背尖耳与墨黑纤细四袜轻踏林地伺机扑猎。',
  category: 'fauna',
  subCategory: 'canid',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  creatureFamily: Object.freeze({
    version: 1,
    id: 'red_fox',
    ranks: Object.freeze(['adult', 'young']),
    forms: Object.freeze(['base', 'brush_tail']),
  }),
  tags: Object.freeze([
    'fauna',
    'wildlife',
    'fox',
    'canid',
    'predator',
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
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  intelligenceTier,
  emergentActions,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
