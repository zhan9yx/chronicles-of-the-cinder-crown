/**
 * @file src/content/packs/fauna/b6_p2_tidal_sand_crab.js
 * Session 5 Phase 2 - Wave P2F10 Seat neon03:
 * `c2_fauna_tidal_sand_crab` (packId: `pack_c2_fauna_natural_wildlife`)
 * 潮间沙蟹 / Tidal Sand Crab.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Broad flattened scalloped carapace continuously lofted via `axialProfile` +
 *   `sculptor` + `loftSocketPlug`, mottled in sandy-ochre, coral-terracotta, and
 *   pale cream ventral sternum with serrated anterolateral marginal teeth.
 * - Upright articulated eye stalks (`eye_L`, `eye_R`), multi-segment articulated
 *   pincer arms (`claw_L_arm -> claw_L_pincer`, `claw_R_arm -> claw_R_pincer`),
 *   and decapod walking legs on both flanks (`leg_L1..L4_upper/lower`,
 *   `leg_R1..R4_upper/lower`) with dactylus tips grounded strictly at `y = 0`.
 * - Crustacean maxilliped oral chamber carved via `oralSculpt` with articulated
 *   `jaw` mouthparts (`oral: mouth.meta`).
 * - Calibrated `motionFit` (`preset: 'heavy'`, `contacts: FL/FR/BL/BR` bound to
 *   the corner walking legs) and `crustacean_arachnid` sideways scuttling & pincer
 *   strike motion profile.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "crustacean_crab",
  archetype: "arachnid_multileg",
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
      eyelidHex: "#5a4438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#f2c852",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "eye_L",
    "bounds": {
      "min": [
        -0.015,
        0.04,
        0.005
      ],
      "max": [
        0.01,
        0.055,
        0.015
      ]
    },
    "center": [
      -0.0025,
      0.0475,
      0.01
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.005,
    "pupilShape": "Compound",
    "irisHex": "#f2c852",
    "eyelidHex": 14204564,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c852",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "eye_R",
    "bounds": {
      "min": [
        -0.005,
        0.04,
        0.005
      ],
      "max": [
        0.02,
        0.055,
        0.015
      ]
    },
    "center": [
      0.0075,
      0.0475,
      0.01
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.005,
    "pupilShape": "Compound",
    "irisHex": "#f2c852",
    "eyelidHex": 14204564,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c852",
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


export const ASSET_ID = 'c2_fauna_tidal_sand_crab';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VOXEL_SIZE = 0.005; // 5mm per voxel (~0.15m tall, ~0.41m wide across splayed legs)

/* ============================================================================
 * 1. Coherent Sandy-Ochre, Terracotta-Coral & Cream Chitin Palettes
 * ========================================================================== */

const SHELL_OCHRE = paint('scale', 0xc99a63);
const SHELL_CORAL = paint('scale', 0xc45e41);
const SHELL_RUST = paint('scale', 0x8f3e2b);
const SHELL_SAND = paint('plaster', 0xdec49b);
const STERNUM_CREAM = paint('plaster', 0xe8d9be);
const CLAW_TERRACOTTA = paint('scale', 0xd66842);
const CLAW_TIP = paint('ashlar', 0xf2e8d5);
const LEG_BAND = paint('scale', 0xa6633f);
const EYE_STALK = paint('plaster', 0xd4a674);
const EYE_CORNEA = 0x161418;
const EYE_GLINT = 0xeff5f8;

const ORAL_GUM = 0x9c5746;
const ORAL_PALATE = 0xb56b57;
const ORAL_TONGUE = 0xd18a71;

/* ============================================================================
 * 2. Crustacean Motion Profile, Contact Fit & Action Repertoire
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
  pupilShape: 'Compound',
  nocturnalDilate: 0.15,
  nightGlow: 0.1,
  moodTint: 'amber_chitin',
});
export const eyeProfile = EYE_PROFILE;

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'eye_L',
    bounds: Object.freeze({
      min: Object.freeze([-0.015, 0.035, -0.005]),
      max: Object.freeze([0.01, 0.06, 0.02]),
    }),
    center: Object.freeze([-0.0025, 0.0475, 0.0125]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.005,
    pupilShape: 'Compound',
    irisHex: 0x181c22,
    eyelidHex: 0xd8be94,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'eye_R',
    bounds: Object.freeze({
      min: Object.freeze([-0.005, 0.035, -0.005]),
      max: Object.freeze([0.02, 0.06, 0.02]),
    }),
    center: Object.freeze([0.0075, 0.0475, 0.0125]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.005,
    pupilShape: 'Compound',
    irisHex: 0x181c22,
    eyelidHex: 0xd8be94,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  idle: 'forage',
  strideHz: 1.78,
  sway: 0.036,
  lateral: 0.038,
  counter: 0.06,
  tailLag: 0.3,
  crestLag: 0.2,
  breathHz: 0.72,
  breath: 0.01,
  curiosity: 0.28,
  windup: 0.32,
  strike: 0.16,
  recovery: 0.38,
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'heavy',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Corner walking legs (`leg_L1/R1_lower` and `leg_L4/R4_lower`) have knee pivots at y = 14 and dactyl tips at y = 0 (-14 * 0.005 = -0.07m)
const SOLE_Y_M = Number((-14 * VOXEL_SIZE).toFixed(5));
const TIP_OUT_X_M = Number((8 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower']),
      at: Object.freeze([-TIP_OUT_X_M, SOLE_Y_M, 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower']),
      at: Object.freeze([TIP_OUT_X_M, SOLE_Y_M, 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L4_upper', 'leg_L4_lower']),
      at: Object.freeze([-TIP_OUT_X_M, SOLE_Y_M, 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R4_upper', 'leg_R4_lower']),
      at: Object.freeze([TIP_OUT_X_M, SOLE_Y_M, 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0, Number((6 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Broad Carapace Axial Profile (Rear Margin -> Rostrum Front)
 * ========================================================================== */

const CARAPACE_PROFILE = axialProfile([
  [-16, 13.5, 9.5, 4.2],
  [-10, 14.5, 17.5, 6.2],
  [0, 15.0, 22.0, 7.0],
  [10, 14.5, 19.5, 6.4],
  [14, 13.8, 13.5, 5.2],
  [18, 13.2, 7.5, 3.8],
]);

const MOUTH_LIP = (z) => 11.4 + Math.max(0, (z - 11) * 0.08);

function shadeCarapace(x, y, z, v, u) {
  // Pale cream ventral sternum plate
  if (v < -0.3) return STERNUM_CREAM(x, y, z);
  // Mottled coral-terracotta & sandy-ochre dorsal shell pattern with H-groove
  const mottle = Math.sin(x * 0.42 + z * 0.31) + Math.cos(x * 0.28 - z * 0.48);
  const isGroove = Math.abs(z) <= 1 && Math.abs(x) <= 7;
  if (isGroove) return SHELL_RUST(x, y, z);
  if (v > 0.25 && mottle > 0.65) return SHELL_CORAL(x, y, z);
  if (v > 0.2 && mottle < -0.7) return SHELL_SAND(x, y, z);
  if (Math.abs(u) > 0.86) return SHELL_RUST(x, y, z);
  return SHELL_OCHRE(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Jointed Chitin Legs & Pincer Claws)
 * ========================================================================== */

function fillTaperedSegment(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.55));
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
 * 5. Articulated Decapod Sand Crab Rig Builder (Lazy)
 * ========================================================================== */

function _w8aOrig_build(ctx = {}) {
  const mouth = oralSculpt(CARAPACE_PROFILE, {
    hinge: [0, 11, 11],
    lip: MOUTH_LIP,
    tip: 17,
    skin: shadeCarapace,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  const torsoToHeadPlug = loftSocketPlug(CARAPACE_PROFILE, 12, 1, 0.20, 2);
  const headToTorsoPlug = loftSocketPlug(CARAPACE_PROFILE, 12, -1, 0.28, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'arachnid', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 11, tip: 17 },
    solve(n, t, clip) {
      // Defensive pincer raise & snapping on attack/scuttle; subtle eye-stalk scanning
      if (n.name === 'claw_L_arm' || n.name === 'claw_R_arm') {
        const isRight = n.name === 'claw_R_arm';
        const strike =
          clip === 'attack' ||
          clip === 'attack_charge' ||
          (isRight && clip === 'attack_claw_r') ||
          (!isRight && clip === 'attack_claw_l');
        if (strike) {
          n.rotation.x -= 0.45 + 0.25 * Math.sin(t * 7.5);
          n.rotation.y += (isRight ? -1 : 1) * 0.22 * Math.sin(t * 7.5);
        } else if (clip === 'scuttle' || clip === 'run') {
          n.rotation.x -= 0.28 + 0.1 * Math.sin(t * 9.0);
        } else {
          n.rotation.x -= 0.1 + 0.05 * Math.sin(t * 2.2 + (isRight ? 0 : 1.2));
        }
      } else if (n.name === 'claw_L_pincer' || n.name === 'claw_R_pincer') {
        const snap = clip === 'attack' || clip === 'attack_claw_l' || clip === 'attack_claw_r';
        n.rotation.z += (n.name === 'claw_R_pincer' ? -1 : 1) * (snap ? 0.32 * Math.sin(t * 9.0) : 0.06 * Math.sin(t * 2.4));
      } else if (n.name === 'eye_L' || n.name === 'eye_R') {
        n.rotation.y += 0.24 * Math.sin(t * 1.9 + (n.name === 'eye_L' ? 0 : 0.8));
        n.rotation.x += 0.08 * Math.cos(t * 1.4);
      }
    },
  });

  const _crabPal = [
    0xc99a63, 'scale', 0xc45e41, 'scale', 0x8f3e2b, 'scale', 0xd66842, 'scale', 0xa6633f, 'scale',
    0xdec49b, 'plaster', 0xe8d9be, 'plaster', 0xf2e8d5, 'plaster', 0xd4a674, 'plaster',
    0x9c5746, 'skin_living', 0xb56b57, 'skin_living', 0xd18a71, 'skin_living',
  ];
  _w13WrapBones(
    builder,
    () => 'scale',
    (n, r, g, b) => {
      const rgb = ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);
      const m = _i6w13SemPick(rgb, _crabPal, 'scale');
      if (m === 'skin_living' && !/head|mouth|jaw|torso/i.test(n)) return 'scale';
      return m;
    },
  );

  const { part: add, eyeSet } = createEyeSculptor(builder);

  // 1. Torso: Broad Flattened Mottled Carapace with Scalloped Serrated Rim
  add('torso', 'root', [0, 14, 0], [-25, 7, -18], [25, 24, 19], ({ point, loft }) => {
    loft(CARAPACE_PROFILE, -16, 12, shadeCarapace);
    torsoToHeadPlug.draw(loft, SHELL_OCHRE);

    // Serrated anterolateral carapace teeth along both outer rims
    for (const sx of [-1, 1]) {
      for (const [tz, tx] of [
        [-4, 22],
        [2, 23],
        [7, 21],
        [11, 19],
      ]) {
        fillTaperedSegment(
          point,
          sx * (tx - 2),
          15,
          tz,
          sx * (tx + 2),
          16,
          tz + 1,
          1.4,
          0.6,
          (x, y, z) => SHELL_CORAL(x, y, z),
        );
      }
    }
  });

  // 2. Head: Anterior Orbital Front & Upper Maxilliped Mouth Frame
  add('head', 'torso', [0, 13, 12], [-15, 8, 8], [15, 21, 20], ({ point, loft }) => {
    loft(CARAPACE_PROFILE, 12, 18, (x, y, z, v, u, depth) => {
      if (z >= 13 && z <= 14 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 14 : ax === 1 ? 12 : 11;
        if (y < roofY) return null;
        if (ax === 0 && y === roofY) return ORAL_PALATE;
        return shadeCarapace(x, y, z, v, u);
      }
      if (z >= 15 && z <= 18 && Math.abs(x) <= 1 && y <= 11) return null;
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === ORAL_PALATE || c === ORAL_GUM) {
        return shadeCarapace(x, y, z, v, u);
      }
      return c;
    });
    for (let z = 13; z <= 14; z++) {
      point(0, 14, z, ORAL_PALATE);
      point(0, 15, z, shadeCarapace(0, 15, z, 0.2, 0));
      for (const s of [-1, 1]) {
        for (let y = 12; y <= 14; y++) point(s, y, z, shadeCarapace(s, y, z, 0.0, s * 0.1));
        for (let y = 11; y <= 14; y++) point(s * 2, y, z, shadeCarapace(s * 2, y, z, 0.0, s * 0.2));
      }
    }
    point(0, 14, 15, shadeCarapace(0, 14, 15, 0.2, 0));
    mouth.dentition({ point }, true);
    headToTorsoPlug.draw(loft, SHELL_OCHRE);
    // Interior-only sealed back throat bulkhead at z = 11 covered below by sternum shell at y = 8
    for (let x = -2; x <= 2; x++) {
      for (let y = 9; y <= 13; y++) {
        point(x, y, 11, mouth.meta.throat);
      }
      point(x, 8, 11, STERNUM_CREAM(x, 8, 11));
    }
  });

  // 3. Jaw: Articulated Crab Maxilliped Mouthparts
  add('jaw', 'head', [0, 11, 11], [-11, 7, 9], [11, 14, 18], ({ point, rod, loft }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    rod([[-5, 11, 11, 1.5], [5, 11, 11, 1.5]], STERNUM_CREAM(0, 11, 11));
    loft(CARAPACE_PROFILE, 11, 17, (x, y, z, v, u, depth) => {
      if (z >= 13 && z <= 14 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const troughY = ax === 2 ? 11 : 9;
        if (y > troughY) return null;
        if (ax === 0 && y === 9) return ORAL_TONGUE;
        return shadeCarapace(x, y, z, v, u);
      }
      if (z >= 15 && z <= 17 && Math.abs(x) <= 1 && y >= 11) return null;
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === ORAL_TONGUE || c === ORAL_GUM) {
        return shadeCarapace(x, y, z, v, u);
      }
      return c;
    });
    for (let z = 13; z <= 14; z++) {
      point(0, 8, z, STERNUM_CREAM(0, 8, z));
      point(0, 9, z, ORAL_TONGUE);
      for (const s of [-1, 1]) {
        point(s, 8, z, STERNUM_CREAM(s, 8, z));
        point(s, 9, z, STERNUM_CREAM(s, 9, z));
        for (let y = 8; y <= 11; y++) point(s * 2, y, z, shadeCarapace(s * 2, y, z, -0.3, s * 0.2));
      }
    }
    point(0, 9, 15, STERNUM_CREAM(0, 9, 15));
    mouth.dentition({ point }, false);
  });

  // 4. Upright Articulated Eye Stalks (`eye_L`, `eye_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const ex = sx * 7;
    add(
      `eye_${sideName}`,
      'head',
      [ex, 17, 15],
      [ex - 4, 16, 12],
      [ex + 4, 29, 19],
      ({ point }) => {
        // Slender upright eyestalk
        fillTaperedSegment(point, ex, 17, 15, ex + sx, 25, 16, 1.3, 1.0, (x, y, z) => EYE_STALK(x, y, z));
        // Recessed glossy compound eye bulb at stalk tip with overhanging chitin orbital hood
        const bx = ex + sx;
        for (let dy = -2; dy <= 2; dy += 1) {
          for (let dz = -2; dz <= 2; dz += 1) {
            for (let dx = -2; dx <= 2; dx += 1) {
              if (dx * dx + dy * dy + dz * dz <= 4.5) {
                if (dz === 2 && Math.abs(dy) <= 1) continue;
                const isHood = dz <= -1 || Math.abs(dy) === 2;
                const isGlint = dz === 1 && dy === 1 && dx === 0;
                eyeSet(
                  bx + dx,
                  26 + dy,
                  16 + dz,
                  isHood ? EYE_STALK(bx + dx, 26 + dy, 16 + dz) : (isGlint ? EYE_GLINT : EYE_CORNEA),
                  isHood ? 'eyelid_skin' : 'eye_cornea',
                );
              }
            }
          }
        }
        // Overhanging brow & lower orbital rim extending 1 voxel ahead of cornea (z = 18)
        for (let dx = -1; dx <= 1; dx += 1) {
          eyeSet(bx + dx, 28, 18, EYE_STALK(bx + dx, 28, 18), 'eyelid_skin');
          eyeSet(bx + dx, 24, 18, EYE_STALK(bx + dx, 24, 18), 'eyelid_skin');
        }
      },
    );
  }

  // 5. Multi-Segment Articulated Large Pincers (`claw_L_arm -> claw_L_pincer`, `claw_R_arm -> claw_R_pincer`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const shX = sx * 15;
    const wrX = sx * 22;
    const minX = Math.min(shX, wrX);
    const maxX = Math.max(shX, wrX);

    add(
      `claw_${sideName}_arm`,
      'torso',
      [shX, 12, 11],
      [minX - 6, 7, 7],
      [maxX + 6, 18, 22],
      ({ point }) => {
        fillTaperedSegment(point, shX, 12, 11, wrX, 13, 18, 3.0, 3.4, (x, y, z, t) =>
          t > 0.65 ? CLAW_TERRACOTTA(x, y, z) : SHELL_CORAL(x, y, z),
        );
      },
    );

    // Large Curved Serrated Pincer Claw (palm + upper dactyl + lower pollex)
    const pcX = sx * 19;
    add(
      `claw_${sideName}_pincer`,
      `claw_${sideName}_arm`,
      [wrX, 13, 18],
      [Math.min(wrX, pcX) - 10, 6, 15],
      [Math.max(wrX, pcX) + 10, 23, 34],
      ({ point }) => {
        // Broad swollen terracotta chela palm
        fillTaperedSegment(point, wrX, 13, 18, pcX, 14, 24, 3.8, 4.8, (x, y, z, t) =>
          y < 12 ? STERNUM_CREAM(x, y, z) : t > 0.5 ? CLAW_TERRACOTTA(x, y, z) : SHELL_CORAL(x, y, z),
        );
        // Upper curved movable pincer jaw (curving inward toward centerline)
        fillTaperedSegment(point, pcX, 16, 24, sx * 11, 18, 31, 2.3, 0.9, (x, y, z, t) =>
          t > 0.68 ? CLAW_TIP(x, y, z) : CLAW_TERRACOTTA(x, y, z),
        );
        // Lower fixed pincer jaw curving upward to meet upper tip
        fillTaperedSegment(point, pcX, 11, 24, sx * 11, 13, 30, 2.2, 0.9, (x, y, z, t) =>
          t > 0.68 ? CLAW_TIP(x, y, z) : STERNUM_CREAM(x, y, z),
        );
      },
    );
  }

  // 6. Eight Splayed Multi-Segment Walking Legs (`leg_L1..L4`, `leg_R1..R4`), all tips grounded at y = 0
  const zOffsets = [7, 1, -5, -11];
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    for (let idx = 0; idx < 4; idx += 1) {
      const n = idx + 1;
      const lz = zOffsets[idx];
      const baseX = sx * (idx === 3 ? 16 : 19);
      const kneeX = sx * (idx === 1 || idx === 2 ? 32 : 30);
      const kneeY = 14;
      const midX = sx * (idx === 1 || idx === 2 ? 36 : 34);
      const tipX = sx * (idx === 1 || idx === 2 ? 40 : 38);
      const tipZ = lz + (idx === 0 ? 4 : idx === 3 ? -5 : 0);

      // Upper walking leg segment (merus arching up-outward from carapace)
      add(
        `leg_${sideName}${n}_upper`,
        'torso',
        [baseX, 11, lz],
        [Math.min(baseX, kneeX) - 4, 7, Math.min(lz, tipZ) - 4],
        [Math.max(baseX, kneeX) + 4, 18, Math.max(lz, tipZ) + 4],
        ({ point }) => {
          fillTaperedSegment(point, baseX, 11, lz, kneeX, kneeY, lz, 2.2, 1.8, (x, y, z, t) =>
            Math.abs(t - 0.5) < 0.16 ? LEG_BAND(x, y, z) : SHELL_OCHRE(x, y, z),
          );
        },
      );

      // Lower walking leg segment (carpus + propodus + pointed dactylus strictly at y = 0)
      add(
        `leg_${sideName}${n}_lower`,
        `leg_${sideName}${n}_upper`,
        [kneeX, kneeY, lz],
        [Math.min(kneeX, tipX, kneeX - sx * 4) - 4, 0, Math.min(lz, tipZ) - 4],
        [Math.max(kneeX, tipX, kneeX - sx * 4) + 4, 18, Math.max(lz, tipZ) + 4],
        ({ point }) => {
          // Solid knee socket plug extending inward into upper leg (survives LOD1 step=2)
          fillTaperedSegment(point, kneeX - sx * 3, kneeY - 1, lz, kneeX, kneeY, lz, 2.0, 2.0, (x, y, z) =>
            SHELL_OCHRE(x, y, z),
          );
          fillTaperedSegment(point, kneeX, kneeY, lz, midX, 6, (lz + tipZ) * 0.5, 1.8, 1.4, (x, y, z) =>
            SHELL_CORAL(x, y, z),
          );
          fillTaperedSegment(point, midX, 6, (lz + tipZ) * 0.5, tipX, 0.5, tipZ, 1.4, 0.9, (x, y, z, t) =>
            y < 0 ? null : t > 0.7 ? CLAW_TIP(x, y, z) : SHELL_SAND(x, y, z),
          );
          // Explicit flat ground contact pad at y = 0 for rock-solid LOD0 & LOD1 grounding
          point(tipX, 0, tipZ, CLAW_TIP(tipX, 0, tipZ));
          point(tipX - sx, 0, tipZ, CLAW_TIP(tipX - sx, 0, tipZ));
        },
      );
    }
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Asset Entry & Lazy Factory Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.21, y: 0, z: -0.14 }),
  max: Object.freeze({ x: 0.21, y: 0.15, z: 0.14 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.18, y: 0, z: -0.10 }),
      max: Object.freeze({ x: 0.18, y: 0.14, z: 0.13 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, 0, Number((6 * VOXEL_SIZE).toFixed(5))]),
  }),
  claw_l: Object.freeze({ bone: 'claw_L_pincer', offset: Object.freeze([0.04, 0.02, 0.06]) }),
  claw_r: Object.freeze({ bone: 'claw_R_pincer', offset: Object.freeze([-0.04, 0.02, 0.06]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 110000,
  maxDrawCalls: 28,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c2_fauna_tidal_sand_crab',
  kind: 'creature_portrait',
  shellHex: 0xc99a63,
  clawHex: 0xd66842,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'arachnid',
  sizeTier: 'tiny_crustacean',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  animateStates: AVAILABLE_ACTIONS,
});

function _w8aOrig_buildVisual(ctx = {}) {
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

function _w8aOrig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '潮间沙蟹',
    nameEn: 'Tidal Sand Crab',
    lore: '活跃在潮间带湿沙与礁石间的海滨甲壳类，沙赭与珊瑚陶红斑驳宽壳带锯齿边，竖立眼柄四顾警戒，受惊时举起双螯横行疾走。',
    icon: ICON_RECIPE.recipeId,
    tags: ['fauna', 'natural_wildlife', 'crab', 'crustacean', 'coastal', 'arachnid'],
    rigCategory: 'arachnid',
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '潮间沙蟹',
  nameEn: 'Tidal Sand Crab',
  lore: '活跃在潮间带湿沙与礁石间的海滨甲壳类，沙赭与珊瑚陶红斑驳宽壳带锯齿边，竖立眼柄四顾警戒，受惊时举起双螯横行疾走。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'natural_wildlife',
    'crab',
    'crustacean',
    'coastal',
    'arachnid',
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
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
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

function _w13WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const primary = bonePrimaryFn(String(bName || ''));
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      if (typeof sculptFn === 'function') sculptFn(g, ...rest);
      if (classifyRgbFn && g && g.cells && typeof g._resolveMatId === 'function') {
        const cells = g.cells;
        for (let i = 0; i < cells.length; i += 1) {
          const v = cells[i];
          if (!v || ((v >>> 24) !== 1)) continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, primary);
          if (nextKey && nextKey !== primary) {
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}

function _i6w13SemPick(rgb, pal, fallback) {
  const r = (rgb >>> 16) & 255, g = (rgb >>> 8) & 255, b = rgb & 255;
  let best = fallback, bestD = 1e12;
  for (let i = 0; i < pal.length; i += 2) {
    const h = pal[i];
    const dr = r - ((h >>> 16) & 255);
    const dg = g - ((h >>> 8) & 255);
    const db = b - (h & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; best = pal[i + 1]; }
  }
  return best;
}
