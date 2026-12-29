/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_frog.js
 * Session 5 Phase 2 - Wave P2F14 Seat neon03:
 * `c4_wildlife_frog` (packId: `pack_fauna_creature_families_wildlife`)
 * 芦岸青蛙 / Reedbank Frog.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Compact amphibian frog lofted continuously via `axialProfile` + `sculptor` +
 *   `loftSocketPlug` across the domed mossy-emerald mottled back with golden-ochre
 *   dorsolateral ridges, bronze tympanum discs, and broad rounded snout.
 * - Bulging golden-ringed dorsal eyes with horizontal amphibian pupils, articulated
 *   wide frog mouth/tongue via `oralSculpt` (`oral: mouth.meta`), and an inflatable
 *   cream-yellow vocal sac (`vocal_sac`) that pulses during croaking and calls.
 * - Splayed 3-segment forelegs (`leg_F{L,R}_upper -> lower -> foot_F{L,R}`) and
 *   powerful Z-folded multi-joint hind legs (`leg_B{L,R}_upper -> lower -> foot_B{L,R}`)
 *   with broad webbed hind toes strictly grounded at `y = 0` (`groundOffsetY = 0`)
 *   and `motionFit` (`preset: 'plantigrade'`, contacts `FL/FR/BL/BR`).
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
import { commitJoint } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "amphibian_frog",
  archetype: "digitigrade_predator",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.005,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#3a4a30",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.2,
      eyeGlowHex: "#e8c438",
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
        -0.04,
        0.035,
        0.02
      ],
      "max": [
        -0.015,
        0.06,
        0.04
      ]
    },
    "center": [
      -0.0275,
      0.0475,
      0.03
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.005,
    "pupilShape": "Round",
    "irisHex": "#d8b82e",
    "eyelidHex": "#467a34",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d8b82e",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.02,
        0.035,
        0.02
      ],
      "max": [
        0.045,
        0.06,
        0.04
      ]
    },
    "center": [
      0.0325,
      0.0475,
      0.03
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.005,
    "pupilShape": "Round",
    "irisHex": "#d8b82e",
    "eyelidHex": "#467a34",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d8b82e",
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


export const ASSET_ID = 'c4_wildlife_frog';
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
const VOXEL_SIZE = 0.005; // 5mm per voxel (~0.12m tall at eye domes, ~0.21m long)

/* ============================================================================
 * 1. Coherent Reedbank Amphibian Skin & Anatomy Palettes
 * ========================================================================== */

const SKIN_MOSS = paint('fur', 0x4c8a3a);
const SKIN_EMERALD = paint('fur', 0x5fa644);
const SKIN_SPOT_DARK = paint('fur', 0x264820);
const SKIN_RIDGE_GOLD = paint('fur', 0xa69c3e);
const SKIN_BELLY = paint('fur', 0xe6e4b8);
const SAC_CREAM = paint('fur', 0xf2eca6);
const WEB_OLIVE = paint('fur', 0x7a9644);
const TYMPANUM_BRONZE = 0x7c5a2c;
const EYE_GOLD = 0xe8b824;
const EYE_PUPIL = 0x121410;

const ORAL_GUM = 0xb85e6c;
const ORAL_PALATE = 0xce7280;
const ORAL_TONGUE = 0xe27888;

/* ============================================================================
 * 2. Amphibian Motion Profile, Plantigrade Contact Fit & Action Repertoire
 * ========================================================================== */

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.20,
  moodTint: Object.freeze([0.85, 0.72, 0.18]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.04, 0.035, 0.01]),
      max: Object.freeze([-0.015, 0.06, 0.04]),
    }),
    center: Object.freeze([-0.0275, 0.0475, 0.03]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.005,
    pupilShape: 'Round',
    irisHex: 0xd8b82e,
    eyelidHex: 0x467a34,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.02, 0.035, 0.01]),
      max: Object.freeze([0.045, 0.06, 0.04]),
    }),
    center: Object.freeze([0.0325, 0.0475, 0.03]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.005,
    pupilShape: 'Round',
    irisHex: 0xd8b82e,
    eyelidHex: 0x467a34,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;
export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.56,
  sway: 0.048,
  lateral: 0.016,
  counter: 0.05,
  tailLag: 0.2,
  crestLag: 0.22,
  breathHz: 1.15,
  breath: 0.018,
  curiosity: 0.24,
  anatomicalPreset: 'canid',
  bendSign: 1,
  attackStyle: 'tongue_snap',
  intelligenceTier: 'Low',
  windup: 0.18,
  strike: 0.1,
  recovery: 0.26,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'graze',
  'prowl',
  'swim',
  'dive',
  'surface',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// All four frog feet pivots sit at y = 2 voxels, pads strictly resting at y = 0 (-2 * 0.005 = -0.01m)
const SOLE_Y_M = Number((-2 * VOXEL_SIZE).toFixed(5));
const FRONT_SOLE_Z_M = Number((3 * VOXEL_SIZE).toFixed(5));
const HIND_SOLE_Z_M = Number((6 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, SOLE_Y_M, FRONT_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, SOLE_Y_M, FRONT_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([0, SOLE_Y_M, HIND_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([0, SOLE_Y_M, HIND_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-2.0 * VOXEL_SIZE).toFixed(5)), Number((12 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Domed Frog Axial Profile (Urostyle -> Sacral Hump -> Snout)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-18, 9.0, 5.2, 4.4],
  [-12, 12.2, 10.6, 7.6],
  [-2, 13.5, 11.8, 8.2],
  [7, 13.2, 11.0, 7.8],
  [13, 12.5, 10.2, 6.8],
  [19, 11.4, 8.6, 5.4],
  [24, 10.2, 5.2, 3.6],
]);

const MOUTH_LIP = (z) => 10.0 - Math.max(0, (z - 13) * 0.04);

function shadeFrogSkin(x, y, z, v, u) {
  // Cream-yellow amphibian belly & throat
  if (v < -0.28) return SKIN_BELLY(x, y, z);
  // Golden-ochre dorsolateral ridges running along both upper flanks
  if (v > 0.35 && Math.abs(u) > 0.45 && Math.abs(u) < 0.64 && z >= -14 && z <= 14) {
    return SKIN_RIDGE_GOLD(x, y, z);
  }
  // Mottled dark olive spots across domed emerald/moss back
  const mottle = Math.sin(x * 0.65 + z * 0.48) + Math.cos(x * 0.42 - z * 0.72);
  if (v > 0.15 && mottle > 0.85) return SKIN_SPOT_DARK(x, y, z);
  if (v > 0.1 && mottle < -0.55) return SKIN_EMERALD(x, y, z);
  return SKIN_MOSS(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Amphibian Limbs & Webbed Frog Feet)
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
    draw.point(xOuter, ey + 2, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xInner, ey + 2, ez + dz, eyelidHex, 'eyelid_skin');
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

function fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn, matFn = null) {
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
            if (col != null) {
              const mk = typeof matFn === 'function' ? matFn(px, py, pz, t) : matFn;
              if (mk != null) point(px, py, pz, col, mk);
              else point(px, py, pz, col);
            }
          }
        }
      }
    }
  }
}

function fillWebbedFrogFoot(point, heelX, heelZ, toes, drawWebbing) {
  // Heel pad strictly at y = 0..1
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      point(heelX + dx, 0, heelZ + dz, SKIN_MOSS(heelX + dx, 0, heelZ + dz));
      point(heelX + dx, 1, heelZ + dz, SKIN_MOSS(heelX + dx, 1, heelZ + dz));
    }
  }
  // Draw each toe ray
  const toePts = [];
  for (const [tx, tz] of toes) {
    const pts = [];
    const steps = Math.max(6, Math.ceil(Math.hypot(tx - heelX, tz - heelZ) * 1.3));
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = Math.round(heelX + (tx - heelX) * t);
      const pz = Math.round(heelZ + (tz - heelZ) * t);
      point(px, 0, pz, t > 0.8 ? SKIN_RIDGE_GOLD(px, 0, pz) : SKIN_EMERALD(px, 0, pz));
      if (t < 0.72) point(px, 1, pz, SKIN_MOSS(px, 1, pz));
      pts.push([px, pz]);
    }
    toePts.push(pts);
  }
  // Connect adjacent toes with broad webbed membrane at y = 0
  if (drawWebbing) {
    for (let i = 0; i < toePts.length - 1; i += 1) {
      const a = toePts[i];
      const b = toePts[i + 1];
      const n = Math.min(a.length, b.length);
      for (let j = 2; j < Math.floor(n * 0.85); j += 1) {
        const [ax, az] = a[j];
        const [bx, bz] = b[j];
        const span = Math.max(2, Math.ceil(Math.hypot(bx - ax, bz - az) * 1.4));
        for (let k = 1; k < span; k += 1) {
          const u = k / span;
          const wx = Math.round(ax + (bx - ax) * u);
          const wz = Math.round(az + (bz - az) * u);
          point(wx, 0, wz, WEB_OLIVE(wx, 0, wz));
        }
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Reedbank Frog Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 9.6, 13],
    lip: MOUTH_LIP,
    tip: 23,
    skin: shadeFrogSkin,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  const torsoToHeadPlug = loftSocketPlug(BODY_PROFILE, 12, 1, 0.24, 2);
  const headToTorsoPlug = loftSocketPlug(BODY_PROFILE, 12, -1, 0.24, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 16, tip: 22 },
    solve(n, t, clip) {
      const isHop = clip === 'hop' || clip === 'run' || clip === 'attack_pounce';
      if (n.name === 'torso' && isHop) {
        const arc = Math.max(0, Math.sin(t * 7.5));
        n.position.y += arc * 0.04;
        n.rotation.x -= 0.24 * Math.sin(t * 7.5);
      }
    },
  });


  // I6-W13: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w13OrigBone = builder.bone;
  const _w13EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
  builder.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w13OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = 'skin_living';
    return _w13OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
    });
  };

  const add = sculptor(builder);

  // 1. Torso: Domed Mottled Emerald-Moss Back with Golden Dorsolateral Ridges
  add('torso', 'root', [0, 11, -2], [-14, 4, -20], [14, 23, 18], ({ loft }) => {
    loft(BODY_PROFILE, -18, 12, shadeFrogSkin);
    torsoToHeadPlug.draw(loft, SKIN_MOSS);
  });

  // 2. Head: Broad Amphibian Snout, Bulging Golden Dorsal Eyes & Tympanum Discs
  sculptMatBone(builder, 'head', 'torso', [0, 12, 12], [-12, 6, 6], [12, 24, 25], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 12, 24, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return shadeFrogSkin(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition({ point }, true);
    headToTorsoPlug.draw(loft, SKIN_MOSS);

    // Bulging dorsal frog eye turrets + bronze tympanum eardrums
    for (const sx of [-1, 1]) {
      const ex = sx * 6;
      // Eye dome perched atop cranium (y = 17..23, z = 14..19)
      fillTaperedLimb(
        point,
        ex, 18, 16, ex, 21, 17, 2.7, 2.3,
        (x, y, z) => {
          if (y >= 19 && Math.abs(x - ex) >= 1 && z >= 16) return EYE_GOLD;
          return SKIN_EMERALD(x, y, z);
        },
        (x, y, z) => {
          if (y >= 19 && Math.abs(x - ex) >= 1 && z >= 16) return 'eye_cornea';
          return y >= 19 ? 'eyelid_skin' : null;
        },
      );
      // Horizontal amphibian pupil slit
      point(ex + sx * 2, 20, 17, EYE_PUPIL, 'eye_cornea');
      point(ex + sx * 2, 20, 18, EYE_PUPIL, 'eye_cornea');
      point(ex + sx * 2, 21, 17, EYE_GOLD, 'eye_cornea');
      point(ex + sx * 2, 19, 17, EYE_GOLD, 'eye_cornea');

      // Bronze tympanum disc behind each eye
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          if (Math.abs(dy) + Math.abs(dz) <= 1) {
            point(sx * 9, 13 + dy, 12 + dz, TYMPANUM_BRONZE);
          }
        }
      }
    }
    // Interior-only sealed throat bulkhead at z = 13 wrapped in moss frog skin
    for (let x = -2; x <= 2; x += 1) {
      for (let y = 7; y <= 11; y += 1) point(x, y, 13, mouth.meta.throat);
      point(x, 6, 13, SKIN_MOSS(x, 6, 13));
    }
    for (let y = 7; y <= 11; y += 1) {
      for (const sx of [-3, 3]) point(sx, y, 13, SKIN_MOSS(sx, y, 13));
    }
    // Interior-only vaulted upper palate (z = 18..19) strictly at x = 0 beneath emerald snout
    for (let z = 18; z <= 19; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 12 : 10;
        for (let y = 6; y < roofY; y += 1) clear(x, y, z);
        if (ax === 0) {
          point(0, roofY, z, ORAL_PALATE);
          point(0, roofY + 1, z, SKIN_EMERALD(0, roofY + 1, z));
        } else {
          for (let y = roofY; y <= 12; y += 1) point(x, y, z, SKIN_MOSS(x, y, z));
        }
      }
    }
    point(0, 12, 20, SKIN_EMERALD(0, 12, 20));
    for (let z = 18; z <= 22; z += 1) clear(0, 9, z);
  });

  // 3. Jaw: Wide Articulated Lower Frog Mouth & Snap Tongue
  sculptMatBone(builder, 'jaw', 'head', [0, 9, 13], [-10, 5, 11], [10, 12, 24], ({ point, clear, rod, loft }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    rod([[-3.446, 9.6, 13, 2.5], [3.446, 9.6, 13, 2.5]], SKIN_MOSS(0, 9, 13));
    loft(BODY_PROFILE, 13, 23, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeFrogSkin(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition({ point }, false);
    for (let z = 18; z <= 19; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const topY = ax <= 1 ? 7 : 9;
        for (let y = topY + 1; y <= 12; y += 1) clear(x, y, z);
        point(x, 6, z, SAC_CREAM(x, 6, z));
        if (ax === 0) {
          point(0, topY, z, ORAL_TONGUE);
        } else {
          for (let y = 7; y <= topY; y += 1) point(x, y, z, SKIN_MOSS(x, y, z));
        }
      }
    }
    point(0, 7, 20, SAC_CREAM(0, 7, 20));
  });

  // 4. Inflatable Cream-Yellow Vocal Sac (`vocal_sac` under throat, upper-rear pivot for outward inflation)
  add('vocal_sac', 'jaw', [0, 7, 14], [-6, 3, 11], [6, 9, 20], ({ point }) => {
    fillTaperedLimb(point, 0, 6, 14, 0, 6, 17, 3.6, 3.2, (x, y, z) =>
      SAC_CREAM(x, y, z),
    );
  });

  // 4b. Elastic Voxel Tongue parented to head (strictly inside closed mouth along +Z, retracted at rest)
  add('tongue', 'head', [0, 9, 14], [-3, 8, 14], [3, 11, 21], ({ point }) => {
    for (let z = 14; z <= 20; z += 1) {
      const isTip = z >= 19;
      const halfW = z === 19 ? 2 : 1;
      for (let y = 9; y <= 10; y += 1) {
        for (let x = -halfW; x <= halfW; x += 1) {
          const col = isTip ? 0xff829c : ((x + z) & 1) === 0 ? 0xd94b6a : 0xe85f7e;
          point(x, y, z, col);
        }
      }
    }
  });

  // 5. Splayed 3-Segment Forelegs (`leg_FL/FR_upper -> lower -> foot_FL/FR`)
  for (const [sideName, sx] of [
    ['FL', -1],
    ['FR', 1],
  ]) {
    const shX = sx * 10;
    const elX = sx * 12;
    const wrX = sx * 10;
    add(
      `leg_${sideName}_upper`,
      'torso',
      [shX, 11, 8],
      [Math.min(shX, elX) - 3, 4, 3],
      [Math.max(shX, elX) + 3, 14, 12],
      ({ point }) => {
        fillTaperedLimb(point, shX, 11, 8, elX, 6, 6, 2.6, 2.0, (x, y, z) =>
          SKIN_MOSS(x, y, z),
        );
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [elX, 6, 6],
      [Math.min(elX, wrX) - 3, 1, 4],
      [Math.max(elX, wrX) + 3, 8, 12],
      ({ point }) => {
        fillTaperedLimb(point, elX, 6, 6, wrX, 2, 10, 1.9, 1.4, (x, y, z) =>
          SKIN_EMERALD(x, y, z),
        );
      },
    );

    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [wrX, 2, 10],
      [wrX - 6, 0, 8],
      [wrX + 6, 3, 17],
      ({ point }) => {
        const frontToes = [
          [wrX - sx * 3, 14],
          [wrX - sx * 1, 16],
          [wrX + sx * 2, 16],
          [wrX + sx * 4, 13],
        ];
        fillWebbedFrogFoot(point, wrX, 10, frontToes, false);
      },
    );
  }

  // 6. Powerful Z-Folded Hindlegs with Webbed Toes (`leg_BL/BR_upper -> lower -> foot_BL/BR`)
  for (const [sideName, sx] of [
    ['BL', -1],
    ['BR', 1],
  ]) {
    const hipX = sx * 9;
    const kneeX = sx * 16;
    const heelX = sx * 13;

    add(
      `leg_${sideName}_upper`,
      'torso',
      [hipX, 9, -13],
      [Math.min(hipX, kneeX) - 4, 5, -17],
      [Math.max(hipX, kneeX) + 4, 15, 0],
      ({ point }) => {
        // Thick banded jumping frog thigh sweeping outward-forward to knee
        fillTaperedLimb(point, hipX, 9, -13, kneeX, 10, -4, 3.6, 2.7, (x, y, z, t) =>
          Math.floor(t * 4) % 2 === 0 ? SKIN_MOSS(x, y, z) : SKIN_SPOT_DARK(x, y, z),
        );
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [kneeX, 10, -4],
      [Math.min(kneeX, heelX) - 4, 1, -17],
      [Math.max(kneeX, heelX) + 4, 13, -1],
      ({ point }) => {
        // Folded muscular calf sweeping sharply backward-down to ankle/heel
        fillTaperedLimb(point, kneeX, 10, -4, heelX, 2, -14, 2.5, 1.6, (x, y, z, t) =>
          t > 0.65 ? SKIN_EMERALD(x, y, z) : SKIN_MOSS(x, y, z),
        );
      },
    );

    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [heelX, 2, -14],
      [heelX - 7, 0, -16],
      [heelX + 7, 3, -1],
      ({ point }) => {
        // Broad webbed amphibian hind toes strictly resting on y = 0
        const hindToes = [
          [heelX - sx * 4, -5],
          [heelX - sx * 1, -2],
          [heelX + sx * 2, -3],
          [heelX + sx * 5, -7],
        ];
        fillWebbedFrogFoot(point, heelX, -14, hindToes, true);
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  if (handle.joints?.tongue) {
    handle.joints.tongue.scale = { x: 0.001, y: 0.001, z: 0.001 };
    if (handle.joints.tongue.object3D?.scale?.set) {
      handle.joints.tongue.object3D.scale.set(0.001, 0.001, 0.001);
    }
  }
  return wrapFrogHopGait(handle);
}

function toJointMap(src) {
  if (!Array.isArray(src)) return src;
  const map = Object.create(null);
  for (const j of src) map[j.name] = j;
  return map;
}

function applyFrogHopGait(joints, t, clip) {
  const key = typeof clip === 'string' ? clip : 'idle';
  if (key !== 'walk' && key !== 'run' && key !== 'prowl' && key !== 'backstep') return;
  const speed = key === 'run' ? 1.5 : key === 'prowl' ? 0.68 : key === 'backstep' ? -0.75 : 1.0;
  const amp = key === 'prowl' ? 0.6 : key === 'run' ? 1.18 : 1.0;
  const phi = t * Math.PI * 2 * MOTION_PROFILE.strideHz * speed + 4.65;
  const u = 0.5 + 0.5 * Math.sin(phi);
  const arc = Math.sin(u * Math.PI);
  const touched = [];
  const touch = (name) => {
    const j = joints[name];
    if (j) touched.push(j);
    return j;
  };
  const torso = touch('torso');
  if (torso) {
    torso.position.y = torso.pivotLocal.y + (0.002 + 0.052 * Math.pow(u, 1.05)) * amp;
    torso.rotation.x = (-0.34 * arc + 0.14 * u * u) * amp;
    torso.rotation.y = 0;
    torso.rotation.z = 0;
  }
  const head = touch('head');
  if (head) head.rotation.x = (0.14 * arc - 0.08 * u * u) * amp;
  for (const [side, sx] of [['L', -1], ['R', 1]]) {
    const fu = touch(`leg_F${side}_upper`);
    const fl = touch(`leg_F${side}_lower`);
    const ff = touch(`foot_F${side}`);
    if (fu) {
      fu.rotation.x = (0.48 * arc - 0.58 * u * u) * amp;
      fu.rotation.y = 0;
      fu.rotation.z = sx * 0.22 * u * amp;
    }
    if (fl) {
      fl.rotation.x = (-0.42 * arc - 0.22 * u * u) * amp;
      fl.rotation.y = 0;
      fl.rotation.z = 0;
    }
    if (ff) {
      ff.rotation.x = (0.28 * arc + 0.30 * u * u) * amp;
      ff.rotation.y = 0;
      ff.rotation.z = 0;
    }
    const bu = touch(`leg_B${side}_upper`);
    const bl = touch(`leg_B${side}_lower`);
    const bf = touch(`foot_B${side}`);
    if (bu) {
      bu.rotation.x = -0.18 * u * amp;
      bu.rotation.y = sx * 0.96 * u * amp;
      bu.rotation.z = -sx * 0.16 * u * amp;
    }
    if (bl) {
      bl.rotation.x = 0.24 * u * amp;
      bl.rotation.y = -sx * 1.05 * u * amp;
      bl.rotation.z = 0;
    }
    if (bf) {
      bf.rotation.x = 0.32 * u * amp;
      bf.rotation.y = sx * 0.82 * u * amp;
      bf.rotation.z = 0;
    }
  }
  for (const j of touched) commitJoint(j);
}

function wrapFrogHopGait(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateFrog(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applyFrogHopGait(handle.joints, t, clip);
    return res;
  };
  handle.bindMotion = function bindFrogMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle.joints);
    driver.update = function updateFrog(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applyFrogHopGait(jmap, t, clip);
      return res;
    };
    return driver;
  };
  return handle;
}

/* ============================================================================
 * 6. Lazy Pack Entry & Standard Polymorphic Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.11, y: 0, z: -0.11 }),
  max: Object.freeze({ x: 0.11, y: 0.13, z: 0.13 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.1, y: 0, z: -0.1 }),
      max: Object.freeze({ x: 0.1, y: 0.12, z: 0.12 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-2.0 * VOXEL_SIZE).toFixed(5)), Number((12 * VOXEL_SIZE).toFixed(5))]),
  }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 80000,
  maxDrawCalls: 20,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c4_wildlife_frog',
  kind: 'creature_portrait',
  coatHex: 0x4c8a3a,
  eyeHex: 0xe8b824,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'quadruped',
  sizeTier: 'tiny_critter',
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
    name: '芦岸青蛙',
    nameEn: 'Reedbank Frog',
    lore: '紧凑敏捷的芦岸两栖青蛙，苔绿斑驳拱背配金褐背侧褶、高突金环大眼与可鼓胀奶黄声囊，强健折叠蹼足后腿蓄势跃水捕虫。',
    icon: ICON_RECIPE.recipeId,
    tags: ['fauna', 'wildlife', 'frog', 'amphibian', 'wetland', 'quadruped'],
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
  name: '芦岸青蛙',
  nameEn: 'Reedbank Frog',
  lore: '紧凑敏捷的芦岸两栖青蛙，苔绿斑驳拱背配金褐背侧褶、高突金环大眼与可鼓胀奶黄声囊，强健折叠蹼足后腿蓄势跃水捕虫。',
  category: 'fauna',
  subCategory: 'amphibian',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  creatureFamily: Object.freeze({
    version: 1,
    id: 'frog',
    ranks: Object.freeze(['adult', 'young']),
    forms: Object.freeze(['base', 'broad_web']),
  }),
  tags: Object.freeze([
    'fauna',
    'wildlife',
    'frog',
    'amphibian',
    'wetland',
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
