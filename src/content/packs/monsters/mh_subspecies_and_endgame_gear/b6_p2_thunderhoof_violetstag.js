/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_thunderhoof_violetstag.js
 * Session 5 Phase 2 - Wave P2F48 Seat neon03:
 * `c8_end_thunderhoof_violetstag` (packId: `pack_c8_mh_subspecies_and_endgame_gear`)
 * 雷蹄紫角鹿 / Thunderhoof Violet-Antler Stag (S-Tier Endgame Subspecies).
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Graceful thunder-steppe ancient stag subspecies lofted continuously via
 *   `axialProfile` + `sculptor` + `loftSocketPlug` with imperial-violet coat,
 *   deep-indigo dorsal stripe, flowing silver-lavender chest and neck mane,
 *   and towering multi-tined violet-crystal lightning-rod antlers tipped in
 *   luminous gold and electric cyan arcs.
 * - Slender deer muzzle carved via `oralSculpt` (`oral: mouth.meta`), glowing
 *   gold eyes, alert deer ears (`ear_L`, `ear_R`), and a short silver-tufted
 *   stag tail (`tail_0 -> tail_1`).
 * - Long agile ungulate limbs (`leg_{FL,FR,BL,BR}_{upper,lower}` +
 *   `foot_{FL,FR,BL,BR}`) with sparking cyan fulgurite fetlock spurs and
 *   luminous golden cloven thunder-hooves strictly grounded at `y = 0`
 *   (`groundOffsetY = 0`) with `motionFit` (`preset: 'ungulate'`, FL/FR/BL/BR).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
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
  dignityTier: "ApexRegal",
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
      eyeGlow01: 0.45,
      eyeGlowHex: "#c498ff",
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
        -0.056,
        0,
        0.07
      ],
      "max": [
        -0.042,
        0.042,
        0.14
      ]
    },
    "center": [
      -0.049,
      0.021,
      0.105
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#facc15",
    "eyelidHex": "#3b0764",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#facc15",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.056,
        0,
        0.07
      ],
      "max": [
        0.07,
        0.042,
        0.14
      ]
    },
    "center": [
      0.063,
      0.021,
      0.105
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#facc15",
    "eyelidHex": "#3b0764",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#facc15",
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


export const ASSET_ID = 'c8_end_thunderhoof_violetstag';
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
const VOXEL_SIZE = 0.014; // 24mm per voxel (S-tier ancient stag ~2.0m tall to antlers, ~2.25m long)

/* ============================================================================
 * 1. Imperial-Violet Coat, Silver-Lavender Mane, Crystal Antler & Arc Palettes
 * ========================================================================== */

const FUR_VIOLET = paint('fur', 0x6b21a8);
const FUR_DEEP_INDIGO = paint('fur', 0x3b0764);
const FUR_LIMB_VIOLET = paint('fur', 0x4c1d95);
const FUR_SNOUT_AMETHYST = paint('fur', 0x9333ea);

const MANE_SILVER_LAVENDER = paint('fur', 0xf3e8ff);
const MANE_LILAC = paint('fur', 0xd8b4fe);
const MANE_ORCHID = paint('fur', 0xc084fc);

const ANTLER_ROOT = paint('ashlar', 0x9333ea);
const ANTLER_CRYSTAL = paint('ashlar', 0xc084fc);
const ARC_GOLD = 0xfacc15;
const ARC_WHITE_GOLD = 0xfef08a;
const ARC_CYAN = 0x38bdf8;
const ARC_ICE_CYAN = 0x7dd3fc;

const HOOF_GOLD = paint('metal', 0xfacc15);
const HOOF_DARK_RIM = paint('ashlar', 0x3b0764);
const NOSE_DARK = paint('ashlar', 0x1e1b4b);
const EYE_GOLD = 0xfef08a;
const EYE_PUPIL = 0x1e1b4b;

const ORAL_GUM = 0x7e22ce;
const ORAL_PALATE = 0x6b21a8;
const ORAL_TONGUE = 0xa855f7;

/* ============================================================================
 * 2. Ancient Thunder Stag Motion Profile, Ungulate Fit & Actions
 * ========================================================================== */


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (mat !== undefined) g.set(rx, ry, rz, color, mat);
      else g.set(rx, ry, rz, color);
    };
    const clear = (x, y, z) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (typeof g.clear === 'function') g.clear(rx, ry, rz);
      else g.set(rx, ry, rz, 0);
    };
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
    draw({ point, clear, rod, loft, g });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.42,
  moodTint: Object.freeze([0.98, 0.80, 0.08]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.12, 0, 0.144], max: [-0.072, 0.048, 0.24] }, center: [-0.096, 0.024, 0.192], facing: [-1, 0, 0], voxelSize: 0.024, pupilShape: 'HorizontalRect', irisHex: '#facc15', eyelidHex: '#3b0764', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.096, 0, 0.144], max: [0.144, 0.048, 0.24] }, center: [0.12, 0.024, 0.192], facing: [1, 0, 0], voxelSize: 0.024, pupilShape: 'HorizontalRect', irisHex: '#facc15', eyelidHex: '#3b0764', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'ungulate',
  intelligenceTier: 'Medium',
  attackStyle: 'antler_gore',
  emergentActions: Object.freeze(['doze', 'sleep', 'graze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'prowl',
  hearing: 'deer',
  strideHz: 1.95,
  sway: 0.056,
  lateral: 0.024,
  counter: 0.052,
  tailLag: 0.44,
  crestLag: 0.16,
  breathHz: 0.44,
  breath: 0.012,
  curiosity: 0.42,
  windup: 0.24,
  strike: 0.11,
  recovery: 0.28,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'attack_bite',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Cloven thunder-hooves pivot at y = 3 voxels, soles strictly at y = 0 (-3 * 0.024 = -0.072m)
const SOLE_Y_M = Number((-10 * VOXEL_SIZE).toFixed(5));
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
        Number((-2 * VOXEL_SIZE).toFixed(5)),
        Number((15 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'antler_crown',
      bone: 'head',
      at: Object.freeze([
        0,
        Number((28 * VOXEL_SIZE).toFixed(5)),
        Number((-4 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'chest_mane',
      bone: 'neck',
      at: Object.freeze([
        0,
        Number((-6 * VOXEL_SIZE).toFixed(5)),
        Number((6 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Graceful Tall Stag Axial Profile (Slender Haunches -> Upright Neck -> Head)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-28, 35.4, 5.8, 6.4],
  [-19, 36.4, 8.6, 8.8],
  [-6, 36.2, 7.8, 8.2],
  [8, 37.6, 9.6, 10.2],
  [18, 40.4, 9.2, 10.4],
  [26, 47.2, 6.8, 7.6],
  [32, 54.0, 5.8, 6.4],
  [38, 56.4, 5.4, 5.6],
  [45, 54.6, 3.8, 4.0],
  [50, 53.4, 2.7, 2.8],
]);

const MOUTH_LIP = (z) => 52.6 - Math.max(0, (z - 40) * 0.1);

function shadeVioletStag(x, y, z, v, u) {
  // Dark royal nose leather at muzzle tip
  if (z >= 49 && v > 0.05 && Math.abs(x) <= 2) {
    return NOSE_DARK(x, y, z);
  }
  // Pale silver-lavender belly & flowing ventral chest mane
  if (v < -0.38) {
    return z >= 12 ? MANE_SILVER_LAVENDER(x, y, z) : MANE_LILAC(x, y, z);
  }
  // Flowing silver-lilac neck ruff around upright neck
  if (z >= 16 && z <= 33 && v < 0.25) {
    return ((z + Math.round(y * 0.5)) % 3 === 0)
      ? MANE_SILVER_LAVENDER(x, y, z)
      : MANE_LILAC(x, y, z);
  }
  // Deep indigo dorsal stripe with subtle electric-cyan starlight flecks
  if (v > 0.62 && Math.abs(u) < 0.36 && z > -24 && z < 34) {
    if (Math.abs(x) <= 1 && ((z + 24) % 8 === 0)) {
      return ARC_CYAN;
    }
    return FUR_DEEP_INDIGO(x, y, z);
  }
  // Bright amethyst muzzle highlight
  if (z >= 40 && v > -0.15) {
    return FUR_SNOUT_AMETHYST(x, y, z);
  }
  // Subtle pale lilac flank spots on imperial-violet hide
  if (Math.abs(u) > 0.52 && z > -22 && z < 10 && Math.abs((z * 3 + Math.round(y * 2)) % 13) === 0) {
    return MANE_ORCHID(x, y, z);
  }
  return FUR_VIOLET(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Branched Crystal Antlers, Thunder Hooves)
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

function addLightningAntler(point, sx) {
  // Primary sweeping beam: skull crown -> outward/back -> high luminous lightning-rod tip
  fillTaperedTube(point, sx * 3, 61, 37, sx * 10, 68, 34, 1.8, 1.5, (x, y, z, t) =>
    t > 0.55 ? ANTLER_CRYSTAL(x, y, z) : ANTLER_ROOT(x, y, z),
  );
  fillTaperedTube(point, sx * 10, 68, 34, sx * 19, 76, 29, 1.5, 1.2, (x, y, z, t) =>
    t > 0.65 ? ARC_GOLD : ANTLER_CRYSTAL(x, y, z),
  );
  fillTaperedTube(point, sx * 19, 76, 29, sx * 24, 84, 32, 1.2, 0.7, (x, y, z, t) =>
    t > 0.5 ? ARC_WHITE_GOLD : ARC_GOLD,
  );

  // Forward brow tine (lightning-gold glowing spike)
  fillTaperedTube(point, sx * 7, 65, 36, sx * 10, 72, 44, 1.2, 0.65, (x, y, z, t) =>
    t > 0.55 ? ARC_WHITE_GOLD : ARC_GOLD,
  );

  // Mid electric-cyan arc tine rising upward
  fillTaperedTube(point, sx * 14, 72, 32, sx * 16, 83, 38, 1.2, 0.65, (x, y, z, t) =>
    t > 0.6 ? ARC_ICE_CYAN : ARC_CYAN,
  );

  // Rear crown fork tine sweeping upward-back
  fillTaperedTube(point, sx * 17, 75, 30, sx * 22, 82, 22, 1.1, 0.6, (x, y, z, t) =>
    t > 0.55 ? ARC_CYAN : ANTLER_CRYSTAL(x, y, z),
  );

  // Inner royal crown tine curving inward to frame the lightning arc
  fillTaperedTube(point, sx * 12, 70, 33, sx * 9, 79, 28, 1.0, 0.55, (x, y, z, t) =>
    t > 0.5 ? ARC_GOLD : ANTLER_CRYSTAL(x, y, z),
  );
}

function fillThunderHoof(point, footX, footZ) {
  // Cloven golden-lightning ungulate hoof strictly grounded at y = 0..3
  for (let y = 0; y <= 3; y += 1) {
    const rx = y === 0 ? 2.6 : y === 1 ? 2.5 : y === 2 ? 2.2 : 2.0;
    const rz = y === 0 ? 3.2 : y === 1 ? 3.0 : y === 2 ? 2.6 : 2.2;
    for (let dz = -3; dz <= 4; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        // Subtle front cloven split at y = 0..1
        if (y <= 1 && dx === 0 && dz >= 2) continue;
        const d = (dx * dx) / (rx * rx) + ((dz - 0.4) * (dz - 0.4)) / (rz * rz);
        if (d <= 1.0) {
          const px = footX + dx;
          const pz = footZ + dz;
          const col = y === 0
            ? ARC_WHITE_GOLD
            : y === 1
              ? HOOF_GOLD(px, y, pz)
              : y === 2
                ? HOOF_DARK_RIM(px, y, pz)
                : FUR_LIMB_VIOLET(px, y, pz);
          point(px, y, pz, col);
        }
      }
    }
  }
  // Sparkling cyan fulgurite fetlock spur sweeping back from ankle (y = 2..6)
  fillTaperedTube(point, footX, 3, footZ - 1, footX, 6, footZ - 5, 1.1, 0.55, (x, y, z, t) =>
    t > 0.55 ? ARC_ICE_CYAN : ARC_CYAN,
  );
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

  const violet = 0x522e73;
  const violetLight = 0x7c4fa6;
  const violetDeep = 0x2f1847;
  const lavender = 0xcbb0f2;
  const sparkGold = 0xf5c842;
  const antlerDark = 0x452b63;
  const hoofDark = 0x1b1224;

  const prof = anatomicalProfile([
    { z: -40, cy: 76, rx: 6.4, ryTop: 8.6, ryBot: 9.4, ...ANATOMY_STATIONS.muscular_croup },
    { z: -29, cy: 78, rx: 14.4, ryTop: 18.4, ryBot: 20.0, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.22 },
    { z: -12, cy: 76, rx: 14.8, ryTop: 18.8, ryBot: 21.0, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.42 },
    { z: 7, cy: 75, rx: 15.8, ryTop: 21.4, ryBot: 23.4, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.46 },
    { z: 22, cy: 77, rx: 14.8, ryTop: 23.6, ryBot: 22.0, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.28 },
    { z: 36, cy: 77, rx: 8.8, ryTop: 13.4, ryBot: 14.6, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const vShade = (x, y, z, vNorm) => {
    const ax = Math.abs(x);
    if (z <= -33 && y >= 66 && y <= 84 && ax <= 5.8) return { color: lavender, mat: 'fur' };
    if (vNorm > 0.72 && ax <= 2.2) return { color: lavender, mat: 'fur' };
    if (vNorm < -0.46) return { color: violetDeep, mat: 'fur' };
    const f = coatFlowRelief(x, y, z, 0.52, 0.16, 101);
    if (f > 0.30 && Math.abs((z + y) % 14) <= 1.2) return { color: sparkGold, mat: 'horn' };
    if (f > 0.18) return { color: violetLight, mat: 'fur' };
    if (f < -0.22) return { color: violetDeep, mat: 'fur' };
    return { color: violet, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(builder);
  const HEAD_PIVOT = [0, 112, 46];
  const EYE_X_ABS = 5.1;
  const EYE_Y = 113;
  const EYE_Z = 53;

  bone('torso', 'root', [0, 76, 0], [-22, 46, -48], [22, 112, 44], ({ loft }) => {
    loft(prof, -40, 36, vShade, { capStart: true, capEnd: true });
  });

  bone('neck', 'torso', [0, 79, 25], [-16, 59, 11], [16, 118, 52], ({ sweep }) => {
    sweep([
      { x: 0, y: 79, z: 17, rx: 13.6, ryTop: 18.4, ryBot: 17.6, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 83, z: 25, rx: 11.0, ryTop: 14.6, ryBot: 14.4, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 92, z: 32, rx: 8.8, ryTop: 11.4, ryBot: 11.0, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 102, z: 40, rx: 6.8, ryTop: 8.4, ryBot: 8.0, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 112, z: 46, rx: 5.5, ryTop: 6.4, ryBot: 6.0, ...ANATOMY_STATIONS.head_cranium },
    ], (x, y, z, vNorm) => ({
      color: vNorm < -0.32 ? lavender : (vNorm > 0.68 ? violetLight : violet),
      mat: 'fur',
    }), {
      capStart: true,
      capEnd: true,
      startCollar: { length: 7, bendRad: 0.52, color: { color: violetDeep, mat: 'fur' } },
      endCollar: { length: 4, bendRad: 0.36, color: { color: violetDeep, mat: 'fur' } },
    });
  });

  let builtSockets = EYE_SOCKETS;
  bone('head', 'neck', HEAD_PIVOT, [-11, 98, 42], [11, 124, 68], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 112, z: 45, rx: 5.6, ryTop: 6.2, ryBot: 6.0, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 111, z: 52, rx: 5.7, ryTop: 6.2, ryBot: 6.2, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 108, z: 59, rx: 3.9, ryTop: 4.3, ryBot: 3.9, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 106, z: 64, rx: 2.9, ryTop: 3.1, ryBot: 2.8, ...ANATOMY_STATIONS.head_muzzle },
    ], (x, y, z, vNorm) => ({
      color: z >= 63 ? 0x1a1222 : (vNorm < -0.40 ? lavender : (vNorm > 0.55 ? violetLight : violet)),
      mat: z >= 63 ? 'hide' : 'fur',
    }), { capStart: true, capEnd: 'dome' });
    builtSockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: vs,
      eyeXAbs: EYE_X_ABS, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: 0xd99b08, irisBrightHex: 0xffe45e, pupilHex: 0x100c14,
      scleraHex: 0xf4edff, catchlightHex: 0xffffff, eyelidHex: violetDeep, browHex: lavender, nocturnal: true,
    });
  });

  bone('jaw', 'head', [0, 106, 51], [-5, 100, 48], [5, 109, 65], ({ sweep }) => {
    sweep([
      { x: 0, y: 106.5, z: 50, rx: 3.7, ryTop: 1.9, ryBot: 2.3 },
      { x: 0, y: 105.0, z: 57, rx: 2.8, ryTop: 1.5, ryBot: 1.8 },
      { x: 0, y: 104.0, z: 63, rx: 2.2, ryTop: 1.3, ryBot: 1.5 },
    ], (x, y, z) => ({ color: z >= 61 ? 0x1a1222 : lavender, mat: z >= 61 ? 'hide' : 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 4.2, 116, 46], [s < 0 ? -14 : 2, 114, 41], [s < 0 ? -2 : 14, 128, 50], ({ sweep }) => {
      sweep([
        { x: s * 4.2, y: 115, z: 46, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
        { x: s * 7.4, y: 120, z: 45, rx: 2.1, ryTop: 1.8, ryBot: 1.6 },
        { x: s * 9.5, y: 125, z: 44, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
      ], (x, y, z) => ({ color: z > 45.2 ? lavender : violetDeep, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
    bone(`antler_${tag}`, 'head', [s * 2.5, 118, 49], [s < 0 ? -34 : 0, 116, 30], [s < 0 ? 0 : 34, 162, 62], ({ sweep }) => {
      sweep([
        { x: s * 2.5, y: 117, z: 49, rx: 1.5, ryTop: 1.5, ryBot: 1.5 },
        { x: s * 8.5, y: 127, z: 44, rx: 1.4, ryTop: 1.4, ryBot: 1.4 },
        { x: s * 14.5, y: 138, z: 42, rx: 1.2, ryTop: 1.2, ryBot: 1.2 },
        { x: s * 19.5, y: 151, z: 45, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
        { x: s * 22.0, y: 158, z: 48, rx: 0.7, ryTop: 0.7, ryBot: 0.7 },
      ], (x, y) => ({ color: y > 143 ? sparkGold : antlerDark, mat: 'horn' }), { capStart: true, capEnd: 'dome' });
      sweep([{ x: s * 6.5, y: 125, z: 45, rx: 1.1, ryTop: 1.1, ryBot: 1.1 }, { x: s * 9.2, y: 132, z: 54, rx: 0.7, ryTop: 0.7, ryBot: 0.7 }], () => ({ color: sparkGold, mat: 'horn' }), { capStart: true, capEnd: 'dome' });
      sweep([{ x: s * 12.2, y: 134, z: 43, rx: 1.0, ryTop: 1.0, ryBot: 1.0 }, { x: s * 17.8, y: 141, z: 50, rx: 0.7, ryTop: 0.7, ryBot: 0.7 }], () => ({ color: sparkGold, mat: 'horn' }), { capStart: true, capEnd: 'dome' });
      sweep([{ x: s * 16.5, y: 142, z: 42, rx: 0.9, ryTop: 0.9, ryBot: 0.9 }, { x: s * 24.5, y: 149, z: 38, rx: 0.7, ryTop: 0.7, ryBot: 0.7 }], () => ({ color: sparkGold, mat: 'horn' }), { capStart: true, capEnd: 'dome' });
    });
  }

  bone('tail_0', 'torso', [0, 77, -39], [-5, 62, -48], [5, 81, -36], ({ sweep }) => {
    sweep([
      { x: 0, y: 77, z: -38, rx: 2.6, ryTop: 2.6, ryBot: 2.6 },
      { x: 0, y: 70, z: -43, rx: 2.9, ryTop: 2.3, ryBot: 2.7 },
      { x: 0, y: 64, z: -44, rx: 2.1, ryTop: 1.8, ryBot: 2.1 },
    ], (x, y, z) => ({ color: z > -41.5 ? lavender : violetDeep, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 9.0;
    const hx = s * 9.4;
    bone(`leg_F${side}_upper`, 'torso', [fx, 66, 23], [fx - 10, 26, 12], [fx + 10, 84, 34], ({ limb }) => {
      limb([
        { x: fx, y: 78, z: 21, rxLat: 5.8, rxMed: 6.0, rFront: 7.6, rBack: 7.2 },
        { x: fx, y: 60, z: 23, rxLat: 5.2, rxMed: 5.2, rFront: 6.4, rBack: 6.6 },
        { x: fx, y: 42, z: 22, rxLat: 4.5, rxMed: 4.4, rFront: 5.0, rBack: 5.4 },
        { x: fx, y: 28, z: 23, rxLat: 4.0, rxMed: 3.9, rFront: 4.2, rBack: 4.4 },
      ], (x, y, z, vNorm) => (y < 38 ? { color: violetDeep, mat: 'fur' } : vShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 28, 23], [fx - 8, 8, 15], [fx + 8, 32, 32], ({ limb }) => {
      limb([
        { x: fx, y: 29, z: 23, rxLat: 4.0, rxMed: 3.9, rFront: 4.2, rBack: 4.4 },
        { x: fx, y: 19, z: 23, rxLat: 3.8, rxMed: 3.8, rFront: 3.9, rBack: 4.1 },
        { x: fx, y: 10, z: 23.5, rxLat: 4.1, rxMed: 4.1, rFront: 4.1, rBack: 4.3 },
      ], () => ({ color: violetDeep, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`foot_F${side}`, `leg_F${side}_lower`, [fx, 10, 23.5], [fx - 8, 0, 15], [fx + 8, 13, 33], ({ hoof }) => {
      hoof({
        cx: fx, cz: 23.5, fetlockY: 10, pasternR: 3.7, hoofRadiusX: 4.2, hoofLenBack: 4.1, hoofLenFront: 4.9,
        hoofHeight: 6, pasternFwd: 1.5, cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: true, sideSign: s,
        colors: { pastern: violetDeep, coronet: sparkGold, hoofRim: 0x3b2a4d, hoofMid: hoofDark, hoofDark: 0x120a18, fetlockHair: lavender },
      });
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 68, -24], [hx - 11, 26, -44], [hx + 11, 88, -11], ({ limb }) => {
      limb([
        { x: hx, y: 80, z: -23, rxLat: 6.6, rxMed: 6.8, rFront: 9.0, rBack: 8.6 },
        { x: hx, y: 62, z: -27, rxLat: 5.7, rxMed: 5.7, rFront: 7.4, rBack: 7.4 },
        { x: hx, y: 44, z: -33, rxLat: 4.8, rxMed: 4.6, rFront: 5.4, rBack: 6.0 },
        { x: hx, y: 29, z: -31, rxLat: 4.0, rxMed: 3.9, rFront: 4.3, rBack: 4.5 },
      ], (x, y, z, vNorm) => (y < 38 ? { color: violetDeep, mat: 'fur' } : vShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 29, -31], [hx - 8, 8, -39], [hx + 8, 33, -22], ({ limb }) => {
      limb([
        { x: hx, y: 30, z: -31, rxLat: 4.0, rxMed: 3.9, rFront: 4.2, rBack: 4.5 },
        { x: hx, y: 19, z: -29.5, rxLat: 3.8, rxMed: 3.8, rFront: 3.9, rBack: 4.1 },
        { x: hx, y: 10, z: -28.8, rxLat: 4.1, rxMed: 4.1, rFront: 4.1, rBack: 4.3 },
      ], () => ({ color: violetDeep, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`foot_B${side}`, `leg_B${side}_lower`, [hx, 10, -28.8], [hx - 8, 0, -38], [hx + 8, 13, -20], ({ hoof }) => {
      hoof({
        cx: hx, cz: -28.8, fetlockY: 10, pasternR: 3.7, hoofRadiusX: 4.2, hoofLenBack: 4.1, hoofLenFront: 4.9,
        hoofHeight: 6, pasternFwd: 1.5, cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: true, sideSign: s,
        colors: { pastern: violetDeep, coronet: sparkGold, hoofRim: 0x3b2a4d, hoofMid: hoofDark, hoofDark: 0x120a18, fetlockHair: lavender },
      });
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
  width: 1.28,
  height: 2.08,
  depth: 2.38,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.1, y: 1.95, z: 2.25 }),
    offset: Object.freeze({ x: 0, y: 0.98, z: 0.05 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 115000,
  maxTriangles: 80000,
  maxDrawCalls: 26,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([2.15, 1.6, 2.25]),
  targetOffset: Object.freeze([0, 0.95, 0.15]),
  fov: 36,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'fulgurite_steppe_apex_ungulate',
  variantClassification: 'elemental_subspecies',
  habitatBiome: 'fulgurite_violet_steppe',
  threatTier: 'S',
  weaknessDamageType: 'ice_bludgeoning',
  sizeTier: 'large_beast',
  bodySizeM: 2.35,
  rigCategory: 'quadruped',
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  circadianHabit: 'crepuscular',
  sculptMode: 'thunderhoof_stag',
});

function _w8aOrig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w8aOrig_createInstance(config = {}) {
  return new ArticulatedCreatureSculptBase({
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
  name: '雷蹄紫角鹿',
  nameEn: 'Thunderhoof Violet-Antler Stag',
  lore: '踏电疾驰于雷鸣荒原的紫毛古鹿亚种，踏蹄即在地面留存电弧，冰属性重击冻结前蹄后集中打头可折引雷角。',
  category: 'creature',
  subCategory: 'endgame_subspecies_stag',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'subspecies',
    'endgame',
    'thunderhoof_violetstag',
    'thunder_stag',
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
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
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
