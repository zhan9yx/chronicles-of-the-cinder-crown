/**
 * @file src/content/packs/pets/rare_color_morph_companions/b6_p2_nightglow_gold_owl.js
 * S5_PHASE2 Wave P2F52 Seat neon04:
 * `c9_pet_nightglow_gold_owl` (packId: `pack_c9_rare_color_morph_companions`)
 * 夜光金林鸮 / Nightglow Golden Wood-Owl (Rare Starlight Avian Companion).
 *
 * Creature V3.2 upgrades:
 * - Compact starlit golden wood-owl lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) from a barred golden-indigo tail fan (`tail_0 -> tail_1`) through a
 *   plump cream-breasted torso (`pelvis -> torso`), owl neck (`neck_0`), and rounded tufted
 *   owl head (`head`).
 * - Heart-shaped cream facial disc rimmed in midnight indigo, swept upright golden-cobalt
 *   plumicorn ear tufts, luminous sapphire-gold eyes, and compact hooked owl beak
 *   with tucked lower mandible and sealed cranial throat housing.
 * - Mandatory 4-segment folded avian wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`) with
 *   golden plumage, cobalt-blue barring, and starlight-emissive feather tips.
 * - Feathered owl legs and gripping talons (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`)
 *   grounded strictly flush at `y = 0` on both LOD0 and LOD1, wearing an engraved silver
 *   message-cylinder leg ring on the right tarsus, wired to `JointConstraints` (`jointLimits`)
 *   and `motionFit` (`preset: 'humanoid'`).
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
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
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
  clade: "bird_raptor",
  archetype: "avian_percher_and_raptor",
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
      eyelidHex: "#4a3c30",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.6,
      eyeGlowHex: "#f7c234",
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
        -0.072,
        0.012,
        0.132
      ],
      "max": [
        -0.024,
        0.048,
        0.144
      ]
    },
    "center": [
      -0.048,
      0.03,
      0.138
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.012,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f7c234",
    "eyelidHex": "#d4a437",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f7c234",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.036,
        0.012,
        0.132
      ],
      "max": [
        0.084,
        0.048,
        0.144
      ]
    },
    "center": [
      0.06,
      0.03,
      0.138
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.012,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f7c234",
    "eyelidHex": "#d4a437",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f7c234",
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


export const ASSET_ID = 'c9_pet_nightglow_gold_owl';
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
const VOXEL_SIZE_M = 0.012; // 1.2cm per voxel (~0.72m tall, ~1.35m wingspan starlit wood-owl companion)

const evenLo = (v) => Math.floor(v / 2) * 2;

function wrapPart(rawPart) {
  return (name, parent, pivot, lo, hi, draw) =>
    rawPart(name, parent, pivot, lo, hi, ({ point, loft, rod }) => {
      const safeRod = (nodes, col) =>
        rod(
          nodes,
          typeof col === 'function' ? (x, y, z) => col(x + lo[0], y + lo[1], z + lo[2]) : col
        );
      draw({ point, loft, rod: safeRod });
    });
}

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Golden Wood-Owl Plumage, Cobalt Barring, Starlight Tips & Silver Ring
 * ========================================================================== */

const PAL = Object.freeze({
  indigoDeep: 0x1e1b4b,
  cobaltDark: 0x312e81,
  cobaltSpot: 0x60a5fa,
  starCyan: 0x38bdf8,
  goldDeep: 0xd97706,
  goldBase: 0xf59e0b,
  goldLight: 0xfde68a,
  starGlow: 0xfef08a,
  bellyCream: 0xfef9c3,
  faceDiscCream: 0xfffbeb,
  underCore: 0x261a0e,
  beakDark: 0x1e293b,
  beakTip: 0x0f172a,
  beakCere: 0x475569,
  talonSlate: 0x334155,
  eyeSapphire: 0x0284c7,
  eyePupil: 0x0f172a,
  eyeGlint: 0xffffff,
  silverBand: 0xe2e8f0,
  silverEngrave: 0x94a3b8,
  scrollStrap: 0x78350f,
  parchmentScroll: 0xfef3c7,
  throat: 0x1f2a3c,
  palate: 0x10182b,
  gum: 0x344256,
  tongue: 0x475569,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Avian Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: true, nightGlow: 0.72, moodTint: Object.freeze([0.08, 0.56, 0.88]) });
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.072, 0.012, 0.132], max: [-0.024, 0.048, 0.144] }, center: [-0.048, 0.03, 0.138], facing: [0, 0, 1], voxelSize: 0.012, pupilShape: 'VerticalSlit', irisHex: '#0284c7', eyelidHex: '#d4a437', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.036, 0.012, 0.132], max: [0.084, 0.048, 0.144] }, center: [0.06, 0.03, 0.138], facing: [0, 0, 1], voxelSize: 0.012, pupilShape: 'VerticalSlit', irisHex: '#0284c7', eyelidHex: '#d4a437', nocturnal: true },
]);

function partMatOptB(boneFn, name, parent, pivot, lo, hi, draw, safeRodOffset = false) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  boneFn(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
      if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
      if (mat) g.set(ix, iy, iz, color, mat);
      else g.set(ix, iy, iz, color);
    };
    const clear = (x, y, z) => {
      const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
      if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
      g.clear(ix, iy, iz);
    };
    const rod = (nodes, color) => {
      const colFn = safeRodOffset && typeof color === 'function'
        ? (x, y, z) => color(x + a, y + b, z + c)
        : color;
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color: colFn, stepsPerSeg: 44 }
      );
    };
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

export const OWL_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  wingBind: 'folded',
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['doze', 'sleep', 'preen', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  idle: 'perch',
  strideHz: 1.48,
  sway: 0.045,
  lateral: 0.028,
  counter: 0.048,
  tailLag: 0.36,
  crestLag: 0.22,
  breathHz: 0.56,
  breath: 0.012,
  curiosity: 0.48,
  windup: 0.24,
  strike: 0.12,
  recovery: 0.28,
});

export const OWL_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const OWL_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.24, 0.24], rz: [-0.14, 0.14] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.32, 0.36], ry: [-0.65, 0.65], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.38], ry: [-0.85, 0.85], rz: [-0.3, 0.3] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.26, 0.3], ry: [-0.26, 0.26], rz: [-0.14, 0.14] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.28], ry: [-0.24, 0.24], rz: [-0.14, 0.14] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.45, 0.45], ry: [-0.45, 0.45], rz: [-0.95, 0.95] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.45, 0.45], ry: [-0.45, 0.45], rz: [-0.95, 0.95] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.32, 0.32], ry: [-0.32, 0.32], rz: [-0.65, 0.65] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.32, 0.32], ry: [-0.32, 0.32], rz: [-0.65, 0.65] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.28, 0.28], ry: [-0.28, 0.28], rz: [-0.55, 0.55] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.28, 0.28], ry: [-0.28, 0.28], rz: [-0.55, 0.55] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.24, 0.24], ry: [-0.24, 0.24], rz: [-0.45, 0.45] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.24, 0.24], ry: [-0.24, 0.24], rz: [-0.45, 0.45] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.82, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.82, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

// Upright plump golden wood-owl axial profile [z, centreY, rx, ry] from barred tail (-28) to beak (+28)
const OWL_SECTIONS = axialProfile([
  [-28, 17.5, 3.0, 1.8],
  [-20, 19.5, 5.2, 3.2],
  [-12, 23.0, 8.6, 7.6],
  [-4, 28.0, 11.4, 10.6],
  [4, 34.5, 11.0, 10.4],
  [9, 41.5, 9.4, 9.2],
  [12, 46.8, 9.6, 9.2],
  [18, 47.4, 9.4, 9.0],
  [21, 47.2, 8.2, 8.0],
  [23, 46.6, 5.4, 5.6],
  [25, 45.8, 2.4, 2.4],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const OWL_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.012]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.012]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.01, 0.22]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Golden Plumage, Cobalt-Blue Barring & Starlight Tip Shading
 * ========================================================================== */

function shadeOwlBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Soft cream-gold barred owl breast & belly with subtle cobalt flecks
  if (v < -0.18) {
    if (((y + 40) % 4 === 0) && ((Math.abs(x) + z) & 2) === 0) return PAL.goldDeep;
    if (n > 0.88) return PAL.cobaltSpot;
    return n > 0.45 ? PAL.bellyCream : PAL.goldLight;
  }
  // Golden-amber dorsal mantle barred with midnight indigo & starlight-cyan speckles
  if (v > 0.26) {
    if ((z + 40) % 5 === 0) return PAL.indigoDeep;
    if ((z + 40) % 5 === 1 && n > 0.65) return PAL.starCyan;
    if (n > 0.85) return PAL.starGlow;
    return n > 0.48 ? PAL.goldBase : PAL.goldDeep;
  }
  // Flank barred golden plumage
  if (((y + z) & 3) === 0) return PAL.cobaltDark;
  return n > 0.5 ? PAL.goldBase : PAL.goldLight;
}

function shadeOwlHead(x, y, z) {
  const n = hash3(x, y, z);
  // Golden-cobalt barred rounded owl crown & cream cheeks
  if (y >= 51) {
    if ((z & 3) === 0) return PAL.indigoDeep;
    return n > 0.55 ? PAL.goldBase : PAL.goldDeep;
  }
  if (z >= 20 && Math.abs(x) <= 7 && y <= 46) return PAL.faceDiscCream;
  if (y <= 41) return PAL.bellyCream;
  return n > 0.5 ? PAL.goldBase : PAL.goldLight;
}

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

/* ============================================================================
 * 4. Creature V3.2 Visual Builder
 * ========================================================================== */

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 43, 19];
  const mouth = oralSculpt(OWL_SECTIONS, {
    hinge: jawHinge,
    lip: () => 44,
    tip: 25,
    baleen: false,
    skin: shadeOwlHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: { ...mouth.meta, back: 19, tip: 25 },
    limits: OWL_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? OWL_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? OWL_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? OWL_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isFly = clip === 'fly_flap' || clip === 'takeoff';
      const isGlide = clip === 'fly_glide';
      const isAlert = clip === 'attack' || clip === 'roar' || clip === 'special';

      // Signature curious owl head-tilt & watchful swivel + crisp walk bob
      if (n.name === 'head' && !isFly) {
        n.rotation.z += (clip === 'walk' || clip === 'run' ? 0.16 : 0.14) * Math.sin(t * 2.2);
        if (clip === 'walk' || clip === 'run') n.rotation.x += 0.08 * Math.sin(t * 8.4);
      }
      if (n.name.startsWith('tail_') && (clip === 'walk' || clip === 'run')) {
        const idx = Number(n.name.slice(5)) || 0;
        n.rotation.x += 0.12 * Math.sin(t * 8.4 - idx * 0.5);
      }

      // 4-segment folded -Z owl wings stay tucked snugly against flanks (zero splay/inversion)
      if (n.name.startsWith('wing_')) {
        const isL = n.name.startsWith('wing_L_');
        const side = isL ? -1 : 1;
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z = isFly
            ? side * (0.18 + 0.48 * Math.sin(t * 7.6))
            : isGlide
              ? side * 0.22
              : isAlert
                ? side * (0.14 + 0.06 * Math.sin(t * 5.2))
                : side * (-0.02 + 0.025 * Math.sin(t * 1.8));
          n.rotation.y = isFly ? side * 0.14 : isGlide ? side * 0.08 : 0;
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z = isFly ? side * 0.22 * Math.sin(t * 7.6 - 0.4) : 0;
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z = isFly ? side * 0.05 * Math.sin(t * 7.6 - 0.8) : 0;
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z = isFly ? side * 0.04 * Math.sin(t * 7.6 - 1.2) : 0;
        }
      }
    },
  });

const _w14ResolveMat_LUT = [
  [30, 27, 75, 'feather', null],
  [49, 46, 129, 'feather', null],
  [96, 165, 250, 'feather', null],
  [217, 119, 6, 'feather', null],
  [245, 158, 11, 'feather', null],
  [253, 230, 138, 'feather', null],
  [254, 249, 195, 'feather', null],
  [255, 251, 235, 'feather', null],
  [38, 26, 14, 'feather', null],
  [254, 240, 138, 'emissive_rune', null],
  [56, 189, 248, 'emissive_rune', null],
  [30, 41, 59, 'plaster', null],
  [15, 23, 42, 'plaster', null],
  [51, 65, 85, 'plaster', null],
  [71, 85, 105, 'skin_living', null],
  [31, 42, 60, 'skin_living', null],
  [16, 24, 43, 'skin_living', null],
  [52, 66, 86, 'skin_living', null],
  [226, 232, 240, 'metal', null],
  [148, 163, 184, 'metal', null],
  [120, 53, 15, 'fur', null],
  [254, 243, 199, 'fabric', null],
];
function _w14ResolveMat(bn, r, g, b, fallback) {
  let bestD = 1e9, bestM = fallback;
  for (let i = 0; i < _w14ResolveMat_LUT.length; i++) {
    const e = _w14ResolveMat_LUT[i];
    if (e[4] && !e[4].test(bn)) continue;
    const dr = r - e[0], dg = g - e[1], db = b - e[2];
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; bestM = e[3]; if (d === 0) break; }
  }
  return bestM;
}
  _i6w14WrapRigMaterials(rigHandle, 'feather', (bn, p) => _w14ResolveMat(bn, p.r, p.g, p.b, 'feather'));

  const part = wrapPart(sculptor(rigHandle));

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Plump Owl Pelvis, Torso, Neck & Barred Starlight Tail Fan
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -12, to: -2, pivot: -7, bend: 0.18 },
    { name: 'torso', parent: 'pelvis', from: -2, to: 8, pivot: -2, bend: 0.24 },
    { name: 'neck_0', parent: 'torso', from: 8, to: 12, pivot: 8, bend: 0.34 },
    { name: 'tail_0', parent: 'pelvis', from: -20, to: -11, pivot: -12, bend: 0.34 },
    { name: 'tail_1', parent: 'tail_0', from: -28, to: -19, pivot: -20, bend: 0.32 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(OWL_SECTIONS, pivot, isTail ? 1 : -1, bend, isTail ? 5 : 4);
    const [pivotCy] = OWL_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - (name === 'tail_1' ? 8 : 4), plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = OWL_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = OWL_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + (name === 'tail_1' ? 9 : 4);
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 5;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ loft, point }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(OWL_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeOwlBody(x, y, z, v, u, depth)
        );
        if (name === 'pelvis') {
          const [cy, rx0, ry0] = OWL_SECTIONS(to);
          for (let i = 1; i <= 3; i++) {
            const z = to + i;
            const scale = Math.sqrt(Math.max(0.08, 1 - (i / 3.25) ** 2));
            const rx = rx0 * scale;
            const ry = ry0 * scale;
            for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
              for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
                if (Math.hypot(x / rx, (y - cy) / ry) <= 1.0) {
                  point(x, y, z, shadeOwlBody(x, y, z, (y - cy) / ry, x / rx, 0));
                }
              }
            }
          }
        }

        // Barred golden-indigo tail fan with starlight-emissive feather tips on tail_1
        if (name === 'tail_1') {
          for (let i = 0; i <= 12; i++) {
            const t = i / 12;
            const z = Math.round(-21 - t * 12);
            const halfW = Math.round(4 + t * 7);
            const y = Math.round(19.0 - t * 3.0);
            for (let x = -halfW; x <= halfW; x++) {
              const isTip = i >= 10;
              const isBar = (i % 3 === 0) && !isTip;
              const col = isTip
                ? ((Math.abs(x) & 1) === 0 ? PAL.starGlow : PAL.starCyan)
                : isBar
                  ? PAL.indigoDeep
                  : PAL.goldBase;
              point(x, y, z, col);
              point(x, y - 1, z, PAL.goldDeep);
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Rounded Heart-Shaped Facial Disc, Upright Ear Tufts & Short Hooked Owl Beak
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(OWL_SECTIONS, 12, -1, 0.34, 4);
  partMatOptB(
    rigHandle.bone,
    'head',
    'neck_0',
    [0, 47, 12],
    [evenLo(-13), evenLo(36), evenLo(4)],
    [13, 64, 28],
    ({ loft, point, clear, rod }) => {
      headPlug.draw(loft, PAL.underCore);
      // Recessed internal throat seal strictly inside the owl head profile (no protruding neck bulge)
      for (let z = 12; z <= jawHinge[2]; z++) {
        const [cy, rx, ry] = OWL_SECTIONS(z);
        const ix = Math.max(1, rx - 2.0);
        const iy = Math.max(1, ry - 2.0);
        for (let y = Math.ceil(cy - iy); y <= Math.floor(cy + iy); y++) {
          for (let x = -Math.floor(ix); x <= Math.floor(ix); x++) {
            point(x, y, z, PAL.throat);
          }
        }
      }

      // Rounded flat-faced owl cranium (NO elongated snout or pink lip stripe)
      loft(OWL_SECTIONS, 12, 23, (x, y, z) => {
        if (z >= 21 && y < 44 && Math.abs(x) <= 2) return null;
        return shadeOwlHead(x, y, z);
      });

      // Heart-shaped cream facial disc rimmed in midnight indigo + luminous sapphire-gold eyes
      for (const s of [-1, 1]) {
        fillEllipsoid(point, s * 4.5, 48.8, 21.6, 5.0, 5.2, 2.0, (x, y) => {
          const r = Math.hypot((x - s * 4.5) / 5.0, (y - 48.8) / 5.2);
          if (r > 0.82) return PAL.indigoDeep;
          if (r > 0.68) return PAL.goldBase;
          return PAL.faceDiscCream;
        });

        // Option B locked living owl eyes at exact original coordinates (s*3..6, y=48..52, z=22..24)
        for (let dx = 2; dx <= 6; dx++) {
          for (let dy = 47; dy <= 52; dy++) {
            clear(s * dx, dy, 24);
            clear(s * dx, dy, 23);
          }
        }
        // Solid dark orbital backing behind forward-facing owl socket
        for (let dx = 3; dx <= 6; dx++) {
          for (let dy = 48; dy <= 51; dy++) {
            point(s * dx, dy, 21, 0x0a1020);
          }
        }
        // Recessed luminous sapphire-gold cornea + vertical slit pupil + glint
        for (let dx = 3; dx <= 6; dx++) {
          for (let dy = 48; dy <= 50; dy++) {
            const isPupil = dx === 4 && (dy === 48 || dy === 49 || dy === 50);
            const isGlint = (dx === 5 && dy === 50);
            const isRim = dx === 3 || dx === 6;
            const col = isGlint ? PAL.eyeGlint : isPupil ? PAL.eyePupil : isRim ? PAL.starGlow : PAL.eyeSapphire;
            point(s * dx, dy, 22, col, 'eye_cornea');
            point(s * dx, dy, 23, col, 'eye_cornea');
          }
        }
        // Upper sliding eyelid shutter + golden brow ridge (2x2x2 even-aligned for LOD1)
        for (let dx = 3; dx <= 6; dx++) {
          point(s * dx, 51, 22, PAL.goldBase, 'eyelid_skin');
          point(s * dx, 51, 23, PAL.goldBase, 'eyelid_skin');
          point(s * dx, 52, 22, PAL.goldBase, 'eyelid_skin');
          point(s * dx, 52, 23, PAL.goldBase, 'eyelid_skin');
          point(s * dx, 53, 22, PAL.indigoDeep, 'eyelid_skin');
          point(s * dx, 53, 23, PAL.indigoDeep, 'eyelid_skin');
        }

        // Swept upright golden-cobalt plumicorns (owl ear tufts) with starlight tips
        rod(
          [
            [s * 5.2, 54.0, 17.5, 2.1],
            [s * 7.8, 58.2, 15.0, 1.5],
            [s * 9.6, 61.8, 12.5, 0.95],
          ],
          (x, y) => (y >= 60 ? PAL.starGlow : y >= 57 ? PAL.cobaltSpot : PAL.goldBase)
        );
      }

      // Soft cream feathered chin bridging the two facial disc lobes beneath the beak
      fillEllipsoid(point, 0, 44.6, 21.8, 3.8, 2.6, 1.8, PAL.faceDiscCream);

      // Internal throat seal (mouth.meta.throat) & vaulted palate strictly inside owl beak base
      for (let z = 17; z <= 19; z++) {
        for (let x = -3; x <= 3; x++) {
          for (let y = 41; y <= 45; y++) point(x, y, z, mouth.meta.throat);
        }
      }
      for (let z = 21; z <= 22; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const roofY = 44 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
          for (let y = 43; y < roofY; y++) clear(x, y, z);
          point(x, roofY, z, PAL.palate);
        }
      }

      // Compact, sharp, vertically downward-hooked dark-slate owl beak centered between the discs
      rod(
        [
          [0, 47.2, 22.8, 2.0],
          [0, 45.6, 24.8, 1.4],
          [0, 43.2, 25.4, 0.85],
          [0, 41.8, 24.6, 0.5],
        ],
        (x, y, z) => (y >= 46.8 ? PAL.beakCere : y <= 43.5 || z >= 25 ? PAL.beakTip : PAL.beakDark)
      );
      point(0, 41, 24, PAL.beakTip);
    },
    true
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Compact Tucked Dark Lower Owl Beak (solid on LOD1, zero pink snout)
  // --------------------------------------------------------------------------
  partMatOptB(
    rigHandle.bone,
    'jaw',
    'head',
    jawHinge,
    [evenLo(-4), evenLo(38), evenLo(17)],
    [4, 46, 26],
    ({ rod, point, clear }) => {
      rod(
        [
          [0, 43.2, 19.6, 1.85],
          [0, 43.3, 22.2, 1.3],
          [0, 43.4, 24.0, 0.85],
        ],
        (x, y, z) => (z >= 23 ? PAL.beakTip : PAL.beakDark)
      );
      // Contoured lower tongue trough strictly inside z=21..22 (hidden behind closed beak & feathered chin)
      for (let z = 21; z <= 22; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const floorY = 43 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
          point(x, 39, z, PAL.faceDiscCream);
          for (let y = floorY + 1; y <= 45; y++) clear(x, y, z);
          point(x, floorY, z, ax === 2 ? PAL.gum : PAL.tongue);
        }
      }
    },
    false
  );

  // --------------------------------------------------------------------------
  // 4. MANDATORY 4-SEGMENT SOLID FOLDED -Z STARLIGHT OWL WINGS:
  //    wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip
  //    Completely solid 3-voxel-thick flank-hugging feather slabs (zero hollow gaps on LOD0/LOD1).
  // --------------------------------------------------------------------------
  const shadeOwlWingSlab = (px, py, pz, depth, isTip) => {
    if (depth >= 2) return PAL.underCore;
    if (isTip && pz <= -21) return ((px + py) & 1) === 0 ? PAL.starGlow : PAL.starCyan;
    if (depth === 1) return ((py + pz) & 3) === 0 ? PAL.cobaltDark : PAL.goldDeep;
    if (((pz + 40) % 4) === 0) return PAL.indigoDeep;
    if (((pz + 40) % 4) === 1 && hash3(px, py, pz) > 0.65) return PAL.starCyan;
    if (isTip && pz <= -18) return PAL.cobaltSpot;
    return hash3(px, py, pz) > 0.55 ? PAL.goldLight : PAL.goldBase;
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBounds = (loA, hiA) => (s < 0 ? [evenLo(-hiA), -loA] : [evenLo(loA), hiA]);

    // Segment 1: wing shoulder (folded -Z scapular coverts)
    const [sx0, sx1] = xBounds(7, 16);
    part(`wing_${side}_shoulder`, 'torso', [s * 10, 35, 3], [sx0, evenLo(24), evenLo(-4)], [sx1, 44, 10], ({ point }) => {
      for (let z = -2; z <= 7; z++) {
        const t = (7 - z) / 9;
        const [cy, rx] = OWL_SECTIONS(z);
        const yBot = Math.round(cy - 3.6 - t * 1.4);
        const yTop = Math.round(cy + 6.8 - t * 0.6);
        for (let y = yBot; y <= yTop; y++) {
          const bulge = Math.max(0, 1.9 - Math.abs(y - (yBot + yTop) * 0.5) * 0.24);
          const xOut = Math.round(rx + 0.6 + bulge);
          for (let d = 0; d <= 2; d++) {
            const wx = s * (xOut - d);
            point(wx, y, z, shadeOwlWingSlab(wx, y, z, d, false));
          }
        }
      }
    });

    // Segment 2: wing inner (solid barred golden-cobalt secondary coverts)
    const [ix0, ix1] = xBounds(6, 16);
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 11, 30, -2], [ix0, evenLo(19), evenLo(-12)], [ix1, 40, 2], ({ point }) => {
      for (let z = -10; z <= -1; z++) {
        const t = (-1 - z) / 9;
        const [cy, rx] = OWL_SECTIONS(z);
        const yBot = Math.round(cy - 4.4 + t * 0.4);
        const yTop = Math.round(cy + 6.4 - t * 1.2);
        for (let y = yBot; y <= yTop; y++) {
          const bulge = Math.max(0, 1.9 - Math.abs(y - (yBot + yTop) * 0.5) * 0.24);
          const xOut = Math.round(rx + 0.8 + bulge);
          for (let d = 0; d <= 2; d++) {
            const wx = s * (xOut - d);
            point(wx, y, z, shadeOwlWingSlab(wx, y, z, d, false));
          }
        }
      }
    });

    // Segment 3: wing wrist (solid tapering barred primary remiges)
    const [wx0, wx1] = xBounds(4, 15);
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 10, 25, -9], [wx0, evenLo(16), evenLo(-19)], [wx1, 34, -6], ({ point }) => {
      for (let z = -17; z <= -8; z++) {
        const t = (-8 - z) / 9;
        const [cy, rx] = OWL_SECTIONS(z);
        const yBot = Math.round(cy - 3.6 + t * 1.0);
        const yTop = Math.round(cy + 5.0 - t * 1.6);
        const xOut = Math.round(rx + 1.1 - t * 0.3);
        for (let y = yBot; y <= yTop; y++) {
          for (let d = 0; d <= 2; d++) {
            const wx = s * (xOut - d);
            point(wx, y, z, shadeOwlWingSlab(wx, y, z, d, false));
          }
        }
      }
    });

    // Segment 4: wing tip (solid 3-voxel-thick starlight-tipped primary pinions over tail base)
    const [tx0, tx1] = xBounds(1, 11);
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 7, 21, -16], [tx0, evenLo(14), evenLo(-26)], [tx1, 28, -13], ({ point }) => {
      for (let z = -24; z <= -15; z++) {
        const t = (-15 - z) / 9;
        const [cy, rx] = OWL_SECTIONS(z);
        const yBot = Math.round(cy - 1.8 + t * 1.2);
        const yTop = Math.round(cy + 2.8 - t * 1.4);
        const xOut = Math.round(rx + 1.0 - t * 1.2);
        for (let y = yBot; y <= Math.max(yBot + 1, yTop); y++) {
          for (let d = 0; d <= 2; d++) {
            const wx = s * Math.max(1, xOut - d);
            point(wx, y, z, shadeOwlWingSlab(wx, y, z, d, true));
          }
        }
      }
    });
  }

  // --------------------------------------------------------------------------
  // 5. FEATHERED OWL LEGS, ENGRAVED SILVER MESSAGE-CYLINDER RING & TALONS
  //    Strictly flush at y = 0 on both LOD0 and LOD1
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 6;
    const zHip = -4;
    const zKnee = -5;
    const zFoot = -3;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 21, zHip],
      [evenLo(lx - 5), evenLo(11), evenLo(zKnee - 5)],
      [lx + 5, 25, zHip + 5],
      ({ rod }) => {
        rod(
          [
            [lx, 22, zHip, 4.0],
            [lx, 16, zKnee, 3.1],
            [lx, 12, zKnee, 2.5],
          ],
          (x, y) => (y >= 16 ? PAL.bellyCream : PAL.goldLight)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 12, zKnee],
      [evenLo(lx - 5), evenLo(3), evenLo(zKnee - 5)],
      [lx + 5, 15, zFoot + 6],
      ({ point, rod }) => {
        rod(
          [
            [lx, 12, zKnee, 2.4],
            [lx, 8, Math.round((zKnee + zFoot) * 0.5), 2.0],
            [lx, 5, zFoot, 1.9],
          ],
          PAL.goldLight
        );

        // Engraved silver message-cylinder leg ring on the right owl tarsus
        if (side === 'R') {
          for (let y = 6; y <= 9; y++) {
            for (let dx = -2; dx <= 2; dx++) {
              for (let dz = -2; dz <= 2; dz++) {
                if (Math.hypot(dx, dz) <= 2.4 && Math.hypot(dx, dz) >= 1.3) {
                  const isEngrave = y === 7 || y === 8;
                  point(lx + dx, y, zFoot + dz, isEngrave ? PAL.silverEngrave : PAL.silverBand);
                }
              }
            }
          }
          // Tiny engraved silver message cylinder & leather strap tucked on outer right tarsus
          for (let y = 6; y <= 10; y++) {
            for (let dx = 2; dx <= 4; dx++) {
              for (let dz = -1; dz <= 1; dz++) {
                const col =
                  y === 10
                    ? PAL.parchmentScroll
                    : y === 8
                      ? PAL.scrollStrap
                      : PAL.silverBand;
                point(lx + dx, y, zFoot + dz, col);
              }
            }
          }
        }
      }
    );

    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 5, zFoot],
      [evenLo(lx - 5), 0, evenLo(zFoot - 5)],
      [lx + 5, 7, zFoot + 8],
      ({ point, rod }) => {
        rod(
          [
            [lx, 5, zFoot, 2.0],
            [lx, 2, zFoot + 1, 2.1],
          ],
          PAL.goldLight
        );
        // Three forward owl toes + rear hallux grounded flush at y = 0..1
        const toes = [
          { dx: -3, dz: 5 },
          { dx: 0, dz: 6 },
          { dx: 3, dz: 5 },
          { dx: 0, dz: -4 },
        ];
        for (const toe of toes) {
          const steps = 5;
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const px = Math.round(lx + toe.dx * t);
            const pz = Math.round(zFoot + toe.dz * t);
            const col = t > 0.68 ? PAL.talonSlate : PAL.goldLight;
            point(px, 0, pz, col);
            point(px, 1, pz, col);
          }
        }
        // Solid central pad at y = 0..1 for LOD1 stability
        for (let dx = -2; dx <= 2; dx++) {
          for (let dz = -2; dz <= 2; dz++) {
            point(lx + dx, 0, zFoot + dz, PAL.talonSlate);
            point(lx + dx, 1, zFoot + dz, PAL.goldLight);
          }
        }
      }
    );
  }

  const handle = rigHandle.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 5. Asset Registry Entry & Module Exports
 * ========================================================================== */

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  companionRole: 'companion',
  name: '夜光金林鸮',
  nameEn: 'Nightglow Golden Wood-Owl',
  lore: '星夜古橡林罕见的金羽蓝斑小型林鸮，羽尖在夜色里泛起淡淡星辉，脚戴纹银信筒脚环，夜巡捕鼠百发百中。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  archetypeClass: IsekaiMonsterEcologyArchetypeBase,
  rigCategory: 'avian',
  sizeTier: 'small_fauna',
  bodySizeM: 0.46,
  voxelSizeMeters: VOXEL_SIZE_M,
  habitatMedium: 'air',
  dietType: 'carnivore',
  gaitStyle: 'perch_glide_hop',
  specialtyType: 'rodent_and_fish_catch',
  tags: Object.freeze(['pet', 'companion', 'rare_morph', 'nightglow_gold_owl', 'small_fauna']),
  contractVersion: CONTRACT_VERSION,
  canonicalUnits: CANONICAL_UNITS,
  canonicalCoordinates: CANONICAL_COORDINATES,
  surfaceMaster: MASTER,
  surfacePaint: paint,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: OWL_MOTION_PROFILE,
  motionFit: OWL_MOTION_FIT,
  availableActions: OWL_AVAILABLE_ACTIONS,
  buildVisual,
  createInstance(ctx = {}) {
    return _w7bAttachContracts(buildVisual(ctx));
  },
  build(ctx = {}) {
    return _w7bAttachContracts(buildVisual(ctx));
  },
});

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }


function _i6w14RgbProps(col) {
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

function _i6w14WrapRigMaterials(rigObj, primaryMat, classify) {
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
        const p = _i6w14RgbProps(col);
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
