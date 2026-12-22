/**
 * @file src/content/packs/cultures/emerald_bough_starlight_sanctum/b6_p2_emerald_glade_fawn.js
 * Session 5 Phase 2 - Wave P2F53 (Final Wave) Seat neon03:
 * `c4_eb_pet_emerald_glade_fawn` (packId: `pack_c4_culture_emerald_bough_starlight_sanctum`)
 * 梅花幼鹿 / Spotted Woodland Fawn (Small Fauna Companion).
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Gentle spotted sika woodland fawn lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` with warm chestnut coat, creamy-white dappled
 *   fawn spots, soft cream underbelly and throat, woven verdigris-emerald silk
 *   collar with a miniature golden bell, and wide leaf-shaped ears (`ear_L`,
 *   `ear_R`).
 * - Delicate fawn muzzle and lower jaw carved via `oralSculpt`
 *   (`oral: mouth.meta`), glossy dark doe eyes with warm specular highlights,
 *   and a fluffy white-tufted wagging tail (`tail_0 -> tail_1`).
 * - Slender graceful fawn limbs (`leg_{FL,FR,BL,BR}_{upper,lower}` +
 *   `foot_{FL,FR,BL,BR}`) with dark cloven hooves strictly grounded at `y = 0`
 *   (`groundOffsetY = 0`) with `motionFit` (`preset: 'ungulate'`, FL/FR/BL/BR).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { TameablePetArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "deer_cervid",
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
      eyelidHex: "#5c4a3a",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#eab858",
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
        -0.0345,
        0.0115,
        0.0805
      ],
      "max": [
        -0.023,
        0.0345,
        0.1035
      ]
    },
    "center": [
      -0.02875,
      0.023,
      0.092
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0115,
    "pupilShape": "HorizontalRect",
    "irisHex": "#eab858",
    "eyelidHex": "#b46f38",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#eab858",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0345,
        0.0115,
        0.0805
      ],
      "max": [
        0.046,
        0.0345,
        0.1035
      ]
    },
    "center": [
      0.04025,
      0.023,
      0.092
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0115,
    "pupilShape": "HorizontalRect",
    "irisHex": "#eab858",
    "eyelidHex": "#b46f38",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#eab858",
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


export const ASSET_ID = 'c4_eb_pet_emerald_glade_fawn';
export const PACK_ID = 'pack_c4_culture_emerald_bough_starlight_sanctum';
const VOXEL_SIZE = 0.0115; // 11.5mm per voxel (small gentle fawn ~0.68m tall, ~0.82m long)

/* ============================================================================
 * 1. Chestnut Fawn Coat, Creamy Dapples, Verdigris Silk Collar & Gold Bell
 * ========================================================================== */

const FUR_CHESTNUT = paint('fur', 0xa15e38);
const FUR_FAWN_GOLD = paint('fur', 0xbd754a);
const FUR_DORSAL_CINNAMON = paint('fur', 0x6e3b1f);
const FUR_LIMB_TAN = paint('fur', 0x915331);

const SPOT_CREAM = 0xfaf5e8;
const BELLY_CREAM = paint('fur', 0xf6edd9);
const TAIL_WHITE = paint('fur', 0xfafaf9);
const EAR_INNER_PINK = paint('fur', 0xf2d3c2);

const COLLAR_VERDIGRIS = paint('plaster', 0x2f7d6a);
const COLLAR_SILK_EDGE = paint('plaster', 0x4ca68f);
const BELL_GOLD = paint('metal', 0xf5c542);
const BELL_SHINE = 0xffe680;

const HOOF_DARK = paint('ashlar', 0x29211d);
const HOOF_RIM = paint('ashlar', 0x3d322c);
const NOSE_DARK = paint('ashlar', 0x261b15);
const EYE_DOE = 0x1c1410;
const EYE_SPARKLE = 0xfef9c3;

const ORAL_GUM = 0xd9868c;
const ORAL_PALATE = 0xc26e75;
const ORAL_TONGUE = 0xe89ca2;

/* ============================================================================
 * 2. Gentle Woodland Fawn Motion Profile, Ungulate Fit & Actions
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: 0.35, nightGlow: 0.12, moodTint: 'warm_amber' });

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.0345, 0.0115, 0.0805]),
      max: Object.freeze([-0.023, 0.0345, 0.1035]),
    }),
    center: Object.freeze([-0.02875, 0.023, 0.092]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.0115,
    pupilShape: 'HorizontalRect',
    irisHex: '#2b1d14',
    eyelidHex: '#b46f38',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.0345, 0.0115, 0.0805]),
      max: Object.freeze([0.046, 0.0345, 0.1035]),
    }),
    center: Object.freeze([0.04025, 0.023, 0.092]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.0115,
    pupilShape: 'HorizontalRect',
    irisHex: '#2b1d14',
    eyelidHex: '#b46f38',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'prowl',
  hearing: 'deer',
  strideHz: 1.95,
  sway: 0.052,
  lateral: 0.022,
  counter: 0.048,
  tailLag: 0.42,
  crestLag: 0.14,
  breathHz: 0.62,
  breath: 0.014,
  curiosity: 0.58,
  windup: 0.2,
  strike: 0.1,
  recovery: 0.24,
  intelligenceTier: 'Low',
  attackStyle: 'antler_gore',
  emergentActions: Object.freeze(['antler_display', 'ruminate_cud', 'hoof_paw_ground', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_charge',
  'attack_bite',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Delicate dark cloven hooves pivot at y = 3 voxels, soles strictly at y = 0 (-3 * 0.0115 = -0.0345m)
const SOLE_Y_M = Number((-3 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((1.5 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([
        0,
        Number((-1.5 * VOXEL_SIZE).toFixed(5)),
        Number((12 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'collar_bell',
      bone: 'neck',
      at: Object.freeze([
        0,
        Number((-5 * VOXEL_SIZE).toFixed(5)),
        Number((5 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'tail_tuft',
      bone: 'tail_1',
      at: Object.freeze([
        0,
        Number((1 * VOXEL_SIZE).toFixed(5)),
        Number((-5 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Slender Spotted Fawn Axial Profile (Rump -> Chest -> Upright Neck -> Head)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-22, 29.0, 5.2, 5.4],
  [-15, 29.8, 7.6, 7.6],
  [-4, 29.6, 7.2, 7.4],
  [8, 30.8, 8.2, 8.4],
  [16, 34.4, 6.8, 7.4],
  [22, 41.8, 5.2, 5.8],
  [27, 48.0, 5.0, 5.2],
  [33, 49.0, 5.2, 5.0],
  [39, 47.4, 3.4, 3.6],
  [43, 46.4, 2.3, 2.4],
]);

const MOUTH_LIP = (z) => 45.8 - Math.max(0, (z - 34) * 0.08);

function isFawnSpot(x, y, z) {
  // Natural scattered creamy-white plum-blossom dapples along upper back & flanks
  if (z < -18 || z > 12 || Math.abs(x) < 2) return false;
  const spots = [
    [4, 35, -14],
    [6, 33, -9],
    [4, 36, -5],
    [7, 32, -1],
    [4, 36, 3],
    [6, 33, 8],
    [3, 34, -10],
    [5, 31, -15],
  ];
  const ax = Math.abs(x);
  for (const [sx, sy, sz] of spots) {
    if ((ax - sx) * (ax - sx) + (y - sy) * (y - sy) + (z - sz) * (z - sz) <= 2.3) {
      return true;
    }
  }
  return false;
}

function shadeSpottedFawn(x, y, z, v, u) {
  // Cute dark button nose leather at muzzle tip
  if (z >= 42 && v > 0.05 && Math.abs(x) <= 2) {
    return NOSE_DARK(x, y, z);
  }
  // Soft snowy-white rump patch around tail base
  if (z <= -19 && v < 0.25) {
    return TAIL_WHITE(x, y, z);
  }
  // Soft cream underbelly, chest, and lower throat
  if (v < -0.34) {
    return BELLY_CREAM(x, y, z);
  }
  // Warm cinnamon-brown dorsal spine stripe
  if (v > 0.66 && Math.abs(u) < 0.3 && z > -20 && z < 28) {
    return FUR_DORSAL_CINNAMON(x, y, z);
  }
  // Signature creamy-white dappled sika fawn spots
  if (v > 0.02 && isFawnSpot(x, y, z)) {
    return SPOT_CREAM;
  }
  return v > 0.28 ? FUR_CHESTNUT(x, y, z) : FUR_FAWN_GOLD(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Verdigris Silk Collar & Bell, Cloven Hooves)
 * ========================================================================== */

function fillTaperedTube(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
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

function addVerdigrisCollarAndBell(point) {
  // Woven verdigris-emerald silk collar wrapping neatly around neck (z ~ 20..24, y ~ 39..43)
  for (let i = 0; i < 24; i += 1) {
    const ang = (i / 24) * Math.PI * 2;
    const rx = 6.2;
    const rz = 6.2;
    const px = Math.round(Math.cos(ang) * rx);
    const py = Math.round(41.2 - Math.sin(ang) * 2.4);
    const pz = Math.round(21.4 + Math.sin(ang) * rz * 0.85);
    const isTrim = i % 4 === 0;
    const col = isTrim ? COLLAR_SILK_EDGE(px, py, pz) : COLLAR_VERDIGRIS(px, py, pz);
    point(px, py, pz, col);
    point(px, py + 1, pz, col);
  }
  // Trailing silk ribbon bow tails at back of collar
  for (const sx of [-1, 1]) {
    fillTaperedTube(point, sx * 2, 43, 16, sx * 4, 40, 12, 1.0, 0.55, (x, y, z, t) =>
      t > 0.5 ? COLLAR_SILK_EDGE(x, y, z) : COLLAR_VERDIGRIS(x, y, z),
    );
  }
  // Miniature golden bell hanging at front throat
  for (let dy = -2; dy <= 1; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -1; dz <= 2; dz += 1) {
        if (dx * dx + dy * dy + dz * dz <= 3.8) {
          const col = (dy >= 0 && dx >= 0) ? BELL_SHINE : BELL_GOLD(dx, 37 + dy, 27 + dz);
          point(dx, 37 + dy, 27 + dz, col);
        }
      }
    }
  }
}

function fillLeafFawnEar(point, sx, ex, ey, ez) {
  // Wide soft leaf-shaped fawn ear curving outward and slightly upward
  for (let i = 0; i <= 10; i += 1) {
    const t = i / 10;
    const cx = ex + sx * (t * 9.0);
    const cy = ey + t * 6.0;
    const cz = ez - t * 2.5;
    const width = Math.sin(t * Math.PI) * 3.0 + 0.8;
    const iw = Math.ceil(width);
    for (let dy = -iw; dy <= iw; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (dy * dy <= width * width) {
          const px = Math.round(cx);
          const py = Math.round(cy + dy);
          const pz = Math.round(cz + dz);
          const isInner = dz >= 0 && Math.abs(dy) < width * 0.65 && t > 0.15 && t < 0.85;
          const col = isInner
            ? EAR_INNER_PINK(px, py, pz)
            : t > 0.8
              ? FUR_DORSAL_CINNAMON(px, py, pz)
              : FUR_CHESTNUT(px, py, pz);
          point(px, py, pz, col);
        }
      }
    }
  }
}

function fillFawnClovenHoof(point, footX, footZ) {
  // Delicate dark cloven fawn hoof strictly grounded at y = 0..3
  for (let y = 0; y <= 3; y += 1) {
    const rx = y <= 1 ? 2.1 : 1.7;
    const rz = y <= 1 ? 2.6 : 2.0;
    for (let dz = -2; dz <= 3; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (y <= 1 && dx === 0 && dz >= 2) continue; // Cloven front cleft
        const d = (dx * dx) / (rx * rx) + ((dz - 0.3) * (dz - 0.3)) / (rz * rz);
        if (d <= 1.0) {
          const px = footX + dx;
          const pz = footZ + dz;
          const col = y <= 1
            ? HOOF_DARK(px, y, pz)
            : y === 2
              ? HOOF_RIM(px, y, pz)
              : FUR_LIMB_TAN(px, y, pz);
          point(px, y, pz, col);
        }
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated V3.2 Rig Builder (Lazy)
 * ========================================================================== */

function _w8aOrig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 46.0, 34],
    lip: MOUTH_LIP,
    tip: 42,
    skin: shadeSpottedFawn,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -6, 1, 0.2, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -6, -1, 0.2, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 15, 1, 0.2, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 15, -1, 0.2, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 28, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 28, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 35, tip: 42 },
    solve(n, t, clip) {
      const isSpecial = clip === 'special' || clip === 'roar';
      const isNibble = clip === 'attack_bite';

      if (n.name === 'jaw') {
        n.rotation.x += isNibble || isSpecial
          ? 0.3 * (0.5 + 0.5 * Math.sin(t * 7.0))
          : 0.04 * (0.5 + 0.5 * Math.sin(t * 2.0));
      } else if (n.name === 'neck' && isNibble) {
        n.rotation.x += 0.35 * (0.5 + 0.5 * Math.sin(t * 3.0));
      } else if (n.name === 'head') {
        // Curious woodland fawn head tilt
        n.rotation.z += 0.1 * Math.sin(t * 1.9);
      } else if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.z += s * (0.14 * Math.sin(t * 3.2 + (s > 0 ? 0.8 : 0)));
      } else if (n.name === 'tail_0') {
        n.rotation.x += 0.16 + 0.1 * Math.sin(t * 4.5);
      } else if (n.name === 'tail_1') {
        n.rotation.y += 0.32 * Math.sin(t * 5.2);
      }
    },
  });

  const add = sculptor(builder);
  const addEye = (name, parent, pivot, lo, hi, fn) =>
    builder.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          if (c) g.set(ix, iy, iz, c, mat);
          else g.clear(ix, iy, iz);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat));
    });

  // 1. Slender Spotted Fawn Haunches (`pelvis`, z = -22..-6)
  add('pelvis', 'root', [0, 29, -14], [-11, 21, -24], [11, 39, -3], ({ loft }) => {
    loft(BODY_PROFILE, -22, -6, shadeSpottedFawn);
    pelvisToTorsoPlug.draw(loft, FUR_CHESTNUT);
  });

  // 2. Dappled Woodland Fawn Torso (`torso`, z = -6..15)
  add('torso', 'pelvis', [0, 30, -6], [-11, 20, -9], [11, 42, 18], ({ loft }) => {
    loft(BODY_PROFILE, -6, 15, shadeSpottedFawn);
    torsoToPelvisPlug.draw(loft, FUR_CHESTNUT);
    torsoToNeckPlug.draw(loft, FUR_CHESTNUT);
  });

  // 3. Slender Upright Neck with Woven Verdigris Silk Collar & Golden Bell (`neck`, z = 15..28)
  add('neck', 'torso', [0, 34, 15], [-9, 26, 11], [9, 53, 30], ({ point, loft }) => {
    loft(BODY_PROFILE, 15, 28, shadeSpottedFawn);
    neckToTorsoPlug.draw(loft, FUR_CHESTNUT);
    neckToHeadPlug.draw(loft, FUR_FAWN_GOLD);
    addVerdigrisCollarAndBell(point);
  });

  // 4. Gentle Fawn Head, Glossy Doe Eyes & Soft Muzzle (`head`, z = 28..43)
  addEye('head', 'neck', [0, 49, 28], [-9, 42, 25], [9, 56, 45], ({ point, loft }, setMat) => {
    loft(BODY_PROFILE, 28, 43, mouth.upper);
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, FUR_FAWN_GOLD);

    // Option B recessed glossy dark doe eyes seated 1 voxel inside the |x|=4 fawn skull contour (zero boxy goggles)
    for (const sx of [-1, 1]) {
      for (let y = 50; y <= 51; y++) {
        for (let z = 35; z <= 36; z++) {
          setMat(sx * 5, y, z, 0, 0);
          setMat(sx * 4, y, z, 0, 0);
          setMat(sx * 2, y, z, 0x111014, 1);
          const col = (y === 51 && z === 36) ? EYE_SPARKLE : EYE_DOE;
          setMat(sx * 3, y, z, col, 'eye_cornea');
        }
      }
      // Flush upper brow & lower orbital rim strictly at |x| = 3..4 in natural fawn fur (zero |x|=5 protrusion)
      for (let z = 35; z <= 36; z++) {
        setMat(sx * 4, 52, z, FUR_FAWN_GOLD(sx * 4, 52, z), 'eyelid_skin');
        setMat(sx * 3, 52, z, FUR_CHESTNUT(sx * 3, 52, z), 'eyelid_skin');
        setMat(sx * 4, 49, z, FUR_FAWN_GOLD(sx * 4, 49, z), 'eyelid_skin');
      }
      for (let y = 49; y <= 52; y++) {
        setMat(sx * 4, y, 34, FUR_FAWN_GOLD(sx * 4, y, 34), 1);
        setMat(sx * 4, y, 37, FUR_FAWN_GOLD(sx * 4, y, 37), 1);
      }
    }
    // Sealed interior throat bulkhead (z = 34..35) + interior-only vaulted palate roof (z = 37..39)
    for (let x = -2; x <= 2; x++) {
      for (let y = 44; y <= 48; y++) {
        for (let z = 34; z <= 35; z++) setMat(x, y, z, mouth.meta.throat, 1);
      }
    }
    for (const sx of [-1, 1]) {
      for (let z = 34; z <= 35; z++) {
        setMat(sx * 3, 44, z, BELLY_CREAM(sx * 3, 44, z), 1);
        setMat(sx * 3, 45, z, BELLY_CREAM(sx * 3, 45, z), 1);
      }
    }
    for (let z = 37; z <= 39; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 49 : ax === 1 ? 47 : 46;
        for (let y = 42; y < yRoof; y++) setMat(x, y, z, 0, 0);
        if (ax === 0) {
          setMat(x, yRoof, z, ORAL_PALATE, 1);
          setMat(x, yRoof + 1, z, FUR_FAWN_GOLD(x, yRoof + 1, z), 1);
        } else {
          setMat(x, yRoof, z, FUR_FAWN_GOLD(x, yRoof, z), 1);
        }
      }
    }
    // Soft cream crown tuft between ears (no antlers yet on young fawn)
    point(0, 54, 33, SPOT_CREAM);
    point(0, 54, 34, FUR_FAWN_GOLD(0, 54, 34));
  });

  // 5. Delicate Lower Jaw (`jaw`) — closed exterior fur chin/sides with interior-only cupped tongue trough
  addEye('jaw', 'head', [0, 46, 34], [-4, 43, 33], [4, 47, 43], ({ rod, loft }, setMat) => {
    loft(BODY_PROFILE, 34, 42, mouth.lower);
    // Keep solid cream chin underside (y = 43) and outer fawn lip walls (|x| = 2) intact; carve interior tongue trough at |x| <= 1
    for (let z = 34; z <= 36; z++) {
      for (let x = -2; x <= 2; x++) {
        setMat(x, 43, z, BELLY_CREAM(x, 43, z), 1);
        if (Math.abs(x) === 2) setMat(x, 44, z, BELLY_CREAM(x, 44, z), 1);
      }
    }
    for (let z = 37; z <= 39; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 46 : 44;
        for (let y = yTop + 1; y <= 47; y++) setMat(x, y, z, 0, 0);
        setMat(x, 43, z, BELLY_CREAM(x, 43, z), 1);
        if (ax === 2) {
          for (let y = 44; y <= 46; y++) setMat(x, y, z, FUR_FAWN_GOLD(x, y, z), 1);
        } else {
          setMat(x, 44, z, ORAL_TONGUE, 1);
        }
      }
    }
    // Keep closed cream/fawn lower lip at z = 40..42 so zero pink protrudes at rest
    for (let z = 40; z <= 42; z++) {
      const hw = z <= 41 ? 2 : 1;
      for (let x = -hw; x <= hw; x++) {
        setMat(x, 43, z, BELLY_CREAM(x, 43, z), 1);
        setMat(x, 44, z, BELLY_CREAM(x, 44, z), 1);
        if (Math.abs(x) === hw || z === 42) setMat(x, 45, z, FUR_FAWN_GOLD(x, 45, z), 1);
      }
    }
  });

  // 6. Wide Soft Leaf-Shaped Fawn Ears (`ear_L`, `ear_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const ex = sx * 5;
    add(
      `ear_${sideName}`,
      'head',
      [ex, 52, 30],
      [Math.min(ex, ex + sx * 10) - 2, 49, 24],
      [Math.max(ex, ex + sx * 10) + 2, 61, 33],
      ({ point }) => {
        fillLeafFawnEar(point, sx, ex, 52, 30);
      },
    );
  }

  // 7. 2-Segment Fluffy White-Tufted Wagging Fawn Tail (`tail_0..tail_1`)
  add('tail_0', 'pelvis', [0, 30, -22], [-4, 26, -29], [4, 34, -20], ({ point }) => {
    fillTaperedTube(point, 0, 30, -21, 0, 31, -27, 2.2, 2.0, (x, y, z) =>
      y > 30 ? FUR_CHESTNUT(x, y, z) : TAIL_WHITE(x, y, z),
    );
  });

  add('tail_1', 'tail_0', [0, 31, -27], [-4, 28, -35], [4, 36, -25], ({ point }) => {
    fillTaperedTube(point, 0, 31, -26, 0, 33, -33, 2.2, 0.8, (x, y, z) =>
      TAIL_WHITE(x, y, z),
    );
  });

  // 8. Slender Graceful Fawn Limbs with Dark Cloven Hooves (Grounded strictly at y = 0)
  const legDefs = [
    { key: 'FL', parent: 'torso', sx: -1, hipX: -6, hipY: 27, hipZ: 10, kneeX: -6, kneeY: 14, kneeZ: 11, footX: -6, footZ: 11 },
    { key: 'FR', parent: 'torso', sx: 1, hipX: 6, hipY: 27, hipZ: 10, kneeX: 6, kneeY: 14, kneeZ: 11, footX: 6, footZ: 11 },
    { key: 'BL', parent: 'pelvis', sx: -1, hipX: -6, hipY: 27, hipZ: -14, kneeX: -6, kneeY: 14, kneeZ: -17, footX: -6, footZ: -15 },
    { key: 'BR', parent: 'pelvis', sx: 1, hipX: 6, hipY: 27, hipZ: -14, kneeX: 6, kneeY: 14, kneeZ: -17, footX: 6, footZ: -15 },
  ];

  for (const l of legDefs) {
    add(
      `leg_${l.key}_upper`,
      l.parent,
      [l.hipX, l.hipY, l.hipZ],
      [l.hipX - 4, l.kneeY - 2, Math.min(l.hipZ, l.kneeZ) - 4],
      [l.hipX + 4, l.hipY + 4, Math.max(l.hipZ, l.kneeZ) + 4],
      ({ point }) => {
        fillTaperedTube(point, l.hipX, l.hipY, l.hipZ, l.kneeX, l.kneeY, l.kneeZ, 3.0, 1.9, (x, y, z) =>
          y > l.kneeY + 5 ? FUR_FAWN_GOLD(x, y, z) : FUR_LIMB_TAN(x, y, z),
        );
      },
    );

    add(
      `leg_${l.key}_lower`,
      `leg_${l.key}_upper`,
      [l.kneeX, l.kneeY, l.kneeZ],
      [l.kneeX - 3, 2, Math.min(l.kneeZ, l.footZ) - 3],
      [l.kneeX + 3, l.kneeY + 2, Math.max(l.kneeZ, l.footZ) + 3],
      ({ point }) => {
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ, l.footX, 3, l.footZ, 1.7, 1.4, (x, y, z) =>
          y < 7 ? BELLY_CREAM(x, y, z) : FUR_LIMB_TAN(x, y, z),
        );
      },
    );

    add(
      `foot_${l.key}`,
      `leg_${l.key}_lower`,
      [l.footX, 3, l.footZ],
      [l.footX - 3, 0, l.footZ - 3],
      [l.footX + 3, 4, l.footZ + 4],
      ({ point }) => {
        fillFawnClovenHoof(point, l.footX, l.footZ);
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy-Load Catalog Exports
 * ========================================================================== */

export const DEFAULT_BOUNDS = Object.freeze({
  width: 0.36,
  height: 0.7,
  depth: 0.9,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 0.34, y: 0.68, z: 0.84 }),
    offset: Object.freeze({ x: 0, y: 0.34, z: 0.04 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 95000,
  maxTriangles: 65000,
  maxDrawCalls: 26,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([0.78, 0.56, 0.88]),
  targetOffset: Object.freeze([0, 0.35, 0.05]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'emerald_glade_woodland_fauna',
  polityId: 'concord_emerald_bough',
  sizeTier: 'small_fauna',
  bodySizeM: 0.68,
  rigCategory: 'quadruped',
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  plainNamingVerified: true,
  animateStates: Object.freeze(['idle', 'loyal_trot', 'curious_tilt', 'nibble_clover', 'nap']),
  sculptMode: 'spotted_woodland_fawn',
});

function _w8aOrig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w8aOrig_createInstance(config = {}) {
  return new TameablePetArchetypeBase({
    id: ASSET_ID,
    packId: PACK_ID,
    name: ASSET_ENTRY.name,
    nameEn: ASSET_ENTRY.nameEn,
    category: ASSET_ENTRY.category,
    subCategory: ASSET_ENTRY.subCategory,
    bounds: DEFAULT_BOUNDS,
    colliders: COLLIDERS,
    config,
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
  name: '梅花幼鹿',
  nameEn: 'Spotted Woodland Fawn',
  lore: '常在翠环林间草甸与茶轩廊下徘徊的温顺梅花幼鹿，栗色细毛点缀浅白梅斑，偏爱蜜渍三叶草，熟悉后会贴身轻快随行并嗅寻林下松露。',
  category: 'pet',
  subCategory: 'woodland_fawn_companion',
  domain: 'cultures',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'cultures',
    'concord_emerald_bough',
    'pet',
    'small_fauna',
    'fawn',
    'truffle_sniff',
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
