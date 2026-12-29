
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
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_redscale_wyvern.js
 * S5 Phase 2 (Wave P2F31 / Seat neon02) standalone V3.2 monster ecology module:
 * `c6_mhe_redscale_wyvern` (pack_c6_mh_monster_ecology_parts).
 *
 * Redscale Ridge Wyvern (classic fire-breathing bipedal wyvern) V3.2 sculpt:
 * - Mandatory 4-segment folded wyvern wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   with dark charcoal wing-arm bones, wrist thumb-claws, and broad crimson-ember
 *   scalloped leathery wing membranes.
 * - Armored crimson and dark-red scaled torso (`pelvis`, `torso`) with charcoal
 *   dorsal spine spikes, cream-ochre segmented belly plates, and subtle ember-glow
 *   fire-sac seams across the chest.
 * - Two-segment arched draconic neck (`neck_0`, `neck_1`), horned wyvern skull (`head`)
 *   with swept crown horns and amber predator eyes, and fanged fire-breathing jaws
 *   (`jaw`) articulated via `OralSculpt` (`oral: mouth.meta`).
 * - Four-segment spiked dragon tail (`tail_0..tail_3`) ending in a heavy barbed
 *   mace club, plus powerful bipedal clawed hind legs (`leg_{L,R}_{upper,lower}`,
 *   `foot_{L,R}`) grounded flush at `y = 0`.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'humanoid'`), dual LOD
 *   (`LOD0` / `LOD1`), and full grounded + aerial wyvern combat animations.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "dragon",
  archetype: "draconic_winged_apex",
  intelligenceTier: "Medium",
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
      eyelidHex: "#342c28",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.68,
      eyeGlowHex: "#ffb02e",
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
        -0.18,
        0,
        0.216
      ],
      "max": [
        -0.144,
        0.072,
        0.288
      ]
    },
    "center": [
      -0.162,
      0.036,
      0.252
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.036,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f09c1a",
    "eyelidHex": "#381c1a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f09c1a",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.18,
        0,
        0.216
      ],
      "max": [
        0.216,
        0.072,
        0.288
      ]
    },
    "center": [
      0.198,
      0.036,
      0.252
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.036,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f09c1a",
    "eyelidHex": "#381c1a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f09c1a",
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


export const ITEM_ID = 'c6_mhe_redscale_wyvern';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
export const VOXEL_SIZE_M = 0.036;

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'bank',
  'roar',
  'attack',
  'special',
  'attack_bite',
  'attack_tail_sweep',
  'attack_wing_gust',
  'attack_breath',
  'attack_charge',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: 'predator_gold',
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.216, -0.036, 0.18]),
      max: Object.freeze([-0.144, 0.144, 0.324]),
    }),
    center: Object.freeze([-0.18, 0.036, 0.252]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.036,
    pupilShape: 'VerticalSlit',
    irisHex: 0xf09c1a,
    eyelidHex: 0x381c1a,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.18, -0.036, 0.18]),
      max: Object.freeze([0.252, 0.144, 0.324]),
    }),
    center: Object.freeze([0.216, 0.036, 0.252]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.036,
    pupilShape: 'VerticalSlit',
    irisHex: 0xf09c1a,
    eyelidHex: 0x381c1a,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const motionProfile = Object.freeze({
  archetype: 'avian_winged',
  idle: 'prowl',
  strideHz: 1.35,
  wingAsymmetry: 0.05,
  glideRatio: 0.44,
  wingLag: 0.56,
  breathHz: 0.36,
  breath: 0.008,
  sway: 0.068,
  counter: 0.082,
  curiosity: 0.18,
  tailLag: 0.72,
  crestLag: 0.16,
  jawOpen: 0.64,
  windup: 0.46,
  strike: 0.22,
  recovery: 0.44,
  availableActions,
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'spread',
  intelligenceTier: 'Medium',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Clawed bipedal wyvern feet have ankle pivots at y = 5 voxels; talons rest flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const WYVERN_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.24, 0.24], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.28 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.30, 0.30], ry: [-0.32, 0.32], rz: [-0.16, 0.16], bend: 0.34 }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.30, 0.30], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.28, 0.28], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.38 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.66], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.24], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.44 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.26, 0.26], ry: [-0.48, 0.48], rz: [-0.20, 0.20], bend: 0.50 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.28, 0.28], ry: [-0.54, 0.54], rz: [-0.22, 0.22], bend: 0.56 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.30, 0.30], ry: [-0.58, 0.58], rz: [-0.24, 0.24], bend: 0.60 }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-1.35, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-1.35, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
});

const PALETTE = Object.freeze({
  scaleCrimson: 0xb8241c,
  scaleBright: 0xd63624,
  scaleDarkRed: 0x7d1614,
  charcoalSpine: 0x242024,
  charcoalEdge: 0x3b353b,
  bellyCream: 0xe6d4a8,
  bellyOchre: 0xcbb382,
  emberGlow: 0xf77b22,
  wingBone: 0x2e2224,
  wingWebMain: 0xa6261e,
  wingWebEmber: 0xc94228,
  wingWebDark: 0x611514,
  hornCharcoal: 0x292424,
  hornTip: 0x5c4f49,
  clawBlack: 0x1c191a,
  clawIvory: 0xd4c8b4,
  toothIvory: 0xf5efe0,
  eyeAmber: 0xf7b928,
  eyeSlit: 0x140e0c,
  gum: 0x2e2420,
  palate: 0x6e242c,
  tongue: 0xc2555a,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Armored wyvern tail-to-chest profile (-54 tail mace to +16 muscular chest).
const bodyProfile = axialProfile([
  [-54, 15.0, 1.8, 1.8],
  [-44, 16.0, 2.2, 2.2],
  [-34, 17.2, 3.2, 3.2],
  [-24, 18.6, 4.6, 4.4],
  [-14, 20.2, 6.8, 6.4],
  [-4, 21.8, 8.8, 8.2],
  [6, 23.6, 9.6, 9.2],
  [14, 25.4, 7.6, 7.4],
  [18, 26.6, 5.8, 5.8],
]);

// Two-segment arched draconic neck profile with generous rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [4, 24.4, 6.4, 6.2],
  [11, 25.8, 5.8, 5.6],
  [16, 28.4, 5.0, 4.8],
  [21, 31.6, 4.5, 4.4],
  [25, 34.4, 4.4, 4.3],
]);

// Fierce horned wyvern skull tapering into a fanged snout (+Z), with generous rear margin.
const headProfile = axialProfile([
  [14, 33.4, 4.8, 4.6],
  [21, 34.8, 5.4, 5.0],
  [26, 35.6, 5.8, 5.2],
  [30, 35.0, 4.6, 4.2],
  [34, 34.2, 3.4, 3.2],
  [38, 33.6, 2.3, 2.2],
]);

function shadeWyvernScale(x, y, z, ny = 0, nx = 0) {
  const n = scaleHash(x + 9, y + 19, z + 31);
  // Segmented cream-ochre ventral belly plates with subtle ember fire-sac seams on chest
  if (ny < -0.38) {
    if (z >= 4 && z <= 14 && (z % 4 === 0) && Math.abs(nx) < 0.45) return PALETTE.emberGlow;
    return (z % 3 === 0) ? PALETTE.bellyOchre : PALETTE.bellyCream;
  }
  // Charcoal dorsal armored ridge
  if (ny > 0.62 && Math.abs(nx) < 0.42) {
    return (z % 2 === 0) ? PALETTE.charcoalSpine : PALETTE.charcoalEdge;
  }
  // Overlapping crimson & dark-red wyvern scales
  const plateBand = ((z + Math.floor(y * 0.8)) % 3 + 3) % 3;
  if (plateBand === 0) return PALETTE.scaleDarkRed;
  return n > 0.45 ? PALETTE.scaleCrimson : PALETTE.scaleBright;
}

function shadeWyvernNeck(x, y, z, ny = 0, nx = 0) {
  if (ny < -0.32 && Math.abs(nx) < 0.65) {
    return (y % 3 === 0) ? PALETTE.bellyOchre : PALETTE.bellyCream;
  }
  if (ny > 0.58 && Math.abs(nx) < 0.40) return PALETTE.charcoalSpine;
  return scaleHash(x, y, z) > 0.50 ? PALETTE.scaleCrimson : PALETTE.scaleDarkRed;
}

function shadeWyvernHead(x, y, z, ny = 0, nx = 0) {
  if (ny > 0.60 && Math.abs(nx) < 0.45) return PALETTE.charcoalSpine;
  if (ny < -0.40 && z < 32) return PALETTE.bellyOchre;
  return scaleHash(x + 3, y + 11, z + 23) > 0.48 ? PALETTE.scaleBright : PALETTE.scaleCrimson;
}

function fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, colorFn) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  for (let x = x0; x <= x1; x++) {
    const dx = (x - cx) / rx;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      for (let z = z0; z <= z1; z++) {
        const dz = (z - cz) / rz;
        if (dx * dx + dy * dy + dz * dz <= 1.0) {
          const col = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
          draw.point(x, y, z, col);
        }
      }
    }
  }
}

function sculptFourFoldWyvernWing(part, s) {
  const tag = s < 0 ? 'L' : 'R';
  const shoulder = `wing_${tag}_shoulder`;
  const inner = `wing_${tag}_inner`;
  const wrist = `wing_${tag}_wrist`;
  const tip = `wing_${tag}_tip`;

  // 1. Wing Shoulder (heavy crimson wing-arm & upper leading bone, parented to torso)
  const shXLo = s < 0 ? -20 : 6;
  const shXHi = s < 0 ? -6 : 20;
  part(shoulder, 'torso', [s * 9, 25, 7], [shXLo, 18, -4], [shXHi, 34, 13], (draw) => {
    draw.rod(
      [
        [s * 8.5, 25.0, 7.5, 3.0],
        [s * 14.0, 28.0, 5.0, 2.6],
        [s * 18.0, 31.0, 2.0, 2.2],
      ],
      PALETTE.scaleDarkRed,
    );
    // Inner crimson patagium membrane attached from wing-arm back to flank
    for (let i = 0; i <= 9; i++) {
      const t = i / 9;
      const x = s * Math.round(9 + t * 9);
      const yTop = Math.round(25 + t * 5);
      const zLead = Math.round(7 - t * 5);
      for (let dz = 1; dz <= 6; dz++) {
        const y = yTop - Math.round(dz * 0.65);
        const col = dz === 6 ? PALETTE.wingWebDark : dz % 2 === 0 ? PALETTE.wingWebEmber : PALETTE.wingWebMain;
        draw.point(x, y, zLead - dz, col);
      }
    }
  });

  // 2. Wing Inner (broad sweeping crimson wing-membrane & charcoal forearm spar)
  const inXLo = s < 0 ? -30 : 15;
  const inXHi = s < 0 ? -15 : 30;
  part(inner, shoulder, [s * 18, 31, 2], [inXLo, 19, -14], [inXHi, 39, 8], (draw) => {
    // Sturdy dark charcoal wing forearm bone
    draw.rod(
      [
        [s * 18.0, 31.0, 2.0, 2.2],
        [s * 23.5, 34.5, 4.5, 1.9],
        [s * 28.0, 37.0, 6.0, 1.8],
      ],
      PALETTE.wingBone,
    );
    // Broad scalloped red-ember inner patagium web
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const x = s * Math.round(18 + t * 10);
      const yTop = Math.round(31 + t * 6);
      const zLead = Math.round(2 + t * 4);
      const spanZ = Math.round(9 + t * 5);
      for (let dz = 1; dz <= spanZ; dz++) {
        const y = Math.round(yTop - dz * 0.72);
        const isRib = i === 5 || i === 10;
        const col = isRib
          ? PALETTE.wingBone
          : dz === spanZ
            ? PALETTE.charcoalEdge
            : dz >= spanZ - 2
              ? PALETTE.wingWebDark
              : dz % 3 === 0
                ? PALETTE.wingWebEmber
                : PALETTE.wingWebMain;
        draw.point(x, y, zLead - dz, col);
      }
    }
  });

  // 3. Wing Wrist (signature curved wyvern wing-thumb claw + wide outer membrane)
  const wrXLo = s < 0 ? -38 : 25;
  const wrXHi = s < 0 ? -25 : 38;
  part(wrist, inner, [s * 28, 37, 6], [wrXLo, 20, -18], [wrXHi, 43, 12], (draw) => {
    // Curved charcoal-ivory wing-thumb claw jutting forward at the wrist apex
    draw.rod(
      [
        [s * 28.0, 37.2, 6.2, 1.5],
        [s * 29.2, 39.2, 8.8, 1.1],
        [s * 29.8, 40.4, 10.6, 0.8],
      ],
      (x, y, z) => (z >= 9 ? PALETTE.clawIvory : PALETTE.hornCharcoal),
    );
    // Outer leading wing finger spar angling slightly back & down
    draw.rod(
      [
        [s * 28.0, 37.0, 6.0, 1.7],
        [s * 32.5, 35.0, 2.0, 1.4],
        [s * 36.0, 32.0, -2.0, 1.2],
      ],
      PALETTE.wingBone,
    );
    // Outer fiery-crimson wing membrane between fingers
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const x = s * Math.round(28 + t * 8);
      const yTop = Math.round(37 - t * 5);
      const zLead = Math.round(6 - t * 8);
      const spanZ = Math.round(14 - t * 4);
      for (let dz = 1; dz <= spanZ; dz++) {
        const y = Math.round(yTop - dz * 0.65);
        const col = dz === spanZ
          ? PALETTE.charcoalSpine
          : dz === spanZ - 1
            ? PALETTE.wingWebDark
            : dz % 3 === 0
              ? PALETTE.wingWebEmber
              : PALETTE.wingWebMain;
        draw.point(x, y, zLead - dz, col);
      }
    }
  });

  // 4. Wing Tip (sweeping pointed primary wyvern wing-tip feathers/membrane)
  const tpXLo = s < 0 ? -44 : 34;
  const tpXHi = s < 0 ? -34 : 44;
  part(tip, wrist, [s * 36, 32, -2], [tpXLo, 18, -20], [tpXHi, 34, 0], (draw) => {
    for (let i = 0; i <= 7; i++) {
      const t = i / 7;
      const x = s * Math.round(36 + t * 6);
      const yTop = Math.round(32 - t * 6);
      const zLead = Math.round(-2 - t * 9);
      const spanZ = Math.max(2, Math.round(8 * (1 - t * 0.65)));
      draw.point(x, yTop, zLead, PALETTE.wingBone);
      for (let dz = 1; dz <= spanZ; dz++) {
        const y = Math.round(yTop - dz * 0.70);
        const col = dz === spanZ ? PALETTE.charcoalSpine : dz % 2 === 0 ? PALETTE.wingWebEmber : PALETTE.wingWebMain;
        draw.point(x, y, zLead - dz, col);
      }
    }
  });
}

function sculptWyvernTalonFoot(draw, cx, footZ) {
  // Armored ankle cuff & scaly tarsus base (y = 2..5)
  fillEllipsoid(draw, cx, 3.2, footZ, 3.0, 2.2, 3.2, shadeWyvernScale);
  // Broad flat scaly sole pad resting flush at y = 0..1 across LOD0 & LOD1
  for (let z = footZ - 2; z <= footZ + 4; z++) {
    for (let x = cx - 3; x <= cx + 3; x++) {
      draw.point(x, 0, z, PALETTE.scaleDarkRed);
      draw.point(x, 1, z, PALETTE.scaleCrimson);
    }
  }
  // Three massive splayed forward dragon toes + razor-sharp curved talons at y = 0
  for (const [dx, dzLen] of [[-3, 6], [0, 7], [3, 6]]) {
    for (let k = 1; k <= dzLen; k++) {
      const t = k / dzLen;
      const x = Math.round(cx + dx * t);
      const z = footZ + k;
      const isTalon = k >= dzLen - 1;
      draw.point(x, 0, z, isTalon ? PALETTE.clawBlack : PALETTE.scaleDarkRed);
      if (k <= dzLen - 2) draw.point(x, 1, z, PALETTE.scaleCrimson);
    }
  }
  // Rear grasping dewclaw talon resting flat at y = 0
  for (let z = footZ - 5; z <= footZ - 2; z++) {
    draw.point(cx, 0, z, z <= footZ - 4 ? PALETTE.clawBlack : PALETTE.scaleDarkRed);
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 33, 27];
  const mouth = oralSculpt(headProfile, {
    hinge,
    lip: (z) => 33.8 - Math.max(0, z - 27) * 0.08,
    tip: 38,
    baleen: false,
    skin: shadeWyvernHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  // Seamless socket plugs across torso, 2-segment neck, head, and 4-segment tail
  const plugTorso = loftSocketPlug(bodyProfile, -3, -1, 0.34, 3);
  const plugNeck0 = loftSocketPlug(neckProfile, 12, -1, 0.34, 3);
  const plugNeck1 = loftSocketPlug(neckProfile, 18, -1, 0.34, 3);
  const plugHead = loftSocketPlug(headProfile, 22, -1, 0.34, 3);
  const plugT0 = loftSocketPlug(bodyProfile, -14, 1, 0.36, 3);
  const plugT1 = loftSocketPlug(bodyProfile, -24, 1, 0.38, 3);
  const plugT2 = loftSocketPlug(bodyProfile, -34, 1, 0.40, 3);
  const plugT3 = loftSocketPlug(bodyProfile, -44, 1, 0.42, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'avian', ctx, {
    oral: { ...mouth.meta, back: 31, tip: 37 },
    limits: WYVERN_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });
  _semWrapRigBones(model, (b) => 'scale', [[0xb8241c, 'scale'], [0xd63624, 'scale'], [0x7d1614, 'scale'], [0x242024, 'scale'], [0x3b353b, 'scale'], [0xe6d4a8, 'scale'], [0xcbb382, 'scale'], [0x2e2224, 'scale'], [0xa6261e, 'scale'], [0xc94228, 'scale'], [0x611514, 'scale'], [0xf77b22, 'emissive_rune'], [0x292424, 'plaster'], [0x5c4f49, 'plaster'], [0x1c191a, 'plaster'], [0xd4c8b4, 'plaster'], [0xf5efe0, 'plaster'], [0x2e2420, 'skin_living'], [0x6e242c, 'skin_living'], [0xc2555a, 'skin_living']], null);


function sculptorWithEyeMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, fn) => {
    if (name !== 'head' && name !== 'jaw') return base(name, parent, pivot, lo, hi, fn);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const point = (x, y, z, color, mat = 1) => {
        if (mat === 'eye_cornea' || mat === 'eyelid_skin') {
          g.clear(x - a, y - b, z - c);
          g.set(x - a, y - b, z - c, 0x161414, 1);
        }
        g.set(x - a, y - b, z - c, color, mat);
      };
      // Same rasterization as AnatomyLoft.sculptor, so the head keeps its canonical silhouette and shading.
      const rod = (nodes, color) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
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
      fn({ point, clear, loft, rod });
    });
  };
}

  const part = sculptorWithEyeMat(model);

  // 1. PELVIS (armored wyvern hips, parented to root, z = -15..-2)
  part('pelvis', 'root', [0, 21, -8], [-11, 11, -21], [11, 31, 6], (draw) => {
    draw.loft(bodyProfile, -15, -2, shadeWyvernScale, { capStart: true, capEnd: true });
    for (let z = -14; z <= -4; z += 3) {
      draw.point(0, 29, z, PALETTE.charcoalSpine);
      draw.point(0, 30, z - 1, PALETTE.charcoalEdge);
    }
  });

  // 2. TORSO (broad fire-sac chest & charcoal dorsal spines, z = -3..16)
  part('torso', 'pelvis', [0, 23, -2], [-12, 13, -9], [12, 36, 19], (draw) => {
    plugTorso.draw(draw.loft, PALETTE.scaleDarkRed);
    draw.loft(bodyProfile, -3, 16, shadeWyvernScale);
    // Tall jagged charcoal dorsal spine spikes along upper back
    for (let z = -1; z <= 13; z += 3) {
      const [cy, , ry] = bodyProfile(z);
      const topY = Math.floor(cy + ry);
      draw.point(0, topY + 1, z, PALETTE.charcoalSpine);
      draw.point(0, topY + 2, z - 1, PALETTE.charcoalSpine);
      draw.point(0, topY + 3, z - 1, PALETTE.hornTip);
    }
  });

  // 3. LOWER NECK (`neck_0`, parented to `torso`)
  part('neck_0', 'torso', [0, 26, 12], [-8, 19, 6], [8, 35, 22], (draw) => {
    plugNeck0.draw(draw.loft, PALETTE.scaleDarkRed);
    draw.loft(neckProfile, 11, 19, shadeWyvernNeck);
    for (let z = 13; z <= 18; z += 2) {
      draw.point(0, 33, z, PALETTE.charcoalSpine);
    }
  });

  // 4. UPPER NECK (`neck_1`, parented to `neck_0`)
  part('neck_1', 'neck_0', [0, 30, 18], [-7, 24, 12], [7, 40, 27], (draw) => {
    plugNeck1.draw(draw.loft, PALETTE.scaleDarkRed);
    draw.loft(neckProfile, 17, 25, shadeWyvernNeck);
    for (let z = 19; z <= 24; z += 2) {
      draw.point(0, 38, z, PALETTE.charcoalSpine);
    }
  });

  // 5. HORNED WYVERN HEAD (`head`) + Swept Crown Horns + Fanged Upper Snout
  part('head', 'neck_1', [0, 35, 23], [-9, 29, 15], [9, 45, 40], (draw) => {
    plugHead.draw(draw.loft, PALETTE.scaleDarkRed);
    draw.loft(headProfile, 22, 38, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return shadeWyvernHead(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition(draw, true);
    // Interior-only sealed throat bulkhead at z = 27 wrapped in dark red scales
    for (let x = -2; x <= 2; x++) {
      for (let y = 31; y <= 35; y++) draw.point(x, y, 27, mouth.meta.throat);
      draw.point(x, 30, 27, PALETTE.scaleDarkRed);
    }
    for (let y = 31; y <= 35; y++) {
      for (const sx of [-3, 3]) draw.point(sx, y, 27, PALETTE.scaleDarkRed);
    }
    // Interior-only vaulted palate roof (z = 33..34) strictly at x = 0 beneath crimson snout
    for (let z = 33; z <= 34; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 35 : 33;
        for (let y = 29; y < roofY; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(0, roofY, z, PALETTE.palate);
          draw.point(0, roofY + 1, z, PALETTE.scaleDarkRed);
        } else {
          for (let y = roofY; y <= 35; y++) draw.point(x, y, z, PALETTE.scaleDarkRed);
        }
      }
    }
    for (let z = 33; z <= 37; z++) draw.clear(0, 33, z);

    for (const s of [-1, 1]) {
      // Swept-back charcoal-black crown horns
      draw.rod(
        [
          [s * 3.8, 38.8, 25.0, 1.5],
          [s * 5.2, 41.2, 21.0, 1.2],
          [s * 6.4, 43.0, 17.0, 0.9],
        ],
        (x, y, z) => (z <= 19 ? PALETTE.hornTip : PALETTE.hornCharcoal),
      );
      // Cheek crest spurs
      draw.rod(
        [
          [s * 4.8, 34.8, 25.0, 1.1],
          [s * 6.4, 34.4, 22.0, 0.8],
        ],
        PALETTE.hornCharcoal,
      );
      // Fierce amber slit wyvern eyes (Option B recessed 1 voxel behind orbital rim)
      for (let dy = 35; dy <= 36; dy++) {
        for (let dz = 29; dz <= 30; dz++) {
          draw.clear(s * 6, dy, dz);
          for (let dx = 4; dx <= 5; dx++) {
            draw.point(s * dx, dy, dz, (dy === 36 && dz === 30) ? PALETTE.eyeSlit : PALETTE.eyeAmber, 'eye_cornea');
          }
        }
      }
      for (let dx = 5; dx <= 6; dx++) {
        for (let dz = 28; dz <= 31; dz++) {
          draw.point(s * dx, 37, dz, PALETTE.charcoalSpine, 'eyelid_skin');
          draw.point(s * dx, 38, dz, PALETTE.charcoalSpine, 'eyelid_skin');
          draw.point(s * dx, 34, dz, PALETTE.scaleDarkRed, 'eyelid_skin');
        }
      }

      // Protruding conical ivory upper wyvern fangs
      for (let z = 31; z <= 37; z += 2) {
        const w = Math.max(1, Math.round(3.2 - (z - 31) * 0.28));
        draw.point(s * w, 33, z, PALETTE.toothIvory);
        draw.point(s * w, 32, z, PALETTE.toothIvory);
      }
      // Snout horn/nostril ridge
      draw.point(s * 1, 36, 36, PALETTE.charcoalSpine);
    }
  });

  // 6. ARTICULATED FANGED LOWER WYVERN JAW (`jaw`) + Chin Spike
  part('jaw', 'head', hinge, [-5, 28, 25], [5, 35, 39], (draw) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    draw.rod([[-1.817, 33, 27, 1.25], [1.817, 33, 27, 1.25]], PALETTE.scaleDarkRed);
    draw.loft(headProfile, 27, 37, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeWyvernHead(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition(draw, false);

    // Interior-only recessed tongue trough (z = 33..34) above dark-red chin floor
    for (let z = 33; z <= 34; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const floorY = ax <= 1 ? 30 : 32;
        for (let y = floorY + 1; y <= 35; y++) draw.clear(x, y, z);
        draw.point(x, 29, z, PALETTE.scaleDarkRed);
        if (ax === 0) {
          draw.point(0, floorY, z, PALETTE.tongue);
        } else {
          for (let y = 30; y <= floorY; y++) draw.point(x, y, z, PALETTE.scaleDarkRed);
        }
      }
    }
    draw.point(0, 30, 35, PALETTE.scaleDarkRed);
    // Signature draconic chin spike
    draw.point(0, 31, 35, PALETTE.hornCharcoal);
    draw.point(0, 30, 34, PALETTE.hornTip);
    for (const s of [-1, 1]) {
      for (let z = 31; z <= 35; z += 2) {
        const w = Math.max(1, Math.round(2.6 - (z - 31) * 0.25));
        draw.point(s * w, 34, z, PALETTE.toothIvory);
      }
    }
  });

  // 7-14. MANDATORY 4-SEGMENT FOLDED WYVERN WINGS (L & R)
  sculptFourFoldWyvernWing(part, -1);
  sculptFourFoldWyvernWing(part, 1);

  // 15-18. FOUR-SEGMENT SPIKED DRAGON TAIL WITH BARBED MACE CLUB (`tail_0..tail_3`)
  part('tail_0', 'pelvis', [0, 20, -14], [-7, 13, -26], [7, 28, -9], (draw) => {
    plugT0.draw(draw.loft, PALETTE.scaleDarkRed);
    draw.loft(bodyProfile, -24, -14, shadeWyvernScale);
    for (let z = -23; z <= -15; z += 3) {
      const [cy, , ry] = bodyProfile(z);
      draw.point(0, Math.floor(cy + ry) + 1, z, PALETTE.charcoalSpine);
      draw.point(0, Math.floor(cy + ry) + 2, z - 1, PALETTE.hornTip);
    }
  });

  part('tail_1', 'tail_0', [0, 18, -24], [-6, 12, -36], [6, 26, -19], (draw) => {
    plugT1.draw(draw.loft, PALETTE.scaleDarkRed);
    draw.loft(bodyProfile, -34, -24, shadeWyvernScale);
    for (let z = -33; z <= -25; z += 3) {
      const [cy, , ry] = bodyProfile(z);
      draw.point(0, Math.floor(cy + ry) + 1, z, PALETTE.charcoalSpine);
      draw.point(0, Math.floor(cy + ry) + 2, z - 1, PALETTE.hornTip);
    }
  });

  part('tail_2', 'tail_1', [0, 17, -34], [-5, 11, -46], [5, 24, -29], (draw) => {
    plugT2.draw(draw.loft, PALETTE.scaleDarkRed);
    draw.loft(bodyProfile, -44, -34, shadeWyvernScale);
    for (let z = -43; z <= -35; z += 3) {
      const [cy, , ry] = bodyProfile(z);
      draw.point(0, Math.floor(cy + ry) + 1, z, PALETTE.charcoalSpine);
    }
  });

  // Heavy barbed spiked tail mace/club (`tail_3`)
  part('tail_3', 'tail_2', [0, 16, -44], [-8, 10, -58], [8, 23, -39], (draw) => {
    plugT3.draw(draw.loft, PALETTE.scaleDarkRed);
    draw.loft(bodyProfile, -52, -44, shadeWyvernScale);
    // Armored crimson-charcoal club bulb at tail tip
    fillEllipsoid(draw, 0, 15.2, -52.5, 4.2, 3.6, 4.8, (x, y, z) =>
      (z % 2 === 0 || Math.abs(x) >= 3) ? PALETTE.charcoalSpine : PALETTE.scaleDarkRed,
    );
    // Radial barbed spikes jutting out of the wyvern tail club
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 3.5, 15.4, -51.5, 1.1],
          [s * 6.5, 15.8, -53.5, 0.8],
        ],
        PALETTE.hornTip,
      );
      draw.rod(
        [
          [s * 2.5, 15.0, -54.5, 1.0],
          [s * 5.0, 15.2, -56.5, 0.7],
        ],
        PALETTE.clawIvory,
      );
    }
    draw.rod(
      [
        [0, 18.0, -52.0, 1.1],
        [0, 21.0, -54.0, 0.8],
      ],
      PALETTE.hornTip,
    );
  });

  // 19-24. POWERFUL BIPEDAL CLAWED HIND LEGS (`leg_{L,R}_{upper,lower}`, `foot_{L,R}`), grounded at y = 0
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const cx = s * 8;
    const hipZ = -4;
    const kneeZ = -8;
    const footZ = 0;

    // Muscular armored wyvern thigh
    part(`leg_${tag}_upper`, 'pelvis', [cx, 19, hipZ], [cx - 5, 9, kneeZ - 4], [cx + 5, 25, hipZ + 5], (draw) => {
      draw.rod(
        [
          [cx, 20.5, hipZ, 4.2],
          [cx, 15.8, (hipZ + kneeZ) * 0.5, 3.4],
          [cx, 11.8, kneeZ, 2.7],
        ],
        shadeWyvernScale,
      );
    });

    // Scaly shin angling forward to ankle above y = 5
    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [cx, 12, kneeZ], [cx - 4, 4, kneeZ - 3], [cx + 4, 15, footZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 12.4, kneeZ, 2.5],
          [cx, 8.8, (kneeZ + footZ) * 0.5, 2.1],
          [cx, 5.4, footZ - 0.5, 2.0],
        ],
        (x, y, z) => (y % 2 === 0 ? PALETTE.scaleDarkRed : PALETTE.scaleCrimson),
      );
    });

    // Clawed bipedal dragon talon foot grounded flush at y = 0
    part(`foot_${tag}`, `leg_${tag}_lower`, [cx, 5, footZ], [cx - 5, 0, footZ - 6], [cx + 5, 7, footZ + 9], (draw) => {
      sculptWyvernTalonFoot(draw, cx, footZ);
    });
  }

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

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

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.58, y: 0, z: -2.10 }),
  max: Object.freeze({ x: 1.58, y: 1.62, z: 1.45 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.72,
  height: 1.62,
  center: Object.freeze({ x: 0, y: 0.81, z: -0.10 }),
});

function _w7b_orig_createInstance() {
  const inst = new IsekaiMonsterEcologyArchetypeBase({
    id: ITEM_ID,
    name: '赤鳞飞龙',
    nameEn: 'Redscale Ridge Wyvern',
    lore: '盘踞火山熔岩台地高处筑巢的火龙系双足飞龙，绯红与暗赤鳞甲配焦炭棘脊与米黄腹甲，拥有四节折叠赤红巨翼、冠角獠牙龙首与带棘刺尾锤的长龙尾。',
    tags: ['monster', 'ecology', 'wyvern', 'redscale_wyvern', 'fire_breather'],
    icon: `icon_${ITEM_ID}`,
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE_M,
    combatStats: {
      level: 12,
      maxHp: 215,
      ac: 20,
      speed: 11.5,
      abilities: { STR: 23, DEX: 15, CON: 21, INT: 8, WIS: 14, CHA: 12 },
      actions: ['attack_bite', 'attack_tail_sweep', 'attack_wing_gust', 'attack_breath', 'roar'],
      xpReward: 980,
    },
    primaryStratumIndex: 6,
    habitatStrata: ['volcanic_basalt_mesa', 'caldera_rim_nest'],
    dietCategory: 'carnivore',
    trophicTier: 5,
    preyIds: ['cliff_mountain_goat', 'jadescale_waterbeast'],
    predatorIds: [],
    circadianHabit: 'diurnal',
    magicStoneTier: 'A',
    ecologicalWeaknesses: [
      {
        id: 'wk_redscale_wing_membrane_pierce',
        mechanismType: 'piercing_water_dragon_wing_break',
        triggerTags: ['piercing', 'water', 'dragon'],
        requiredToolOrElement: 'piercing_water_dragon',
        checkSkill: '自然',
        checkDc: 16,
        damageMultiplier: 1.6,
      },
    ],
  });
  inst.sizeTier = 'colossal_megafauna';
  return inst;
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.c6_mh_ecology.${ITEM_ID}.name`,
  i18nLoreKey: `pack.c6_mh_ecology.${ITEM_ID}.lore`,
  name: '赤鳞飞龙',
  nameEn: 'Redscale Ridge Wyvern',
  lore: '盘踞火山熔岩台地高处筑巢的火龙系双足飞龙，绯红与暗赤鳞甲配焦炭棘脊与米黄腹甲，拥有四节折叠赤红巨翼、冠角獠牙龙首与带棘刺尾锤的长龙尾。',
  category: 'monster',
  subCategory: 'winged_wyvern_monster',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  craftTier: MASTER,
  rigCategory: 'avian',
  sizeTier: 'colossal_megafauna',
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze([
    'monster',
    'ecology',
    'wyvern',
    'redscale_wyvern',
    'fire_breather',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  eyeProfile: EYE_PROFILE,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'colossal_megafauna',
    bodySizeM: 3.45,
    withersHeightM: 1.58,
    shoulderHeightM: 1.58,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
