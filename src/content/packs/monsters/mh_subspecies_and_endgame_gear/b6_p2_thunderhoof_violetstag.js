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
        -0.12,
        0,
        0.144
      ],
      "max": [
        -0.072,
        0.048,
        0.24
      ]
    },
    "center": [
      -0.096,
      0.024,
      0.192
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.024,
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
        0.096,
        0,
        0.144
      ],
      "max": [
        0.144,
        0.048,
        0.24
      ]
    },
    "center": [
      0.12,
      0.024,
      0.192
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.024,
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
const VOXEL_SIZE = 0.024; // 24mm per voxel (S-tier ancient stag ~2.0m tall to antlers, ~2.25m long)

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
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 52.8, 40],
    lip: MOUTH_LIP,
    tip: 49,
    skin: shadeVioletStag,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -8, 1, 0.2, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -8, -1, 0.2, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 19, 1, 0.2, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 19, -1, 0.2, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 34, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 34, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 43, tip: 49 },
    solve(n, t, clip) {
      const isCharge = clip === 'attack_charge' || clip === 'run';
      const isRoar = clip === 'roar' || clip === 'special';
      const isStomp = clip === 'attack_stomp';

      if (n.name === 'jaw') {
        n.rotation.x += isRoar
          ? 0.44 * (0.5 + 0.5 * Math.sin(t * 5.8))
          : 0.04 * (0.5 + 0.5 * Math.sin(t * 1.6));
      } else if (n.name === 'neck') {
        if (isCharge) {
          // Lower antlers forward for thunder-charge gore
          n.rotation.x += 0.34;
        } else if (isRoar || isStomp) {
          n.rotation.x -= 0.2 * (0.5 + 0.5 * Math.sin(t * 4.2));
        }
      } else if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.z += s * (isCharge ? -0.26 : 0.1 * Math.sin(t * 2.8 + (s > 0 ? 0.5 : 0)));
      } else if (n.name === 'tail_0') {
        n.rotation.x += 0.12 + 0.08 * Math.sin(t * 3.0);
      } else if (n.name === 'tail_1') {
        n.rotation.y += 0.22 * Math.sin(t * 3.0 - 0.5);
      }
    },
  });

  const add = sculptor(builder);

  // 1. Agile Stag Haunches (`pelvis`, z = -28..-8)
  add('pelvis', 'root', [0, 36, -18], [-12, 26, -31], [12, 47, -4], ({ loft }) => {
    loft(BODY_PROFILE, -28, -8, shadeVioletStag);
    pelvisToTorsoPlug.draw(loft, FUR_VIOLET);
  });

  // 2. Deep Athletic Stag Chest & Silver-Violet Breast Mane (`torso`, z = -8..19)
  add('torso', 'pelvis', [0, 37, -8], [-14, 23, -12], [14, 52, 24], ({ point, loft }) => {
    loft(BODY_PROFILE, -8, 19, shadeVioletStag);
    torsoToPelvisPlug.draw(loft, FUR_VIOLET);
    torsoToNeckPlug.draw(loft, MANE_LILAC);

    // Lush cascading silver-lavender chest mane plume
    fillTaperedTube(point, 0, 32, 18, 0, 26, 22, 4.4, 1.4, (x, y, z, t) =>
      t > 0.6 ? MANE_SILVER_LAVENDER(x, y, z) : MANE_LILAC(x, y, z),
    );
    for (const sx of [-1, 1]) {
      fillTaperedTube(point, sx * 4, 34, 17, sx * 6, 28, 19, 2.8, 1.0, (x, y, z, t) =>
        t > 0.5 ? MANE_SILVER_LAVENDER(x, y, z) : MANE_ORCHID(x, y, z),
      );
    }
  });

  // 3. Regal Upright Stag Neck with Flowing Violet-Silver Mane (`neck`, z = 19..34)
  add('neck', 'torso', [0, 42, 19], [-12, 28, 14], [12, 62, 37], ({ point, loft }) => {
    loft(BODY_PROFILE, 19, 34, shadeVioletStag);
    neckToTorsoPlug.draw(loft, MANE_LILAC);
    neckToHeadPlug.draw(loft, FUR_VIOLET);

    // Swept dorsal & ventral silver-lavender neck mane
    fillTaperedTube(point, 0, 46, 21, 0, 56, 27, 3.0, 2.0, (x, y, z, t) =>
      t > 0.55 ? MANE_SILVER_LAVENDER(x, y, z) : MANE_LILAC(x, y, z),
    );
    fillTaperedTube(point, 0, 38, 25, 0, 48, 33, 3.8, 2.0, (x, y, z, t) =>
      t > 0.4 ? MANE_SILVER_LAVENDER(x, y, z) : MANE_LILAC(x, y, z),
    );
  });

  // 4. Noble Stag Head, Glowing Gold Eyes & Towering Branched Lightning Antlers (`head`, z = 34..50)
  sculptMatBone(builder, 'head', 'neck', [0, 56, 34], [-27, 48, 20], [27, 87, 52], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 34, 50, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === ORAL_PALATE || col === ORAL_GUM) {
        return shadeVioletStag(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, FUR_VIOLET);

    // Option B micro-recessed glowing gold stag eyes with horizontal pupil
    for (const sx of [-1, 1]) {
      for (let ey = 56; ey <= 59; ey += 1) {
        for (let ez = 40; ez <= 43; ez += 1) {
          clear(sx * 5, ey, ez);
          clear(sx * 4, ey, ez);
        }
      }
      for (let ey = 56; ey <= 57; ey += 1) {
        for (let ez = 40; ez <= 43; ez += 1) {
          point(sx * 3, ey, ez, 0x0f172a);
          const isPupil = ey === 57 && (ez === 41 || ez === 42);
          const isGlint = ey === 57 && ez === 43;
          const col = isGlint ? 0xffffff : isPupil ? EYE_PUPIL : EYE_GOLD;
          point(sx * 4, ey, ez, col, 'eye_cornea');
        }
      }
      for (let ez = 40; ez <= 43; ez += 1) {
        point(sx * 4, 58, ez, 0x3b0764, 'eyelid_skin');
        point(sx * 5, 58, ez, 0x3b0764, 'eyelid_skin');
        point(sx * 4, 59, ez, 0x3b0764, 'eyelid_skin');
        point(sx * 5, 59, ez, 0x3b0764, 'eyelid_skin');
      }
      // Towering branched violet-crystal & gold-cyan lightning antlers
      addLightningAntler(point, sx);
    }

    // Subtle glowing fulgurite forehead diamond crest
    point(0, 59, 43, ARC_CYAN);
    point(0, 60, 42, ARC_WHITE_GOLD);
    // Interior-only sealed throat bulkhead (z = 40..41) wrapped below/sides in violet-indigo coat
    for (let z = 40; z <= 41; z++) {
      for (let x = -3; x <= 3; x++) point(x, 50, z, FUR_DEEP_INDIGO(x, 50, z));
      for (let y = 51; y <= 55; y++) {
        for (const sx of [-3, 3]) point(sx, y, z, FUR_VIOLET(sx, y, z));
        for (let x = -2; x <= 2; x++) point(x, y, z, mouth.meta.throat);
      }
    }
    // Interior-only vaulted palate roof (z = 45..46)
    for (let z = 45; z <= 46; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 55 : 53;
        for (let y = 48; y < yRoof; y++) clear(x, y, z);
        if (ax === 2) {
          for (let y = 53; y <= 55; y++) point(x, y, z, FUR_VIOLET(x, y, z));
        } else {
          point(x, 55, z, ax === 0 ? ORAL_PALATE : FUR_VIOLET(x, 55, z));
          point(x, 56, z, FUR_VIOLET(x, 56, z));
        }
      }
    }
    for (let z = 47; z <= 50; z++) {
      for (let x = -1; x <= 1; x++) clear(x, 52, z);
    }
  });

  // 5. Articulated Slender Lower Jaw (`jaw`)
  sculptMatBone(builder, 'jaw', 'head', [0, 53, 40], [-4, 49, 39], [4, 54, 50], ({ point, clear, rod, loft }) => {
    loft(BODY_PROFILE, 40, 49, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === ORAL_TONGUE || col === ORAL_GUM) {
        return shadeVioletStag(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition({ point }, false);
    fillTaperedTube(point, 0, 51, 44, 0, 49, 42, 1.3, 0.6, (x, y, z) =>
      MANE_SILVER_LAVENDER(x, y, z),
    );
    for (let z = 45; z <= 46; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 53 : 51;
        for (let y = yTop + 1; y <= 54; y++) clear(x, y, z);
        if (ax === 2) {
          for (let y = 50; y <= 53; y++) point(x, y, z, FUR_VIOLET(x, y, z));
        } else {
          point(x, 50, z, FUR_DEEP_INDIGO(x, 50, z));
          point(x, 51, z, ax === 0 ? ORAL_TONGUE : FUR_VIOLET(x, 51, z));
        }
      }
    }
  });

  // 6. Alert Tall Stag Ears (`ear_L`, `ear_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const ex = sx * 5;
    add(
      `ear_${sideName}`,
      'head',
      [ex, 59, 35],
      [Math.min(ex, ex + sx * 7) - 2, 57, 30],
      [Math.max(ex, ex + sx * 7) + 2, 66, 38],
      ({ point }) => {
        fillTaperedTube(point, ex, 59, 35, ex + sx * 6, 64, 32, 1.7, 0.7, (x, y, z, t) =>
          t > 0.65 ? MANE_SILVER_LAVENDER(x, y, z) : FUR_VIOLET(x, y, z),
        );
      },
    );
  }

  // 7. 2-Segment Tufted Silver-Violet Stag Tail (`tail_0..tail_1`)
  add('tail_0', 'pelvis', [0, 36, -28], [-4, 31, -38], [4, 40, -26], ({ point }) => {
    fillTaperedTube(point, 0, 36, -27, 0, 35, -36, 2.2, 1.8, (x, y, z) =>
      FUR_DEEP_INDIGO(x, y, z),
    );
  });

  add('tail_1', 'tail_0', [0, 35, -36], [-5, 30, -47], [5, 40, -34], ({ point }) => {
    fillTaperedTube(point, 0, 35, -35, 0, 36, -45, 2.2, 0.8, (x, y, z, t) =>
      t > 0.6 ? ARC_CYAN : MANE_SILVER_LAVENDER(x, y, z),
    );
  });

  // 8. Long Agile Ungulate Limbs with Glowing Thunder-Hooves (Grounded strictly at y = 0)
  const legDefs = [
    { key: 'FL', parent: 'torso', isFront: true, sx: -1, hipX: -8, hipY: 33, hipZ: 14, kneeX: -8, kneeY: 17, kneeZ: 15, footX: -8, footZ: 15 },
    { key: 'FR', parent: 'torso', isFront: true, sx: 1, hipX: 8, hipY: 33, hipZ: 14, kneeX: 8, kneeY: 17, kneeZ: 15, footX: 8, footZ: 15 },
    { key: 'BL', parent: 'pelvis', isFront: false, sx: -1, hipX: -8, hipY: 33, hipZ: -17, kneeX: -8, kneeY: 17, kneeZ: -21, footX: -8, footZ: -18 },
    { key: 'BR', parent: 'pelvis', isFront: false, sx: 1, hipX: 8, hipY: 33, hipZ: -17, kneeX: 8, kneeY: 17, kneeZ: -21, footX: 8, footZ: -18 },
  ];

  for (const l of legDefs) {
    add(
      `leg_${l.key}_upper`,
      l.parent,
      [l.hipX, l.hipY, l.hipZ],
      [l.hipX - 5, l.kneeY - 3, Math.min(l.hipZ, l.kneeZ) - 5],
      [l.hipX + 5, l.hipY + 5, Math.max(l.hipZ, l.kneeZ) + 5],
      ({ point }) => {
        fillTaperedTube(point, l.hipX, l.hipY, l.hipZ, l.kneeX, l.kneeY, l.kneeZ, 3.8, 2.4, (x, y, z) =>
          y > l.kneeY + 7 ? FUR_VIOLET(x, y, z) : FUR_LIMB_VIOLET(x, y, z),
        );
      },
    );

    add(
      `leg_${l.key}_lower`,
      `leg_${l.key}_upper`,
      [l.kneeX, l.kneeY, l.kneeZ],
      [l.kneeX - 4, 2, Math.min(l.kneeZ, l.footZ) - 5],
      [l.kneeX + 4, l.kneeY + 3, Math.max(l.kneeZ, l.footZ) + 4],
      ({ point }) => {
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ, l.footX, 3, l.footZ, 2.2, 1.8, (x, y, z) =>
          y < 8 ? FUR_DEEP_INDIGO(x, y, z) : FUR_LIMB_VIOLET(x, y, z),
        );
        // Swept lavender knee/hock plume
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ - 1, l.kneeX, l.kneeY - 3, l.kneeZ - 4, 1.3, 0.55, (x, y, z, t) =>
          t > 0.55 ? ARC_CYAN : MANE_LILAC(x, y, z),
        );
      },
    );

    add(
      `foot_${l.key}`,
      `leg_${l.key}_lower`,
      [l.footX, 3, l.footZ],
      [l.footX - 4, 0, l.footZ - 6],
      [l.footX + 4, 7, l.footZ + 5],
      ({ point }) => {
        fillThunderHoof(point, l.footX, l.footZ);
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
