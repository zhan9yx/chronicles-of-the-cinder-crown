
function _semWrapRigBones(rigObj, bonePrimaryFn, hexTable, overrideFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const bn = String(bName || '');
      const primary = bonePrimaryFn(bn);
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      const out = sculptFn(g, ...rest);
      if (g && g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          if ((v >>> 24) !== 1) continue;
          const rgb = v & 0xFFFFFF;
          let mk = overrideFn ? overrideFn(bn, rgb) : null;
          if (!mk) {
            let bestDist = Infinity;
            mk = primary;
            const r = (rgb >> 16) & 255, gr = (rgb >> 8) & 255, b = rgb & 255;
            for (let j = 0; j < hexTable.length; j += 1) {
              const hx = hexTable[j][0];
              const dr = r - ((hx >> 16) & 255);
              const dg = gr - ((hx >> 8) & 255);
              const db = b - (hx & 255);
              const d = dr * dr + dg * dg + db * db;
              if (d < bestDist) {
                bestDist = d;
                mk = hexTable[j][1];
              }
            }
          }
          if (mk === 'eye_cornea' || mk === 'eyelid_skin') continue;
          if (mk && mk !== primary) {
            g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
          }
        }
      }
      return out;
    }
  );
  return rigObj;
}

/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_cragback_lizard.js
 * Session 5 Phase 2 - Wave P2F27 Seat neon03:
 * `c6_mhe_cragback_lizard` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 岩背巨蜥 / Cragback Clubtail Lizard.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Heavy monster-grade armored basalt-scaled quadruped lizard lofted
 *   continuously via `axialProfile` + `sculptor` + `loftSocketPlug` across
 *   diamond basalt dorsal armor plates, serrated rocky dorsal spines, pale
 *   vulnerable sand-tan belly/throat hide, and armored craggy head.
 * - Powerful articulated jaw with forked crimson-slate rock-tongue sculpted
 *   via `oralSculpt` (`oral: mouth.meta`) for snapping lunges and roars.
 * - Multi-segment heavy armored tail (`tail_0 -> tail_1 -> tail_2 -> tail_3`)
 *   terminating in a massive spiked basalt bone-club for sweeping tail slams.
 * - Broad sprawling heavy reptilian limbs (`leg_{FL,FR,BL,BR}_{upper,lower}`
 *   + `foot_{FL,FR,BL,BR}`) tipped with rock-digging claws strictly grounded
 *   at `y = 0` (`groundOffsetY = 0`) and heavy quadrupedal `motionFit`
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
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "lizardfolk_reptile",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.022,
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
        0.022,
        0.176
      ],
      "max": [
        -0.132,
        0.066,
        0.22
      ]
    },
    "center": [
      -0.143,
      0.044,
      0.198
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e8a428",
    "eyelidHex": "#2e2c2a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8a428",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.154,
        0.022,
        0.176
      ],
      "max": [
        0.176,
        0.066,
        0.22
      ]
    },
    "center": [
      0.165,
      0.044,
      0.198
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e8a428",
    "eyelidHex": "#2e2c2a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8a428",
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


export const ASSET_ID = 'c6_mhe_cragback_lizard';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
const VOXEL_SIZE = 0.022; // 22mm per voxel (~2.7m long, ~1.45m wide, ~0.95m tall)

/* ============================================================================
 * 1. Coherent Basalt Armor, Serrated Spine & Sand-Hide Reptilian Palettes
 * ========================================================================== */

const CRAG_BASALT = paint('ashlar', 0x4b4742);
const CRAG_DARK = paint('ashlar', 0x33302c);
const CRAG_OCHRE = paint('ashlar', 0x736757);
const CRAG_HIGHLIGHT = paint('ashlar', 0x8f8372);
const SPINE_BONE = paint('ashlar', 0xbab09e);
const HIDE_SLATE = paint('ashlar', 0x5c554c);
const BELLY_SAND = paint('fur', 0xd1bfa0);
const GULAR_TAN = paint('fur', 0xbba684);
const CLAW_OBSIDIAN = paint('ashlar', 0x22201e);
const TONGUE_ROCK_RED = 0xa8464c;
const EYE_AMBER = 0xf0a21e;
const EYE_PUPIL = 0x12100e;

const ORAL_GUM = 0x9c4c52;
const ORAL_PALATE = 0xb46268;
const ORAL_TONGUE = 0xc9585e;

/* ============================================================================
 * 2. Heavy Quadruped Motion Profile, 4-Foot Contact Fit & Action Repertoire
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.72, nightGlow: 0.55, moodTint: 'predator_gold' });

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.176, 0, 0.154]),
      max: Object.freeze([-0.11, 0.11, 0.242]),
    }),
    center: Object.freeze([-0.143, 0.044, 0.198]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.022,
    pupilShape: 'VerticalSlit',
    irisHex: 0xe8a428,
    eyelidHex: 0x2e2c2a,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.132, 0, 0.154]),
      max: Object.freeze([0.198, 0.11, 0.242]),
    }),
    center: Object.freeze([0.165, 0.044, 0.198]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.022,
    pupilShape: 'VerticalSlit',
    irisHex: 0xe8a428,
    eyelidHex: 0x2e2c2a,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.18,
  sway: 0.088,
  lateral: 0.042,
  counter: 0.068,
  tailLag: 0.62,
  crestLag: 0.24,
  breathHz: 0.42,
  breath: 0.012,
  curiosity: 0.24,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.38,
  intelligenceTier: 'Low',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['sun_bask', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'heavy',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_tail_sweep',
  'attack_charge',
  'attack_stomp',
  'roar',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Sprawling clawed feet pivots sit at y = 3 voxels, soles strictly at y = 0 (-3 * 0.022 = -0.066m)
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
        Number((-1.2 * VOXEL_SIZE).toFixed(5)),
        Number((15 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'tail_club',
      bone: 'tail_3',
      at: Object.freeze([
        0,
        Number((1.0 * VOXEL_SIZE).toFixed(5)),
        Number((-14 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Armored Cragback Lizard Axial Profile (Tail Base -> Snout)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-28, 17.5, 5.2, 4.4],
  [-20, 18.5, 8.8, 7.0],
  [-11, 19.5, 11.4, 8.6],
  [0, 20.0, 12.6, 9.4],
  [11, 20.5, 11.8, 9.0],
  [20, 21.5, 8.2, 7.2],
  [27, 23.0, 7.0, 6.2],
  [35, 22.8, 7.8, 6.2],
  [43, 21.6, 5.6, 4.4],
  [49, 20.8, 3.6, 3.0],
]);

const MOUTH_LIP = (z) => 20.2 - Math.max(0, (z - 36) * 0.08);

function shadeCragbackHide(x, y, z, v, u) {
  // Vulnerable soft sand-tan throat & belly hide
  if (v < -0.45) {
    return v < -0.7 ? BELLY_SAND(x, y, z) : GULAR_TAN(x, y, z);
  }
  // Thick diamond-patterned basalt carapace plates across dorsal back & crown
  if (v > 0.22) {
    const seamA = Math.abs((z + x) % 6);
    const seamB = Math.abs((z - x + 60) % 6);
    if (seamA === 0 || seamB === 0) {
      return CRAG_DARK(x, y, z);
    }
    const ridgePeak = seamA === 3 && seamB === 3;
    if (ridgePeak) return CRAG_HIGHLIGHT(x, y, z);
    return ((Math.floor(z / 6) + Math.floor(x / 6)) & 1) === 0
      ? CRAG_BASALT(x, y, z)
      : CRAG_OCHRE(x, y, z);
  }
  // Craggy layered flank scales
  if (Math.abs(u) > 0.5 && (z % 4 === 0)) {
    return CRAG_DARK(x, y, z);
  }
  return HIDE_SLATE(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Rocky Spines, Sprawling Claws & Tail Club)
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

function addDorsalCragSpike(point, x, yBase, z, height, baseR) {
  for (let h = 0; h <= height; h += 1) {
    const u = h / Math.max(1, height);
    const r = Math.max(0, Math.round(baseR * (1 - u)));
    const py = yBase + h;
    const pz = Math.round(z - u * 1.5);
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        if (dx * dx + dz * dz <= r * r + 0.3) {
          const col = u > 0.65
            ? SPINE_BONE(x + dx, py, pz + dz)
            : u > 0.3
              ? CRAG_OCHRE(x + dx, py, pz + dz)
              : CRAG_DARK(x + dx, py, pz + dz);
          point(x + dx, py, pz + dz, col);
        }
      }
    }
  }
}

function fillDiggingLizardFoot(point, footX, footZ, sx) {
  // Broad muscular reptilian palm strictly grounded at y = 0..3
  for (let dx = -4; dx <= 4; dx += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      if (dx * dx + dz * dz <= 18) {
        for (let y = 0; y <= 3; y += 1) {
          const col = y === 3
            ? HIDE_SLATE(footX + dx, y, footZ + dz)
            : y === 0
              ? HIDE_SLATE(footX + dx, y, footZ + dz)
              : GULAR_TAN(footX + dx, y, footZ + dz);
          point(footX + dx, y, footZ + dz, col);
        }
      }
    }
  }

  // Four stout rock-digging toes with curved obsidian claws resting at y = 0
  const toeOffsets = [
    [sx * 4, 6],
    [sx * 1, 7],
    [-sx * 2, 6],
    [sx * 5, 2],
  ];
  for (const [tx, tz] of toeOffsets) {
    const steps = 6;
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const px = Math.round(footX + tx * t);
      const pz = Math.round(footZ + tz * t);
      const isClaw = t > 0.62;
      point(px, 0, pz, isClaw ? CLAW_OBSIDIAN(px, 0, pz) : HIDE_SLATE(px, 0, pz));
      point(px, 1, pz, isClaw ? CLAW_OBSIDIAN(px, 1, pz) : HIDE_SLATE(px, 1, pz));
      if (!isClaw) {
        point(px, 2, pz, GULAR_TAN(px, 2, pz));
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Cragback Clubtail Lizard Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 20.0, 35],
    lip: MOUTH_LIP,
    tip: 48,
    skin: shadeCragbackHide,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head and tail base
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -6, 1, 0.2, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -6, -1, 0.2, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 18, 1, 0.2, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 18, -1, 0.2, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 29, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 29, -1, 0.2, 2);
  const pelvisToTailPlug = loftSocketPlug(BODY_PROFILE, -24, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 40, tip: 46 },
    limits: {
      leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.42, 0.42], ry: [-0.15, 0.15], rz: [-0.08, 0.08] }),
      leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.42, 0.42], ry: [-0.15, 0.15], rz: [-0.08, 0.08] }),
      leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.42, 0.42], ry: [-0.15, 0.15], rz: [-0.08, 0.08] }),
      leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.42, 0.42], ry: [-0.15, 0.15], rz: [-0.08, 0.08] }),
      leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-1.1, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
      leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-1.1, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
      leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 1.25], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
      leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 1.25], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
    },
    solve(n, t, clip) {
      const isSweep = clip === 'attack_tail_sweep' || clip === 'special' || clip === 'attack';
      const isBite = clip === 'attack' || clip === 'attack_bite' || clip === 'roar';
      const isWalk = clip === 'walk' || clip === 'run' || clip === 'prowl' || clip === 'attack_charge';
      const freq = clip === 'run' || clip === 'attack_charge' ? 5.6 : 2.6;

      if (n.name === 'tail_0') {
        n.rotation.y += (isSweep ? 0.52 : 0.16) * Math.sin(t * (isSweep ? 6.2 : 2.4));
      } else if (n.name === 'tail_1') {
        n.rotation.y += (isSweep ? 0.62 : 0.22) * Math.sin(t * (isSweep ? 6.2 : 2.4) - 0.45);
      } else if (n.name === 'tail_2') {
        n.rotation.y += (isSweep ? 0.7 : 0.26) * Math.sin(t * (isSweep ? 6.2 : 2.4) - 0.9);
      } else if (n.name === 'tail_3') {
        n.rotation.y += (isSweep ? 0.75 : 0.28) * Math.sin(t * (isSweep ? 6.2 : 2.4) - 1.3);
        if (isSweep) n.rotation.x += 0.18 * Math.cos(t * 6.2);
      } else if (n.name === 'jaw') {
        n.rotation.x += isBite
          ? 0.48 * (0.5 + 0.5 * Math.sin(t * 6.5))
          : 0.04 * (0.5 + 0.5 * Math.sin(t * 1.6));
      } else if (n.name === 'torso' && isWalk) {
        // Classic heavy lizard lateral torso undulation during sprawling walk
        n.rotation.y += 0.12 * Math.sin(t * freq);
      } else if (n.name === 'neck' && (isBite || clip === 'roar')) {
        n.rotation.x -= 0.18 * Math.sin(t * 4.5);
      } else if (clip === 'sleep') {
        if (/^leg_[FB][LR]_upper$/.test(n.name)) {
          n.rotation.x = Math.max(-0.42, Math.min(0.42, n.rotation.x));
          n.rotation.z = Math.max(-0.08, Math.min(0.08, n.rotation.z));
        } else if (/^leg_[FB][LR]_lower$/.test(n.name)) {
          n.rotation.x = Math.max(-0.18, Math.min(0.18, n.rotation.x));
        }
      }
    },
  });
  _semWrapRigBones(builder, (b) => 'scale', [[0x4b4742, 'stone'], [0x33302c, 'stone'], [0x736757, 'stone'], [0x8f8372, 'stone'], [0xbab09e, 'plaster'], [0x22201e, 'plaster'], [0x5c554c, 'scale'], [0xd1bfa0, 'scale'], [0xbba684, 'scale'], [0xa8464c, 'skin_living'], [0x9c4c52, 'skin_living'], [0xb46268, 'skin_living'], [0xc9585e, 'skin_living']], null);

  const add = sculptor(builder);
  const addEye = (name, parent, pivot, lo, hi, fn) =>
    builder.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (c && ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.set(ix, iy, iz, c, mat);
        }
      };
      const clearMat = (x, y, z) => {
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.clear(ix, iy, iz);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat, clearMat));
    });

  // 1. Pelvis: Armored Rear Haunches & Dorsal Crag Plates
  add('pelvis', 'root', [0, 19, -15], [-14, 9, -29], [14, 34, -2], ({ point, loft }) => {
    loft(BODY_PROFILE, -25, -6, shadeCragbackHide);
    pelvisToTorsoPlug.draw(loft, CRAG_BASALT);
    pelvisToTailPlug.draw(loft, CRAG_BASALT);
    // Serrated dorsal basalt spines along hip ridge
    addDorsalCragSpike(point, 0, 27, -11, 5, 2);
    addDorsalCragSpike(point, 0, 25, -19, 4, 2);
    for (const sx of [-1, 1]) {
      addDorsalCragSpike(point, sx * 6, 24, -14, 3, 2);
    }
  });

  // 2. Torso: Broad Armored Basalt Carapace with Double-Row Serrated Spines
  add('torso', 'pelvis', [0, 20, -6], [-15, 10, -10], [15, 38, 22], ({ point, loft }) => {
    loft(BODY_PROFILE, -6, 18, shadeCragbackHide);
    torsoToPelvisPlug.draw(loft, CRAG_BASALT);
    torsoToNeckPlug.draw(loft, CRAG_BASALT);
    // Prominent jagged central & lateral basalt dorsal spikes
    addDorsalCragSpike(point, 0, 29, -2, 6, 2);
    addDorsalCragSpike(point, 0, 29, 6, 7, 3);
    addDorsalCragSpike(point, 0, 28, 14, 5, 2);
    for (const sx of [-1, 1]) {
      addDorsalCragSpike(point, sx * 7, 26, 2, 4, 2);
      addDorsalCragSpike(point, sx * 7, 26, 11, 4, 2);
    }
  });

  // 3. Neck: Muscular Armored Lizard Neck with Nape Crag Ridges
  add('neck', 'torso', [0, 21, 18], [-10, 13, 14], [10, 34, 32], ({ point, loft }) => {
    loft(BODY_PROFILE, 18, 29, shadeCragbackHide);
    neckToTorsoPlug.draw(loft, CRAG_BASALT);
    neckToHeadPlug.draw(loft, CRAG_BASALT);
    addDorsalCragSpike(point, 0, 28, 23, 4, 2);
  });

  // 4. Head: Armored Basalt Cranium, Heavy Brow Plates, Amber Slit Eyes & Upper Jaw
  addEye('head', 'neck', [0, 22, 29], [-10, 15, 26], [10, 33, 50], ({ point, loft }, setMat, clearMat) => {
    loft(BODY_PROFILE, 29, 49, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return shadeCragbackHide(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition({ point }, true);
    // Interior-only sealed throat bulkhead at z = 35 wrapped in basalt crag hide
    for (let x = -2; x <= 2; x++) {
      for (let y = 18; y <= 22; y++) setMat(x, y, 35, mouth.meta.throat, 1);
      setMat(x, 17, 35, CRAG_DARK(x, 17, 35), 1);
    }
    for (let y = 18; y <= 22; y++) {
      for (const sx of [-3, 3]) setMat(sx, y, 35, CRAG_DARK(sx, y, 35), 1);
    }
    // Interior-only vaulted palate roof (z = 42..43) strictly enclosed under basalt snout
    for (let z = 42; z <= 43; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 22 : 20;
        for (let y = 15; y < roofY; y++) clearMat(x, y, z);
        if (ax === 0) {
          setMat(0, roofY, z, ORAL_PALATE, 1);
          setMat(0, roofY + 1, z, CRAG_BASALT(0, roofY + 1, z), 1);
        } else {
          for (let y = roofY; y <= 22; y++) setMat(x, y, z, CRAG_DARK(x, y, z), 1);
        }
      }
    }
    for (let z = 41; z <= 46; z++) clearMat(0, 20, z);
    headToNeckPlug.draw(loft, CRAG_BASALT);

    // Armored brow crests, cheek horns & fierce amber reptilian eyes
    for (const sx of [-1, 1]) {
      addDorsalCragSpike(point, sx * 5, 27, 33, 4, 2);
      // Heavy overhanging brow ridge
      for (let z = 34; z <= 40; z += 1) {
        point(sx * 6, 26, z, CRAG_HIGHLIGHT(sx * 6, 26, z));
        point(sx * 7, 25, z, CRAG_DARK(sx * 7, 25, z));
      }
      // Fierce amber eyes with vertical slit pupils (semantic eyelid + cornea)
      for (let x = Math.min(sx * 6, sx * 8); x <= Math.max(sx * 6, sx * 8); x++) {
        for (let y = 22; y <= 26; y++) {
          for (let z = 36; z <= 39; z++) {
            const isCore = y >= 23 && y <= 24 && z >= 37 && z <= 38;
            if (isCore && Math.abs(x) <= 7) {
              setMat(x, y, z, z === 38 ? EYE_PUPIL : EYE_AMBER, 'eye_cornea');
            } else if (y >= 25 || y === 22 || z === 36 || z === 39) {
              setMat(x, y, z, CRAG_DARK, 'eyelid_skin');
            }
          }
        }
      }
      // Nostril pits near armored snout tip
      point(sx * 3, 23, 46, CRAG_DARK(sx * 3, 23, 46));
    }
  });

  // 5. Jaw: Heavy Articulated Lower Mandible with Forked Rock-Red Lizard Tongue
  addEye('jaw', 'head', [0, 20, 35], [-7, 15, 34], [7, 22, 52], ({ point, rod, loft }, setMat, clearMat) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    rod([[-2.756, 20, 35, 2], [2.756, 20, 35, 2]], CRAG_DARK(0, 20, 35));
    loft(BODY_PROFILE, 35, 48, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeCragbackHide(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition({ point }, false);
    // Interior-only recessed tongue trough (z = 42..43) above basalt chin underside
    for (let z = 42; z <= 43; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const troughY = ax <= 1 ? 17 : 19;
        for (let y = troughY + 1; y <= 22; y++) clearMat(x, y, z);
        setMat(x, 16, z, BELLY_SAND(x, 16, z), 1);
        if (ax === 0) {
          setMat(0, troughY, z, ORAL_TONGUE, 1);
        } else {
          for (let y = 17; y <= troughY; y++) setMat(x, y, z, CRAG_DARK(x, y, z), 1);
        }
      }
    }
    setMat(0, 17, 44, BELLY_SAND(0, 17, 44), 1);

    // Forked crimson-rock lizard tongue emerging cleanly between the jaws
    for (let z = 46; z <= 49; z += 1) {
      point(0, 20, z, TONGUE_ROCK_RED);
    }
    point(-1, 20, 50, TONGUE_ROCK_RED);
    point(1, 20, 50, TONGUE_ROCK_RED);
    point(-2, 19, 51, TONGUE_ROCK_RED);
    point(2, 19, 51, TONGUE_ROCK_RED);
  });

  // 6. Multi-Segment Heavy Spiked Clubtail (`tail_0 -> tail_1 -> tail_2 -> tail_3`)
  add('tail_0', 'pelvis', [0, 17, -24], [-8, 10, -40], [8, 27, -21], ({ point }) => {
    fillTaperedTube(point, 0, 17, -23, 0, 15, -38, 6.2, 4.8, (x, y, z) =>
      y < 14 ? BELLY_SAND(x, y, z) : (z % 4 === 0 ? CRAG_DARK(x, y, z) : CRAG_BASALT(x, y, z)),
    );
    addDorsalCragSpike(point, 0, 21, -29, 4, 2);
    addDorsalCragSpike(point, 0, 20, -35, 4, 2);
  });

  add('tail_1', 'tail_0', [0, 15, -38], [-7, 9, -54], [7, 24, -36], ({ point }) => {
    fillTaperedTube(point, 0, 15, -37, 0, 14, -52, 4.8, 3.8, (x, y, z) =>
      y < 12 ? GULAR_TAN(x, y, z) : (z % 4 === 0 ? CRAG_DARK(x, y, z) : CRAG_OCHRE(x, y, z)),
    );
    addDorsalCragSpike(point, 0, 18, -43, 4, 2);
    addDorsalCragSpike(point, 0, 17, -49, 3, 1);
  });

  add('tail_2', 'tail_1', [0, 14, -52], [-6, 8, -66], [6, 21, -50], ({ point }) => {
    fillTaperedTube(point, 0, 14, -51, 0, 14, -64, 3.8, 3.2, (x, y, z) =>
      z % 3 === 0 ? CRAG_DARK(x, y, z) : CRAG_BASALT(x, y, z),
    );
    addDorsalCragSpike(point, 0, 17, -57, 3, 1);
  });

  // 6d. Tail 3: Massive Spiked Basalt Bone-Club Hammer Tip
  add('tail_3', 'tail_2', [0, 14, -64], [-11, 6, -82], [11, 24, -62], ({ point }) => {
    // Heavy angular basalt club head
    fillTaperedTube(point, 0, 14, -64, 0, 14, -71, 3.4, 7.2, (x, y, z) =>
      ((x + y + z) & 2) === 0 ? CRAG_DARK(x, y, z) : CRAG_BASALT(x, y, z),
    );
    fillTaperedTube(point, 0, 14, -71, 0, 14, -78, 7.2, 4.2, (x, y, z) =>
      ((x + z) & 2) === 0 ? CRAG_HIGHLIGHT(x, y, z) : CRAG_OCHRE(x, y, z),
    );
    // Radial bone-rock spikes studding the club hammer
    for (const sx of [-1, 1]) {
      for (const zSp of [-69, -74]) {
        for (let i = 1; i <= 4; i += 1) {
          const px = sx * (6 + i);
          point(px, 14, zSp, i >= 3 ? SPINE_BONE(px, 14, zSp) : CRAG_HIGHLIGHT(px, 14, zSp));
          if (i <= 2) {
            point(px, 15, zSp, CRAG_BASALT(px, 15, zSp));
            point(px, 13, zSp, CRAG_DARK(px, 13, zSp));
          }
        }
      }
    }
    addDorsalCragSpike(point, 0, 20, -71, 4, 2);
    // Rear terminal club spike
    for (let z = -78; z >= -81; z -= 1) {
      point(0, 14, z, z <= -80 ? SPINE_BONE(0, 14, z) : CRAG_HIGHLIGHT(0, 14, z));
    }
  });

  // 7. Sprawling Heavy Reptilian Limbs & Digging Claws (Grounded strictly at y = 0)
  const limbDefs = [
    { key: 'FL', parent: 'torso', sx: -1, hipX: -12, hipY: 16, hipZ: 13, kneeX: -20, kneeY: 11, kneeZ: 10, footX: -22, footZ: 15 },
    { key: 'FR', parent: 'torso', sx: 1, hipX: 12, hipY: 16, hipZ: 13, kneeX: 20, kneeY: 11, kneeZ: 10, footX: 22, footZ: 15 },
    { key: 'BL', parent: 'pelvis', sx: -1, hipX: -11, hipY: 16, hipZ: -15, kneeX: -20, kneeY: 11, kneeZ: -17, footX: -22, footZ: -15 },
    { key: 'BR', parent: 'pelvis', sx: 1, hipX: 11, hipY: 16, hipZ: -15, kneeX: 20, kneeY: 11, kneeZ: -17, footX: 22, footZ: -15 },
  ];

  for (const l of limbDefs) {
    // 7a. Upper sprawling armored thigh/humerus
    add(
      `leg_${l.key}_upper`,
      l.parent,
      [l.hipX, l.hipY, l.hipZ],
      [Math.min(l.hipX - l.sx * 4, l.kneeX) - 6, l.kneeY - 4, Math.min(l.hipZ, l.kneeZ) - 6],
      [Math.max(l.hipX - l.sx * 4, l.kneeX) + 6, l.hipY + 6, Math.max(l.hipZ, l.kneeZ) + 6],
      ({ point }) => {
        fillTaperedTube(point, l.hipX - l.sx * 3, l.hipY + 1, l.hipZ, l.hipX, l.hipY, l.hipZ, 4.8, 4.8, (x, y, z) =>
          HIDE_SLATE(x, y, z),
        );
        fillTaperedTube(point, l.hipX, l.hipY, l.hipZ, l.kneeX, l.kneeY, l.kneeZ, 4.6, 3.8, (x, y, z) =>
          y > l.kneeY + 1 ? CRAG_BASALT(x, y, z) : HIDE_SLATE(x, y, z),
        );
        // Elbow / knee rocky armor spur
        addDorsalCragSpike(point, l.kneeX, l.kneeY + 3, l.kneeZ, 3, 1);
      },
    );

    // 7b. Lower stout armored forearm/shin
    add(
      `leg_${l.key}_lower`,
      `leg_${l.key}_upper`,
      [l.kneeX, l.kneeY, l.kneeZ],
      [Math.min(l.kneeX, l.footX) - 4, 2, Math.min(l.kneeZ, l.footZ) - 4],
      [Math.max(l.kneeX, l.footX) + 4, l.kneeY + 4, Math.max(l.kneeZ, l.footZ) + 4],
      ({ point }) => {
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ, l.footX, 3, l.footZ, 3.6, 3.2, (x, y, z) =>
          (y % 3 === 0) ? CRAG_DARK(x, y, z) : CRAG_OCHRE(x, y, z),
        );
      },
    );

    // 7c. Broad rock-digging clawed foot strictly grounded at y = 0
    add(
      `foot_${l.key}`,
      `leg_${l.key}_lower`,
      [l.footX, 3, l.footZ],
      [l.footX - 6, 0, l.footZ - 5],
      [l.footX + 6, 4, l.footZ + 9],
      ({ point }) => {
        fillDiggingLizardFoot(point, l.footX, l.footZ, l.sx);
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  if (typeof handle.animate === 'function' && handle.joints) {
    const _w12r2OrigAnimate = handle.animate.bind(handle);
    handle.animate = (elapsed, clip = 'idle', opts) => {
      const out = _w12r2OrigAnimate(elapsed, clip, opts);
      if (clip === 'sleep') {
        for (const k of ['leg_FL_upper', 'leg_FR_upper', 'leg_BL_upper', 'leg_BR_upper']) {
          const j = handle.joints[k];
          if (j && j.rotation) {
            j.rotation.x = Math.max(-0.42, Math.min(0.42, j.rotation.x));
            j.rotation.z = Math.max(-0.08, Math.min(0.08, j.rotation.z));
          }
        }
        for (const k of ['leg_FL_lower', 'leg_FR_lower', 'leg_BL_lower', 'leg_BR_lower']) {
          const j = handle.joints[k];
          if (j && j.rotation) {
            j.rotation.x = Math.max(-0.18, Math.min(0.18, j.rotation.x));
          }
        }
        if (handle.root && typeof handle.root.updateMatrixWorld === 'function') {
          handle.root.updateMatrixWorld(true);
        }
      }
      return out;
    };
  }
  return handle;
}

/* ============================================================================
 * 6. Lazy-Load Catalog Exports
 * ========================================================================== */

export const DEFAULT_BOUNDS = Object.freeze({
  width: 1.24,
  height: 0.84,
  depth: 2.9,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.2, y: 0.84, z: 2.85 }),
    offset: Object.freeze({ x: 0, y: 0.42, z: -0.25 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 120000,
  maxTriangles: 85000,
  maxDrawCalls: 26,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([2.1, 1.35, 2.2]),
  targetOffset: Object.freeze([0, 0.4, -0.2]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'crag_highland_monster',
  polityId: 'neutral_frontier_wilds',
  sizeTier: 'large_beast',
  bodySizeM: 2.7,
  rigCategory: 'quadruped',
  habitatMedium: 'terrestrial',
  dietType: 'omnivore',
  sculptMode: 'cragback_lizard',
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
  name: '岩背巨蜥',
  nameEn: 'Cragback Clubtail Lizard',
  lore: '常伏于断崖碎石滩晒背，尾端玄武岩骨锤横扫威力惊人，重击翻肚后喉腹软皮最易破防。',
  category: 'creature',
  subCategory: 'armored_reptile',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'c6_mh_monster_ecology',
    'cragback_lizard',
    'reptile',
    'quadruped',
    'clubtail',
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
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
