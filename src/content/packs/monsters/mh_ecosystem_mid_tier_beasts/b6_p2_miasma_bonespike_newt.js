/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_miasma_bonespike_newt.js
 * Session 5 Phase 2 - Wave P2F36 Seat neon03:
 * `c11_mhb_mon_miasma_bonespike_newt` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 瘴气骨刺鲵 / Miasma Bone-Spike Marsh Newt.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Giant swamp-miasma ribbed amphibian newt lofted continuously via
 *   `axialProfile` + `sculptor` + `loftSocketPlug` across a low-slung dark
 *   marsh grey-purple hide, pale protruding dorsal and lateral rib bone-spikes,
 *   swollen purple-brown miasma toxin sacs on the neck and back, and a broad
 *   flattened newt head.
 * - Wide toothed snapping jaws carved via `oralSculpt` (`oral: mouth.meta`),
 *   luminous venom-mint eyes, and a 4-segment undulating bone-spined finned
 *   tail (`tail_0 -> tail_1 -> tail_2 -> tail_3`).
 * - Broad sprawling webbed-clawed amphibious limbs
 *   (`leg_{FL,FR,BL,BR}_{upper,lower}` + `foot_{FL,FR,BL,BR}`) strictly
 *   grounded at `y = 0` (`groundOffsetY = 0`) with `motionFit`
 *   (`preset: 'heavy'`, FL/FR/BL/BR contacts).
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
import { axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "lizardfolk_reptile",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#3c362c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f5b22e",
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
        -0.154,
        0.066,
        0.198
      ],
      "max": [
        -0.11,
        0.11,
        0.242
      ]
    },
    "center": [
      -0.132,
      0.088,
      0.22
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "VerticalSlit",
    "irisHex": "#6effa8",
    "eyelidHex": "#2f3b36",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#6effa8",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.132,
        0.066,
        0.198
      ],
      "max": [
        0.176,
        0.11,
        0.242
      ]
    },
    "center": [
      0.154,
      0.088,
      0.22
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "VerticalSlit",
    "irisHex": "#6effa8",
    "eyelidHex": "#2f3b36",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#6effa8",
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


export const ASSET_ID = 'c11_mhb_mon_miasma_bonespike_newt';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
const VOXEL_SIZE = 0.022; // 22mm per voxel (~2.78m long, ~1.36m wide, ~0.82m tall)

/* ============================================================================
 * 1. Coherent Marsh Grey-Purple Hide, Pale Bone-Spike & Miasma Sac Palettes
 * ========================================================================== */

const SKIN_ABYSS = paint('scale', 0x1f1c26);
const SKIN_DARK = paint('scale', 0x2e2a38);
const SKIN_MID = paint('scale', 0x3f394d);
const SKIN_SLATE = paint('scale', 0x574f6b);
const BELLY_PALE = paint('fur', 0x6e6680);
const BELLY_MIST = paint('fur', 0x8a7d9e);

const BONE_BASE = paint('ashlar', 0xcfc7ba);
const BONE_PALE = paint('ashlar', 0xe8e1d5);
const BONE_VENOM_TIP = 0x75f0a8;

const MIASMA_SAC_DARK = paint('scale', 0x4b2f5e);
const MIASMA_SAC_GLOW = 0x9d6eff;
const MIASMA_SPOT = 0x8255d9;

const FIN_MEMBRANE = paint('scale', 0x363142);
const EYE_TOXIN = 0x75f0a8;
const EYE_PUPIL = 0x140f1c;
const TOOTH_PALE = 0xe8e1d5;

const ORAL_GUM = 0x6b3a5e;
const ORAL_PALATE = 0x824c73;
const ORAL_TONGUE = 0x9e5d8c;

/* ============================================================================
 * 2. Sprawling Amphibious Motion Profile, 4-Foot Fit & Action Repertoire
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: 'predator_gold',
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.154, 0.044, 0.176]),
      max: Object.freeze([-0.11, 0.132, 0.264]),
    }),
    center: Object.freeze([-0.132, 0.088, 0.22]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.022,
    pupilShape: 'VerticalSlit',
    irisHex: '#6effa8',
    eyelidHex: '#2f3b36',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.132, 0.044, 0.176]),
      max: Object.freeze([0.176, 0.132, 0.264]),
    }),
    center: Object.freeze([0.154, 0.088, 0.22]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.022,
    pupilShape: 'VerticalSlit',
    irisHex: '#6effa8',
    eyelidHex: '#2f3b36',
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'tongue_snap',
  emergentActions: Object.freeze(['throat_sac_croak', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'heavy',
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.24,
  sway: 0.095,
  lateral: 0.048,
  counter: 0.072,
  tailLag: 0.68,
  crestLag: 0.22,
  breathHz: 0.44,
  breath: 0.014,
  curiosity: 0.26,
  windup: 0.3,
  strike: 0.14,
  recovery: 0.34,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_tail_sweep',
  'attack_charge',
  'roar',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Broad sprawling amphibian feet pivot at y = 3 voxels, soles strictly at y = 0 (-3 * 0.022 = -0.066m)
const SOLE_Y_M = Number((-3 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((3 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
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
        Number((-1.0 * VOXEL_SIZE).toFixed(5)),
        Number((14 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_3',
      at: Object.freeze([
        0,
        Number((0.5 * VOXEL_SIZE).toFixed(5)),
        Number((-16 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Low-Slung Giant Marsh Newt Axial Profile (Tail Base -> Snout)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-28, 14.5, 5.4, 4.6],
  [-20, 15.6, 8.8, 6.8],
  [-10, 16.4, 11.4, 7.8],
  [0, 16.8, 12.2, 8.2],
  [11, 17.0, 11.4, 7.8],
  [20, 17.2, 8.8, 6.6],
  [27, 17.6, 8.2, 6.0],
  [35, 17.4, 9.6, 5.6],
  [43, 16.6, 8.0, 4.4],
  [49, 15.8, 5.4, 3.2],
]);

const MOUTH_LIP = (z) => 15.8 - Math.max(0, (z - 36) * 0.06);

function shadeMiasmaNewt(x, y, z, v, u) {
  // Pale mottled lavender-grey amphibian belly and throat
  if (v < -0.45) {
    return v < -0.7 ? BELLY_MIST(x, y, z) : BELLY_PALE(x, y, z);
  }
  // Toxic violet miasma speckles along dorsal back and flanks
  const spotHash = Math.abs((x * 13 + z * 7 + y * 5) % 23);
  if (v > 0.15 && spotHash === 0) {
    return MIASMA_SPOT;
  }
  if (v > 0.25 && spotHash === 1) {
    return MIASMA_SAC_GLOW;
  }
  // Dark marsh dorsal ridge shading
  if (v > 0.55) {
    return SKIN_ABYSS(x, y, z);
  }
  if (Math.abs(u) > 0.55 && ((z + Math.round(y * 0.5)) % 6) === 0) {
    return SKIN_SLATE(x, y, z);
  }
  return v > 0.1 ? SKIN_DARK(x, y, z) : SKIN_MID(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Pale Bone Spikes, Miasma Sacs, Webbed Feet)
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

function addPaleBoneSpike(point, x0, y0, z0, dx, dy, dz, rBase, venomTip = true) {
  fillTaperedTube(
    point,
    x0,
    y0,
    z0,
    x0 + dx,
    y0 + dy,
    z0 + dz,
    rBase,
    0.55,
    (x, y, z, t) => {
      if (venomTip && t > 0.8) return BONE_VENOM_TIP;
      if (t > 0.3) return BONE_PALE(x, y, z);
      return BONE_BASE(x, y, z);
    },
  );
}

function addMiasmaSac(point, cx, cy, cz, rx, ry, rz) {
  const irx = Math.ceil(rx);
  const iry = Math.ceil(ry);
  const irz = Math.ceil(rz);
  for (let dy = -iry; dy <= iry; dy += 1) {
    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        const d2 = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (d2 <= 1.0) {
          const px = Math.round(cx + dx);
          const py = Math.round(cy + dy);
          const pz = Math.round(cz + dz);
          const isCrest = dy > ry * 0.25 && d2 > 0.45;
          point(px, py, pz, isCrest ? MIASMA_SAC_GLOW : MIASMA_SAC_DARK(px, py, pz));
        }
      }
    }
  }
}

function fillAmphibianFoot(point, footX, footZ, sx) {
  // Broad flat webbed-toed amphibious foot strictly grounded at y = 0..3
  for (let dx = -4; dx <= 4; dx += 1) {
    for (let dz = -2; dz <= 4; dz += 1) {
      if (dx * dx + (dz - 1) * (dz - 1) <= 13) {
        for (let y = 0; y <= 2; y += 1) {
          const col = y === 0
            ? SKIN_ABYSS(footX + dx, y, footZ + dz)
            : y === 2
              ? SKIN_MID(footX + dx, y, footZ + dz)
              : SKIN_DARK(footX + dx, y, footZ + dz);
          point(footX + dx, y, footZ + dz, col);
        }
      }
    }
  }
  // Ankle cap up to y = 3
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (dx * dx + dz * dz <= 5) {
        point(footX + dx, 3, footZ + dz, SKIN_MID(footX + dx, 3, footZ + dz));
      }
    }
  }
  // Four splayed webbed amphibian toes with pale bone tips at y = 0..1
  for (const [tx, tz] of [
    [-3, 5],
    [-1, 6],
    [1, 6],
    [3, 5],
  ]) {
    const px = footX + tx * sx;
    const pz = footZ + tz;
    point(px, 0, pz, BONE_PALE(px, 0, pz));
    point(px, 1, pz - 1, SKIN_SLATE(px, 1, pz - 1));
  }
}

/* ============================================================================
 * 5. Articulated Miasma Bone-Spike Newt Rig Builder (Lazy)
 * ========================================================================== */

const NEWT_JOINT_LIMITS = Object.freeze({
  leg_FL_lower: Object.freeze({ rx: Object.freeze([-0.72, 0]), ry: Object.freeze([-0.14, 0.14]), rz: Object.freeze([-0.14, 0.14]) }),
  leg_FR_lower: Object.freeze({ rx: Object.freeze([-0.72, 0]), ry: Object.freeze([-0.14, 0.14]), rz: Object.freeze([-0.14, 0.14]) }),
  leg_BL_lower: Object.freeze({ rx: Object.freeze([0, 0.72]), ry: Object.freeze([-0.14, 0.14]), rz: Object.freeze([-0.14, 0.14]) }),
  leg_BR_lower: Object.freeze({ rx: Object.freeze([0, 0.72]), ry: Object.freeze([-0.14, 0.14]), rz: Object.freeze([-0.14, 0.14]) }),
});

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 15.6, 35],
    lip: MOUTH_LIP,
    tip: 48,
    skin: shadeMiasmaNewt,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -4, 1, 0.2, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -4, -1, 0.2, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 20, 1, 0.2, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 20, -1, 0.2, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 30, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 30, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    limits: NEWT_JOINT_LIMITS,
    solve(n, t, clip) {
      const isSweep = clip === 'attack_tail_sweep' || clip === 'special';
      const isBite = clip === 'attack' || clip === 'attack_bite' || clip === 'roar';
      const isFast = clip === 'run' || clip === 'attack_charge';

      if (n.name === 'jaw') {
        n.rotation.x += isBite
          ? 0.56 * (0.5 + 0.5 * Math.sin(t * 6.4))
          : 0.05 * (0.5 + 0.5 * Math.sin(t * 1.9));
      } else if (n.name === 'tail_0') {
        n.rotation.y += (isSweep ? 0.55 : isFast ? 0.34 : 0.2) * Math.sin(t * (isSweep ? 6.2 : 2.6));
      } else if (n.name === 'tail_1') {
        n.rotation.y += (isSweep ? 0.65 : isFast ? 0.44 : 0.28) * Math.sin(t * (isSweep ? 6.2 : 2.6) - 0.55);
      } else if (n.name === 'tail_2') {
        n.rotation.y += (isSweep ? 0.72 : isFast ? 0.52 : 0.35) * Math.sin(t * (isSweep ? 6.2 : 2.6) - 1.1);
      } else if (n.name === 'tail_3') {
        n.rotation.y += (isSweep ? 0.8 : isFast ? 0.6 : 0.42) * Math.sin(t * (isSweep ? 6.2 : 2.6) - 1.65);
      }
    },
  });
  // I6-W12 canonical PBR multi-material bone wrapper (preserves eye_cornea & eyelid_skin slots > 1)
  const _w12OrigBone_builder = builder.bone.bind(builder);
  const _w12PrimaryMat = (b) => {
    return 'skin_living';
  };
  const _w12PalMap = [
    [0xcfc7ba, 'plaster', null],
    [0xe8e1d5, 'plaster', null],
    [0x75f0a8, 'emissive_rune', null],
    [0x9d6eff, 'emissive_rune', null],
    [0x8255d9, 'emissive_rune', null],
    [0x1f1c26, 'skin_living', null],
    [0x2e2a38, 'skin_living', null],
    [0x3f394d, 'skin_living', null],
    [0x574f6b, 'skin_living', null],
    [0x6e6680, 'skin_living', null],
    [0x8a7d9e, 'skin_living', null],
    [0x4b2f5e, 'skin_living', null],
    [0x363142, 'skin_living', null],
    [0x6b3a5e, 'skin_living', null],
    [0x824c73, 'skin_living', null],
    [0x9e5d8c, 'skin_living', null],
  ];
  const _w12Nearest = (rgb, b) => {
    const r = (rgb >>> 16) & 0xff, gr = (rgb >>> 8) & 0xff, bl = rgb & 0xff;
    let bestD = 1e9, bestM = 'skin_living';
    for (let j = 0; j < _w12PalMap.length; j += 1) {
      const e = _w12PalMap[j];
      const hx = e[0];
      const dr = r - ((hx >>> 16) & 0xff), dg = gr - ((hx >>> 8) & 0xff), db = bl - (hx & 0xff);
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; bestM = e[1]; }
    }
    return bestM;
  };
  const _w12Classify = (g, b) => {
    const cells = g?.cells;
    if (!cells) return;
    const len = cells.length;
    for (let i = 0; i < len; i += 1) {
      const v = cells[i];
      if (!v || ((v >>> 24) !== 1)) continue;
      const rgb = v & 0xffffff;
      const mk = _w12Nearest(rgb, b);
      if (mk && mk !== 'skin_living') cells[i] = (g._resolveMatId(mk) << 24) | rgb;
    }
  };
  builder.bone = (boneName, parentName, pivot, dims, origin, drawFn) =>
    (!dims || typeof drawFn !== 'function')
      ? _w12OrigBone_builder(boneName, parentName, pivot, dims, origin, drawFn)
      :     _w12OrigBone_builder(boneName, parentName, pivot, dims, origin, (g) => {
      const pm = _w12PrimaryMat(boneName);
      g.materialKeys = [pm];
      g._matIndexByKey = new Map([[pm, 1]]);
      if (typeof drawFn === 'function') drawFn(g);
      _w12Classify(g, boneName);
    });



function sculptorWithHeadMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head') return base(name, parent, pivot, lo, hi, draw);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, mat = 1) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
        { color, material: mat, stepsPerSeg: 44 },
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
      draw({ point, rod, loft, clear });
    });
  };
}

  const add = sculptorWithHeadMat(builder);

  // 1. Pelvis: Low-Slung Marsh Newt Hips with Dorsal & Lateral Rib Bone-Spikes
  add('pelvis', 'root', [0, 16, -15], [-16, 8, -30], [16, 33, -1], ({ point, loft }) => {
    loft(BODY_PROFILE, -28, -4, shadeMiasmaNewt);
    pelvisToTorsoPlug.draw(loft, SKIN_DARK);

    // Protruding dorsal pale bone-spikes
    addPaleBoneSpike(point, 0, 23, -8, 0, 7, -3, 1.6, true);
    addPaleBoneSpike(point, 0, 22, -16, 0, 6, -3, 1.5, true);
    addPaleBoneSpike(point, 0, 20, -23, 0, 5, -3, 1.3, true);

    // Lateral rib bone-spikes & dorsal poison sacs
    for (const sx of [-1, 1]) {
      addPaleBoneSpike(point, sx * 9, 18, -11, sx * 5, 3, -2, 1.3, true);
      addPaleBoneSpike(point, sx * 7, 17, -19, sx * 4, 3, -2, 1.1, false);
      addMiasmaSac(point, sx * 5, 22, -13, 2.6, 2.0, 3.0);
    }
  });

  // 2. Torso: Broad Ribbed Newt Trunk with Exposed Bone-Spikes & Miasma Back Sacs
  add('torso', 'pelvis', [0, 17, -4], [-18, 8, -8], [18, 36, 24], ({ point, loft }) => {
    loft(BODY_PROFILE, -4, 20, shadeMiasmaNewt);
    for (const sx of [-1, 1]) {
      __w17cSweep(point, [
        [sx * 5.8, 25.5, 15.0, 2.2],
        [sx * 8.4, 23.0, 7.0, 2.7],
        [sx * 7.2, 21.5, -1.5, 2.2],
      ], SKIN_DARK);
    }
    torsoToPelvisPlug.draw(loft, SKIN_DARK);
    torsoToNeckPlug.draw(loft, SKIN_DARK);

    // Row of towering dorsal pale bone-spikes along the spine
    addPaleBoneSpike(point, 0, 24, -1, 0, 8, -3, 1.7, true);
    addPaleBoneSpike(point, 0, 25, 6, 0, 9, -3, 1.8, true);
    addPaleBoneSpike(point, 0, 24, 14, 0, 8, -3, 1.7, true);

    // Flanking protruding rib bone-spikes & purple-brown miasma toxin sacs
    for (const sx of [-1, 1]) {
      addPaleBoneSpike(point, sx * 11, 19, -2, sx * 5, 4, -2, 1.4, true);
      addPaleBoneSpike(point, sx * 11, 19, 6, sx * 6, 4, -2, 1.5, true);
      addPaleBoneSpike(point, sx * 10, 19, 14, sx * 5, 4, -2, 1.4, true);

      addMiasmaSac(point, sx * 6, 23, 2, 3.2, 2.3, 3.5);
      addMiasmaSac(point, sx * 6, 23, 11, 3.0, 2.2, 3.2);
    }
  });

  // 3. Neck: Swollen Parotoid Miasma Toxin Glands & Neck Bone Spines
  add('neck', 'torso', [0, 17, 20], [-14, 10, 17], [14, 32, 33], ({ point, loft }) => {
    loft(BODY_PROFILE, 20, 30, shadeMiasmaNewt);
    neckToTorsoPlug.draw(loft, SKIN_DARK);
    neckToHeadPlug.draw(loft, SKIN_DARK);
    // Recessed inner collar overlapping into head (avoids coplanar side stripe at z=30)
    fillTaperedTube(point, 0, 17, 27, 0, 17, 32, 4.4, 3.8, SKIN_DARK);

    addPaleBoneSpike(point, 0, 23, 24, 0, 6, -2, 1.5, true);
    for (const sx of [-1, 1]) {
      // Prominent lateral neck parotoid miasma poison sacs
      addMiasmaSac(point, sx * 8, 19, 25, 3.4, 2.8, 4.2);
      addPaleBoneSpike(point, sx * 7, 21, 22, sx * 4, 3, -2, 1.2, false);
    }
  });

  // 4. Head: Broad Flattened Newt Skull, Bold Bright Sickly-Lime Eyes & Upper Fang Row
  add('head', 'neck', [0, 17, 30], [-12, 11, 28], [12, 27, 51], ({ point, loft, clear}) => {
    const isOralNewt = (c) => c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE || c === mouth.meta.throat;
    loft(BODY_PROFILE, 30, 49, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(MOUTH_LIP(z));
      if (z >= 42 && z <= 45 && Math.abs(x) <= 2 && Math.abs(u) < 0.60) {
        if (Math.abs(x) <= 1) {
          if (y < lipZ + 3) return null;
          if (y === lipZ + 3) return ORAL_PALATE;
        } else {
          if (y < lipZ) return null;
          if (y === lipZ) return shadeMiasmaNewt(x, y, z, v, u);
        }
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralNewt(c) && (Math.abs(u) >= 0.50 || z >= 47)) return shadeMiasmaNewt(x, y, z, v, u);
      return c;
    });
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, SKIN_DARK);

    // Bold bright high-contrast sickly-lime 2x2x2 eye_cornea bins aligned to lodStep=2 (head lo[0]=-12, even)
    const EYE_LIME_BRIGHT = 0xb4ff39;
    for (const [x0, x1] of [[-8, -7], [6, 7]]) {
      for (let x = x0; x <= x1; x += 1) {
        for (let ey = 20; ey <= 21; ey += 1) {
          for (let ez = 38; ez <= 41; ez += 1) {
            point(x, ey, ez, EYE_LIME_BRIGHT, 'eye_cornea');
          }
          clear(x, ey, 42);
        }
        // Subtle low brow ridge behind the glowing eye so it pops sharply from the dark skull
        for (let ez = 38; ez <= 39; ez += 1) {
          point(x, 22, ez, 0x2f3b36, 'eyelid_skin');
        }
      }
    }
    for (const sx of [-1, 1]) {
      addMiasmaSac(point, sx * 6, 21, 35, 2.0, 1.6, 2.0);
      // Small swept rear skull bone horns
      addPaleBoneSpike(point, sx * 6, 21, 32, sx * 3, 3, -3, 1.2, false);

      // Sharp pale upper teeth along wide snout rim
      for (const tz of [41, 44, 47]) {
        const tx = sx * (tz === 47 ? 3 : tz === 44 ? 5 : 6);
        point(tx, 15, tz, TOOTH_PALE);
        point(tx, 14, tz, TOOTH_PALE);
      }
    }
  });

  // 5. Jaw: Wide Articulated Toothy Lower Amphibian Mandible (stray dark chin nub removed)
  add('jaw', 'head', [0, 15, 35], [-9, 12, 34], [9, 17, 49], ({ point, loft }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    __w17cSweep(point, [[-3.099, 15.6, 35, 2.5], [3.099, 15.6, 35, 2.5]], mouth.meta.gum);
    const isOralNewtJaw = (c) => c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE || c === mouth.meta.throat;
    loft(BODY_PROFILE, 35, 48, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(MOUTH_LIP(z));
      // Trim stray single-voxel chin nub beneath lower jaw
      if (y <= 12 && z >= 40) return null;
      if (y < lipZ && (Math.abs(u) >= 0.55 || z >= 47)) return shadeMiasmaNewt(x, y, z, v, u);
      if (z >= 42 && z <= 45 && Math.abs(x) <= 2 && y < lipZ) {
        if (Math.abs(x) <= 1) {
          if (y > lipZ - 3) return null;
          if (y === lipZ - 3) return ORAL_TONGUE;
          return SKIN_DARK(x, y, z);
        }
        return SKIN_DARK(x, y, z);
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralNewtJaw(c) && (Math.abs(u) >= 0.50 || z >= 47)) return shadeMiasmaNewt(x, y, z, v, u);
      return c;
    });
    for (let z = 42; z <= 45; z++) {
      const lipZ = Math.round(MOUTH_LIP(z));
      for (let x = -1; x <= 1; x++) {
        point(x, lipZ - 3, z, ORAL_TONGUE);
        if (lipZ - 4 >= 13) point(x, lipZ - 4, z, SKIN_DARK(x, lipZ - 4, z));
      }
      for (const s of [-2, 2]) {
        point(s, lipZ - 1, z, SKIN_DARK(s, lipZ - 1, z));
      }
    }
    mouth.dentition({ point }, false);
    for (const sx of [-1, 1]) {
      for (const tz of [42, 46]) {
        const tx = sx * (tz === 46 ? 3 : 5);
        point(tx, 16, tz, TOOTH_PALE);
      }
    }
  });

  // 6. Multi-Segment Flexible Bone-Spiked Finned Tail (`tail_0..tail_3`)
  add('tail_0', 'pelvis', [0, 15, -28], [-6, 8, -46], [6, 27, -26], ({ point }) => {
    fillTaperedTube(point, 0, 15, -27, 0, 14, -44, 4.6, 3.4, (x, y, z) =>
      y > 16 && z % 5 === 0 ? MIASMA_SPOT : SKIN_DARK(x, y, z),
    );
    // Tall dorsal amphibian fin crest + pale bone-spike rays
    for (let z = -29; z >= -43; z -= 1) {
      for (let y = 17; y <= 22; y += 1) {
        point(0, y, z, y === 22 ? MIASMA_SAC_GLOW : FIN_MEMBRANE(0, y, z));
      }
    }
    addPaleBoneSpike(point, 0, 19, -32, 0, 6, -3, 1.2, true);
    addPaleBoneSpike(point, 0, 18, -40, 0, 6, -3, 1.1, true);
  });

  add('tail_1', 'tail_0', [0, 14, -44], [-5, 7, -62], [5, 25, -42], ({ point }) => {
    fillTaperedTube(point, 0, 14, -43, 0, 13, -60, 3.4, 2.4, (x, y, z) =>
      SKIN_MID(x, y, z),
    );
    for (let z = -45; z >= -59; z -= 1) {
      for (let y = 15; y <= 21; y += 1) {
        point(0, y, z, y === 21 ? MIASMA_SPOT : FIN_MEMBRANE(0, y, z));
      }
      for (let y = 9; y <= 11; y += 1) {
        point(0, y, z, FIN_MEMBRANE(0, y, z));
      }
    }
    addPaleBoneSpike(point, 0, 17, -49, 0, 6, -3, 1.0, true);
    addPaleBoneSpike(point, 0, 16, -57, 0, 5, -3, 0.95, true);
  });

  add('tail_2', 'tail_1', [0, 13, -60], [-4, 6, -78], [4, 23, -58], ({ point }) => {
    fillTaperedTube(point, 0, 13, -59, 0, 12, -76, 2.4, 1.6, (x, y, z) =>
      SKIN_DARK(x, y, z),
    );
    for (let z = -61; z >= -75; z -= 1) {
      for (let y = 13; y <= 19; y += 1) {
        point(0, y, z, y === 19 ? MIASMA_SAC_GLOW : FIN_MEMBRANE(0, y, z));
      }
      for (let y = 8; y <= 11; y += 1) {
        point(0, y, z, FIN_MEMBRANE(0, y, z));
      }
    }
    addPaleBoneSpike(point, 0, 15, -66, 0, 5, -3, 0.9, true);
    addPaleBoneSpike(point, 0, 14, -73, 0, 4, -2, 0.85, false);
  });

  add('tail_3', 'tail_2', [0, 12, -76], [-3, 6, -94], [3, 20, -74], ({ point }) => {
    fillTaperedTube(point, 0, 12, -75, 0, 12, -91, 1.6, 0.7, (x, y, z) =>
      SKIN_ABYSS(x, y, z),
    );
    // Broad paddle-like amphibian tail fin blade with bone-spiked tip
    for (let z = -76; z >= -92; z -= 1) {
      const taper = Math.max(0, 1 - Math.abs(z + 84) / 9);
      const topY = Math.round(13 + 5 * taper);
      const botY = Math.round(11 - 4 * taper);
      for (let y = botY; y <= topY; y += 1) {
        point(0, y, z, y === topY ? MIASMA_SAC_GLOW : FIN_MEMBRANE(0, y, z));
      }
    }
    addPaleBoneSpike(point, 0, 12, -90, 0, 1, -4, 0.8, true);
  });

  // 7. Broad Sprawling Amphibious Limbs (Grounded strictly at y = 0)
  const legDefs = [
    { key: 'FL', parent: 'torso', sx: -1, hipX: -10, hipY: 14, hipZ: 12, kneeX: -19, kneeY: 10, kneeZ: 14, footX: -20, footZ: 16 },
    { key: 'FR', parent: 'torso', sx: 1, hipX: 10, hipY: 14, hipZ: 12, kneeX: 19, kneeY: 10, kneeZ: 14, footX: 20, footZ: 16 },
    { key: 'BL', parent: 'pelvis', sx: -1, hipX: -9, hipY: 13, hipZ: -17, kneeX: -18, kneeY: 10, kneeZ: -19, footX: -19, footZ: -17 },
    { key: 'BR', parent: 'pelvis', sx: 1, hipX: 9, hipY: 13, hipZ: -17, kneeX: 18, kneeY: 10, kneeZ: -19, footX: 19, footZ: -17 },
  ];

  for (const l of legDefs) {
    // 7a. Sprawling muscular upper limb
    add(
      `leg_${l.key}_upper`,
      l.parent,
      [l.hipX, l.hipY, l.hipZ],
      [Math.min(l.hipX, l.kneeX) - 5, l.kneeY - 4, Math.min(l.hipZ, l.kneeZ) - 5],
      [Math.max(l.hipX, l.kneeX) + 5, l.hipY + 5, Math.max(l.hipZ, l.kneeZ) + 5],
      ({ point }) => {
        fillTaperedTube(point, l.hipX, l.hipY, l.hipZ, l.kneeX, l.kneeY, l.kneeZ, 3.8, 3.0, (x, y, z) =>
          y > l.kneeY + 3 ? SKIN_DARK(x, y, z) : SKIN_MID(x, y, z),
        );
      },
    );

    // 7b. Stout amphibious forearm/shin with outer bone spur
    add(
      `leg_${l.key}_lower`,
      `leg_${l.key}_upper`,
      [l.kneeX, l.kneeY, l.kneeZ],
      [Math.min(l.kneeX, l.footX) - 5, 2, Math.min(l.kneeZ, l.footZ) - 5],
      [Math.max(l.kneeX, l.footX) + 5, l.kneeY + 4, Math.max(l.kneeZ, l.footZ) + 5],
      ({ point }) => {
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ, l.footX, 3, l.footZ, 2.9, 2.4, (x, y, z) =>
          SKIN_MID(x, y, z),
        );
        addPaleBoneSpike(point, l.kneeX + l.sx * 2, l.kneeY, l.kneeZ, l.sx * 3, 2, -2, 0.9, false);
      },
    );

    // 7c. Broad webbed clawed amphibian foot strictly grounded at y = 0
    add(
      `foot_${l.key}`,
      `leg_${l.key}_lower`,
      [l.footX, 3, l.footZ],
      [l.footX - 6, 0, l.footZ - 4],
      [l.footX + 6, 4, l.footZ + 7],
      ({ point }) => {
        fillAmphibianFoot(point, l.footX, l.footZ, l.sx);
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
  width: 1.15,
  height: 0.78,
  depth: 3.2,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.1, y: 0.75, z: 3.1 }),
    offset: Object.freeze({ x: 0, y: 0.38, z: -0.45 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 110000,
  maxTriangles: 78000,
  maxDrawCalls: 26,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([2.0, 1.25, 2.1]),
  targetOffset: Object.freeze([0, 0.38, -0.1]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'swamp_mistwood_amphibian',
  polityId: 'neutral_mistfen_apothecary_coven',
  sizeTier: 'large',
  bodySizeM: 3.1,
  rigCategory: 'aquatic',
  habitatMedium: 'amphibious',
  dietType: 'carnivore',
  sculptMode: 'amphibious_leviathan',
});

function _w7b_orig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w7b_orig_createInstance(config = {}) {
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '瘴气骨刺鲵',
  nameEn: 'Miasma Bone-Spike Marsh Newt',
  lore: '游荡在沼泽腐骨坑周边的灰紫巨鲵，背脊外露一排沾染瘴毒的苍白骨刺，利用疾风吹散毒雾后再从侧面突袭最稳妥。',
  category: 'creature',
  subCategory: 'miasma_amphibian',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'swamp_mistwood',
    'miasma_newt',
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
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
