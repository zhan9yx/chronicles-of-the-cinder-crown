/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_sand_crab.js
 * S5_PHASE2 | Wave P2F15 | Seat neon04
 *
 * Asset: `c4_wildlife_sand_crab`
 * Pack: `pack_fauna_creature_families_wildlife`
 * Name: 潮滩沙蟹 / Tidal Sand Crab
 *
 * V3.2 Coastal Crustacean Craft & Rig Highlights:
 * - Sculpted wide ridged sand-crab carapace lofted via `axialProfile` + `loft` + `loftSocketPlug`:
 *   warm sand-ochre to terracotta-orange dorsal gradient with dark mottling, serrated anterolateral
 *   carapace spines, pale ivory plastron underside, twin articulated eyestalks (`eyestalk_L`, `eyestalk_R`),
 *   and articulated mandible/mouthparts (`head` + `jaw` via `oralSculpt`, `oral: mouth.meta`).
 * - Prominent jointed twin pincer chelae (`arm_L_upper -> claw_L` cutter and `arm_R_upper -> claw_R`
 *   larger crusher) raised cleanly off the sand with serrated ivory gripping tips.
 * - Four pairs of multi-segment scuttling walking legs (`leg_{L,R}{1..4}_upper -> lower`) grounded
 *   flush at y = 0 on both LOD0 and LOD1, paired with `JointConstraints` (`jointLimits`),
 *   `motionFit` (`preset: 'heavy'`, 4-corner leg contacts + `muzzle` anchor), and sideways scuttle kinematics.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "crustacean_crab",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.008,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#5e3c2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#e8b43c",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "eyestalk_L",
    "bounds": {
      "min": [
        -0.016,
        0.032,
        0.008
      ],
      "max": [
        0.008,
        0.048,
        0.024
      ]
    },
    "center": [
      -0.004,
      0.04,
      0.016
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.008,
    "pupilShape": "Compound",
    "irisHex": "#e8b43c",
    "eyelidHex": "#b8966c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "eyestalk_R",
    "bounds": {
      "min": [
        0,
        0.032,
        0.008
      ],
      "max": [
        0.024,
        0.048,
        0.024
      ]
    },
    "center": [
      0.012,
      0.04,
      0.016
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.008,
    "pupilShape": "Compound",
    "irisHex": "#e8b43c",
    "eyelidHex": "#b8966c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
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


export const ASSET_ID = 'c4_wildlife_sand_crab';
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
const VOXEL_SIZE_M = 0.008;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Coastal Tidal Sand Crab palette (never 0)
const PAL = Object.freeze({
  // Domed ridged sand-ochre to warm coral-orange carapace
  shellBright: 0xd99b5e,
  shellOchre: 0xc27a42,
  shellCoral: 0xb85832,
  shellRidge: 0x8f4324,
  shellMottle: 0x703923,
  underCore: 0x8c6345,
  // Pale ivory-sand underside plastron
  plastron: 0xe6dac4,
  plastronShadow: 0xc9b99d,
  // Banded walking legs & dactyl tips
  legUpper: 0xc98449,
  legBand: 0x8c4a26,
  legLower: 0xd49d66,
  legTip: 0x5c3720,
  // Asymmetric pincer chelae (coral shell + ivory serrated tips)
  clawShell: 0xc75e34,
  clawHighlight: 0xe07b48,
  clawTip: 0xede2cc,
  // Twin eyestalks & glossy dark compound eyes
  stalkTan: 0xd6ad7c,
  eyeDark: 0x161418,
  eyeGlint: 0xe6eff7,
  // Oral cavity / buccal mandible anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x8f434a,
  gum: 0x2e2420,
  tongue: 0xd97a7e,
});

function shadeCarapace(x, y, z, v = 0) {
  const ax = Math.abs(x);
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Pale ivory plastron on ventral underside
  if (v < -0.32) {
    return n > 0.35 ? PAL.plastron : PAL.plastronShadow;
  }
  // Sculpted H-shaped cervical & cardiac dorsal carapace ridges
  if (v > 0.45 && (Math.abs(z + 2) <= 1 || (Math.abs(ax - 5) <= 1 && z >= -7 && z <= 4))) {
    return PAL.shellRidge;
  }
  // Warm coral-terracotta mottling along carapace crown
  if (v > 0.3 && n > 0.72) return PAL.shellMottle;
  if (v > 0.15) return n > 0.45 ? PAL.shellCoral : PAL.shellOchre;
  return n > 0.35 ? PAL.shellBright : PAL.shellOchre;
}

function shadeMouthpart(x, y, z) {
  const n = hash3(x, y, z);
  if (y <= 9) return PAL.plastron;
  if (z >= 14) return n > 0.45 ? PAL.shellBright : PAL.plastronShadow;
  return n > 0.4 ? PAL.shellOchre : PAL.shellCoral;
}

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.16, 0.14, 0.14]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'eyestalk_L',
    bounds: Object.freeze({
      min: Object.freeze([-0.016, 0.024, 0]),
      max: Object.freeze([0.008, 0.048, 0.024]),
    }),
    center: Object.freeze([-0.004, 0.04, 0.016]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0x2a2424,
    eyelidHex: 0xb8966c,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'eyestalk_R',
    bounds: Object.freeze({
      min: Object.freeze([0, 0.024, 0]),
      max: Object.freeze([0.024, 0.048, 0.024]),
    }),
    center: Object.freeze([0.012, 0.04, 0.016]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0x2a2424,
    eyelidHex: 0xb8966c,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;
export const intelligenceTier = 'Instinct';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const CRAB_MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  idle: 'forage',
  strideHz: 1.95,
  sway: 0.045,
  lateral: 0.042,
  counter: 0.03,
  tailLag: 0.25,
  crestLag: 0.18,
  breathHz: 0.45,
  breath: 0.005,
  curiosity: 0.18,
  anatomicalPreset: 'heavy',
  bendSign: 1,
  attackStyle: 'spider_fang_stab',
  intelligenceTier: 'Instinct',
  windup: 0.28,
  strike: 0.14,
  recovery: 0.34,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
});

/* Option B in-place recessed eye socket sculptor (LOD0 + LOD1 resilient) */
function carveOptionBEyeSocket(draw, cfg) {
  const { s, ex, ey, ez, irisHex, pupilHex, glintHex, eyelidHex } = cfg;
  const backHex = 0x161214;
  const xOuter = s * ex;
  const xInner = s * Math.max(1, ex - 1);
  const xBack = s * Math.max(0, ex - 2);
  // 1. Clear outer eye recess 1 voxel inward
  if (typeof draw.clear === 'function') {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        draw.clear(xOuter, ey + dy, ez + dz);
      }
    }
  }
  // 2. Solid dark socket backing behind cornea
  for (let dy = -1; dy <= 2; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      draw.point(xBack, ey + dy, ez + dz, backHex);
    }
  }
  // 3. Layered eye_cornea (ID 30) 2x2x3 block for crisp LOD0 & LOD1 survival
  for (let dy = 0; dy <= 1; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const col = (dy === 1 && dz === 1) ? glintHex : (dy === 0 && dz === 0) ? pupilHex : irisHex;
      draw.point(xInner, ey + dy, ez + dz, col, 'eye_cornea');
      draw.point(xOuter, ey + dy, ez + dz, col, 'eye_cornea');
    }
  }
  // 4. Sculpted brow overhang + lower shutter rim (eyelid_skin ID 31, 2x2+ for LOD1 survival)
  for (let dz = -1; dz <= 1; dz += 1) {
    draw.point(xOuter, ey + 2, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xInner, ey + 2, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xOuter, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xInner, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
  }
}

function sculptBoneWithMat(model, name, parent, pivot, lo, hi, drawFn) {
  const [a, b, c] = lo;
    const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
  const dims = [hi[0] - a + 1, hi[1] - b + 1, hi[2] - c + 1];
  const origin = [pivot[0] - a, pivot[1] - b, pivot[2] - c];
  model.bone(name, parent, pivot, dims, origin, (g) => {
    const setMat = (x, y, z, color, matKey) => {
      if (color == null) return;
      if (matKey != null) g.set(x - a, y - b, z - c, color, matKey);
      else g.set(x - a, y - b, z - c, color);
    };
    const point = (x, y, z, color, matKey) => setMat(x, y, z, color, matKey);
    const rod = (pts, colorOrFn, matKey) => {
      const col = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0, z0, r0] = pts[i];
        const [x1, y1, z1, r1] = pts[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const cx = x0 + (x1 - x0) * t;
          const cy = y0 + (y1 - y0) * t;
          const cz = z0 + (z1 - z0) * t;
          const r = r0 + (r1 - r0) * t;
          const ri = Math.ceil(r);
          const xStart = Math.round(cx) - ri;
          const xEnd = Math.round(cx) + ri;
          const yStart = Math.round(cy) - ri;
          const yEnd = Math.round(cy) + ri;
          const zStart = Math.round(cz) - ri;
          const zEnd = Math.round(cz) + ri;
          for (let z = zStart; z <= zEnd; z++) {
            for (let y = yStart; y <= yEnd; y++) {
              for (let x = xStart; x <= xEnd; x++) {
                if ((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2 <= r * r + 0.25) {
                  setMat(x, y, z, col(x, y, z), matKey);
                }
              }
            }
          }
        }
      }
    };
    const loft = (sections, zFrom, zTo, shadeFn, matKey) => {
      const z0 = Math.round(Math.min(zFrom, zTo));
      const z1 = Math.round(Math.max(zFrom, zTo));
      for (let z = z0; z <= z1; z++) {
        const [cy, rx, ry] = sections(z);
        if (rx <= 0 || ry <= 0) continue;
        const x0 = Math.floor(-rx);
        const x1 = Math.ceil(rx);
        const y0 = Math.floor(cy - ry);
        const y1 = Math.ceil(cy + ry);
        for (let y = y0; y <= y1; y++) {
          const v = (y - cy) / ry;
          for (let x = x0; x <= x1; x++) {
            const u = x / rx;
            const d2 = u * u + v * v;
            if (d2 <= 1) {
              const depth = 1 - Math.sqrt(d2);
              const col = typeof shadeFn === 'function' ? shadeFn(x, y, z, v, u, depth) : shadeFn;
              setMat(x, y, z, col, matKey);
            }
          }
        }
      }
    };
    drawFn({ point, clear, rod, loft });
  });
}

export const CRAB_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_claw_l',
  'attack_claw_r',
  'graze',
  'backstep',
  'hit_flinch',
  'sleep',
  'death',
]);

export const CRAB_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.2, 0.2], ry: [-0.15, 0.15], rz: [-0.1, 0.1] }),
  eyestalk_L: jointLimits('eyestalk_L', false, { rx: [-0.35, 0.35], ry: [-0.4, 0.4], rz: [-0.3, 0.3] }),
  eyestalk_R: jointLimits('eyestalk_R', false, { rx: [-0.35, 0.35], ry: [-0.4, 0.4], rz: [-0.3, 0.3] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.5, 0.6], ry: [-0.65, 0.65], rz: [-0.45, 0.45] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.5, 0.6], ry: [-0.65, 0.65], rz: [-0.45, 0.45] }),
  leg_L1_lower: jointLimits('leg_L1_lower', false, { rx: [0, 0.85], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
  leg_L2_lower: jointLimits('leg_L2_lower', false, { rx: [0, 0.85], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
  leg_L3_lower: jointLimits('leg_L3_lower', false, { rx: [0, 0.85], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
  leg_L4_lower: jointLimits('leg_L4_lower', false, { rx: [0, 0.85], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
  leg_R1_lower: jointLimits('leg_R1_lower', false, { rx: [0, 0.85], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
  leg_R2_lower: jointLimits('leg_R2_lower', false, { rx: [0, 0.85], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
  leg_R3_lower: jointLimits('leg_R3_lower', false, { rx: [0, 0.85], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
  leg_R4_lower: jointLimits('leg_R4_lower', false, { rx: [0, 0.85], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
});

// Wide domed crab carapace + anterior buccal frame [z, centreY, rx, ry] from rear rim (-15) to mandibles (+17)
const CRAB_SECTIONS = axialProfile([
  [-15, 11.4, 8.8, 4.4],
  [-8, 12.2, 16.4, 6.4],
  [0, 12.4, 17.6, 7.2],
  [6, 12.0, 12.6, 6.8],
  [10, 12.2, 7.2, 6.4],
  [14, 12.0, 5.6, 5.6],
  [17, 11.8, 3.8, 4.0],
]);

// Four-corner ground contact motionFit (`preset: 'heavy'`) anchored on front & rear walking leg pairs
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const CRAB_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower']),
      at: Object.freeze([-4 * VOXEL_SIZE_M, -11 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower']),
      at: Object.freeze([4 * VOXEL_SIZE_M, -11 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L4_upper', 'leg_L4_lower']),
      at: Object.freeze([-4 * VOXEL_SIZE_M, -11 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R4_upper', 'leg_R4_lower']),
      at: Object.freeze([4 * VOXEL_SIZE_M, -11 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.13]),
      ...FIT_FRAME,
    }),
  ]),
});

function fillEllipsoid(point, cx, cy, cz, rx, ry, rz, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = fn(x, y, z);
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 10, 0];
  const mouth = oralSculpt(CRAB_SECTIONS, {
    hinge: jawHinge,
    lip: () => 11,
    tip: 17,
    baleen: false,
    skin: shadeMouthpart,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'arachnid', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: CRAB_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? CRAB_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? CRAB_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? CRAB_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isScuttle = clip === 'walk' || clip === 'run';
      const isAttack =
        clip === 'attack' ||
        clip === 'attack_claw_l' ||
        clip === 'attack_claw_r' ||
        clip === 'special';

      // Sideways crab scuttle across all 4 pairs of multi-segment walking legs
      if (n.name.startsWith('leg_')) {
        const isLeft = n.name.includes('_L');
        const idx = Number(n.name.charAt(5) || 1);
        const s = isLeft ? -1 : 1;
        const speed = clip === 'run' ? 12.0 : 8.0;
        const phase = t * speed + idx * 1.45 + (isLeft ? 0 : Math.PI);
        if (isScuttle) {
          if (n.name.endsWith('_upper')) {
            n.rotation.z += s * (0.16 * Math.sin(phase));
            n.rotation.y += 0.12 * Math.cos(phase);
          } else if (n.name.endsWith('_lower')) {
            n.rotation.z += s * (-0.18 * Math.max(0, Math.sin(phase)));
          }
        }
      }

      // Defensive twin pincer raise & snap
      if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
        const s = n.name === 'arm_L_upper' ? -1 : 1;
        const snap = isAttack ? Math.sin(t * 9.0) : 0.08 * Math.sin(t * 2.4 + s);
        n.rotation.x = isAttack ? -0.35 + 0.25 * snap : -0.08 + 0.05 * snap;
        n.rotation.y = s * (isAttack ? 0.22 * snap : 0.06 * Math.sin(t * 2.0));
      }
      if (n.name === 'claw_L' || n.name === 'claw_R') {
        const s = n.name === 'claw_L' ? -1 : 1;
        n.rotation.y = s * (isAttack ? 0.3 * Math.sin(t * 11.0) : 0.06 * Math.sin(t * 2.8));
      }

      // Subtle eyestalk scanning
      if (n.name === 'eyestalk_L' || n.name === 'eyestalk_R') {
        const s = n.name === 'eyestalk_L' ? -1 : 1;
        n.rotation.z = s * (0.08 * Math.sin(t * 2.2 + s));
      }
    },
  });

  const _crabDist = (rgb, hex) => {
    const dr = ((rgb >>> 16) & 255) - ((hex >>> 16) & 255);
    const dg = ((rgb >>> 8) & 255) - ((hex >>> 8) & 255);
    const db = (rgb & 255) - (hex & 255);
    return dr * dr + dg * dg + db * db;
  };
  _i6w13WrapRigMaterials(rigHandle, 'scale', (bn, p) => {
    const rgb = ((p.r & 255) << 16) | ((p.g & 255) << 8) | (p.b & 255);
    if (_crabDist(rgb, PAL.clawTip) <= 225) return 'plaster';
    if (_crabDist(rgb, PAL.plastron) <= 225 || _crabDist(rgb, PAL.plastronShadow) <= 225) return 'plaster';
    return 'scale';
  });

  const part = sculptor(rigHandle);

  // 1. WIDE RIDGED CARAPACE BODY (`body` on `root`)
  part(
    'body',
    'root',
    [0, 12, -4],
    [evenLo(-21), evenLo(5), evenLo(-17)],
    [21, 20, 10],
    ({ point, loft }) => {
      loft(CRAB_SECTIONS, -15, 8, (x, y, z, v) => shadeCarapace(x, y, z, v));

      // Serrated anterolateral carapace spines along left & right rims
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const sz = -6 + i * 3;
          const sx = s * (16 + (i === 1 || i === 2 ? 2 : 1));
          point(sx, 12, sz, PAL.shellRidge);
          point(sx + s, 12, sz + 1, PAL.shellBright);
          point(sx, 13, sz, PAL.shellCoral);
        }
      }
    }
  );

  // 2. ANTERIOR CARAPACE & UPPER BUCCAL MANDIBLE SHIELD (`head` on `body`, `oralSculpt.upper`)
  const headPlug = loftSocketPlug(CRAB_SECTIONS, 0, -1, 0.32, 2);
  part(
    'head',
    'body',
    [0, 11, 0],
    [evenLo(-19), evenLo(4), evenLo(Math.min(-7, headPlug.from))],
    [19, 20, 19],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.underCore);
      // Solid posterior buccal housing behind jawHinge (zero throat tear)
      fillEllipsoid(point, 0, 12, -1, 10.8, 7.2, 6.8, (x, y, z) => (z <= jawHinge[2] ? PAL.throat : null));

      loft(CRAB_SECTIONS, 0, 17, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 17) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeCarapace(x, y, z, v);
      });

      mouth.dentition({ point }, true);

      // Serrated rostrum teeth between eye sockets
      for (let rx = -3; rx <= 3; rx += 2) {
        point(rx, 15, 13, PAL.shellRidge);
        point(rx, 15, 14, PAL.shellBright);
      }
    }
  );

  // 3. ARTICULATED LOWER MANDIBLES / MAXILLIPEDS (`jaw` on `head`, `oralSculpt.lower` + condyle)
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-15), evenLo(4), evenLo(-5)],
    [15, 16, 19],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-5, 10, 0, 3.5], [5, 10, 0, 3.5]], mouth.meta.gum);
      loft(CRAB_SECTIONS, jawHinge[2], 17, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // 4. TWIN ARTICULATED STALKED EYES (`eyestalk_L`, `eyestalk_R` on `head`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 6;
    sculptBoneWithMat(
      rigHandle,
      `eyestalk_${side}`,
      'head',
      [ex, 16, 10],
      [evenLo(ex - 3), evenLo(14), evenLo(7)],
      [ex + 3, 23, 14],
      ({ point, rod }) => {
        rod(
          [
            [ex, 15.5, 10, 1.3],
            [ex + s * 1.2, 20.5, 11.2, 1.1],
          ],
          PAL.stalkTan
        );
        // Option B recessed compound eye bulb (z = 11) beneath overhanging chitin brow/rim (z = 11..12)
        const bx = Math.round(ex + s * 1.2);
        for (let dx = -1; dx <= 1; dx++) {
          point(bx + dx, 19, 11, PAL.stalkTan, 'eyelid_skin');
          point(bx + dx, 19, 12, PAL.stalkTan, 'eyelid_skin');
          point(bx + dx, 22, 11, PAL.stalkTan, 'eyelid_skin');
          point(bx + dx, 22, 12, PAL.stalkTan, 'eyelid_skin');
          point(bx + dx, 20, 10, PAL.stalkTan, 'eyelid_skin');
          point(bx + dx, 21, 10, PAL.stalkTan, 'eyelid_skin');
        }
        for (let dy = 0; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const col = (dx === 0 && dy === 0)
              ? PAL.eyeDark
              : (dx === -s && dy === 1)
                ? 0xf8fbff
                : 0xe8b43c;
            point(bx + dx, 20 + dy, 11, col, 'eye_cornea');
            point(bx + dx, 20 + dy, 12, col, 'eye_cornea');
          }
        }
      }
    );
  }

  // 5. PROMINENT JOINTED TWIN PINCER CHELAE: `arm_L_upper -> claw_L` (cutter) & `arm_R_upper -> claw_R` (crusher)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const isCrusher = s > 0;
    const shX = s * 14;
    const shZ = 7;
    const wrX = s * (isCrusher ? 18 : 16);
    const wrZ = 14;

    part(
      `arm_${side}_upper`,
      'body',
      [shX, 10, shZ],
      [evenLo(Math.min(shX, wrX) - 5), evenLo(6), evenLo(shZ - 5)],
      [Math.max(shX, wrX) + 5, 16, wrZ + 5],
      ({ rod }) => {
        rod(
          [
            [shX - s * 4, 10.8, shZ - 3, 3.2],
            [shX, 10.5, shZ, 2.7],
            [wrX + s * 1.5, 10.5, (shZ + wrZ) * 0.5, 2.5],
            [wrX, 10.2, wrZ, 2.6],
          ],
          (x, y, z) => ((Math.round(z) & 2) === 0 ? PAL.clawShell : PAL.legBand)
        );
      }
    );

    part(
      `claw_${side}`,
      `arm_${side}_upper`,
      [wrX, 10, wrZ],
      [evenLo(Math.min(s * 6, wrX) - 5), evenLo(5), evenLo(wrZ - 4)],
      [Math.max(s * 6, wrX) + 5, 17, wrZ + 14],
      ({ point, rod }) => {
        const palmR = isCrusher ? 3.6 : 2.9;
        const tipX = s * (isCrusher ? 11 : 10);
        // Sculpted curved chela palm
        rod(
          [
            [wrX, 10.2, wrZ, 2.5],
            [wrX - s * 2, 10.5, wrZ + 4, palmR],
            [tipX + s * 2, 10.5, wrZ + 8, palmR * 0.85],
          ],
          (x, y) => (y >= 12 ? PAL.clawHighlight : PAL.clawShell)
        );
        // Upper fixed pincer finger curving inward
        rod(
          [
            [tipX + s * 2, 11.8, wrZ + 8, 1.8],
            [tipX - s * 2, 12.2, wrZ + 11, 1.2],
          ],
          PAL.clawTip
        );
        // Lower movable pincer finger curving inward with serrated teeth gap
        rod(
          [
            [tipX + s * 2, 9.0, wrZ + 8, 1.6],
            [tipX - s * 2, 9.4, wrZ + 11, 1.1],
          ],
          PAL.clawTip
        );
        // Serrated inner crushing denticles
        point(tipX, 10, wrZ + 9, PAL.clawTip);
        point(tipX - s, 11, wrZ + 10, PAL.clawTip);
      }
    );
  }

  // 6. FOUR PAIRS OF MULTI-SEGMENT SCUTTLING WALKING LEGS (grounded flush at y = 0)
  // leg_{L,R}{1..4}_upper -> leg_{L,R}{1..4}_lower
  const legZOffsets = [3, -2, -7, -11];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (let i = 0; i < 4; i++) {
      const num = i + 1;
      const zRoot = legZOffsets[i];
      const zKnee = zRoot + (i === 0 ? 2 : i === 3 ? -3 : 0);
      const zFoot = zKnee + (i === 0 ? 2 : i === 3 ? -3 : 0);
      const xRoot = s * (i === 3 ? 11 : 14);
      const xKnee = s * (i === 3 ? 20 : 23);
      const xFoot = s * (i === 3 ? 24 : 27);

      // Upper merus segment arching up and outward from carapace
      part(
        `leg_${side}${num}_upper`,
        'body',
        [xRoot, 10, zRoot],
        [evenLo(Math.min(xRoot, xKnee) - 4), evenLo(6), evenLo(Math.min(zRoot, zKnee) - 4)],
        [Math.max(xRoot, xKnee) + 4, 16, Math.max(zRoot, zKnee) + 4],
        ({ rod }) => {
          rod(
            [
              [xRoot - s * 2, 10.2, zRoot, 2.2],
              [xRoot, 10.5, zRoot, 2.0],
              [xKnee, 11.5, zKnee, 1.8],
            ],
            (x) => ((Math.abs(Math.round(x)) & 2) === 0 ? PAL.legUpper : PAL.legBand)
          );
        }
      );

      // Lower propodus + dactyl tip descending cleanly to y = 0..1 (survives LOD1 step=2 at y = 0)
      part(
        `leg_${side}${num}_lower`,
        `leg_${side}${num}_upper`,
        [xKnee, 11, zKnee],
        [evenLo(Math.min(xKnee, xFoot) - 3), 0, evenLo(Math.min(zKnee, zFoot) - 3)],
        [Math.max(xKnee, xFoot) + 3, 14, Math.max(zKnee, zFoot) + 3],
        ({ point, rod }) => {
          rod(
            [
              [xKnee, 11.5, zKnee, 1.8],
              [Math.round((xKnee + xFoot) * 0.5), 6.0, Math.round((zKnee + zFoot) * 0.5), 1.6],
              [xFoot, 1.5, zFoot, 1.4],
            ],
            (x, y) => (y <= 3 ? PAL.legTip : PAL.legLower)
          );
          // Grounded dactyl claw pad at y = 0..1
          for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
              point(xFoot + dx, 0, zFoot + dz, PAL.legTip);
              point(xFoot + dx, 1, zFoot + dz, PAL.legLower);
            }
          }
        }
      );
    }
  }

  return rigHandle.complete();
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '潮滩沙蟹',
    nameEn: 'Tidal Sand Crab',
    lore: '栖息于退潮沙滩与礁石浅洼的灵巧沙蟹，宽阔隆起的砂赭背甲密布棱脊与前侧棘齿，双柄复眼警觉转动，舞动一大一小两只锯齿双螯横行疾走。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'wildlife', 'crab', 'crustacean', 'coastal', 'beach'],
    sizeTier: 'small_fauna',
    bodySizeM: 0.44,
    rigCategory: 'arachnid',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'amphibious',
    dietType: 'omnivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        motionFit: CRAB_MOTION_FIT,
        motionProfile: CRAB_MOTION_PROFILE,
        availableActions: CRAB_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '潮滩沙蟹',
  nameEn: 'Tidal Sand Crab',
  category: 'fauna',
  subCategory: 'coastal_crustacean',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  rigCategory: 'arachnid',
  sizeTier: 'small_fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  creatureFamily: Object.freeze({
    version: 1,
    id: 'sand_crab',
    ranks: Object.freeze(['adult', 'young']),
    forms: Object.freeze(['base', 'broad_carapace']),
  }),
  tags: Object.freeze(['fauna', 'wildlife', 'crab', 'crustacean', 'coastal', 'beach']),
  motionFit: CRAB_MOTION_FIT,
  motionProfile: CRAB_MOTION_PROFILE,
  availableActions: CRAB_AVAILABLE_ACTIONS,
  eyeProfile,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'arachnid',
    voxelSizeMeters: VOXEL_SIZE_M,
    eyeProfile,
    intelligenceTier,
    emergentActions,
  }),
  createInstance,
  buildVisual(ctx = {}) {
    const handle = buildVisual(ctx);
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export const MOTION_PROFILE = CRAB_MOTION_PROFILE;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }


function _i6w13RgbProps(col) {
  const c = (col >>> 0) & 0xffffff;
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const sat = mx > 0 ? (mx - mn) / mx : 0;
  return { r, g, b, lum, sat };
}

function _i6w13WrapRigMaterials(rigObj, primaryMat, classify) {
  if (!rigObj || typeof rigObj.bone !== 'function') return;
  const origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (typeof sculpt !== 'function') {
      return origBone(name, parent, origin, dims, anchor, sculpt);
    }
    return origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primaryMat];
        g._matIndexByKey = new Map([[primaryMat, 1]]);
      }
      sculpt(g, ...rest);
      if (!g || !g.cells || typeof g._resolveMatId !== 'function') return;
      const bn = String(name || '');
      const cells = g.cells;
      const sx = g.dimX ?? g.sx ?? 1;
      const sy = g.dimY ?? g.sy ?? 1;
      const sz = g.dimZ ?? g.sz ?? 1;
      const strideY = g._strideY ?? (sx * sz);
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell) continue;
        const matId = cell >>> 24;
        if (matId !== 1) continue; // Strictly preserve eye_cornea, eyelid_skin, emissive_rune, and explicit slots >= 2
        const col = cell & 0xffffff;
        const p = _i6w13RgbProps(col);
        const y = Math.floor(i / strideY);
        const rem = i - y * strideY;
        const z = Math.floor(rem / sx);
        const x = rem - z * sx;
        const nextMat = classify(bn, p, x, y, z, sx, sy, sz);
        if (nextMat && nextMat !== primaryMat) {
          const id = g._resolveMatId(nextMat);
          cells[i] = ((id & 0xff) << 24) | col;
        }
      }
    });
  };
}
