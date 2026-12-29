/**
 * @file src/content/packs/fauna/b6_p2_pond_green_frog.js
 * Session 5 Phase 2 - Wave P2F09 Seat neon03:
 * `c2_fauna_pond_green_frog` (packId: `pack_c2_fauna_natural_wildlife`)
 * 池塘青蛙 / Pond Green Frog.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Compact streamlined amphibious silhouette continuously lofted via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` across `pelvis -> torso -> head`, featuring a glossy
 *   emerald-green dorsum with olive-green spots, pale golden dorsolateral folds, and a
 *   butter-cream inflatable throat vocal sac (`vocal_sac`).
 * - Prominent crown-perched golden-ringed bulging eyes (`EYE_GOLD`, `EYE_PUPIL`) and a
 *   wide amphibian swallowing/tongue-flick mouth carved via `oralSculpt` with articulated
 *   `jaw` hinge (`oral: mouth.meta`).
 * - Spring-loaded folded webbed hind legs (`leg_BL/BR_upper -> leg_BL/BR_lower -> foot_BL/BR`)
 *   and splayed front hands (`leg_FL/FR_upper -> leg_FL/FR_lower -> paw_FL/FR`) strictly
 *   grounded at `y = 0` (`groundOffsetY = 0`) with calibrated `motionFit` (`preset: 'canid'`).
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
import { createDefaultHumanoidExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_fauna_pond_green_frog';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VOXEL_SIZE = 0.006; // 6mm per voxel (~0.21m tall crouched at eyes, ~0.34m long)

/* ============================================================================
 * 1. Coherent Amphibian Skin, Olive Spot, Vocal Sac & Golden Eye Palettes
 * ========================================================================== */

const SKIN_EMERALD = paint('glaze', 0x3fa34d);
const SKIN_BRIGHT = paint('glaze', 0x5cc458);
const SKIN_OLIVE = paint('glaze', 0x265e2d);
const SKIN_STRIPE = paint('glaze', 0x8cd966);
const BELLY_CREAM = paint('plaster', 0xe8e4b0);
const VOCAL_SAC = paint('plaster', 0xdde8a2);
const WEB_MEMBRANE = paint('glaze', 0x6ea858);
const TOE_TIP = paint('glaze', 0x99cc6e);
const EYE_GOLD = 0xf2c230;
const EYE_PUPIL = 0x141714;
const EYE_GLINT = 0xf4faf5;

const ORAL_GUM = 0xc97380;
const ORAL_PALATE = 0xd98693;
const ORAL_TONGUE = 0xe87b8e;

/* ============================================================================
 * 2. Amphibian Motion Profile, Canid Contact Fit & Action Repertoire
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
      if (name === 'head' || name === 'jaw' || name === 'eye_L' || name === 'eye_R') {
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
  const eyeClear = (x, y, z) => {
    if (!eyeG || !eyeLo) return;
    const lx = Math.round(x) - eyeLo[0];
    const ly = Math.round(y) - eyeLo[1];
    const lz = Math.round(z) - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      eyeG.clear(lx, ly, lz);
    }
  };
  return { part, eyeSet, eyeBox, eyeClear };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.06,
        0.042,
        0.03
      ],
      "max": [
        -0.03,
        0.072,
        0.048
      ]
    },
    "center": [
      -0.045,
      0.057,
      0.039
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": "#eab308",
    "eyelidHex": "#3b9c4a",
    "nocturnal": false
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.036,
        0.042,
        0.03
      ],
      "max": [
        0.066,
        0.072,
        0.048
      ]
    },
    "center": [
      0.051,
      0.057,
      0.039
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": "#eab308",
    "eyelidHex": "#3b9c4a",
    "nocturnal": false
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'amphibian_frog',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.006,
  speciesRigTarget: 'pond_frog',
  speciesClade: 'amphibian_frog',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 2,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#221d1a',
      eyelidHex: '#3b9c4a',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#3b9c4a' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#3b9c4a' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#5c3c34',
      backingHex: '#241414',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.15,
      eyeGlowHex: '#eab308',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'perch',
  strideHz: 1.85,
  sway: 0.042,
  lateral: 0.018,
  counter: 0.052,
  tailLag: 0.35,
  crestLag: 0.2,
  breathHz: 0.96,
  breath: 0.022,
  curiosity: 0.24,
  windup: 0.28,
  strike: 0.16,
  recovery: 0.34,
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'canid',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'tongue_snap',
  emergentActions: Object.freeze(['throat_sac_croak', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'roar',
  'graze',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// All four foot/paw pivots sit at y = 4 voxels, flat webbed/splayed soles strictly at y = 0 (-4 * 0.006 = -0.024m)
const SOLE_Y_M = Number((-4 * VOXEL_SIZE).toFixed(5));
const FRONT_SOLE_Z_M = Number((3 * VOXEL_SIZE).toFixed(5));
const HIND_SOLE_Z_M = Number((5 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, SOLE_Y_M, FRONT_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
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
      at: Object.freeze([0, 0, Number((15 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Unified Continuous Frog Body Profile (Crouched Rump -> Raised Snout)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-24, 11.0, 5.5, 4.8],
  [-16, 13.8, 11.2, 7.6],
  [-6, 16.8, 13.4, 8.8],
  [4, 19.4, 13.8, 8.6],
  [10, 20.5, 13.2, 7.8],
  [18, 20.0, 10.6, 6.4],
  [24, 19.2, 6.8, 4.6],
  [26, 18.8, 4.2, 3.4],
]);

const MOUTH_LIP = (z) => 17.6 + Math.max(0, (z - 10) * 0.06);

function isOliveSpot(x, z) {
  const spots = [
    [-5, -12, 3.1],
    [5, -10, 3.0],
    [-4, -2, 3.4],
    [6, 0, 2.9],
    [0, -7, 2.7],
    [-7, 5, 2.6],
    [7, 6, 2.6],
  ];
  for (const [sx, sz, r] of spots) {
    if ((x - sx) ** 2 + (z - sz) ** 2 <= r * r) return true;
  }
  return false;
}

function shadeFrogBody(x, y, z, v, u) {
  const ax = Math.abs(x);
  // Pale butter-cream underbelly
  if (v < -0.22) return BELLY_CREAM(x, y, z);
  // Twin pale-lime dorsolateral skin folds
  if (v > 0.25 && v < 0.62 && Math.abs(Math.abs(u) - 0.58) < 0.11) {
    return SKIN_STRIPE(x, y, z);
  }
  // Organic dark olive dorsal spots
  if (v > 0.15 && isOliveSpot(x, z)) return SKIN_OLIVE(x, y, z);
  // Glossy emerald-green spine highlight
  if (v > 0.68 && ax <= 4) return SKIN_BRIGHT(x, y, z);
  return SKIN_EMERALD(x, y, z);
}

function shadeFrogHead(x, y, z, v) {
  const ax = Math.abs(x);
  // Creamy vocal sac & chin underside
  if (v < -0.2) return VOCAL_SAC(x, y, z);
  // Dark nostril dots near snout tip
  if (z >= 22 && z <= 23 && ax >= 2 && ax <= 3 && y >= 21 && y <= 22) return SKIN_OLIVE(x, y, z);
  if (v > 0.55) return SKIN_BRIGHT(x, y, z);
  return SKIN_EMERALD(x, y, z);
}

/* ============================================================================
 * 4. Articulated Amphibian Rig Builder (Lazy)
 * ========================================================================== */

function fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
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

export function build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 17, 10],
    lip: MOUTH_LIP,
    tip: 25,
    skin: shadeFrogHead,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis <-> torso <-> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -6, 1, 0.34, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -6, -1, 0.34, 2);
  const torsoToHeadPlug = loftSocketPlug(BODY_PROFILE, 10, 1, 0.34, 2);
  const headToTorsoPlug = loftSocketPlug(BODY_PROFILE, 10, -1, 0.34, 2);

  mouth.meta.back = 13;
  mouth.meta.tip = 22;
  const lodStep = ctx.lodLevel ? 2 : 1;

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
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

  const { part: add, eyeSet, eyeBox, eyeClear } = createEyeSculptor(builder);

  // 1. Torso: Streamlined Emerald Frog Back & Cream Belly
  add('torso', 'root', [0, 18, 2], [-16, 7, -14], [16, 30, 18], ({ loft }) => {
    loft(BODY_PROFILE, -6, 10, shadeFrogBody);
    torsoToPelvisPlug.draw(loft, SKIN_EMERALD);
    torsoToHeadPlug.draw(loft, SKIN_EMERALD);
  });

  // 2. Pelvis: Sloped Crouched Frog Rump
  add('pelvis', 'torso', [0, 16, -6], [-15, 5, -26], [15, 27, 2], ({ loft }) => {
    loft(BODY_PROFILE, -24, -6, shadeFrogBody);
    pelvisToTorsoPlug.draw(loft, SKIN_EMERALD);
  });

  // 3. Head: Wide Frog Skull, High-Perched Golden-Ringed Eyes & Upper Oral Vault
  add('head', 'torso', [0, 20, 10], [-15, 11, 4], [15, 34, 28], ({ point, loft }) => {
    loft(BODY_PROFILE, 10, 26, mouth.upper);
    mouth.dentition({ point }, true);
    headToTorsoPlug.draw(loft, SKIN_EMERALD);
    // Internal throat bulkhead at z=12..13 and vaulted palate roof strictly inside wide frog skull (z=15..19)
    for (let z = 12; z <= 13; z += 1) {
      for (let x = -3; x <= 3; x += 1) {
        for (let y = 15; y <= 19; y += 1) {
          point(x, y, z, z === 13 ? mouth.meta.throat : SKIN_EMERALD(x, y, z));
        }
      }
    }
    for (let z = 15; z <= 19; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const roofY = 18 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 14; y < roofY; y += 1) eyeClear(x, y, z);
        point(x, roofY, z, ORAL_PALATE);
      }
    }
    // Seal outer frog upper lip at z=23..26 so zero pink gum shows on closed mouth
    for (let z = 23; z <= 26; z += 1) {
      for (let x = -6; x <= 6; x += 1) {
        if (Math.abs(x) <= 6 - Math.max(0, z - 22)) {
          point(x, 18, z, SKIN_EMERALD(x, 18, z));
        }
      }
    }

    // High-perched bulging golden-ringed eyes crowning the head (x = +/-7, y = 26..33, z = 11..17)
    for (const sx of [-1, 1]) {
      const ex = sx * 7;
      const ey = 29;
      const ez = 14;
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dz = -4; dz <= 4; dz += 1) {
          for (let dx = -4; dx <= 4; dx += 1) {
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 <= 14.5) {
              const isPupil = dz >= 2 && Math.abs(dy) <= 1 && Math.abs(dx - sx) <= 1;
              const isGlint = dz >= 3 && dy === 1 && dx === sx;
              const isIris = dz >= 1 && dy >= -2 && dy <= 2 && Math.abs(dx - sx) <= 2;
              const col = isGlint
                ? EYE_GLINT
                : isPupil
                  ? EYE_PUPIL
                  : isIris
                    ? EYE_GOLD
                    : dy > 1
                      ? SKIN_BRIGHT(ex + dx, ey + dy, ez + dz)
                      : SKIN_EMERALD(ex + dx, ey + dy, ez + dz);
              eyeSet(ex + dx, ey + dy, ez + dz, col, (isGlint || isPupil || isIris) ? 'eye_cornea' : 'eyelid_skin');
            }
          }
        }
      }
    }
  });

  // 4. Jaw: Wide Articulated Frog Lower Jaw & Tongue Floor
  add('jaw', 'head', [0, 17, 10], [-13, 10, 7], [13, 22, 26], ({ point, rod, loft }) => {
    // Clamped TMJ condyle rod across the jaw pivot (populates oral.condyle and stays seated inside skull)
    mouth.condyle({ rod }, {
      voxelSize: VOXEL_SIZE,
      lodStep,
      bounds: { lo: [-13, 10, 7], hi: [13, 22, 26] },
    });
    loft(BODY_PROFILE, 10, 25, mouth.lower);
    mouth.dentition({ point }, false);
    // Contoured internal tongue trough strictly inside frog lower jaw (z=15..19, x=-2..2, zero exterior bleed)
    for (let z = 15; z <= 19; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const floorY = 17 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = floorY + 1; y <= 21; y += 1) eyeClear(x, y, z);
        point(x, floorY, z, ORAL_TONGUE);
        for (let y = 12; y < floorY; y += 1) point(x, y, z, BELLY_CREAM(x, y, z));
      }
    }
    // Solid cream front chin shell at z=20..25 (zero pink bleed on vocal sac or front lip)
    for (let z = 20; z <= 25; z += 1) {
      for (let x = -5; x <= 5; x += 1) {
        if (Math.abs(x) <= 5 - Math.max(0, z - 21)) {
          point(x, 15, z, BELLY_CREAM(x, 15, z));
          point(x, 16, z, BELLY_CREAM(x, 16, z));
          point(x, 17, z, BELLY_CREAM(x, 17, z));
        }
      }
    }
  });

  // 5. Inflatable Cream-Lime Throat Vocal Sac (`vocal_sac`, upper-rear pivot under chin)
  add('vocal_sac', 'jaw', [0, 15, 13], [-8, 9, 10], [8, 17, 21], ({ point }) => {
    for (let dy = -4; dy <= 2; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -6; dx <= 6; dx += 1) {
          if ((dx / 6.2) ** 2 + (dy / 3.8) ** 2 + (dz / 4.4) ** 2 <= 1.0) {
            point(dx, 14 + dy, 15 + dz, dy < -1 ? BELLY_CREAM(dx, 14 + dy, 15 + dz) : VOCAL_SAC(dx, 14 + dy, 15 + dz));
          }
        }
      }
    }
  });

  // 5b. Elastic Voxel Tongue parented to head (strictly inside closed mouth along +Z, retracted at rest)
  add('tongue', 'head', [0, 16, 14], [-3, 15, 14], [3, 18, 22], ({ point }) => {
    for (let z = 14; z <= 21; z += 1) {
      const isTip = z >= 20;
      const halfW = z === 20 ? 2 : 1;
      for (let y = 16; y <= 17; y += 1) {
        for (let x = -halfW; x <= halfW; x += 1) {
          const col = isTip ? 0xff829c : ((x + z) & 1) === 0 ? 0xd94b6a : 0xe85f7e;
          point(x, y, z, col);
        }
      }
    }
  });

  // 6. Front Propping Legs (`leg_FL/FR_upper -> leg_FL/FR_lower -> paw_FL/FR`, splayed toes at y = 0)
  for (const [sideName, sx] of [
    ['FL', -1],
    ['FR', 1],
  ]) {
    const shX = sx * 11;
    const elX = sx * 13;
    const wrX = sx * 10;

    add(
      `leg_${sideName}_upper`,
      'torso',
      [shX, 16, 6],
      [Math.min(shX, elX) - 4, 8, 1],
      [Math.max(shX, elX) + 4, 20, 11],
      ({ point }) => {
        fillTaperedLimb(point, shX, 17, 6, elX, 10, 7, 3.0, 2.4, (x, y, z) => SKIN_EMERALD(x, y, z));
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [elX, 10, 7],
      [Math.min(elX, wrX) - 4, 3, 4],
      [Math.max(elX, wrX) + 4, 13, 14],
      ({ point }) => {
        fillTaperedLimb(point, elX, 11, 7, wrX, 4, 10, 2.4, 2.0, (x, y, z) => SKIN_BRIGHT(x, y, z));
      },
    );

    add(
      `paw_${sideName}`,
      `leg_${sideName}_lower`,
      [wrX, 4, 10],
      [wrX - 6, 0, 7],
      [wrX + 6, 6, 18],
      ({ point }) => {
        // Wrist overlap
        fillTaperedLimb(point, wrX, 5, 10, wrX, 1, 10, 2.0, 2.2, (x, y, z) => SKIN_EMERALD(x, y, z));
        // Flat palm base strictly at y = 0..1
        for (let z = 9; z <= 12; z += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            point(wrX + dx, 0, z, SKIN_EMERALD(wrX + dx, 0, z));
            point(wrX + dx, 1, z, SKIN_BRIGHT(wrX + dx, 1, z));
          }
        }
        // Four splayed front toes with rounded adhesive pads strictly at y = 0..1
        for (const [tx, tz] of [
          [-4, 15],
          [-2, 17],
          [1, 17],
          [4, 15],
        ]) {
          fillTaperedLimb(point, wrX, 0.5, 11, wrX + tx, 0.5, tz, 0.85, 0.85, (x, y, z, t) =>
            y < 0 ? null : t > 0.78 ? TOE_TIP(x, 0, z) : SKIN_BRIGHT(x, 0, z),
          );
        }
      },
    );
  }

  // 7. Folded Spring-Loaded Webbed Hind Legs (`leg_BL/BR_upper -> leg_BL/BR_lower -> foot_BL/BR`)
  for (const [sideName, sx] of [
    ['BL', -1],
    ['BR', 1],
  ]) {
    const hipX = sx * 9;
    const kneeX = sx * 17;
    const ankX = sx * 15;

    // Muscular folded thigh angling forward-outward
    add(
      `leg_${sideName}_upper`,
      'pelvis',
      [hipX, 11, -18],
      [Math.min(hipX, kneeX) - 5, 5, -23],
      [Math.max(hipX, kneeX) + 5, 19, 1],
      ({ point }) => {
        fillTaperedLimb(point, hipX, 11, -18, kneeX, 13, -4, 4.4, 3.6, (x, y, z, t) =>
          Math.abs(t - 0.5) < 0.14 ? SKIN_OLIVE(x, y, z) : SKIN_EMERALD(x, y, z),
        );
      },
    );

    // Muscular calf folding back-downward from knee to ankle
    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [kneeX, 13, -4],
      [Math.min(kneeX, ankX) - 5, 2, -22],
      [Math.max(kneeX, ankX) + 5, 17, 1],
      ({ point }) => {
        fillTaperedLimb(point, kneeX, 13, -4, ankX, 4, -17, 3.5, 2.4, (x, y, z, t) =>
          Math.abs(t - 0.45) < 0.12 ? SKIN_OLIVE(x, y, z) : SKIN_BRIGHT(x, y, z),
        );
      },
    );

    // Broad Splayed Webbed Hind Foot (`foot_BL/BR`) strictly grounded at y = 0
    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [ankX, 4, -17],
      [ankX - 8, 0, -21],
      [ankX + 8, 7, -2],
      ({ point }) => {
        // Ankle overlap
        fillTaperedLimb(point, ankX, 5, -17, ankX, 1, -17, 2.4, 2.5, (x, y, z) => SKIN_EMERALD(x, y, z));
        // Broad flat interdigital webbing strictly at y = 0
        for (let z = -17; z <= -5; z += 1) {
          const t = (z + 17) / 12;
          const halfW = Math.round(2 + t * 5.2);
          for (let dx = -halfW; dx <= halfW; dx += 1) {
            point(ankX + dx, 0, z, WEB_MEMBRANE(ankX + dx, 0, z));
          }
        }
        // Four long splayed webbed hind toes strictly at y = 0..1
        for (const [tx, tz] of [
          [-6, -6],
          [-2, -3],
          [2, -3],
          [6, -6],
        ]) {
          fillTaperedLimb(point, ankX, 0.5, -16, ankX + tx, 0.5, tz, 0.9, 0.85, (x, y, z, t) =>
            y < 0 ? null : t > 0.82 ? TOE_TIP(x, 0, z) : SKIN_EMERALD(x, 0, z),
          );
        }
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
  return handle;
}

/* ============================================================================
 * 5. Asset Entry & Lazy Factory Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.15, y: 0, z: -0.18 }),
  max: Object.freeze({ x: 0.15, y: 0.21, z: 0.18 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.13, y: 0, z: -0.15 }),
      max: Object.freeze({ x: 0.13, y: 0.20, z: 0.16 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, 0, Number((15 * VOXEL_SIZE).toFixed(5))]),
  }),
  vocal_sac: Object.freeze({ bone: 'vocal_sac', offset: Object.freeze([0, -0.02, 0.02]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 90000,
  maxDrawCalls: 22,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c2_fauna_pond_green_frog',
  kind: 'creature_portrait',
  skinHex: 0x3fa34d,
  eyeHex: 0xf2c230,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'quadruped',
  sizeTier: 'tiny_amphibian',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  animateStates: AVAILABLE_ACTIONS,
});

export function buildVisual(ctx = {}) {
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

export function createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '池塘青蛙',
    nameEn: 'Pond Green Frog',
    lore: '栖息在荷塘湿岸的翠玉鲜绿蛙类，深橄榄斑点点缀流线脊背，头顶高突金环大眼，折叠蹼足后腿蓄力弹跳，鸣叫时奶黄声囊鼓胀起伏。',
    icon: ICON_RECIPE.recipeId,
    tags: ['fauna', 'natural_wildlife', 'frog', 'amphibian', 'pond', 'quadruped'],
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

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '池塘青蛙',
  nameEn: 'Pond Green Frog',
  lore: '栖息在荷塘湿岸的翠玉鲜绿蛙类，深橄榄斑点点缀流线脊背，头顶高突金环大眼，折叠蹼足后腿蓄力弹跳，鸣叫时奶黄声囊鼓胀起伏。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'natural_wildlife',
    'frog',
    'amphibian',
    'pond',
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
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
