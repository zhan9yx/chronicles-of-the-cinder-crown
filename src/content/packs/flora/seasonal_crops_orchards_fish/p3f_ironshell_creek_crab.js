/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/p3f_ironshell_creek_crab.js
 * Session 5 Phase 3 (Wave P3F19 / Seat neon03) standalone Creature V3.2 module:
 * `c7_life_ironshell_creek_crab` (pack_c7_seasonal_crops_orchards_fish).
 *
 * Sculpted Iron-Carapace Mountain Creek Crab (`铁甲溪蟹`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` sturdy squared
 *   iron-brown carapace with dark metallic sheen, serrated anterolateral margin,
 *   grooved dorsal regions, and cream ventral apron.
 * - Raised glossy black stalked eyes and `oralSculpt` mouthparts / maxillipeds
 *   (`oral: mouth.meta`).
 * - Two heavy velvet-furred cheliped pincers (`claw_L/R_arm` -> `claw_L/R_pincer`)
 *   and 8 articulated sharp walking legs (`leg_{L,R}{1..4}_{upper,lower}`) with
 *   all 8 pointed leg tips grounded flush at y = 0.
 * - Wired with `JointConstraints` (`jointLimits`) and `MOTION_FIT` (`preset: 'plantigrade'`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "crustacean_crab",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0068,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#5a4438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#f2c852",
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
        -0.0408,
        0.0408,
        0.0136
      ],
      "max": [
        -0.0272,
        0.0544,
        0.0272
      ]
    },
    "center": [
      -0.034,
      0.0476,
      0.0204
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0068,
    "pupilShape": "Compound",
    "irisHex": "#f2c852",
    "eyelidHex": "#5e544a",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c852",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.034,
        0.0408,
        0.0136
      ],
      "max": [
        0.0476,
        0.0544,
        0.0272
      ]
    },
    "center": [
      0.0408,
      0.0476,
      0.0204
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0068,
    "pupilShape": "Compound",
    "irisHex": "#f2c852",
    "eyelidHex": "#5e544a",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c852",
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


export const ASSET_ID = 'c7_life_ironshell_creek_crab';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
export const VOXEL_SIZE = 0.0068;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'backstep',
  'attack',
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'death',
]);


function partMat(bone, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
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
    draw({ point, clear, rod, loft });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.14, 0.14, 0.16]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.0408, 0.0408, 0.0136], max: [-0.0272, 0.0544, 0.0272] }, center: [-0.034, 0.0476, 0.0204], facing: [-1, 0, 0], voxelSize: 0.0068, pupilShape: 'Compound', irisHex: '#161618', eyelidHex: '#5e544a', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.034, 0.0408, 0.0136], max: [0.0476, 0.0544, 0.0272] }, center: [0.0408, 0.0476, 0.0204], facing: [1, 0, 0], voxelSize: 0.0068, pupilShape: 'Compound', irisHex: '#161618', eyelidHex: '#5e544a', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  anatomicalPreset: 'arachnid',
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'forage',
  strideHz: 1.66,
  breathHz: 0.65,
  breath: 0.012,
  sway: 0.032,
  lateral: 0.044,
  counter: 0.020,
  tailLag: 0.25,
  crestLag: 0.24,
  curiosity: 0.34,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.28,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['torso']),
      at: Object.freeze([0, -11 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'mouth',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'claw_l',
      bone: 'claw_L_pincer',
      at: Object.freeze([-2 * VOXEL_SIZE, 0, 8 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'claw_r',
      bone: 'claw_R_pincer',
      at: Object.freeze([2 * VOXEL_SIZE, 0, 8 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const CRAB_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.38, 0.38], ry: [-0.34, 0.34], rz: [-0.28, 0.28] }),
  head: jointLimits('head', true, { rx: [-0.14, 0.14], ry: [-0.14, 0.14], rz: [-0.12, 0.12] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.30], ry: [-0.08, 0.08], rz: [-0.05, 0.05] }),
  claw_L_arm: jointLimits('shoulder', true, { rx: [-1.18, 0.65], ry: [-0.82, 0.82], rz: [-0.68, 0.68] }),
  claw_R_arm: jointLimits('shoulder', true, { rx: [-1.18, 0.65], ry: [-0.82, 0.82], rz: [-0.68, 0.68] }),
  claw_L_pincer: jointLimits('elbow', true, { rx: [-0.82, 0.72], ry: [-0.82, 0.82], rz: [-0.55, 0.55] }),
  claw_R_pincer: jointLimits('elbow', true, { rx: [-0.82, 0.72], ry: [-0.82, 0.82], rz: [-0.55, 0.55] }),
  leg_L1_upper: jointLimits('hip', true, { rx: [-0.45, 0.45], ry: [-0.48, 0.48], rz: [-0.42, 0.42] }),
  leg_L1_lower: jointLimits('knee', true, { rx: [-0.40, 0.40], ry: [-0.24, 0.24], rz: [-0.48, 0.48] }),
  leg_L2_upper: jointLimits('hip', true, { rx: [-0.45, 0.45], ry: [-0.48, 0.48], rz: [-0.42, 0.42] }),
  leg_L2_lower: jointLimits('knee', true, { rx: [-0.40, 0.40], ry: [-0.24, 0.24], rz: [-0.48, 0.48] }),
  leg_L3_upper: jointLimits('hip', true, { rx: [-0.45, 0.45], ry: [-0.48, 0.48], rz: [-0.42, 0.42] }),
  leg_L3_lower: jointLimits('knee', true, { rx: [-0.40, 0.40], ry: [-0.24, 0.24], rz: [-0.48, 0.48] }),
  leg_L4_upper: jointLimits('hip', true, { rx: [-0.45, 0.45], ry: [-0.48, 0.48], rz: [-0.42, 0.42] }),
  leg_L4_lower: jointLimits('knee', true, { rx: [-0.40, 0.40], ry: [-0.24, 0.24], rz: [-0.48, 0.48] }),
  leg_R1_upper: jointLimits('hip', true, { rx: [-0.45, 0.45], ry: [-0.48, 0.48], rz: [-0.42, 0.42] }),
  leg_R1_lower: jointLimits('knee', true, { rx: [-0.40, 0.40], ry: [-0.24, 0.24], rz: [-0.48, 0.48] }),
  leg_R2_upper: jointLimits('hip', true, { rx: [-0.45, 0.45], ry: [-0.48, 0.48], rz: [-0.42, 0.42] }),
  leg_R2_lower: jointLimits('knee', true, { rx: [-0.40, 0.40], ry: [-0.24, 0.24], rz: [-0.48, 0.48] }),
  leg_R3_upper: jointLimits('hip', true, { rx: [-0.45, 0.45], ry: [-0.48, 0.48], rz: [-0.42, 0.42] }),
  leg_R3_lower: jointLimits('knee', true, { rx: [-0.40, 0.40], ry: [-0.24, 0.24], rz: [-0.48, 0.48] }),
  leg_R4_upper: jointLimits('hip', true, { rx: [-0.45, 0.45], ry: [-0.48, 0.48], rz: [-0.42, 0.42] }),
  leg_R4_lower: jointLimits('knee', true, { rx: [-0.40, 0.40], ry: [-0.24, 0.24], rz: [-0.48, 0.48] }),
});

const PAL = Object.freeze({
  ironShell: 0x46423d,
  ironSheen: 0x5f646b,
  ironGroove: 0x2b2a29,
  creekMoss: 0x3b4e3f,
  rimBronze: 0x6b5d4c,
  bellyCream: 0xd9d0be,
  bellyShade: 0xb4aa94,
  clawShell: 0x52453b,
  clawTip: 0x25272b,
  clawTooth: 0xe4dbc7,
  velvetFur: 0x352418,
  velvetHi: 0x513a28,
  legShell: 0x4b4640,
  legJoint: 0x685a4a,
  legTip: 0x232427,
  eyeStalk: 0x5e544a,
  eyeGloss: 0x161618,
  eyeGlint: 0xffffff,
  gum: 0x7a6558,
  palate: 0x625046,
  tongue: 0x947a6a,
});

function hash3(x, y, z) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

// Sturdy squared freshwater creek crab carapace profile (z = -12..11)
const CARAPACE_PROFILE = axialProfile([
  [-12, 10.6, 8.8, 3.2],
  [-8, 11.4, 13.6, 4.8],
  [-2, 12.0, 15.2, 5.4],
  [4, 12.0, 15.0, 5.2],
  [9, 11.4, 13.2, 4.4],
  [11, 10.8, 10.2, 3.4],
]);

// Front buccal / epistome head profile for mouthparts & stalked eyes (z = 9..15)
const HEAD_PROFILE = axialProfile([
  [9, 10.6, 9.0, 3.6],
  [12, 10.4, 7.6, 3.2],
  [15, 10.2, 5.2, 2.4],
]);

function carapaceShade(x, y, z, v = 0) {
  const n = hash3(x + 5, y + 13, z + 29);
  // Cream ventral sternum & folded abdominal apron
  if (v < -0.42) {
    const seam = Math.abs(x) <= 2 || Math.abs(z) % 4 === 0;
    return seam ? PAL.bellyShade : PAL.bellyCream;
  }
  // Anterolateral bronze-iron rim
  if (v < -0.10) return n > 0.5 ? PAL.rimBronze : PAL.ironShell;
  // Classic H-shaped cardiac/branchial carapace grooves
  const hGroove = (Math.abs(Math.abs(x) - 4.5) < 1.1 && Math.abs(z) < 5)
    || (Math.abs(z) < 1.1 && Math.abs(x) <= 4.5);
  if (hGroove && v > 0.35) return PAL.ironGroove;
  // Subtle dark metallic sheen & cold stream moss accents
  if (v > 0.65 && n > 0.64) return PAL.ironSheen;
  if (z < -3 && v > 0.40 && n < 0.24) return PAL.creekMoss;
  return n < 0.25 ? PAL.ironGroove : PAL.ironShell;
}

function headShade(x, y, z, v = 0) {
  if (v < -0.35) return PAL.bellyShade;
  return hash3(x, y, z) > 0.6 ? PAL.ironSheen : PAL.ironShell;
}

function fillBox(draw, x0, y0, z0, x1, y1, z1, shadeFn) {
  const ix0 = Math.floor(Math.min(x0, x1));
  const ix1 = Math.ceil(Math.max(x0, x1));
  const iy0 = Math.floor(Math.min(y0, y1));
  const iy1 = Math.ceil(Math.max(y0, y1));
  const iz0 = Math.floor(Math.min(z0, z1));
  const iz1 = Math.ceil(Math.max(z0, z1));
  for (let z = iz0; z <= iz1; z++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const col = typeof shadeFn === 'function' ? shadeFn(x, y, z) : shadeFn;
        if (col) draw.point(x, y, z, col);
      }
    }
  }
}

export function buildIronshellCreekCrabRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const rigCtx = { ...ctx, lodLevel };

  // Crab buccal frame & articulated maxillipeds via OralSculpt
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 9.6, 11],
    lip: (z) => 9.8 - 0.05 * (z - 11),
    tip: 15,
    skin: (x, y, z, ny) => headShade(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Seamless socket plug between torso and front buccal head frame
  const plugHead = loftSocketPlug(HEAD_PROFILE, 10, 1, 0.34, 2);

  const kernel = rig(id, vs, 'arachnid', rigCtx, {
    oral: { ...mouth.meta, back: 10, tip: 17 },
    limits: CRAB_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      const moving = clip === 'walk' || clip === 'run' || clip === 'backstep' || clip === 'swim';
      const freq = clip === 'run' ? 9.5 : moving ? 6.2 : 1.8;
      const amp = clip === 'run' ? 1.25 : moving ? 1.0 : 0.16;

      // Alternating tetrapod/scuttle wave across all 8 walking legs
      const legMatch = /^leg_([LR])([1-4])_(upper|lower)$/.exec(n.name);
      if (legMatch) {
        const side = legMatch[1] === 'L' ? -1 : 1;
        const idx = Number(legMatch[2]);
        const isUpper = legMatch[3] === 'upper';
        const phase = (idx % 2 === 0 ? 0 : Math.PI) + (side > 0 ? 0.5 : 0);
        if (isUpper) {
          n.rotation.y += 0.22 * amp * Math.sin(freq * t + phase);
          n.rotation.z += side * 0.16 * amp * Math.max(0, Math.cos(freq * t + phase));
        } else {
          n.rotation.z -= side * 0.18 * amp * Math.sin(freq * t + phase);
        }
        return;
      }

      if (clip === 'attack_claw_l' && (n.name === 'claw_L_arm' || n.name === 'claw_L_pincer')) {
        n.rotation.x -= 0.42 * Math.abs(Math.sin(5.2 * t));
      } else if (clip === 'attack_claw_r' && (n.name === 'claw_R_arm' || n.name === 'claw_R_pincer')) {
        n.rotation.x -= 0.42 * Math.abs(Math.sin(5.2 * t));
      } else if (clip === 'idle') {
        if (n.name === 'claw_L_arm' || n.name === 'claw_R_arm') {
          n.rotation.x -= 0.08 + 0.05 * Math.sin(2.0 * t);
        }
      }
    },
  });
  {
    const _origBone = kernel.bone.bind(kernel);
    const _w13Primary = (bn) => (bn === 'jaw' ? 'plaster' : 'scale');
    const _w13Classify = (bn) => (bn === 'jaw' ? 'plaster' : 'scale');
    kernel.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
      if (!dims || typeof drawFn !== 'function') {
        return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
      }
      return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
        const _p = _w13Primary(boneName);
        g.materialKeys = [_p];
        if (g._matIndexByKey && typeof g._matIndexByKey.set === 'function') {
          g._matIndexByKey.set(_p, 1);
        }
        drawFn(g);
        const [dx, dy, dz] = dims;
        const cells = g.cells;
        if (cells && typeof g._resolveMatId === 'function') {
          for (let z = 0; z < dz; z++) {
            for (let y = 0; y < dy; y++) {
              for (let x = 0; x < dx; x++) {
                const idx = x + y * dx + z * dx * dy;
                const val = cells[idx];
                if (!val) continue;
        const _s = val >>> 24;
        const _ck = _s > 0 ? g.materialKeys[_s - 1] : undefined;
        if (_ck === 'eye_cornea' || _ck === 'eyelid_skin') continue;
                const rgb = val & 0xFFFFFF;
                const mk = _w13Classify(boneName, rgb, x, y, z, dims, _p);
                if (mk && mk !== _ck) {
                  const mid = g._resolveMatId(mk);
                  cells[idx] = ((mid & 0xFF) << 24) | rgb;
                }
              }
            }
          }
        }
      });
    };
  }

  const part = sculptor(kernel);

  // 1. TORSO: Squared hard iron-brown carapace with anterolateral teeth & dorsal ridges
  part('torso', 'root', [0, 11, 0], [-18, 5, -14], [18, 19, 13], (draw) => {
    draw.loft(CARAPACE_PROFILE, -12, 11, carapaceShade);

    // Serrated anterolateral carapace teeth flanking both front corners
    for (const s of [-1, 1]) {
      for (const [tx, tz] of [[15, 7], [16, 3], [16, -1]]) {
        draw.point(s * tx, 12, tz, PAL.rimBronze);
        draw.point(s * (tx + 1), 12, tz, PAL.ironSheen);
      }
    }
  });

  // 2. HEAD: Front epistome, oralSculpt mouthparts & raised glossy black stalked eyes
  partMat(kernel.bone, 'head', 'torso', [0, 10, 10], [-10, 6, 7], [10, 19, 17], (draw) => {
    plugHead.draw(draw.loft, PAL.ironShell);
    draw.loft(HEAD_PROFILE, 10, 15, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PAL.palate || c === PAL.gum) {
        return headShade(x, y, z, v);
      }
      return c;
    });
    mouth.dentition(draw, true);

    // Option B micro-recessed stalked compound crab eyes with dorsal orbital hood
    for (const s of [-1, 1]) {
      const ex = s * 5;
      draw.rod([[ex, 13.0, 12.0, 1.1], [ex + s * 0.8, 16.0, 13.0, 1.0]], PAL.eyeStalk);
      for (let dx = -1; dx <= 1; dx++) {
        for (let y = 16; y <= 17; y++) {
          for (let z = 12; z <= 14; z++) {
            const x = ex + s + dx;
            draw.clear(x, y, z);
            if (z === 14 || dx === s) continue;
            const col = z === 13 && y === 17 && dx === 0 ? PAL.eyeGlint : PAL.eyeGloss;
            draw.point(x, y, z, col, 'eye_cornea');
          }
        }
        for (let y = 18; y <= 19; y++) {
          for (let z = 12; z <= 14; z++) {
            draw.point(ex + s + dx, y, z, PAL.eyeStalk, 'eyelid_skin');
          }
        }
      }
    }
    // Interior-only sealed throat bulkhead (z = 8..9) + enclosed vaulted buccal palate (z = 12..14)
    for (let z = 8; z <= 9; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 7; y <= 11; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 6, z, PAL.bellyShade);
      }
      for (const s of [-1, 1]) {
        for (let y = 7; y <= 11; y++) draw.point(s * 3, y, z, PAL.ironShell);
      }
    }
    for (let z = 12; z <= 14; z++) {
      for (let y = 6; y < 12; y++) draw.clear(0, y, z);
      draw.point(0, 12, z, PAL.palate);
      draw.point(0, 13, z, headShade(0, 13, z, 0.8));
      for (const s of [-1, 1]) {
        for (let y = 6; y < 10; y++) draw.clear(s, y, z);
        for (let y = 10; y <= 12; y++) draw.point(s, y, z, headShade(s, y, z, 0.2));
        for (let y = 6; y < 9; y++) draw.clear(s * 2, y, z);
        for (let y = 9; y <= 12; y++) draw.point(s * 2, y, z, headShade(s * 2, y, z, 0.0));
      }
    }
    draw.point(0, 12, 15, PAL.ironShell);
    for (let z = 15; z <= 17; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 7; y <= 9; y++) draw.clear(x, y, z);
      }
    }
  });

  // 3. JAW: Articulated crab maxillipeds / lower mouthparts carved by oralSculpt
  part('jaw', 'head', [0, 9, 8], [-6, 5, 8], [6, 11, 17], (draw) => {
    const troughAt = (x) => (Math.abs(x) === 2 ? 9 : 7);
    for (let z = 8; z <= 10; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 8; y <= 10; y++) draw.point(x, y, z, PAL.bellyShade);
      }
    }
    draw.loft(HEAD_PROFILE, 11, 15, (x, y, z, v, u, depth) => {
      if (z >= 12 && z <= 14 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === PAL.tongue || c === PAL.gum) return headShade(x, y, z, v);
      return c;
    });
    for (let z = 12; z <= 14; z++) {
      draw.point(0, 6, z, PAL.bellyShade);
      draw.point(0, 7, z, PAL.tongue);
      for (const s of [-1, 1]) {
        draw.point(s, 6, z, PAL.bellyShade);
        draw.point(s, 7, z, PAL.bellyShade);
        for (let y = 6; y <= 9; y++) draw.point(s * 2, y, z, PAL.ironShell);
      }
    }
    draw.point(0, 7, 15, PAL.bellyShade);
    draw.point(0, 8, 15, PAL.ironShell);
  });

  // 4. HEAVY VELVET-FURRED CHELIPEDS (claw_L/R_arm -> claw_L/R_pincer)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ax = s * 13.5;
    const az = 8.5;

    part(`claw_${side}_arm`, 'torso', [ax, 10.5, az], [s < 0 ? -24 : 10, 6, 6], [s < 0 ? -10 : 24, 16, 20], (draw) => {
      // Sturdy iron-shell merus & carpus angling forward-outward
      draw.rod(
        [
          [ax, 10.5, az, 2.8],
          [s * 18.0, 11.2, 13.5, 3.2],
          [s * 16.2, 11.5, 17.8, 3.4],
        ],
        (x, y, z) => (z > 13.5 && Math.abs(x) > 15 ? PAL.velvetFur : PAL.clawShell),
      );
      // Signature dark brown velvet fur tuft ("hairy mitten") on outer wrist
      draw.rod(
        [
          [s * 18.8, 11.4, 14.2, 2.4],
          [s * 18.0, 11.8, 17.5, 2.6],
        ],
        (x, y, z) => (hash3(x, y, z) > 0.55 ? PAL.velvetHi : PAL.velvetFur),
      );
    });

    part(`claw_${side}_pincer`, `claw_${side}_arm`, [s * 16.0, 11.5, 18.0], [s < 0 ? -22 : 5, 6, 16], [s < 0 ? -5 : 22, 18, 30], (draw) => {
      // Broad swollen chela palm curving inward
      draw.rod(
        [
          [s * 16.0, 11.5, 18.0, 3.6],
          [s * 13.2, 11.8, 22.4, 4.0],
        ],
        (x, y, z) => (y > 14 ? PAL.ironSheen : PAL.clawShell),
      );
      // Upper movable dactyl finger with serrated ivory teeth
      draw.rod(
        [
          [s * 13.0, 13.4, 22.8, 2.0],
          [s * 9.8, 13.8, 26.8, 1.5],
          [s * 7.6, 12.6, 28.6, 1.0],
        ],
        (x, y, z) => (z > 26.5 ? PAL.clawTip : PAL.clawShell),
      );
      // Lower fixed propodus finger
      draw.rod(
        [
          [s * 13.0, 10.0, 22.8, 2.0],
          [s * 9.8, 9.8, 26.8, 1.5],
          [s * 7.8, 11.0, 28.4, 1.0],
        ],
        (x, y, z) => (z > 26.5 ? PAL.clawTip : PAL.clawShell),
      );
      // Pale ivory crushing teeth lining inner pincer grip
      for (const tz of [24, 26]) {
        draw.point(Math.round(s * (tz === 24 ? 11 : 9)), 12, tz, PAL.clawTooth);
        draw.point(Math.round(s * (tz === 24 ? 11 : 9)), 11, tz, PAL.clawTooth);
      }
    });
  }

  // 5. EIGHT ARTICULATED SHARP WALKING LEGS (`leg_{L,R}{1..4}_{upper,lower}`) FLUSH AT y = 0
  const LEG_SPECS = [
    { idx: 1, zBase: 6, zKnee: 9, zFoot: 11, xKnee: 23, xFoot: 28 },
    { idx: 2, zBase: 2, zKnee: 3, zFoot: 4, xKnee: 25, xFoot: 30 },
    { idx: 3, zBase: -3, zKnee: -5, zFoot: -6, xKnee: 24, xFoot: 29 },
    { idx: 4, zBase: -8, zKnee: -11, zFoot: -14, xKnee: 21, xFoot: 26 },
  ];

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const leg of LEG_SPECS) {
      const bx = s * 13;
      const kx = s * leg.xKnee;
      const fx = s * leg.xFoot;
      const tag = `${side}${leg.idx}`;

      const minUx = Math.min(bx - s * 3, kx) - 3;
      const maxUx = Math.max(bx - s * 3, kx) + 3;
      const minUz = Math.min(leg.zBase, leg.zKnee) - 3;
      const maxUz = Math.max(leg.zBase, leg.zKnee) + 3;

      part(`leg_${tag}_upper`, 'torso', [bx, 10, leg.zBase], [minUx, 7, minUz], [maxUx, 16, maxUz], (draw) => {
        // Arched sturdy merus segment extending outward from carapace
        draw.rod(
          [
            [bx - s * 2.5, 10.0, leg.zBase, 2.2],
            [bx, 9.5, leg.zBase, 2.0],
            [(bx + kx) * 0.5, 13.0, (leg.zBase + leg.zKnee) * 0.5, 1.9],
            [kx, 11.2, leg.zKnee, 1.6],
          ],
          (x, y) => (y > 12 ? PAL.legJoint : PAL.legShell),
        );
      });

      const minLx = Math.min(kx, fx) - 3;
      const maxLx = Math.max(kx, fx) + 3;
      const minLz = Math.min(leg.zKnee, leg.zFoot) - 3;
      const maxLz = Math.max(leg.zKnee, leg.zFoot) + 3;

      part(`leg_${tag}_lower`, `leg_${tag}_upper`, [kx, 11.2, leg.zKnee], [minLx, 0, minLz], [maxLx, 13, maxLz], (draw) => {
        // Tapered sharp propodus & dactylus stabbing cleanly down to y = 0
        draw.rod(
          [
            [kx, 11.2, leg.zKnee, 1.6],
            [(kx + fx) * 0.5, 6.0, (leg.zKnee + leg.zFoot) * 0.5, 1.3],
            [fx, 1.2, leg.zFoot, 0.9],
          ],
          (x, y) => (y <= 3 ? PAL.legTip : PAL.legShell),
        );
        // Sharp pointed tip touching y = 0 exactly (2x2x2 pad survives LOD1)
        for (let dx = -1; dx <= 0; dx++) {
          for (let dz = -1; dz <= 0; dz++) {
            draw.point(fx + dx, 0, leg.zFoot + dz, PAL.legTip);
            draw.point(fx + dx, 1, leg.zFoot + dz, PAL.legTip);
          }
        }
      });
    }
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return wrapCrabAttackMotion(handle);
}

const CRAB_ATTACK_CLIPS = new Set(['attack', 'attack_claw_l', 'attack_claw_r']);

function toJointMap(joints) {
  if (!joints) return null;
  return Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
}

function smoothstep(v) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
}

function applyCrabAttackOverlay(joints, t, clip, params) {
  const k = typeof clip === 'string' ? clip : 'idle';
  if (!CRAB_ATTACK_CLIPS.has(k)) return;
  const map = toJointMap(joints);
  if (!map) return;
  const time = Number.isFinite(t) ? t : 0;
  const raw = params?.attackElapsed ?? params?.actionElapsed;
  const elapsed = Math.max(0, raw ?? (time % 1.0));
  // t=0: ready guard; t=0.4: rearing twin-claw threat windup; t=0.75: forward snapping pincer lunge
  const load = smoothstep(elapsed / 0.34) * (1 - smoothstep((elapsed - 0.46) / 0.16));
  const strike = smoothstep((elapsed - 0.48) / 0.18) * (1 - smoothstep((elapsed - 0.84) / 0.16));
  const leftBias = k === 'attack_claw_l' ? 1.15 : k === 'attack_claw_r' ? 0.45 : 0.92;
  const rightBias = k === 'attack_claw_r' ? 1.15 : k === 'attack_claw_l' ? 0.45 : 1.08;
  const touched = [];
  const touch = (name) => {
    const j = map[name];
    if (j) touched.push(j);
    return j;
  };
  const torso = touch('torso');
  if (torso) {
    torso.position.y = torso.pivotLocal.y + 0.016 * load + 0.005 * strike;
    torso.position.z = torso.pivotLocal.z - 0.012 * load + 0.030 * strike;
    torso.rotation.x = -0.30 * load + 0.26 * strike;
    torso.rotation.y = (k === 'attack_claw_l' ? -0.24 : 0.24) * (load - strike);
  }
  const cLa = touch('claw_L_arm');
  const cLp = touch('claw_L_pincer');
  const cRa = touch('claw_R_arm');
  const cRp = touch('claw_R_pincer');
  if (cLa) {
    cLa.rotation.x = (-0.98 * load + 0.34 * strike) * leftBias;
    cLa.rotation.y = (-0.52 * load + 0.62 * strike) * leftBias;
    cLa.rotation.z = (-0.54 * load + 0.24 * strike) * leftBias;
  }
  if (cLp) {
    cLp.rotation.x = (-0.52 * load + 0.36 * strike) * leftBias;
    cLp.rotation.y = (-0.42 * load + 0.66 * strike) * leftBias;
  }
  if (cRa) {
    cRa.rotation.x = (-1.04 * load + 0.40 * strike) * rightBias;
    cRa.rotation.y = (0.52 * load - 0.66 * strike) * rightBias;
    cRa.rotation.z = (0.54 * load - 0.24 * strike) * rightBias;
  }
  if (cRp) {
    cRp.rotation.x = (-0.56 * load + 0.38 * strike) * rightBias;
    cRp.rotation.y = (0.42 * load - 0.68 * strike) * rightBias;
  }
  const jaw = touch('jaw');
  if (jaw) jaw.rotation.x = 0.26 * load + 0.08 * strike;
  // Slightly brace/lift front pair of walking legs during rear-up
  for (const [tag, s] of [['L1', -1], ['R1', 1]]) {
    const u = touch(`leg_${tag}_upper`);
    if (u) {
      u.rotation.z = s * 0.28 * load;
      u.rotation.y = -s * 0.26 * strike;
    }
  }
  for (const j of touched) commitJoint(j);
}

function wrapCrabAttackMotion(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateCrab(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applyCrabAttackOverlay(handle.joints, t, clip, params);
    return res;
  };
  handle.bindMotion = function bindCrabMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle.joints);
    driver.update = function updateCrab(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applyCrabAttackOverlay(jmap, t, clip, params);
      return res;
    };
    return driver;
  };
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildIronshellCreekCrabRig(ASSET_ID, ctx);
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

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const CRAB_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '铁甲溪蟹',
  nameEn: 'Iron-Carapace Mountain Creek Crab',
  rigCategory: 'arachnid',
  sizeTier: 'tiny_critter',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildIronshellCreekCrabRig(ASSET_ID, {
      lodLevel: 0,
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '铁甲溪蟹',
  nameEn: 'Iron-Carapace Mountain Creek Crab',
  lore: '清冷山涧扁石下横行的硬壳淡水蟹，青褐带暗铁光泽的坚硬方形背甲、粗壮带深褐绒毛的双螯钳、8 条多节锐利步足与突立黑亮柄眼，秋后膏黄饱满。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'commonwealth_copperanvil',
  tags: Object.freeze(['flora', 'aquatic', 'crustacean', 'creek_crab', 'stream_bed', 'slow_life']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 68,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['scale', 'plaster', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'arachnid',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.23,
    habitatMedium: 'amphibious',
    dietType: 'omnivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'ironshell_creek_crab',
    animateStates: AVAILABLE_ACTIONS,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: CRAB_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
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
