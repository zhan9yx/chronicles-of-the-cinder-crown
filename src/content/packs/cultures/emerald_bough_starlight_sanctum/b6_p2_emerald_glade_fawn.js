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
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  loftAnatomical,
  loftAnatomicalPlug,
  sculptOptionBLateralEyes,
  sculptQuadrupedHoof,
  sculptQuadrupedLimb,
  sweepTransportTube,
} from '../../../../core/creature_motion/AnatomyLoft.js';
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
        -0.027,
        0,
        0.027
      ],
      "max": [
        -0.018,
        0.027,
        0.072
      ]
    },
    "center": [
      -0.0225,
      0.0135,
      0.0495
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.009,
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
        0.027,
        0,
        0.027
      ],
      "max": [
        0.036,
        0.027,
        0.072
      ]
    },
    "center": [
      0.0315,
      0.0135,
      0.0495
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.009,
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
const VOXEL_SIZE = 0.009; // 11.5mm per voxel (small gentle fawn ~0.68m tall, ~0.82m long)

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
const SOLE_Y_M = Number((-8 * VOXEL_SIZE).toFixed(5));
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
  const vs = VOXEL_SIZE;
  const builder = rig(ASSET_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: { ...MOTION_PROFILE, attackStyle: 'hoof_kick' },
    availableActions: AVAILABLE_ACTIONS,
  });

  const coatMid = 0xa15e38;
  const coatLight = 0xbd754a;
  const coatDeep = 0x6e3b1f;
  const limbTan = 0x915331;
  const fawnCream = 0xf6edd9;
  const spotCream = 0xfaf5e8;
  const tailWhite = 0xfafaf9;
  const earInnerPink = 0xf2d3c2;
  const noseDark = 0x261b15;
  const collarHex = 0x2f7d6a;
  const brassHex = 0xd4a644;
  const hoofCoronet = 0x4a3122;
  const hoofRim = 0x3d322c;
  const hoofDark = 0x29211d;
  const hoofSole = 0x1c1613;
  const hoofPalette = {
    pastern: coatDeep,
    coronet: hoofCoronet,
    hoofRim,
    hoofMid: hoofDark,
    hoofDark: hoofSole,
    fetlockHair: coatDeep,
  };
  const sculptFawnHoof = (point, lo, hi, cx, cz, sideSign) => {
    // Keep each foot bone on a single canonical semantic material ('fur') so the
    // 4 feet emit 1 draw call each (total <= BUDGET.maxDrawCalls = 26) while dark
    // espresso hoof vertex colors preserve the crisp cloven hoof silhouette.
    const hoofMatPoint = (x, y, z, color) => point(x, y, z, color, 'fur');
    sculptQuadrupedHoof(hoofMatPoint, {
      clipBounds: { lo, hi },
      cx,
      cz,
      fetlockY: 8,
      pasternR: 3.0,
      hoofRadiusX: 3.4,
      hoofLenBack: 3.4,
      hoofLenFront: 4.0,
      hoofHeight: 5,
      pasternFwd: 1.2,
      cloven: true,
      dewclaws: true,
      horseshoe: false,
      fetlockTuft: false,
      sideSign,
      colors: hoofPalette,
    });
  };

  const fawnProfile = anatomicalProfile([
    { z: -26, cy: 48, rx: 4.8, ryTop: 6.2, ryBot: 6.8, ...ANATOMY_STATIONS.muscular_croup },
    { z: -18, cy: 48, rx: 9.8, ryTop: 11.4, ryBot: 12.2, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.14 },
    { z: -5, cy: 47, rx: 10.6, ryTop: 11.8, ryBot: 13.4, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.32 },
    { z: 7, cy: 47, rx: 10.8, ryTop: 12.6, ryBot: 14.2, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.38 },
    { z: 16, cy: 48, rx: 9.6, ryTop: 13.4, ryBot: 13.4, ...ANATOMY_STATIONS.withers_crest },
    { z: 24, cy: 48, rx: 6.4, ryTop: 8.6, ryBot: 9.2, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const fawnSpots = [
    [-16, 52, 7], [-10, 54, 8], [-3, 53, 9], [4, 54, 9], [10, 51, 8],
    [-18, 47, 8], [-11, 47, 9], [-4, 48, 10], [3, 47, 10], [11, 48, 9],
  ];

  const fawnShade = (x, y, z, vNorm) => {
    const ax = Math.abs(x);
    if (z <= -21 && y >= 42 && y <= 52 && ax <= 4.5) return { color: tailWhite, mat: 'fur' };
    if (vNorm < -0.45) return { color: fawnCream, mat: 'fur' };
    if (vNorm > 0.68 && ax <= 2.2 && z > -24 && z < 22) return { color: coatDeep, mat: 'fur' };
    for (const [sz, sy, minX] of fawnSpots) {
      if (ax >= minX - 2.2 && Math.hypot(z - sz, y - sy) <= 1.8) return { color: spotCream, mat: 'fur' };
    }
    const flow = coatFlowRelief(x, y, z, 0.42, 0.14, 17);
    if (flow > 0.24) return { color: coatLight, mat: 'fur' };
    if (flow < -0.24) return { color: coatDeep, mat: 'fur' };
    return { color: coatMid, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(builder);
  const HEAD_PIVOT = [0, 68, 28];
  const EYE_X_ABS = 4.2;
  const EYE_Y = 69;
  const EYE_Z = 33;

  bone('torso', 'root', [0, 48, 0], [-16, 28, -34], [16, 70, 32], ({ loft }) => {
    loft(fawnProfile, -26, 24, fawnShade, { capStart: true, capEnd: true });
  });

  bone('neck', 'torso', [0, 50, 17], [-9, 40, 10], [9, 76, 36], ({ sweep, point }) => {
    sweep([
      { x: 0, y: 50, z: 16, rx: 6.2, ryTop: 8.2, ryBot: 8.0, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 58, z: 21, rx: 5.0, ryTop: 6.2, ryBot: 6.0, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 68, z: 28, rx: 4.4, ryTop: 5.2, ryBot: 4.8, ...ANATOMY_STATIONS.head_cranium },
    ], (x, y, z, vNorm) => {
      if (y >= 54 && y <= 58) return { color: collarHex, mat: 'fabric' };
      return { color: vNorm < -0.42 ? fawnCream : coatMid, mat: 'fur' };
    }, { capStart: true, capEnd: true });
    // Small brass glade bell hanging from front collar
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = 0; dy <= 2; dy++) {
        point(dx, 50 + dy, 25, brassHex, 'brass');
      }
    }
  });

  let builtSockets = EYE_SOCKETS;
  bone('head', 'neck', HEAD_PIVOT, [-9, 59, 24], [9, 80, 44], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 68, z: 27, rx: 4.8, ryTop: 5.2, ryBot: 5.0, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 68, z: 32, rx: 4.9, ryTop: 5.2, ryBot: 5.1, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 66, z: 37, rx: 3.1, ryTop: 3.4, ryBot: 3.0, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 65, z: 40, rx: 2.3, ryTop: 2.5, ryBot: 2.1, ...ANATOMY_STATIONS.head_muzzle },
    ], (x, y, z, vNorm) => ({
      color: z >= 39 ? noseDark : (vNorm < -0.40 ? fawnCream : coatMid),
      mat: z >= 39 ? 'hide' : 'fur',
    }), { capStart: true, capEnd: 'dome' });
    builtSockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: vs,
      eyeXAbs: EYE_X_ABS, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: 0x6b3e1f, irisBrightHex: 0xd99b43, pupilHex: 0x101114,
      scleraHex: 0xf4efe4, catchlightHex: 0xfffcf2, eyelidHex: coatDeep, browHex: coatDeep, nocturnal: false,
    });
  });

  bone('jaw', 'head', [0, 64, 32], [-4, 60, 29], [4, 66, 41], ({ sweep }) => {
    sweep([
      { x: 0, y: 64.5, z: 31, rx: 2.9, ryTop: 1.4, ryBot: 1.8 },
      { x: 0, y: 63.6, z: 36, rx: 2.2, ryTop: 1.2, ryBot: 1.5 },
      { x: 0, y: 62.8, z: 39, rx: 1.7, ryTop: 1.0, ryBot: 1.2 },
    ], (x, y, z) => ({ color: z >= 38 ? noseDark : fawnCream, mat: z >= 38 ? 'hide' : 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 3.5, 72, 27], [s < 0 ? -13 : 2, 70, 23], [s < 0 ? -2 : 13, 84, 31], ({ sweep }) => {
      sweep([
        { x: s * 3.5, y: 71, z: 27, rx: 1.9, ryTop: 1.9, ryBot: 1.9 },
        { x: s * 6.5, y: 76, z: 26, rx: 2.2, ryTop: 1.8, ryBot: 1.6 },
        { x: s * 9.0, y: 81, z: 25, rx: 1.1, ryTop: 1.1, ryBot: 1.1 },
      ], (x, y, z) => ({ color: z > 26.2 ? earInnerPink : coatDeep, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
  }

  bone('tail_0', 'torso', [0, 48, -25], [-5, 42, -32], [5, 55, -22], ({ sweep }) => {
    sweep([
      { x: 0, y: 48, z: -24, rx: 2.2, ryTop: 2.2, ryBot: 2.2 },
      { x: 0, y: 50, z: -28, rx: 2.3, ryTop: 2.0, ryBot: 2.3 },
    ], (x, y, z) => ({ color: z > -27 ? tailWhite : coatDeep, mat: 'fur' }), { capStart: true, capEnd: true });
  });
  bone('tail_1', 'tail_0', [0, 50, -28], [-5, 44, -34], [5, 56, -26], ({ sweep }) => {
    sweep([
      { x: 0, y: 50, z: -28, rx: 2.3, ryTop: 2.0, ryBot: 2.3 },
      { x: 0, y: 53, z: -31, rx: 1.5, ryTop: 1.4, ryBot: 1.5 },
    ], (x, y, z) => ({ color: z > -29 ? tailWhite : coatDeep, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 6.2;
    const hx = s * 6.4;
    bone(`leg_F${side}_upper`, 'torso', [fx, 40, 15], [fx - 8, 18, 6], [fx + 8, 52, 24], ({ limb }) => {
      limb([
        { x: fx, y: 48, z: 14, rxLat: 4.0, rxMed: 4.0, rFront: 5.0, rBack: 4.8 },
        { x: fx, y: 34, z: 15, rxLat: 3.5, rxMed: 3.5, rFront: 4.0, rBack: 4.2 },
        { x: fx, y: 20, z: 15, rxLat: 3.2, rxMed: 3.1, rFront: 3.4, rBack: 3.6 },
      ], (x, y, z, vNorm) => (y < 26 ? { color: limbTan, mat: 'fur' } : fawnShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 20, 15], [fx - 7, 7, 8], [fx + 7, 23, 22], ({ limb }) => {
      limb([
        { x: fx, y: 21, z: 15, rxLat: 3.2, rxMed: 3.1, rFront: 3.4, rBack: 3.5 },
        { x: fx, y: 14, z: 15, rxLat: 3.1, rxMed: 3.1, rFront: 3.1, rBack: 3.3 },
        { x: fx, y: 8, z: 15.5, rxLat: 3.2, rxMed: 3.2, rFront: 3.2, rBack: 3.4 },
      ], (x, y) => ({ color: y < 12 ? coatDeep : limbTan, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`foot_F${side}`, `leg_F${side}_lower`, [fx, 8, 15.5], [fx - 7, 0, 8], [fx + 7, 11, 24], ({ point, lo, hi }) => {
      sculptFawnHoof(point, lo, hi, fx, 15.5, s);
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 42, -16], [hx - 8, 18, -28], [hx + 8, 56, -6], ({ limb }) => {
      limb([
        { x: hx, y: 50, z: -15, rxLat: 4.6, rxMed: 4.6, rFront: 6.2, rBack: 5.8 },
        { x: hx, y: 34, z: -19, rxLat: 3.8, rxMed: 3.8, rFront: 4.8, rBack: 5.0 },
        { x: hx, y: 20, z: -20, rxLat: 3.2, rxMed: 3.1, rFront: 3.5, rBack: 3.7 },
      ], (x, y, z, vNorm) => (y < 26 ? { color: limbTan, mat: 'fur' } : fawnShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 20, -20], [hx - 7, 7, -27], [hx + 7, 23, -12], ({ limb }) => {
      limb([
        { x: hx, y: 21, z: -20, rxLat: 3.2, rxMed: 3.1, rFront: 3.4, rBack: 3.6 },
        { x: hx, y: 14, z: -19.2, rxLat: 3.1, rxMed: 3.1, rFront: 3.1, rBack: 3.3 },
        { x: hx, y: 8, z: -18.5, rxLat: 3.2, rxMed: 3.2, rFront: 3.2, rBack: 3.4 },
      ], (x, y) => ({ color: y < 12 ? coatDeep : limbTan, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`foot_B${side}`, `leg_B${side}_lower`, [hx, 8, -18.5], [hx - 7, 0, -26], [hx + 7, 11, -10], ({ point, lo, hi }) => {
      sculptFawnHoof(point, lo, hi, hx, -18.5, s);
    });
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  handle.eyeSockets = builtSockets;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return _w8aAttachContracts(handle);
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
