/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_venomthorn_crest_lizard.js
 * Session 5 Phase 2 - Wave P2F40 Seat neon03:
 * `c11_mhb_mon_venomthorn_crest_lizard` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 毒棘飞冠蜥 / Venom-Thorn Frilled Stalker Lizard.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Agile woodland stalking lizard lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` across deep forest-emerald scales, pale
 *   sage underbelly, and a serrated magenta-violet venom-thorn dorsal crest
 *   tipped with luminous acid-lime venom barbs.
 * - Paired articulated neck-frill umbrellas (`frill_L`, `frill_R`) that flare
 *   wide during threat displays and venom-spit attacks, paired with a pointed
 *   fanged snout carved via `oralSculpt` (`oral: mouth.meta`), amber eyes,
 *   and a 4-segment flexible thorn-studded tail (`tail_0..tail_3`).
 * - Sprawling clawed reptilian limbs (`leg_{FL,FR,BL,BR}_{upper,lower}` +
 *   `foot_{FL,FR,BL,BR}`) strictly grounded at `y = 0` (`groundOffsetY = 0`)
 *   with `motionFit` (`preset: 'heavy'`, FL/FR/BL/BR contacts).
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
        -0.12,
        0.02,
        0.16
      ],
      "max": [
        -0.08,
        0.06,
        0.2
      ]
    },
    "center": [
      -0.1,
      0.04,
      0.18
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f2a424",
    "eyelidHex": "#3e6638",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2a424",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.1,
        0.02,
        0.16
      ],
      "max": [
        0.14,
        0.06,
        0.2
      ]
    },
    "center": [
      0.12,
      0.04,
      0.18
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f2a424",
    "eyelidHex": "#3e6638",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2a424",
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


export const ASSET_ID = 'c11_mhb_mon_venomthorn_crest_lizard';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
const VOXEL_SIZE = 0.02; // 20mm per voxel (~2.52m long, ~1.05m wide, ~0.82m tall)

/* ============================================================================
 * 1. Coherent Forest-Ink Green, Toxic Violet Frill & Acid-Venom Palettes
 * ========================================================================== */

const SCALE_INK = paint('scale', 0x1e2e24);
const SCALE_DARK = paint('scale', 0x2c4536);
const SCALE_FOREST = paint('scale', 0x3d614b);
const SCALE_MOSS = paint('scale', 0x4f7a5e);
const SCALE_LEAF = paint('scale', 0x6b9c52);
const BELLY_SAGE = paint('fur', 0xa8ba8c);

const FRILL_VIOLET_DARK = paint('scale', 0x6e265f);
const FRILL_VIOLET = paint('scale', 0x8c387a);
const FRILL_MAGENTA = paint('scale', 0xb84ca1);
const VENOM_LIME = 0x9df25c;

const FANG_IVORY = 0xe8e2c8;
const CLAW_IVORY = paint('ashlar', 0xe8e2c8);
const EYE_AMBER = 0xffa629;
const EYE_PUPIL = 0x16120c;

const ORAL_GUM = 0x7d3666;
const ORAL_PALATE = 0x96457c;
const ORAL_TONGUE = 0xb85896;

/* ============================================================================
 * 2. Agile Stalker Lizard Motion Profile, 4-Foot Fit & Action Repertoire
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: "VerticalSlit",
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: "predator_gold",
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0, 0.16]),
      max: Object.freeze([-0.06, 0.08, 0.2]),
    }),
    center: Object.freeze([-0.1, 0.04, 0.18]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: '#f2a424',
    eyelidHex: '#3e6638',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.08, 0, 0.16]),
      max: Object.freeze([0.16, 0.08, 0.2]),
    }),
    center: Object.freeze([0.12, 0.04, 0.18]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: '#f2a424',
    eyelidHex: '#3e6638',
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "tail_whip",
  emergentActions: Object.freeze(["sun_bask", "tail_swish", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'heavy',
  bendSign: 1,

  archetype: 'quadruped',
  idle: 'prowl',
  strideHz: 1.72,
  sway: 0.082,
  lateral: 0.044,
  counter: 0.068,
  tailLag: 0.64,
  crestLag: 0.24,
  breathHz: 0.5,
  breath: 0.011,
  curiosity: 0.34,
  windup: 0.24,
  strike: 0.11,
  recovery: 0.26,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_breath',
  'attack_tail_sweep',
  'attack_pounce',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Sprawling clawed lizard feet pivot at y = 3 voxels, soles strictly at y = 0 (-3 * 0.02 = -0.06m)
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
      bone: 'tail_2',
      at: Object.freeze([
        0,
        Number((1.0 * VOXEL_SIZE).toFixed(5)),
        Number((-31 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Agile Frilled Lizard Axial Profile (Tail Base -> Pointed Snout)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-26, 15.5, 4.4, 4.0],
  [-18, 16.5, 7.6, 6.2],
  [-8, 17.5, 9.2, 7.2],
  [4, 18.2, 9.8, 7.6],
  [14, 19.2, 8.6, 7.0],
  [22, 21.0, 6.4, 5.8],
  [29, 23.0, 6.0, 5.4],
  [36, 22.8, 6.2, 5.2],
  [43, 21.8, 4.4, 3.8],
  [49, 21.0, 2.8, 2.6],
]);

const MOUTH_LIP = (z) => 20.6 - Math.max(0, (z - 35) * 0.08);

function shadeVenomLizard(x, y, z, v, u) {
  // Pale sage-green belly and throat hide
  if (v < -0.45) {
    return BELLY_SAGE(x, y, z);
  }
  // Violet-spotted dorsal stripe along center spine
  if (v > 0.58 && Math.abs(u) < 0.35) {
    return (z % 4 === 0) ? FRILL_VIOLET(x, y, z) : SCALE_INK(x, y, z);
  }
  // Camouflage forest-leaf flank chevron bands
  const band = Math.abs((z + Math.round(y * 0.4)) % 7);
  if (Math.abs(u) > 0.45 && band === 0) {
    return SCALE_LEAF(x, y, z);
  }
  if (Math.abs(u) > 0.5 && band === 3) {
    return SCALE_INK(x, y, z);
  }
  return v > 0.2 ? SCALE_DARK(x, y, z) : SCALE_FOREST(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Venom-Thorn Crest, Neck Frills, Feet)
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

function addVenomThorn(point, x0, y0, z0, dx, dy, dz, rBase) {
  fillTaperedTube(point, x0, y0, z0, x0 + dx, y0 + dy, z0 + dz, rBase, 0.55, (x, y, z, t) => {
    if (t > 0.78) return VENOM_LIME;
    if (t > 0.35) return FRILL_MAGENTA(x, y, z);
    return FRILL_VIOLET_DARK(x, y, z);
  });
}

function fillNeckFrillFan(point, sx, pivotX, pivotY, pivotZ) {
  // Dramatic scalloped purple-violet neck umbrella membrane with radiating venom thorns
  const rays = [
    { ang: -0.95, len: 10 },
    { ang: -0.45, len: 13 },
    { ang: 0.05, len: 15 },
    { ang: 0.55, len: 14 },
    { ang: 1.05, len: 11 },
  ];

  // Fill translucent-looking scalloped frill fan membrane between rays
  for (let r = 2; r <= 12; r += 1) {
    for (let aIdx = -12; aIdx <= 12; aIdx += 1) {
      const ang = (aIdx / 12) * 1.05;
      const edgeMax = 11.5 + 2.2 * Math.cos(ang * 4.5);
      if (r <= edgeMax) {
        const px = Math.round(pivotX + sx * Math.cos(ang) * r);
        const py = Math.round(pivotY + Math.sin(ang) * r);
        const pz = Math.round(pivotZ - r * 0.28);
        const u = r / edgeMax;
        const col = u > 0.85
          ? FRILL_MAGENTA(px, py, pz)
          : u > 0.45
            ? FRILL_VIOLET(px, py, pz)
            : SCALE_FOREST(px, py, pz);
        point(px, py, pz, col);
        if (r < 7) point(px, py, pz + 1, FRILL_VIOLET_DARK(px, py, pz + 1));
      }
    }
  }

  // Five radiating dark-violet venom thorn ribs extending past the frill edge
  for (const ray of rays) {
    const ex = pivotX + sx * Math.cos(ray.ang) * ray.len;
    const ey = pivotY + Math.sin(ray.ang) * ray.len;
    const ez = pivotZ - ray.len * 0.28;
    fillTaperedTube(point, pivotX, pivotY, pivotZ, ex, ey, ez, 1.2, 0.55, (x, y, z, t) => {
      if (t > 0.82) return VENOM_LIME;
      if (t > 0.45) return FRILL_VIOLET_DARK(x, y, z);
      return SCALE_INK(x, y, z);
    });
  }
}

function fillLizardClawFoot(point, footX, footZ, sx) {
  // Agile clawed climbing lizard foot strictly grounded at y = 0..3
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -2; dz <= 3; dz += 1) {
      if (dx * dx + dz * dz <= 9) {
        for (let y = 0; y <= 2; y += 1) {
          const col = y === 0
            ? SCALE_INK(footX + dx, y, footZ + dz)
            : SCALE_FOREST(footX + dx, y, footZ + dz);
          point(footX + dx, y, footZ + dz, col);
        }
      }
    }
  }
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      point(footX + dx, 3, footZ + dz, SCALE_MOSS(footX + dx, 3, footZ + dz));
    }
  }
  // Four splayed curved ivory climbing claws at y = 0..1
  for (const [tx, tz] of [
    [-3, 4],
    [-1, 5],
    [1, 5],
    [3, 4],
  ]) {
    const px = footX + tx * sx;
    const pz = footZ + tz;
    point(px, 0, pz, CLAW_IVORY(px, 0, pz));
    point(px, 1, pz - 1, SCALE_DARK(px, 1, pz - 1));
  }
}

/* ============================================================================
 * 5. Articulated Venom-Thorn Frilled Stalker Lizard Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 20.4, 35],
    lip: MOUTH_LIP,
    tip: 48,
    skin: shadeVenomLizard,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -4, 1, 0.2, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -4, -1, 0.2, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 18, 1, 0.2, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 18, -1, 0.2, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 29, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 29, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 35, tip: 45 },
    solve(n, t, clip) {
      const isFlare = clip === 'roar' || clip === 'special' || clip === 'attack_breath' || clip === 'attack_bite' || clip === 'attack';
      const isSweep = clip === 'attack_tail_sweep';
      const isFast = clip === 'run' || clip === 'attack_pounce';

      if (n.name === 'jaw') {
        n.rotation.x += isFlare
          ? 0.56 * (0.5 + 0.5 * Math.sin(t * 6.8))
          : 0.05 * (0.5 + 0.5 * Math.sin(t * 2.0));


      } else if (n.name === 'frill_L' || n.name === 'frill_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        // Flare wide forward during venom spit / roar, fold back sleekly when prowling
        const flareYaw = isFlare ? -0.35 + 0.14 * Math.sin(t * 9.0) : 0.45 + 0.06 * Math.sin(t * 2.4);
        n.rotation.y += s * flareYaw;
      } else if (n.name === 'tail_0') {
        n.rotation.y += (isSweep ? 0.52 : isFast ? 0.34 : 0.2) * Math.sin(t * (isSweep ? 6.5 : 2.8));
      } else if (n.name === 'tail_1') {
        n.rotation.y += (isSweep ? 0.64 : isFast ? 0.44 : 0.28) * Math.sin(t * (isSweep ? 6.5 : 2.8) - 0.55);
      } else if (n.name === 'tail_2') {
        n.rotation.y += (isSweep ? 0.74 : isFast ? 0.54 : 0.36) * Math.sin(t * (isSweep ? 6.5 : 2.8) - 1.1);
      }
    },
  });

    const _origBone = builder.bone.bind(builder);
  builder.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if ((boneName !== 'head' && boneName !== 'jaw') || typeof drawFn !== 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
      drawFn(g);
      {
        const lx0 = pivot[0] - origin[0];
        const ly0 = pivot[1] - origin[1];
        const lz0 = pivot[2] - origin[2];
        const clearSem = (wx, wy, wz) => {
          const gx = Math.round(wx - lx0);
          const gy = Math.round(wy - ly0);
          const gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
            g.clear(gx, gy, gz);
          }
        };
        const stampSem = (wx, wy, wz, col, mat = 1) => {
          const gx = Math.round(wx - lx0);
          const gy = Math.round(wy - ly0);
          const gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
            g.set(gx, gy, gz, col, mat);
          }
        };
        if (boneName === 'jaw') {
          for (let z = 36; z <= 43; z++) {
            for (let x = -2; x <= 2; x++) {
              stampSem(x, 17, z, SCALE_DARK(x, 17, z), 1);
              stampSem(x, 18, z, SCALE_FOREST(x, 18, z), 1);
            }
          }
          for (let z = 37; z <= 42; z++) {
            for (let x = -2; x <= 2; x++) {
              const ax = Math.abs(x);
              const floorY = ax === 0 ? 18 : ax === 1 ? 19 : 21;
              for (let y = floorY + 1; y <= 21; y++) clearSem(x, y, z);
              stampSem(x, floorY, z, ax === 2 ? ORAL_GUM : ORAL_TONGUE, 1);
            }
          }
          return;
        }
        // Internal throat bulkhead & vaulted upper palate roof strictly inside snout
        for (let z = 34; z <= 35; z++) {
          for (let x = -3; x <= 3; x++) {
            for (let y = 18; y <= 23; y++) {
              stampSem(x, y, z, mouth.meta.throat, 1);
            }
          }
        }
        for (let z = 37; z <= 42; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const roofY = 21 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
            for (let y = 20; y < roofY; y++) clearSem(x, y, z);
            stampSem(x, roofY, z, ORAL_PALATE, 1);
          }
        }
        for (let z = 43; z <= 45; z++) {
          clearSem(0, 20, z);
          clearSem(0, 21, z);
        }
        // Option B eyes in-place: clear old voxels, carve 1-voxel recessed dark socket,
        // place layered eye_cornea + 1-voxel brow overhang & hard-edge eyelid_skin shutter (LOD0 & LOD1)
        for (const s of [-1, 1]) {
          const ex = s * 5;
          for (let ox = -1; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                clearSem(ex + s * ox, 24 + oy, 37 + oz);
              }
            }
          }
          for (let oy = 0; oy <= 1; oy++) {
            for (let oz = -1; oz <= 1; oz++) {
              stampSem(ex - s, 24 + oy, 37 + oz, 0x0e0f12, 1);
            }
          }
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const isPupil = ox === 0 && oy === 0 && oz === 1;
                stampSem(ex + s * ox, 24 + oy, 37 + oz, isPupil ? 0x14140e : 0xf2a424, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 2; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 24 + 2, 37 + oz, 0x3e6638, 'eyelid_skin');
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 24 - 1, 37 + oz, 0x3e6638, 'eyelid_skin');
            }
          }
        }
      }
    });
  };
  const _pbrOrigBone = builder.bone.bind(builder);
  builder.bone = (bName, parent, origin, dims, anchor, sculptFn) =>
    typeof sculptFn !== 'function' ? _pbrOrigBone(bName, parent, origin, dims, anchor, sculptFn) : _pbrOrigBone(bName, parent, origin, dims, anchor, (g, ...rest) => {
      const bn = String(bName || '');

const _I6W12_SEM_PAL = [[0x1e2e24, 'scale'], [0x2c4536, 'scale'], [0x3d614b, 'scale'], [0x4f7a5e, 'scale'], [0x6b9c52, 'scale'], [0xa8ba8c, 'scale'], [0x6e265f, 'scale'], [0x8c387a, 'scale'], [0xb84ca1, 'scale'], [0x9df25c, 'emissive_rune'], [0xe8e2c8, 'plaster'], [0x7d3666, 'skin_living'], [0x96457c, 'skin_living'], [0xb85896, 'skin_living']];
function _i6w12PickMat(rgb, fallback) {
  const r = (rgb >>> 16) & 255, gr = (rgb >>> 8) & 255, b = rgb & 255;
  let best = fallback;
  let bestD = 1e9;
  for (let k = 0; k < _I6W12_SEM_PAL.length; k += 1) {
    const [hx, mk] = _I6W12_SEM_PAL[k];
    const dr = r - ((hx >>> 16) & 255);
    const dg = gr - ((hx >>> 8) & 255);
    const db = b - (hx & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) {
      bestD = d;
      best = mk;
    }
  }
  return best;
}
      const primary = 'scale';
      g.materialKeys = [primary];
      g._matIndexByKey = new Map([[primary, 1]]);
      const out = typeof sculptFn === 'function' ? sculptFn(g, ...rest) : undefined;
      if (g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          if ((v >>> 24) !== 1) continue;
          const rgb = v & 0xFFFFFF;
          const mk = _i6w12PickMat(rgb, primary);
          if (mk !== primary) g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
        }
      }
      return out;
    });

  const add = sculptor(builder);

  // 1. Pelvis: Lean Agile Stalker Hips with Dorsal Venom Thorns
  add('pelvis', 'root', [0, 17, -14], [-11, 9, -28], [11, 32, -1], ({ point, loft }) => {
    loft(BODY_PROFILE, -26, -4, shadeVenomLizard);
    pelvisToTorsoPlug.draw(loft, SCALE_DARK);
    addVenomThorn(point, 0, 23, -8, 0, 7, -3, 1.3);
    addVenomThorn(point, 0, 22, -16, 0, 6, -3, 1.2);
    addVenomThorn(point, 0, 20, -23, 0, 5, -2, 1.0);
  });

  // 2. Torso: Lithe Forest-Green Reptilian Trunk with Tall Venom-Thorn Dorsal Sail
  add('torso', 'pelvis', [0, 18, -4], [-12, 9, -8], [12, 36, 22], ({ point, loft }) => {
    loft(BODY_PROFILE, -4, 18, shadeVenomLizard);
    torsoToPelvisPlug.draw(loft, SCALE_DARK);
    torsoToNeckPlug.draw(loft, SCALE_DARK);

    // Tall violet webbed dorsal crest membrane supported by acid-tipped venom thorns
    for (let z = -3; z <= 16; z += 1) {
      for (let y = 24; y <= 29; y += 1) {
        point(0, y, z, y === 29 ? FRILL_MAGENTA(0, y, z) : FRILL_VIOLET(0, y, z));
      }
    }
    addVenomThorn(point, 0, 25, -1, 0, 8, -3, 1.4);
    addVenomThorn(point, 0, 26, 5, 0, 9, -3, 1.5);
    addVenomThorn(point, 0, 26, 12, 0, 9, -3, 1.5);
  });

  // 3. Neck: Raised Stalker Neck Supporting Paired Venom-Thorn Frill Umbrellas
  add('neck', 'torso', [0, 20, 18], [-10, 13, 15], [10, 35, 32], ({ point, loft }) => {
    loft(BODY_PROFILE, 18, 29, shadeVenomLizard);
    neckToTorsoPlug.draw(loft, SCALE_DARK);
    neckToHeadPlug.draw(loft, SCALE_DARK);
    addVenomThorn(point, 0, 27, 22, 0, 7, -3, 1.4);
    addVenomThorn(point, 0, 28, 27, 0, 6, -3, 1.3);
  });

  // 4. Paired Articulated Neck Frill Umbrellas (`frill_L`, `frill_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const fx = sx * 6;
    add(
      `frill_${sideName}`,
      'neck',
      [fx, 23, 27],
      [Math.min(fx, fx + sx * 16) - 2, 10, 20],
      [Math.max(fx, fx + sx * 16) + 2, 39, 30],
      ({ point }) => {
        fillNeckFrillFan(point, sx, fx, 23, 27);
      },
    );
  }

  // 5. Head: Pointed Crested Lizard Skull, Amber Eyes & Venom Fangs
  add('head', 'neck', [0, 23, 29], [-9, 16, 27], [9, 33, 51], ({ point, loft }) => {
    loft(BODY_PROFILE, 29, 49, mouth.upper);
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, SCALE_DARK);

    // Swept head crown venom thorns
    addVenomThorn(point, 0, 28, 33, 0, 5, -3, 1.1);

    for (const sx of [-1, 1]) {
      // Raised green brow crest & amber stalker eyes
      for (let z = 34; z <= 39; z += 1) {
        point(sx * 5, 26, z, SCALE_LEAF(sx * 5, 26, z));
      }
      point(sx * 5, 25, 37, EYE_AMBER);
      point(sx * 5, 24, 37, EYE_AMBER);
      point(sx * 5, 25, 38, EYE_PUPIL);

      // Sharp upper venom fangs along pointed snout
      point(sx * 3, 20, 46, FANG_IVORY);
      point(sx * 3, 19, 46, FANG_IVORY);
      point(sx * 4, 20, 42, FANG_IVORY);
      point(sx * 4, 19, 42, FANG_IVORY);
    }
  });

  // 6. Jaw: Sleek Articulated Pointed Mandible with Lower Fangs
  add('jaw', 'head', [0, 20, 35], [-6, 16, 34], [6, 22, 49], ({ point, rod, loft }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    rod([[-1.824, 20.4, 35, 1.5], [1.824, 20.4, 35, 1.5]], mouth.meta.gum);
    loft(BODY_PROFILE, 35, 48, mouth.lower);
    mouth.dentition({ point }, false);
    for (const sx of [-1, 1]) {
      point(sx * 2, 21, 45, FANG_IVORY);
      point(sx * 3, 21, 41, FANG_IVORY);
    }
  });

  // 7. Four-Segment Continuous Flexible Thorned Tail (`tail_0..tail_3`)
  add('tail_0', 'pelvis', [0, 16, -26], [-5, 10, -44], [5, 27, -24], ({ point }) => {
    fillTaperedTube(point, 0, 16, -25, 0, 15, -42, 3.8, 2.8, (x, y, z) =>
      z % 5 === 0 ? SCALE_LEAF(x, y, z) : SCALE_DARK(x, y, z),
    );
    addVenomThorn(point, 0, 19, -31, 0, 6, -3, 1.1);
    addVenomThorn(point, 0, 18, -39, 0, 5, -3, 1.0);
  });

  add('tail_1', 'tail_0', [0, 15, -42], [-4, 9, -60], [4, 25, -40], ({ point }) => {
    fillTaperedTube(point, 0, 15, -41, 0, 14, -58, 2.8, 2.0, (x, y, z) =>
      z % 5 === 0 ? FRILL_VIOLET(x, y, z) : SCALE_FOREST(x, y, z),
    );
    addVenomThorn(point, 0, 17, -47, 0, 5, -3, 0.95);
    addVenomThorn(point, 0, 16, -55, 0, 5, -3, 0.9);
  });

  add('tail_2', 'tail_1', [0, 14, -58], [-4, 9, -92], [4, 23, -56], ({ point }) => {
    fillTaperedTube(point, 0, 14, -57, 0, 14, -74, 2.0, 1.4, (x, y, z) =>
      SCALE_DARK(x, y, z),
    );
    fillTaperedTube(point, 0, 14, -73, 0, 15, -90, 1.4, 0.6, (x, y, z, t) =>
      t > 0.7 ? VENOM_LIME : t > 0.35 ? FRILL_MAGENTA(x, y, z) : SCALE_INK(x, y, z),
    );
    addVenomThorn(point, 0, 16, -63, 0, 4, -2, 0.85);
    addVenomThorn(point, 0, 15, -71, 0, 4, -2, 0.8);
    addVenomThorn(point, 0, 15, -80, 0, 4, -2, 0.75);
  });

  // 8. Sprawling Agile Clawed Reptilian Four Limbs (Grounded strictly at y = 0)
  const legDefs = [
    { key: 'FL', parent: 'torso', sx: -1, hipX: -8, hipY: 16, hipZ: 11, kneeX: -15, kneeY: 11, kneeZ: 13, footX: -16, footZ: 15 },
    { key: 'FR', parent: 'torso', sx: 1, hipX: 8, hipY: 16, hipZ: 11, kneeX: 15, kneeY: 11, kneeZ: 13, footX: 16, footZ: 15 },
    { key: 'BL', parent: 'pelvis', sx: -1, hipX: -7, hipY: 15, hipZ: -16, kneeX: -15, kneeY: 11, kneeZ: -19, footX: -16, footZ: -17 },
    { key: 'BR', parent: 'pelvis', sx: 1, hipX: 7, hipY: 15, hipZ: -16, kneeX: 15, kneeY: 11, kneeZ: -19, footX: 16, footZ: -17 },
  ];

  for (const l of legDefs) {
    // 8a. Sprawling upper thigh/humerus
    add(
      `leg_${l.key}_upper`,
      l.parent,
      [l.hipX, l.hipY, l.hipZ],
      [Math.min(l.hipX, l.kneeX) - 4, l.kneeY - 3, Math.min(l.hipZ, l.kneeZ) - 4],
      [Math.max(l.hipX, l.kneeX) + 4, l.hipY + 4, Math.max(l.hipZ, l.kneeZ) + 4],
      ({ point }) => {
        fillTaperedTube(point, l.hipX, l.hipY, l.hipZ, l.kneeX, l.kneeY, l.kneeZ, 3.1, 2.3, (x, y, z) =>
          y > l.kneeY + 3 ? SCALE_DARK(x, y, z) : SCALE_FOREST(x, y, z),
        );
      },
    );

    // 8b. Lower nimble forearm/shin with violet thorn spur
    add(
      `leg_${l.key}_lower`,
      `leg_${l.key}_upper`,
      [l.kneeX, l.kneeY, l.kneeZ],
      [Math.min(l.kneeX, l.footX) - 4, 2, Math.min(l.kneeZ, l.footZ) - 4],
      [Math.max(l.kneeX, l.footX) + 4, l.kneeY + 3, Math.max(l.kneeZ, l.footZ) + 4],
      ({ point }) => {
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ, l.footX, 3, l.footZ, 2.2, 1.8, (x, y, z) =>
          SCALE_MOSS(x, y, z),
        );
        addVenomThorn(point, l.kneeX + l.sx * 1, l.kneeY, l.kneeZ, l.sx * 2, 1, -2, 0.8);
      },
    );

    // 8c. Splayed clawed climbing lizard foot strictly grounded at y = 0
    add(
      `foot_${l.key}`,
      `leg_${l.key}_lower`,
      [l.footX, 3, l.footZ],
      [l.footX - 5, 0, l.footZ - 3],
      [l.footX + 5, 4, l.footZ + 6],
      ({ point }) => {
        fillLizardClawFoot(point, l.footX, l.footZ, l.sx);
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
  width: 0.92,
  height: 0.78,
  depth: 2.86,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 0.88, y: 0.75, z: 2.78 }),
    offset: Object.freeze({ x: 0, y: 0.38, z: -0.4 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 98000,
  maxTriangles: 70000,
  maxDrawCalls: 28,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([1.75, 1.18, 1.85]),
  targetOffset: Object.freeze([0, 0.42, -0.05]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'temperate_woodland_predator',
  polityId: 'concord_emerald_bough',
  sizeTier: 'medium',
  bodySizeM: 2.8,
  rigCategory: 'quadruped',
  habitatMedium: 'terrestrial',
  dietType: 'carnivore',
  sculptMode: 'crested_prowler',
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
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '毒棘飞冠蜥',
  nameEn: 'Venom-Thorn Frilled Stalker Lizard',
  lore: '潜伏阔叶林冠与倒木间的紫冠巨蜥，受惊时撑开颈部毒棘伞膜威吓并喷吐麻痹黏液，击破颈伞即可断其毒喷。',
  category: 'creature',
  subCategory: 'frilled_lizard',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'temperate_woodland',
    'crest_lizard',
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
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
